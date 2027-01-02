// As vilas no mapa vivo. As peças delas nascem da semente, por cima do que o gerador dá, e entram no terreno como as do jogador;
// no registro do chunk fica só o que mudou (`daVila`: porta aberta, baú mexido...). Em mundo salvo antes delas, vila que pegaria um
// pedaço já visitado não existe: o mapa conhecido não muda.
import { CHUNK } from '../dados/regras.js';
import { PECAS } from '../dados/itens.js';
import { saquear } from '../lugares/saque.js';
import { camadaDe } from '../andares.js';
import { montar } from './montar.js';
import { criarOnde } from './onde.js';

export const BORDA = 2; // quanto em volta da cerca também fica limpo
const GUARDA = ['aberto', 'itens', 'forno', 'desde', 'texto', 'deixado'];
const chaveDe = (x, z) => `${Math.floor(x / CHUNK)},${Math.floor(z / CHUNK)}`;
export const ehDaVila = (id) => String(id).includes('|v');

export class Vilas {
  #onde;
  #dados = new Map(); // id da vila -> planta pronta

  // `indexar` e `desindexar` põem e tiram a peça das camadas do terreno
  constructor(terreno, gerador, indexar, desindexar, evitar) {
    this.terreno = terreno;
    this.gerador = gerador;
    this.indexar = indexar;
    this.desindexar = desindexar;
    this.#onde = criarOnde(gerador, evitar);
    this.vetadas = new Map(); // chunk visitado antes de haver alguma ficha -> a marca `vilas` que ele tinha
    this.montadas = new Map(); // chunk -> peças de vila que estão no terreno
  }

  // os chunks que o chão da vila alcança
  #chunksDe(v) {
    const r = v.raio + BORDA;
    const saida = [];
    for (let z = Math.floor((v.z - r) / CHUNK); z <= Math.floor((v.z + r) / CHUNK); z++)
      for (let x = Math.floor((v.x - r) / CHUNK); x <= Math.floor((v.x + r) / CHUNK); x++) saida.push(`${x},${z}`);
    return saida;
  }
  #existe(v) {
    return !this.vetadas.size || !this.#chunksDe(v).some((c) => this.vetadas.get(c) < v.ficha.desde);
  }
  // as vilas que tocam o círculo
  perto(x, z, r = 0) {
    return camadaDe(z) ? [] : this.#onde(x, z, r).filter((v) => this.#existe(v));
  }
  // a vila em que o ponto está, com tudo o que há nela, ou null
  em(x, z) {
    const v = this.perto(x, z)[0];
    return v ? this.dados(v) : null;
  }
  noChunk(cx, cz, folga = 0) {
    const meio = [(cx + 0.5) * CHUNK, (cz + 0.5) * CHUNK];
    return this.perto(...meio, CHUNK * 0.71 + BORDA + folga);
  }

  // A vila inteira: { id, tipo, nome, frase, x, z, raio, pecas, casas, guardas, trabalhos, entradas, portoes, caminhos, enfeites,
  // predios, praca, quadro }.
  // Casas, postos e entradas estão em blocos do mundo; `camas`, `portoes` e `peca` são ids de peça
  dados(v) {
    let d = this.#dados.get(v.id);
    if (d) return d;
    let n = 0;
    const sorte = () => this.gerador.sorte(v.x + n++, v.z, 3400);
    const planta = montar(v.ficha, v, sorte, (x, z) => this.gerador.margem(x + 0.5, z + 0.5) >= 0.04);
    const pecas = planta.pecas.map((p, i) => this.#peca(v, p, i));
    const id = (i) => pecas[i].id;
    d = {
      id: v.id,
      tipo: v.ficha.tipo,
      nome: v.nome,
      frase: v.frase,
      x: v.x,
      z: v.z,
      raio: v.raio,
      pecas,
      casas: planta.casas.map((c) => ({ ...c, camas: c.camas.map(id) })),
      guardas: planta.guardas,
      trabalhos: planta.trabalhos.map((t) => ({ ...t, peca: id(t.peca) })),
      entradas: planta.entradas,
      portoes: pecas.filter((p) => p.tipo === v.ficha.entorno.portao).map((p) => p.id),
      caminhos: planta.caminhos,
      enfeites: planta.enfeites,
      predios: planta.predios.map((p) => ({ ...p, camas: p.camas.map(id) })),
      praca: planta.praca,
      quadro: planta.quadro === null ? null : id(planta.quadro),
    };
    if (this.#dados.size >= 24) this.#dados.clear();
    this.#dados.set(v.id, d);
    return d;
  }
  // a peça como nasce
  #peca(v, p, i) {
    const def = PECAS[p.tipo];
    const n = { id: `${chaveDe(p.x, p.z)}|v${i}`, ...p, vida: def.vida ?? 1, vila: v.id };
    if (def.forno) n.forno = Array(def.forno).fill(null);
    if (def.colhe) n.desde = -def.colhe.cada;
    if (def.guarda) {
      n.itens = Array(def.guarda).fill(null);
      saquear(v.ficha.saque, (sal) => this.gerador.sorte(p.x, p.z, 3500 + sal)).forEach((e, k) => (n.itens[k] = e));
    }
    return n;
  }

  // põe no terreno as peças de vila deste chunk, com o que já mudou nelas
  montar(chave) {
    let l = this.montadas.get(chave);
    if (l) return l;
    const [cx, cz] = chave.split(',').map(Number);
    const mudou = this.terreno.registros.get(chave)?.daVila ?? {};
    // cópia: o que se faz com a peça não mexe na planta, e desfazer a mudança volta ao que nasceu
    l = this.noChunk(cx, cz).flatMap((v) =>
      this.dados(v)
        .pecas.filter((p) => chaveDe(p.x, p.z) === chave)
        .map((p) => ({ ...structuredClone(p), ...structuredClone(mudou[p.id] ?? {}) })),
    );
    for (const p of l) this.indexar(p);
    this.montadas.set(chave, l);
    return l;
  }
  desmontar(chave) {
    for (const p of this.montadas.get(chave) ?? []) this.desindexar(p);
    this.montadas.delete(chave);
  }
  // o registro do chunk chegou de fora: refaz o que estava montado
  refazer(chave) {
    if (!this.montadas.has(chave) && !this.terreno.chunks.has(chave)) return;
    this.desmontar(chave);
    this.montar(chave);
  }
  // este chunk já era conhecido antes das vilas (`marca` 0) ou antes de alguma ficha. Se uma já estava de pé por causa da falta
  // dessa notícia, ela sai
  vetar(chave, marca = 0) {
    if (this.vetadas.get(chave) <= marca) return;
    const [cx, cz] = chave.split(',').map(Number);
    const emUso = this.montadas.size || this.terreno.chunks.size;
    const caem = emUso ? this.noChunk(cx, cz).filter((v) => v.ficha.desde > marca && this.#chunksDe(v).includes(chave)) : [];
    this.vetadas.set(chave, marca);
    for (const c of caem.flatMap((v) => this.#chunksDe(v))) {
      this.desmontar(c);
      // a natureza volta: o chunk é gerado de novo quando pedirem
      if (this.terreno.chunks.delete(c)) this.terreno.versoes.set(c, (this.terreno.versoes.get(c) ?? 0) + 1);
    }
  }
  // o que se guarda de uma peça de vila que mudou
  static estado(p) {
    return structuredClone(Object.fromEntries(GUARDA.filter((c) => p[c] !== undefined).map((c) => [c, p[c]])));
  }
}
