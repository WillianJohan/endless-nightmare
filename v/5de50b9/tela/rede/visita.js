// O lado de quem entrou no mundo de outra pessoa: guarda o que chega e refaz o terreno pela semente.
import { CHUNK, VIVOS, DESCARTE } from '../../nucleo/dados/regras.js';
import { andaresDoChunk, longeDoChunk } from '../../nucleo/andares.js';
import { temGerador } from '../../nucleo/gerador.js';
import { Terreno } from '../../nucleo/terreno.js';
import { VERSAO } from './anfitriao.js';

// segundos sem nada do dono: até o aviso, e até desistir. Pausado, ele continua mandando sinal (ver anfitriao.js).
export const CALADO = 5;
export const PERDIDO = 20;

export class Visita {
  constructor(link, quem, { aoEvento = () => {}, aoPronto = () => {}, aoFim = () => {}, reconectar = null } = {}) {
    Object.assign(this, { quem, aoEvento, aoPronto, aoFim, reconectar });
    this.pessoas = new Map();
    this.mapa = new Map();
    this.outros = new Map(); // os viajantes à vista
    this.guardas = new Map(); // os golens à vista
    this.soltas = new Map(); // as bolinhas de nível à vista
    this.partes = new Map(); // chunk -> quantas mensagens de peças chegaram depois do registro inteiro
    this.tiros = [];
    this.pocas = [];
    this.tempo = 0;
    this.pausado = false;
    this.eu = null;
    this.visita = true;
    this.silencio = 0;
    this.hora = Date.now();
    this.#ligar(link);
    this.vigia = setInterval(() => this.vigiar(), 1000);
    this.vigia.unref?.();
  }
  #ligar(link) {
    this.link = link;
    this.caido = false;
    link.aoReceber((m) => {
      if (link === this.link) this.#ouvir(m);
    });
    link.aoCair(() => this.#caiu(link));
    link.enviar({ t: 'ola', v: VERSAO, ...this.quem });
  }
  async #caiu(link) {
    if (this.acabou || link !== this.link) return;
    this.caido = true;
    const ate = Date.now() + 25000;
    while (this.eu && this.reconectar && !this.acabou && Date.now() < ate) {
      try {
        const novo = await this.reconectar();
        if (this.acabou) {
          novo.fechar();
          return;
        }
        this.#ligar(novo);
        return;
      } catch {
        await new Promise((r) => {
          setTimeout(r, 1500);
        });
      }
    }
    this.#fim('caiu');
  }
  get semSinal() {
    return this.caido || this.silencio >= CALADO;
  }
  // Uma vez por segundo. Cada volta conta no máximo 1,5 s: se o próprio aparelho dormiu, o silêncio não é do outro.
  vigiar(agora = Date.now()) {
    const passou = Math.max(0, Math.min(1.5, (agora - this.hora) / 1000));
    this.hora = agora;
    if (this.acabou || !this.eu) return;
    this.silencio += passou;
    if (this.silencio >= PERDIDO) this.#fim('sumiu');
  }
  #fim(motivo) {
    if (this.acabou) return;
    this.acabou = true;
    clearInterval(this.vigia);
    this.link.fechar();
    this.aoFim(motivo);
  }
  get id() {
    return this.eu.id;
  }
  get jogadores() {
    return [this.eu, ...this.pessoas.values()];
  }
  get bichos() {
    return [...this.mapa.values()];
  }
  get viajantes() {
    return [...this.outros.values()];
  }
  get golens() {
    return [...this.guardas.values()];
  }
  get bolinhas() {
    return [...this.soltas.values()];
  }
  mandar(c) {
    if (this.semSinal || this.pausado) return false;
    this.link.enviar(c);
    return true;
  }

  #ouvir(m) {
    if (this.acabou) return;
    this.silencio = 0;
    switch (m.t) {
      case 'nao':
        this.#fim(m.motivo);
        break;
      case 'fim':
        this.#fim('fechou');
        break;
      case 'pausa':
        this.pausado = m.s;
        break;
      case 'bem':
        if (!temGerador(m.gerador ?? 1)) {
          this.#fim('versao');
          break;
        }
        this.nome = m.nome;
        this.tempo = m.tempo;
        this.pausado = m.pausa;
        if (!this.terreno) this.terreno = new Terreno(m.semente, m.gerador ?? 1);
        for (const [chave, marca] of m.vetadas ?? []) this.terreno.vilas.vetar(chave, marca);
        this.terreno.descidasDeFora = true;
        this.terreno.climaFixo = m.clima ?? null;
        this.eu = m.eu;
        this.partes.clear();
        this.pessoas.clear();
        this.mapa.clear();
        this.outros.clear();
        this.guardas.clear();
        this.soltas.clear();
        this.chunksVivos();
        this.aoPronto(this);
        break;
      case 'c':
        this.terreno.receber(m.k, m.r);
        this.partes.set(m.k, 0);
        break;
      case 'p':
        // faltou uma no meio: pede o registro inteiro, uma vez, e espera por ele
        if (this.partes.get(m.k) === m.n - 1) {
          this.terreno.receberPecas(m.k, m);
          this.partes.set(m.k, m.n);
        } else if (this.partes.get(m.k) !== null) {
          this.partes.set(m.k, null);
          this.link.enviar({ t: 'falta', k: m.k });
        }
        break;
      case 'e':
        this.#estado(m);
        break;
      default:
    }
  }
  #estado(m) {
    this.tempo = m.tempo;
    if (m.d) this.terreno.descidas = m.d;
    for (const j of m.j ?? []) this.pessoas.set(j.id, j);
    for (const b of m.b ?? []) {
      const { tipo, x, z, a } = this.mapa.get(b.id) ?? {};
      this.mapa.set(b.id, { virou: false, vira: 0, golpe: 0, tipo, x, z, a, ...b });
    }
    for (const v of m.vj ?? []) this.outros.set(v.id, v);
    for (const g of m.go ?? []) this.guardas.set(g.id, g);
    for (const o of m.bo ?? []) this.soltas.set(o.id, o);
    for (const id of m.f ?? []) {
      this.soltas.delete(id);
      this.outros.delete(id);
      this.guardas.delete(id);
      this.pessoas.delete(id);
      this.mapa.delete(id);
    }
    if (m.ti) this.tiros = m.ti;
    if (m.po) this.pocas = m.po;
    if (m.eu) this.eu = { ...m.eu, on: true };
    if (m.q) {
      const { u, ...q } = m.q;
      Object.assign(this.eu, q);
      if (u !== undefined && this.eu.mao) this.eu.mao.u = u;
    }
    for (const e of m.ev ?? []) this.aoEvento(e);
  }
  chunksVivos() {
    const px = Math.floor(this.eu.x / CHUNK);
    const andares = andaresDoChunk(this.eu.z); // o primeiro é o de quem joga; os outros só no chunk em que se está e nos do lado
    let feitos = 0;
    for (let d = 0; d <= VIVOS; d++)
      for (let z = -d; z <= d; z++)
        for (let x = -d; x <= d; x++) for (const pz of d > 1 ? andares.slice(0, 1) : andares) {
          if (Math.max(Math.abs(x), Math.abs(z)) !== d || this.terreno.chunks.has(`${px + x},${pz + z}`)) continue;
          if (d > 1 && ++feitos > 2) continue;
          this.terreno.carregar(px + x, pz + z);
        }
    for (const c of this.terreno.chunks.values())
      if (longeDoChunk(c.cx, c.cz, this.eu) > DESCARTE) this.terreno.soltar(c.chave);
    // o registro também chega de andares onde não se está
    for (const chave of this.terreno.registros.keys()) {
      const [cx, cz] = chave.split(',').map(Number);
      if (!this.terreno.chunks.has(chave) && longeDoChunk(cx, cz, this.eu) > DESCARTE) {
        this.terreno.esquecer(chave);
        this.partes.delete(chave);
      }
    }
    this.terreno.sujos.clear();
  }
  atualizar(dt) {
    if (!this.pausado && !this.semSinal) {
      // entre um envio e outro, anda o relógio e os tiros
      this.tempo += dt;
      for (const t of this.tiros) {
        t.x += t.vx * dt;
        t.z += t.vz * dt;
      }
      for (const p of this.pocas) p.t -= dt;
    }
    this.chunksVivos();
  }
  fechar() {
    if (this.acabou) return;
    this.acabou = true;
    clearInterval(this.vigia);
    this.link.enviar({ t: 'tchau' });
    this.link.fechar();
  }
}
