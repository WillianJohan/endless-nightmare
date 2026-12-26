// A simulação inteira. Só o dono do mundo roda isto; não sabe nada de tela nem de rede.
import { CHUNK, VIVOS, DESCARTE, GENTE, GERADOR, PASSO, diaDe, faseDe, ehNoite } from './dados/regras.js';
import { ITENS } from './dados/itens.js';
import { Terreno, chaveDe } from './terreno.js';
import { sementeDe } from './gerador.js';
import { novo, por } from './bolsa.js';
import { executar } from './comandos.js';
import { morar, guardarMoradores, pensar } from './bichos.js';
import { voar, corroer } from './golpes.js';

export class Mundo {
  constructor({ nome = 'Mundo', semente = 'avesso', tempo = 0, prox = 1, jogadores = {}, registros = [], id = null } = {}) {
    this.id = id; this.nome = nome; this.semente = String(semente);
    this.tempo = tempo; this.prox = prox;
    this.terreno = new Terreno(sementeDe(this.semente));
    for (const [chave, r] of registros) this.terreno.receber(chave, r);
    this.jogadores = jogadores;
    for (const j of Object.values(jogadores)) { j.on = false; j.sumiu = 0; }
    this.bichos = new Map();
    this.tiros = [];
    this.pocas = [];
    this.eventos = [];
    this.passos = 0;
    this.sorte = Math.random;
  }

  // ---- pessoas
  entrar({ nome, cor = 0, chave = null, dono = false }) {
    nome = String(nome ?? '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 14) || 'Alguém';
    cor = Number.isInteger(cor) && cor >= 0 && cor <= 5 ? cor : 0;
    let j = Object.values(this.jogadores).find((o) => (dono ? o.dono : chave && o.chave === chave));
    if (!j) {
      const id = `p${this.prox++}`;
      j = {
        id, nome, cor, chave, dono, x: 0, z: 0, a: 0,
        vida: GENTE.vida, fome: GENTE.fome, bolsa: Array(GENTE.espacos).fill(null), mao: null, corpo: null, mochila: null,
        cama: null, trouxas: [], morto: 0,
      };
      const vagas = [[0, 0], [1.2, 0], [-1.2, 0], [0, 1.2], [0, -1.2], [1.2, 1.2]];
      [j.x, j.z] = vagas[Object.keys(this.jogadores).length % vagas.length];
      this.jogadores[id] = j;
    }
    Object.assign(j, { nome, cor, on: true, sumiu: 0, recarga: 0, folga: 2, escuro: 0, dorme: null, cozinha: null, v: (j.v ?? 0) + 1 });
    if (chave) j.chave = chave;
    this.chunksVivos();
    return j;
  }
  sair(id) {
    const j = this.jogadores[id];
    if (j) { j.on = false; j.dorme = null; j.cozinha = null; }
  }
  get presentes() { return Object.values(this.jogadores).filter((j) => j.on); }
  get vivos() { return Object.values(this.jogadores).filter((j) => j.on && !j.morto); }

  evento(t, x, z, mais) { this.eventos.push({ t, x: Math.round(x * 100) / 100, z: Math.round(z * 100) / 100, ...mais }); }
  comando(id, c) {
    const j = this.jogadores[id];
    if (!j?.on || !c || typeof c !== 'object') return false;
    return executar(this, j, c);
  }

  // ---- coisas no chão
  largar(coisa, x, z, espalha = 0.5) {
    for (let k = 0; k < 6 && espalha; k++) {
      const nx = x + (this.sorte() - 0.5) * 2 * espalha; const nz = z + (this.sorte() - 0.5) * 2 * espalha;
      if (!this.terreno.solido(nx, nz, 0.15, this.tempo)) { x = nx; z = nz; break; }
    }
    const chave = chaveDe(x, z);
    const s = { ...coisa, id: `${chave}|s${this.prox++}`, x: Math.round(x * 100) / 100, z: Math.round(z * 100) / 100 };
    this.terreno.registro(chave).soltos[s.id] = s;
    this.terreno.mudou(chave);
    return s;
  }
  solto(id) { return this.terreno.registros.get(String(id).split('|')[0])?.soltos[id] ?? null; }
  tirarSolto(s) {
    const chave = s.id.split('|')[0];
    delete this.terreno.registro(chave).soltos[s.id];
    this.terreno.mudou(chave);
  }
  derrubar(p) { // a construção some e o que ela guardava cai no chão
    for (const e of p.itens ?? []) if (e) this.largar(e, p.x + 0.5, p.z + 0.5, 1.2);
    for (const [i, n] of Object.entries(p.pegou ?? {})) this.largar(novo(i, n), p.x + 0.5, p.z + 0.5, 0.6);
    this.terreno.tirarPeca(p);
    for (const j of Object.values(this.jogadores)) if (j.dorme === p.id) j.dorme = null;
  }

  // ---- dano e morte
  ferir(j, dano, causa, direto = false) {
    if (j.morto || !j.on) return;
    if (!direto && j.corpo) {
      const corta = ITENS[j.corpo.i].corpo;
      j.corpo.u -= dano * corta;
      dano *= 1 - corta;
      if (j.corpo.u <= 0) { j.corpo = null; this.evento('quebrou', j.x, j.z, { j: j.id }); }
      j.v++;
    }
    j.vida -= dano;
    if (causa !== 'fome') { j.dorme = null; this.evento('ferido', j.x, j.z, { j: j.id, causa }); }
    if (j.vida <= 0) this.matar(j, causa);
  }
  matar(j, causa) {
    j.vida = 0; j.morto = GENTE.renasce; j.dorme = null; j.cozinha = null;
    const itens = [...j.bolsa, j.mao, j.corpo, j.mochila].filter(Boolean);
    if (itens.length) {
      const s = this.largar({ i: 'trouxa', itens, de: j.nome }, j.x, j.z, 0);
      j.trouxas.push({ id: s.id, x: s.x, z: s.z });
    }
    j.bolsa = Array(GENTE.espacos).fill(null); j.mao = null; j.corpo = null; j.mochila = null;
    j.v++;
    this.evento('morreu', j.x, j.z, { j: j.id, causa });
  }
  renascer(j) {
    const cama = j.cama && this.terreno.peca(j.cama.id);
    if (cama) { j.x = j.cama.x; j.z = j.cama.z; } else { j.cama = null; j.x = 0; j.z = 0; }
    this.chunksVivos();
    if (this.terreno.solido(j.x, j.z, GENTE.raio, this.tempo)) {
      busca: for (let d = 1; d < 12; d++) {
        for (let k = 0; k < 16; k++) {
          const x = j.x + Math.cos(k * Math.PI / 8) * d; const z = j.z + Math.sin(k * Math.PI / 8) * d;
          if (!this.terreno.solido(x, z, GENTE.raio, this.tempo)) { j.x = x; j.z = z; break busca; }
        }
      }
    }
    Object.assign(j, { morto: 0, vida: GENTE.vidaAoVoltar, fome: GENTE.fomeAoVoltar, escuro: 0, salto: (j.salto ?? 0) + 1, folga: 2 });
    if (ehNoite(this.tempo)) j.mao = novo('tocha');
    j.v++;
    this.evento('renasceu', j.x, j.z, { j: j.id });
  }

  // luz forte, ou dormindo numa construção protegida: nenhum bicho do avesso alcança
  abrigado(j) { return !!j.dorme || !!this.terreno.luzForte(j.x, j.z, this.tempo); }
  // está em alguma luz, forte ou de tocha?
  naLuz(j) {
    if (this.abrigado(j)) return true;
    return this.vivos.some((o) => o.mao?.i === 'tocha' && Math.hypot(o.x - j.x, o.z - j.z) <= GENTE.raioTocha);
  }

  // ---- memória
  chunksVivos() {
    const gente = this.presentes.map((j) => [Math.floor(j.x / CHUNK), Math.floor(j.z / CHUNK)]);
    for (const [px, pz] of gente) {
      for (let z = pz - VIVOS; z <= pz + VIVOS; z++) {
        for (let x = px - VIVOS; x <= px + VIVOS; x++) {
          if (this.terreno.chunks.has(`${x},${z}`)) continue;
          const c = this.terreno.carregar(x, z);
          this.terreno.crescer(c.chave, this.tempo);
          morar(this, c);
        }
      }
    }
    for (const c of [...this.terreno.chunks.values()]) {
      if (gente.some(([x, z]) => Math.max(Math.abs(c.cx - x), Math.abs(c.cz - z)) <= DESCARTE)) continue;
      guardarMoradores(this, c);
      this.terreno.soltar(c.chave);
    }
  }

  // ---- um passo de 1/20 s
  passo() {
    const dormindo = this.vivos.length > 0 && this.vivos.every((j) => j.dorme);
    const vezes = dormindo ? GENTE.sonoAcelera : 1;
    for (let k = 0; k < vezes; k++) this.#umPasso();
  }
  #umPasso() {
    const antes = faseDe(this.tempo);
    this.tempo += PASSO; this.passos++;
    const agora = faseDe(this.tempo);
    if (agora !== antes) {
      this.evento('fase', 0, 0, { fase: agora, dia: diaDe(this.tempo), todos: true });
      if (agora === 'dia') for (const j of this.presentes) j.dorme = null;
    }
    if (this.passos % 10 === 0) this.chunksVivos();
    if (this.passos % 100 === 0) for (const chave of this.terreno.chunks.keys()) this.terreno.crescer(chave, this.tempo);
    for (const j of this.presentes) this.#viver(j);
    pensar(this);
    voar(this);
    corroer(this);
  }
  #viver(j) {
    if (j.morto) { j.morto -= PASSO; if (j.morto <= 0) this.renascer(j); return; }
    j.recarga = Math.max(0, j.recarga - PASSO);
    j.folga = Math.min(3, j.folga + GENTE.vel * 1.15 * PASSO);
    if (j.dorme && (!this.terreno.peca(j.dorme) || !this.terreno.protegida(this.terreno.peca(j.dorme), this.tempo))) j.dorme = null;

    j.fome = Math.max(0, j.fome - (GENTE.fome / GENTE.fomeZera) * PASSO * (j.dorme ? 2 : 1));
    if (!j.fome) this.ferir(j, GENTE.danoFome * PASSO, 'fome', true);
    if (j.dorme) j.vida = Math.min(GENTE.vida, j.vida + GENTE.curaDormindo * PASSO);
    if (j.morto) return;

    if (j.mao && ITENS[j.mao.i].dura) {
      j.mao.u -= PASSO;
      if (j.mao.u <= 0) { j.mao = null; j.v++; this.evento('apagou', j.x, j.z, { j: j.id }); }
    }
    if (ehNoite(this.tempo) && !this.naLuz(j)) {
      if (!j.escuro) this.evento('escuro', j.x, j.z, { j: j.id });
      const era = j.escuro;
      j.escuro += PASSO;
      const golpes = (t) => (t < GENTE.avisoEscuro ? 0 : 1 + Math.floor((t - GENTE.avisoEscuro) / GENTE.ritmoEscuro));
      if (golpes(j.escuro) > golpes(era)) this.ferir(j, GENTE.danoEscuro, 'escuro', true);
    } else j.escuro = 0;

    if (j.cozinha && !j.morto) this.#cozinhar(j);
  }
  #cozinhar(j) {
    const p = this.terreno.peca(j.cozinha.id);
    const e = j.bolsa.find((o) => o?.i === j.cozinha.i);
    if (!p || !e || !this.terreno.acesa(p, this.tempo) || Math.hypot(p.x + 0.5 - j.x, p.z + 0.5 - j.z) > GENTE.alcanceMao + 0.6) { j.cozinha = null; j.v++; return; }
    j.cozinha.t -= PASSO;
    if (j.cozinha.t > 0) return;
    this.trocarItem(j, j.cozinha.i, ITENS[j.cozinha.i].assa);
    j.cozinha.t = j.cozinha.cada;
    this.evento('assou', p.x + 0.5, p.z + 0.5, { j: j.id });
  }
  trocarItem(j, de, para) {
    const k = j.bolsa.findIndex((o) => o?.i === de);
    if (--j.bolsa[k].n <= 0) j.bolsa[k] = null;
    this.dar(j, novo(para));
  }
  dar(j, coisa) { // o que não cabe cai no pé
    const sobra = por(j.bolsa, coisa);
    if (sobra) this.largar(sobra, j.x, j.z);
    j.v++;
  }

  // ---- salvar
  guardarTudo() { for (const c of this.terreno.chunks.values()) guardarMoradores(this, c, true); }
  cabecalho() {
    const jogadores = {};
    for (const [id, j] of Object.entries(this.jogadores)) {
      jogadores[id] = { ...j, on: false, dorme: null, cozinha: null };
    }
    return { formato: 1, gerador: GERADOR, id: this.id, nome: this.nome, semente: this.semente, tempo: this.tempo, prox: this.prox, dia: diaDe(this.tempo), jogadores };
  }
}

