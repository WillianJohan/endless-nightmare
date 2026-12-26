// O terreno vivo: o que a semente gera, mais as diferenças que as pessoas fizeram. Serve igual para quem simula e para o visitante.
import { CHUNK, GERADOR, VOLTA, ehNoite, noiteEntre } from './dados/regras.js';
import { COISAS } from './dados/biomas.js';
import { PECAS } from './dados/itens.js';
import { criarGerador } from './gerador.js';

export const chaveDe = (x, z) => `${Math.floor(x / CHUNK)},${Math.floor(z / CHUNK)}`;
const indiceDe = (x, z) => (Math.floor(z) - Math.floor(z / CHUNK) * CHUNK) * CHUNK + (Math.floor(x) - Math.floor(x / CHUNK) * CHUNK);
const registroNovo = () => ({ g: GERADOR, tirados: {}, pecas: {}, soltos: {}, bichos: {} });

export class Terreno {
  constructor(semente) {
    this.gerador = criarGerador(semente);
    this.chunks = new Map();     // só o que está perto: { cx, cz, coisas }
    this.registros = new Map();  // o que mudou, de todo lugar visitado
    this.versoes = new Map();    // sobe a cada mudança visível; a tela e a rede olham para isto
    this.celas = new Map();      // bloco ocupado -> peça
    this.luzes = new Map();      // peças que dão luz forte
    this.sujos = new Set();      // chunks a gravar
  }

  // ---- registros
  registro(chave) {
    let r = this.registros.get(chave);
    if (!r) { r = registroNovo(); this.registros.set(chave, r); }
    return r;
  }
  receber(chave, dados) {
    const antigo = this.registros.get(chave);
    if (antigo) for (const p of Object.values(antigo.pecas)) this.#desindexar(p);
    const r = { ...registroNovo(), ...dados };
    this.registros.set(chave, r);
    for (const p of Object.values(r.pecas)) this.#indexar(p);
    this.versoes.set(chave, (this.versoes.get(chave) ?? 0) + 1);
  }
  mudou(chave) {
    this.versoes.set(chave, (this.versoes.get(chave) ?? 0) + 1);
    this.sujos.add(chave);
  }

  // ---- chunks
  carregar(cx, cz) {
    const chave = `${cx},${cz}`;
    let c = this.chunks.get(chave);
    if (!c) {
      c = { cx, cz, chave, coisas: this.gerador.coisas(cx, cz) };
      this.chunks.set(chave, c);
      if (!this.registros.has(chave)) { this.registro(chave); this.sujos.add(chave); }
    }
    return c;
  }
  soltar(chave) { this.chunks.delete(chave); }
  esquecer(chave) { // o visitante não guarda o que ficou longe: recebe de novo quando voltar
    for (const p of Object.values(this.registros.get(chave)?.pecas ?? {})) this.#desindexar(p);
    this.registros.delete(chave);
  }

  // ---- coisas da natureza
  coisaEm(x, z) {
    const chave = chaveDe(x, z);
    const tipo = this.chunks.get(chave)?.coisas.get(indiceDe(x, z));
    if (!tipo) return null;
    const volta = this.registros.get(chave)?.tirados[indiceDe(x, z)];
    return { tipo, x: Math.floor(x), z: Math.floor(z), tirado: volta !== undefined }; // só volta quando `crescer` tira da lista
  }
  tirar(x, z, volta) {
    const chave = chaveDe(x, z);
    this.registro(chave).tirados[indiceDe(x, z)] = volta;
    this.mudou(chave);
  }
  // o que já cresceu sai da lista; perto de construção, espera mais um pouco
  crescer(chave, tempo) {
    const r = this.registros.get(chave); const c = this.chunks.get(chave);
    if (!r || !c) return;
    for (const [i, volta] of Object.entries(r.tirados)) {
      if (volta < 0 || volta > tempo) continue;
      const x = c.cx * CHUNK + (i % CHUNK); const z = c.cz * CHUNK + Math.floor(i / CHUNK);
      if (this.pecaPerto(x, z, VOLTA.longeDePeca)) r.tirados[i] = tempo + 300;
      else delete r.tirados[i];
      this.mudou(chave);
    }
  }
  pecaPerto(x, z, d) {
    for (let j = -d; j <= d; j++) for (let i = -d; i <= d; i++) if (this.celas.has(`${x + i},${z + j}`)) return true;
    return false;
  }

  // ---- construções
  #indexar(p) {
    const d = PECAS[p.tipo];
    for (let j = 0; j < d.h; j++) for (let i = 0; i < d.w; i++) this.celas.set(`${p.x + i},${p.z + j}`, p);
    if (d.luz) this.luzes.set(p.id, p);
  }
  #desindexar(p) {
    const d = PECAS[p.tipo];
    for (let j = 0; j < d.h; j++) for (let i = 0; i < d.w; i++) this.celas.delete(`${p.x + i},${p.z + j}`);
    this.luzes.delete(p.id);
  }
  por(p) {
    const chave = chaveDe(p.x, p.z);
    this.registro(chave).pecas[p.id] = p;
    this.#indexar(p);
    this.mudou(chave);
  }
  tirarPeca(p) {
    const chave = chaveDe(p.x, p.z);
    delete this.registro(chave).pecas[p.id];
    this.#desindexar(p);
    this.mudou(chave);
  }
  pecaMudou(p) { this.mudou(chaveDe(p.x, p.z)); }
  // a peça mora no chunk do canto dela: a busca olha os registros das peças indexadas
  peca(id) {
    const chave = String(id).split('|')[0];
    return this.registros.get(chave)?.pecas[id] ?? null;
  }
  cabe(tipo, x, z, tempo) {
    const d = PECAS[tipo];
    for (let j = 0; j < d.h; j++) {
      for (let i = 0; i < d.w; i++) {
        const cx = x + i; const cz = z + j;
        if (!this.chunks.has(chaveDe(cx, cz)) || this.celas.has(`${cx},${cz}`)) return false;
        if (this.gerador.margem(cx + 0.5, cz + 0.5) < 0.015) return false;
        const c = this.coisaEm(cx, cz, tempo);
        if (c && !c.tirado) return false;
      }
    }
    // pedregulho é maior que o próprio bloco
    for (let j = -1; j <= d.h; j++) for (let i = -1; i <= d.w; i++) if (this.coisaEm(x + i, z + j, tempo)?.tipo === 'pedregulho') return false;
    return true;
  }

  // ---- luz
  resta(p, tempo) {
    const l = PECAS[p.tipo].luz;
    if (l.sempre) return Infinity;
    return Math.max(0, p.fogo.r - (l.noite ? noiteEntre(p.fogo.em, tempo) : tempo - p.fogo.em));
  }
  acesa(p, tempo) {
    const l = PECAS[p.tipo].luz;
    return (!l.noite || ehNoite(tempo)) && this.resta(p, tempo) > 0;
  }
  // a luz forte que alcança o ponto, ou null. `folga` aumenta o raio
  luzForte(x, z, tempo, folga = 0) {
    for (const p of this.luzes.values()) {
      const r = PECAS[p.tipo].luz.raio + folga;
      const dx = p.x + 0.5 - x; const dz = p.z + 0.5 - z;
      if (dx * dx + dz * dz <= r * r && this.acesa(p, tempo)) return p;
    }
    return null;
  }
  protegida(p, tempo) {
    const d = PECAS[p.tipo];
    for (let j = 0; j < d.h; j++) for (let i = 0; i < d.w; i++) if (this.luzForte(p.x + i + 0.5, p.z + j + 0.5, tempo)) return true;
    return false;
  }

  // ---- o que bloqueia
  solido(x, z, raio, tempo) {
    if (this.gerador.margem(x, z) < 0) return true;
    const bx = Math.floor(x); const bz = Math.floor(z);
    for (let j = -1; j <= 1; j++) {
      for (let i = -1; i <= 1; i++) {
        const cx = bx + i; const cz = bz + j;
        const p = this.celas.get(`${cx},${cz}`);
        if (p && !PECAS[p.tipo].passa && !p.aberto) {
          const dx = x - Math.max(cx, Math.min(cx + 1, x)); const dz = z - Math.max(cz, Math.min(cz + 1, z));
          if (dx * dx + dz * dz < raio * raio) return true;
        }
        const c = this.coisaEm(cx, cz, tempo);
        if (c && !c.tirado && COISAS[c.tipo].solido) {
          const r = COISAS[c.tipo].solido + raio;
          const dx = x - cx - 0.5; const dz = z - cz - 0.5;
          if (dx * dx + dz * dz < r * r) return true;
        }
      }
    }
    return false;
  }
  // anda escorregando pelas paredes; `corpo` tem x e z. Devolve se saiu do lugar
  mover(corpo, dx, dz, raio, tempo) {
    if (this.solido(corpo.x, corpo.z, raio, tempo)) { // preso dentro de algo: deixa sair
      corpo.x += dx; corpo.z += dz;
      return true;
    }
    if (!this.solido(corpo.x + dx, corpo.z + dz, raio, tempo)) { corpo.x += dx; corpo.z += dz; return true; }
    if (dx && !this.solido(corpo.x + dx, corpo.z, raio, tempo)) { corpo.x += dx; return Math.abs(dx) > 1e-3; }
    if (dz && !this.solido(corpo.x, corpo.z + dz, raio, tempo)) { corpo.z += dz; return Math.abs(dz) > 1e-3; }
    return false;
  }
}

// distância de um ponto até a beira de uma construção
export function distPeca(p, x, z) {
  const d = PECAS[p.tipo];
  return Math.hypot(x - Math.max(p.x, Math.min(p.x + d.w, x)), z - Math.max(p.z, Math.min(p.z + d.h, z)));
}
