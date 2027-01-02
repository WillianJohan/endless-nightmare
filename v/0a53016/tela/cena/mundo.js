// O que fica parado, chunk a chunk: o chão, as coisas, o que se construiu, o que está largado e os enfeites. Refaz o chunk
// quando a versão dele muda e solta tudo o que ficou longe.
import { CHUNK, VOLTA } from '../../nucleo/dados/regras.js';
import { ANDAR, ANDARES, camadaDe } from '../../nucleo/andares.js';
import { medidas } from '../../nucleo/terreno.js';
import { fazerChao, malhaChao } from './chao.js';
import { fichaCoisa, nomeCoisa, CHATOS, PLANTAS, RASTEIRO, MOITAS } from './fichas/coisas.js';
import { corteDoToco } from './arte/desenhos/natureza.js';
import { ALTO_DA_COVA } from './arte/desenhos/plantio.js';
import { PX } from './arte/atlas.js';
import { MURO } from './casas.js';

// os chunks de cada anel, dos mais perto para os mais longe
const VOLTAS = [0, 1, 2].map((n) =>
  Array.from({ length: (2 * n + 1) ** 2 }, (_, k) => [(k % (2 * n + 1)) - n, Math.floor(k / (2 * n + 1)) - n]).sort((a, b) => Math.hypot(...a) - Math.hypot(...b)));
const ESPERA = 4; // segundos que a câmera espera, no máximo, o chão de longe
export const PERTO = CHUNK - 3; // até onde os 9 chunks garantem chão, em blocos
const FATIA_LONGE = 5; // com a câmera querendo se afastar, o chão se monta mais depressa
const FATIA = 1.5; // milissegundos por quadro para o chão que ainda não aparece
const ALTAS = new Set(['arvore', 'pinheiro', 'salgueiro']);

// os chunks deste lugar em cada andar
const andaresDe = (cx, cz) =>
  camadaDe(cz * CHUNK) === 'caverna' ? [`${cx},${cz}`] : Array.from({ length: ANDARES + 1 }, (_, n) => `${cx},${cz + (n * ANDAR) / CHUNK}`);

function chaoEmVolta(t, p) {
  const { w, h } = medidas(p);
  for (let z = p.z - 1; z <= p.z + h; z++) for (let x = p.x - 1; x <= p.x + w; x++) if (t.temPiso(x, z + ANDAR)) return true;
  return false;
}

export class Mundo {
  constructor(cena, material) {
    this.cena = cena; // a cena do Three.js
    this.material = material;
    this.chunks = new Map();
    this.anel = 1; // quantos chunks para cada lado
    this.esperou = 0;
    this.aberto = true; // o anel de agora já esteve inteiro
    this.fazendo = null; // o chão que está sendo montado aos poucos: { k, obra }
    this.plantas = new Map(); // por célula de 3 blocos, para o mato abrir
    this.decor = 1;
    this.aoMontar = null; // recebe os nomes dos desenhos de um pedaço que acabou de entrar
  }
  limpar() {
    this.fazendo = null;
    for (const k of [...this.chunks.keys()]) this.#descartar(k);
  }
  #descartar(k) {
    const c = this.chunks.get(k);
    this.cena.remove(c.malha);
    c.malha.geometry.dispose();
    for (const [cel, o] of c.plantas) {
      const l = this.plantas.get(cel);
      l.splice(l.indexOf(o), 1);
      if (!l.length) this.plantas.delete(cel);
    }
    this.chunks.delete(k);
  }
  cel(x, z) {
    return `${Math.floor(x / 3)},${Math.floor(z / 3)}`;
  }
  // mantém os 9 chunks em volta de (x, z), ou 25 com a câmera afastada (`alcance`: até onde ela enxerga, em blocos); malha nova custa caro, então uma por quadro (menos quando `tudo`)
  // `pisos`: os quadrados de telhado que são o piso do andar de cima (andares.js)
  // `laje`: o andar que se constrói cá de baixo, em que todo telhado é piso
  atualizar(terreno, x, z, origem, tudo, pisos, alcance = 0, laje = 0) {
    if (alcance > PERTO && this.anel === 1) Object.assign(this, { anel: 2, aberto: false, esperou: 0 });
    else if (alcance < PERTO - 4) Object.assign(this, { anel: 1, aberto: true });
    const px = Math.floor(x / CHUNK);
    const pz = Math.floor(z / CHUNK);
    this.meio = [px, pz];
    let feitos = 0;
    for (const [dx, dz] of VOLTAS[this.anel]) {
      const cx = px + dx;
      const cz = pz + dz;
      const k = `${cx},${cz}`;
      if (!terreno.chunks.has(k)) continue;
      let c = this.chunks.get(k);
      let malha = null;
      if (!c) {
        // o que já está perto da tela não espera
        const perto = Math.abs(x - (cx + 0.5) * CHUNK) < CHUNK / 2 + 14 && Math.abs(z - (cz + 0.5) * CHUNK) < CHUNK / 2 + 14;
        if (!tudo && !perto) {
          // o que ainda está longe se monta um pouquinho por quadro
          if (feitos++) continue;
          if (this.fazendo?.k !== k) this.fazendo = { k, obra: fazerChao(terreno, cx, cz, this.material) };
          const fim = performance.now() + (this.aberto ? FATIA : FATIA_LONGE);
          while (!malha && performance.now() < fim) malha = this.fazendo.obra.next().value;
          if (!malha) continue;
          this.fazendo = null;
        } else if (this.fazendo?.k === k) {
          while (!malha) malha = this.fazendo.obra.next().value;
          this.fazendo = null;
        }
        c = { cx, cz, malha: malha ?? malhaChao(terreno, cx, cz, this.material), cavada: terreno.rocha?.vezes.get(k) ?? 0, versao: null, itens: [], plantas: [] };
        this.cena.add(c.malha);
        this.chunks.set(k, c);
      }
      // cavaram aqui: onde era rocha agora há chão
      const cavada = terreno.rocha?.vezes.get(k) ?? 0;
      if (c.cavada !== cavada) {
        this.cena.remove(c.malha);
        c.malha.geometry.dispose();
        c.malha = malhaChao(terreno, cx, cz, this.material);
        c.cavada = cavada;
        this.cena.add(c.malha);
      }
      c.malha.position.set(cx * CHUNK - origem.x, 0, cz * CHUNK - origem.z);
      // os andares de cima vêm junto. Com telhado, uma obra no chunk do lado pode fazer dele um piso
      const andares = andaresDe(cx, cz);
      const versao = `${andares.map((q) => terreno.versoes.get(q) ?? 0)}${pisos?.size ? `|${terreno.obras}` : ''}|${laje}`;
      if (c.versao !== versao) {
        c.versao = versao;
        this.#montar(terreno, k, c, pisos);
      }
    }
    for (const [k, c] of this.chunks) if (
      Math.max(Math.abs(c.cx - px), Math.abs(c.cz - pz)) > this.anel || !terreno.chunks.has(k)
    ) this.#descartar(k);
  }

  // o chão até onde a câmera quer enxergar está pronto? Uma vez inteiro, vale até ela voltar para perto
  montou(terreno, dt) {
    if (this.aberto) return true;
    this.esperou += dt;
    this.aberto = this.esperou > ESPERA || (terreno.chunks.size >= VOLTAS[2].length && [...terreno.chunks.keys()].every((k) => this.chunks.has(k) || this.#foraDoAnel(k)));
    return this.aberto;
  }
  #foraDoAnel(k) {
    const [x, z] = k.split(',').map(Number);
    return Math.max(Math.abs(x - this.meio[0]), Math.abs(z - this.meio[1])) > this.anel;
  }

  #montar(t, k, c, pisos) {
    for (const [cel, o] of c.plantas) this.plantas.get(cel).splice(this.plantas.get(cel).indexOf(o), 1);
    c.plantas = [];
    const itens = (c.itens = []);
    const coisas = t.chunks.get(k).coisas;
    const r = t.registros.get(k);
    const x0 = c.cx * CHUNK;
    const z0 = c.cz * CHUNK;
    const antigo = (t.versaoGerador ?? 1) < 2;
    const por = (nome, x, z, op, solta) => {
      const o = { nome, x, z, op, raioTela: op.alto ? 3.5 : 1.5 };
      itens.push(o);
      if (solta) {
        const cel = this.cel(x, z);
        if (!this.plantas.has(cel)) this.plantas.set(cel, []);
        this.plantas.get(cel).push(o);
        c.plantas.push([cel, o]);
      }
      return o;
    };
    const enfeite = (tipo, x, z, v, extra = 0) => {
      const chato = CHATOS.has(tipo);
      const planta = PLANTAS.has(tipo);
      const o = por(
        `e_${tipo}${v}`,
        x,
        z,
        {
          esc: 0.9 + extra,
          chato,
          planta,
          vento: planta ? 1.8 : 0,
          flip: (v & 1) === 1,
          sombra: chato || planta ? 0 : 0.6,
          alto: tipo === 'placaTorta' || tipo === 'bandeirola'
        },
        planta
      );
      if (tipo === 'velaDeCera') o.luz = { cor: [1, 0.62, 0.3], r: 2.6, h: 0.6, i: 0.7 };
      else if (tipo === 'brasa') o.luz = { cor: [1, 0.45, 0.2], r: 1.6, h: 0.2, i: 0.5 };
      else if (tipo === 'esporos') o.esporo = true;
    };

    for (let lz = 0; lz < CHUNK; lz++) {
      for (let lx = 0; lx < CHUNK; lx++) {
        const i = lz * CHUNK + lx;
        const wx = x0 + lx;
        const wz = z0 + lz;
        const tipo = coisas.get(i);
        if (MURO.has(tipo)) {
          if (r?.tirados[i] === undefined) itens.push({ muro: { x: wx, z: wz }, x: wx + 0.5, z: wz + 0.5, raioTela: 3.5 });
          continue;
        }
        if (tipo) {
          const f = fichaCoisa(tipo);
          const volta = r?.tirados[i];
          // o toco não atravessa o chão nem fica dentro de casa
          if (volta !== undefined && (t.temPiso(wx, wz) || t.coberto?.(wx, wz))) continue;
          const plantada = r?.plantadas?.[i];
          const muda = volta !== undefined && !!plantada?.m;
          const nome = muda ? 'cova0' : nomeCoisa(f, t.sorte(wx, wz, 95), volta);
          if (!nome) continue;
          const toco = muda || nome.startsWith('toco');
          const esc = (toco ? 1 : f.esc) * (1 - f.varia / 2 + t.sorte(wx, wz, 96) * f.varia);
          const alta = f.alto && !toco;
          // um empurrãozinho tira o ar de tabuleiro, menos do que se emenda
          const solto = f.varia ? 0.18 : 0;
          const x = wx + 0.5 + (t.sorte(wx, wz, 91) - 0.5) * solto;
          const z = wz + 0.5 + (t.sorte(wx, wz, 92) - 0.5) * solto;
          const o = por(
            nome,
            x,
            z,
            {
              esc,
              flip: f.varia > 0 && t.sorte(wx, wz, 97) < 0.5,
              alto: alta,
              planta: f.planta,
              vento: toco ? 0 : f.vento,
              sombra: f.sombra,
              flags: alta || f.planta ? 1 : 0
            },
            f.planta
          );
          o.coisa = { x: wx, z: wz };
          // perto de construção a árvore da semente não volta (`crescer`, no núcleo): sem o broto, que ficaria ali como árvore de mentira
          if (toco && volta > 0 && (plantada || !t.pecaPerto(wx, wz, VOLTA.longeDePeca))) {
            const arvore = nomeCoisa(f, t.sorte(wx, wz, 95));
            const adulta = f.esc * (1 - f.varia / 2 + t.sorte(wx, wz, 96) * f.varia);
            o.broto = {
              volta,
              adulta,
              jovem: f.jovem,
              corte: ((muda ? ALTO_DA_COVA : corteDoToco(Number(nome.at(-1)))) / PX) * esc,
              muda,
              folhas: { nome: `broto.${arvore}`, op: { ...o.op, vento: f.vento * 2, sombra: 0 } },
              arvore: { nome: arvore, op: { ...o.op, alto: f.alto, vento: f.vento, sombra: f.sombra, flags: f.alto ? 1 : 0 } },
            };
            o.raioTela = 3.5; // a árvore nova passa bem do tamanho do toco
          }
          if (alta && ALTAS.has(tipo)) o.copa = true;
          if (f.brilha && volta === undefined) o.luz = { cor: f.brilha, r: 3.2, h: 0.4, i: 0.7, noite: true };
          // moita baixa ao pé de árvore, como no esboço
          if (antigo && ALTAS.has(tipo) && !toco && t.sorte(wx, wz, 98) < 0.42 * this.decor) {
            const m = MOITAS[Math.floor(t.sorte(wx, wz, 99) * 4)];
            const lado = t.sorte(wx, wz, 100) < 0.5 ? -1 : 1;
            por(
              `${m}${Math.floor(t.sorte(wx, wz, 101) * 2)}${Math.floor(t.sorte(wx, wz, 102) * 3)}`,
              x + lado * 0.85,
              z + 0.35,
              { esc: 0.62, planta: true, vento: 0.7, flip: lado < 0, sombra: 0.5 },
              true
            );
          }
          continue;
        }
        if (!antigo) continue;
        const q = t.sorte(wx, wz, 90);
        if (q > 0.16 * this.decor || t.celas.has(`${wx},${wz}`) || t.coberto?.(wx, wz)) continue;
        const x = wx + t.sorte(wx, wz, 91);
        const z = wz + t.sorte(wx, wz, 92);
        if (t.margem(x, z) < 0.04) continue;
        const l = RASTEIRO[t.bioma(x, z)] ?? RASTEIRO.floresta;
        const e = l[Math.floor(t.sorte(wx, wz, 93) * l.length)];
        enfeite(e, x, z, Math.floor(t.sorte(wx, wz, 94) * 4), (t.sorte(wx, wz, 103) - 0.5) * 0.3);
      }
    }
    for (const e of t.enfeites?.(c.cx, c.cz) ?? []) if (!t.temPiso(e.x, e.z) && !t.coberto?.(e.x, e.z)) enfeite(e.tipo, e.x, e.z, (e.v ?? 0) & 3);
    for (const q of andaresDe(c.cx, c.cz)) this.#postos(t, q, itens, pisos);
    this.aoMontar?.(new Set(itens.flatMap((o) => [o.nome, o.broto?.folhas.nome, o.broto?.arvore.nome]).filter(Boolean)));
  }

  // o que se construiu e o que está largado num andar deste lugar
  #postos(t, chave, itens, pisos) {
    const r = t.registros.get(chave);
    for (const p of t.pecasDe(chave)) {
      if (p.celas && pisos?.has(`${p.x + p.celas[0][0]},${p.z + p.celas[0][1]}`)) this.#assoalho(t, p, itens);
      // sem telhado, a boca da escada só ganha corrimão quando há chão construído em volta
      if (p.tipo === 'escada' && !pisos?.has(`${p.x},${p.z}`) && chaoEmVolta(t, p)) itens.push({ vao: { ...p, z: p.z + ANDAR }, x: p.x + 0.5, z: p.z + ANDAR + 0.5, raioTela: 4 });
      itens.push({ peca: p, x: p.x + (p.w ?? 0) / 2, z: p.z + (p.h ?? 0) / 2, raioTela: 6 + Math.max(p.w ?? 0, p.h ?? 0) / 2 });
    }
    for (const s of Object.values(r?.soltos ?? {})) itens.push({ solto: s, x: s.x, z: s.z, raioTela: 1.5 });
  }

  // as tábuas do andar de cima, sobre o telhado de baixo, e a boca de cada escada que chega nele
  #assoalho(t, teto, itens) {
    for (const [a, b] of teto.celas) {
      const [x, z] = [teto.x + a, teto.z + b];
      const p = t.celas.get(`${x},${z}`);
      if (p?.tipo === 'escada') {
        if (p.x === x && p.z === z) itens.push({ vao: { ...p, z: z + ANDAR }, x: x + 0.5, z: z + ANDAR + 0.5, raioTela: 4 });
      } else if (!t.temPiso(x, z + ANDAR)) itens.push({ laje: teto, x: x + 0.5, z: z + ANDAR + 0.5, raioTela: 1.5 });
    }
  }

  // só os pedaços do chão que aparecem vão para a placa
  mostrar({ alvo, R, F, seno, meiaL, meiaA }) {
    const meio = (CHUNK / 2) * (Math.abs(R.x) + Math.abs(R.z)) + 2;
    for (const c of this.chunks.values()) {
      const dx = (c.cx + 0.5) * CHUNK - alvo.x;
      const dz = (c.cz + 0.5) * CHUNK - alvo.z;
      const frente = dx * F.x + dz * F.z - alvo.sobe / seno;
      c.malha.visible = Math.abs(dx * R.x + dz * R.z) < meiaL + meio && Math.abs(frente) < meiaA / seno + meio;
    }
  }
  *itens() {
    for (const c of this.chunks.values()) yield* c.itens;
  }
}
