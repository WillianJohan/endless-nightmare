// O lado de quem criou o mundo: simula, aceita visitas e manda para cada uma só o que mudou perto dela.
import { andaresDoChunk, longeDoChunk } from '../../nucleo/andares.js';
import { PASSO, CHUNK, VIVOS, GENTE } from '../../nucleo/dados/regras.js';
import { viajantePublico, viajantesNoMundo } from '../../nucleo/viajantes.js';
import { golemPublico } from '../../nucleo/golem.js';
import { golensNoMundo } from '../../nucleo/lado.js';
import { vidaMaxDe } from '../../nucleo/nivel.js';
import { soOQueMudou } from './pecas.js';
import { pulsar } from './pulso.js';

export const VERSAO = 34;
const SINAL = 2000; // de quanto em quanto se diz à visita que o dono continua aqui, mesmo pausado
const ENVIO = 0.1;
const VISTA = 46;
const PERTINHO = 24; // o bicho mais longe que isto vai na metade das vezes
const GUARDADOS = 60; // personagens que um mundo lembra
const cent = (v) => Math.round(v * 100) / 100;

const pessoaPublica = (j) => ({
  id: j.id,
  nome: j.nome,
  cor: j.cor,
  skin: j.skin,
  x: cent(j.x),
  z: cent(j.z),
  a: cent(j.a),
  mao: j.mao && { i: j.mao.i, ...(j.mao.e && { e: j.mao.e }) },
  corpo: j.corpo && { i: j.corpo.i },
  cabeca: j.cabeca && { i: j.cabeca.i },
  pes: j.pes && { i: j.pes.i },
  mochila: !!j.mochila,
  morto: j.morto > 0 ? 1 : 0,
  dorme: !!j.dorme,
  on: j.on,
  vida: Math.ceil(j.vida),
  ...(vidaMaxDe(j) > GENTE.vida && { vidaMax: vidaMaxDe(j) }),
  combo: j.combo,
  rola: cent(j.rola),
  carga: cent(j.carga),
});
const bichoPublico = (b) => ({
  id: b.id,
  tipo: b.tipo,
  x: cent(b.x),
  z: cent(b.z),
  a: cent(b.a),
  // só quando há o que contar (a visita repõe o resto): do avesso, virando, golpe armado, altura do voo, a presa na garra e o que a
  // fome mostra no corpo
  ...(b.virou && { virou: true }),
  ...(b.vira > 0 && !b.virou && { vira: 1 }),
  ...(b.golpe && { golpe: 1 }),
  ...(b.alt > 0 && { alt: cent(b.alt) }),
  ...(b.garra && { garra: b.garra }),
  ...(b.est && { est: b.est }),
  // o morador da vila de duendes e a roupa dele
  ...(b.aldeao && { aldeao: b.aldeao }),
  ...(b.roupa && { roupa: b.roupa }),
  ...(b.veneno && { veneno: 1 }),
  // a criação: se é filhote, se tem o que tirar e se aceita comida
  ...(b.filhote && { filhote: 1 }),
  ...(b.da && !b.virou && { da: 1 }),
  ...(b.quer && !b.virou && { quer: 1 }),
});
const BASE = ['tipo', 'x', 'z', 'a'];
const privado = ({ chave, ...j }) => j;

export class Anfitriao {
  constructor(mundo, eu, { aoEvento = () => {}, aoPedir = (nome, ok) => ok(false), aviso = () => {}, aoMudar = () => {} } = {}) {
    Object.assign(this, { mundo, id: eu.id, aoEvento, aoPedir, aviso, aoMudar });
    this.visitas = new Set();
    this.acumulo = 0;
    this.envio = 0;
    this.pausado = false;
    this.lendo = false;
    this.sala = null;
    this.saindo = new Map();
  }
  get eu() {
    return this.mundo.jogadores[this.id];
  }
  get tempo() {
    return this.mundo.tempo;
  }
  get terreno() {
    return this.mundo.terreno;
  }
  get jogadores() {
    return this.mundo.presentes;
  }
  get bichos() {
    return [...this.mundo.bichos.values()];
  }
  get viajantes() {
    return viajantesNoMundo(this.mundo).map(viajantePublico);
  }
  get golens() {
    return golensNoMundo(this.mundo).map(golemPublico);
  }
  get tiros() {
    return this.mundo.tiros;
  }
  get pocas() {
    return this.mundo.pocas;
  }
  get bolinhas() {
    return this.mundo.bolinhas;
  }
  mandar(c) {
    if (this.pausado) return false;
    // com o mundo parado a espera entre um uso e outro não correria: cada pedido vale
    if (this.lendo) this.eu.recarga = 0;
    return this.mundo.comando(this.id, c);
  }
  // Sozinho, com o livro, o mapa ou um baú aberto, o mundo para, mas os pedidos continuam valendo. Com gente na sala, não.
  ler(sim) {
    this.lendo = sim && !this.visitas.size;
  }

  abrir(sala) {
    this.sala = sala;
    this.parar ??= pulsar(() => this.bater(), SINAL);
    sala.aoEntrar((l) => this.receber(l));
  }
  receber(link) {
    const v = { link, j: null, visto: new Map(), chunks: new Map(), ev: [], v: -1, conta: 0, desde: Date.now() };
    link.aoReceber((c) => this.#ouvir(v, c));
    link.aoCair(() => this.#caiu(v));
    v.prazo = setTimeout(() => {
      if (!v.j && !v.esperando) this.#recusar(v, 'demorou');
    }, 10000);
    v.prazo.unref?.();
  }
  #recusar(v, motivo) {
    v.fora = true;
    v.link.enviar({ t: 'nao', motivo });
    v.link.fechar();
    this.visitas.delete(v);
  }
  #ouvir(v, c) {
    if (v.fora || !c || typeof c !== 'object') return;
    if (v.j) {
      if (++v.conta > 90) return; // por segundo; o normal é perto de 25
      if (c.t === 'tchau') {
        this.#caiu(v, true);
        return;
      }
      // perdeu uma mensagem de peças: o registro inteiro vai de novo
      if (c.t === 'falta') return void v.chunks.delete(c.k);
      if (!this.pausado) this.mundo.comando(v.j.id, c);
      return;
    }
    if (c.t !== 'ola' || v.ola) return;
    v.ola = true;
    if (c.v !== VERSAO) return this.#recusar(v, 'versao');
    const chave = typeof c.chave === 'string' && c.chave.length >= 8 && c.chave.length <= 64 ? c.chave : null;
    if (!chave) return this.#recusar(v, 'versao');
    const nome = String(c.nome ?? '')
      .trim()
      .slice(0, 14);
    const conhecido = Object.values(this.mundo.jogadores).find((j) => j.chave === chave);
    if (this.#lotado(conhecido)) return this.#recusar(v, 'cheia');
    // mundo restaurado: o personagem ficou sem chave, e quem manda no mundo confirma de quem é
    const orfao =
      !conhecido &&
      Object.values(this.mundo.jogadores).find((j) => !j.chave && !j.dono && !j.on && j.nome.toLowerCase() === nome.toLowerCase());
    if (orfao) {
      v.esperando = true;
      this.aoPedir(orfao.nome, (sim) => {
        v.esperando = false;
        if (v.fora) return;
        if (sim && !orfao.chave) orfao.chave = chave;
        this.#entrou(v, { nome, cor: c.cor, skin: c.skin, chave });
      });
      return;
    }
    this.#entrou(v, { nome, cor: c.cor, skin: c.skin, chave });
  }
  #lotado(conhecido) {
    return (
      !conhecido?.on && (this.mundo.presentes.length >= GENTE.max || (!conhecido && Object.keys(this.mundo.jogadores).length >= GUARDADOS))
    );
  }
  #entrou(v, quem) {
    if (v.fora) return;
    if (this.#lotado(Object.values(this.mundo.jogadores).find((j) => j.chave === quem.chave))) {
      this.#recusar(v, 'cheia');
      return;
    }
    clearTimeout(v.prazo);
    for (const o of this.visitas) if (o.j?.chave === quem.chave) this.#recusar(o, 'outra-aba');
    const volta = Object.values(this.mundo.jogadores).some((j) => j.chave === quem.chave && j.on);
    v.j = this.mundo.entrar(quem);
    clearTimeout(this.saindo.get(v.j.id));
    this.saindo.delete(v.j.id);
    this.visitas.add(v);
    v.link.enviar({
      t: 'bem',
      id: v.j.id,
      semente: this.mundo.semente,
      gerador: this.terreno.versaoGerador,
      nome: this.mundo.nome,
      tempo: this.tempo,
      vetadas: [...this.terreno.vilas.vetadas], // mundo de antes das vilas: onde o visitante não as monta
      clima: this.terreno.climaFixo, // só no modo de teste
      eu: privado(v.j),
      pausa: this.pausado,
    });
    this.aoMudar();
    if (!volta) this.aviso(`${v.j.nome} entrou no mundo.`);
  }
  #caiu(v, foi = false) {
    if (v.fora) return;
    v.fora = true;
    clearTimeout(v.prazo);
    this.visitas.delete(v);
    this.aoMudar();
    if (!v.j) return;
    const { j } = v;
    const tirar = () => {
      this.saindo.delete(j.id);
      this.mundo.sair(j.id);
      this.aviso(`${j.nome} saiu do mundo.`);
    };
    if (foi) return tirar();
    const p = setTimeout(tirar, GENTE.some * 1000);
    p.unref?.();
    this.saindo.set(j.id, p);
  }

  // sinal de vida: não depende do quadro, que para com a aba escondida
  bater() {
    for (const v of this.visitas) v.link.enviar({ t: 'vivo' });
  }
  // avisa e solta as visitas; é o que dá tempo de fazer quando a aba está fechando
  despedir() {
    for (const v of this.visitas) {
      v.fora = true;
      v.link.enviar({ t: 'fim' });
      v.link.fechar();
    }
    this.visitas.clear();
  }
  pausar(sim) {
    if (this.pausado === sim) return;
    this.pausado = sim;
    for (const v of this.visitas) v.link.enviar({ t: 'pausa', s: sim });
  }
  atualizar(dt) {
    if (!this.pausado && !this.lendo) {
      this.acumulo = Math.min(0.3, this.acumulo + dt);
      while (this.acumulo >= PASSO) {
        this.mundo.passo();
        this.acumulo -= PASSO;
      }
    }
    const ev = this.mundo.eventos.splice(0);
    for (const e of ev) {
      this.aoEvento(e);
      for (const v of this.visitas) if (e.todos || e.j === v.j.id || Math.hypot(e.x - v.j.x, e.z - v.j.z) < VISTA) v.ev.push(e);
    }
    this.envio += dt;
    if (this.envio < ENVIO) return;
    this.envio %= ENVIO;
    this.segundo = (this.segundo ?? 0) + 1;
    for (const v of this.visitas) {
      if (this.segundo % 10 === 0) v.conta = 0;
      this.#mandarPara(v);
    }
  }
  #mandarPara(v) {
    if (v.link.cheia?.()) return; // conexão lenta: espera esvaziar; o próximo envio leva o que mudou
    const { j } = v;
    const px = Math.floor(j.x / CHUNK);
    let n = 0;
    // o andar da pessoa primeiro, e os outros do mesmo lugar: o chão de cima é o telhado de baixo
    for (const pz of andaresDoChunk(j.z)) for (let z = pz - VIVOS; z <= pz + VIVOS; z++) {
      for (let x = px - VIVOS; x <= px + VIVOS; x++) {
        const k = `${x},${z}`;
        const versao = this.terreno.mudancas.versao(k);
        const tem = v.chunks.get(k); // { versao, n }: o que a visita já recebeu, e quantas mensagens de peças depois do registro
        if (tem?.versao === versao) continue;
        const r = this.terreno.registros.get(k);
        if (!r) continue;
        if (++n > 9) continue; // o resto vai no próximo envio
        const so = tem && soOQueMudou(this.terreno, k, tem.versao);
        if (so) {
          v.chunks.set(k, { versao, n: tem.n + 1 });
          v.link.enviar({ t: 'p', k, n: tem.n + 1, ...so });
          continue;
        }
        v.chunks.set(k, { versao, n: 0 });
        const { bichos, rebanho, ...resto } = r;
        v.link.enviar({ t: 'c', k, r: resto });
      }
    }
    // o que saiu de perto é mandado de novo na volta, porque a visita não guarda
    for (const k of v.chunks.keys()) {
      const [x, z] = k.split(',').map(Number);
      if (longeDoChunk(x, z, j) > VIVOS) v.chunks.delete(k);
    }

    const m = { t: 'e', tempo: cent(this.tempo) };
    // as descidas do mundo inteiro, só quando mudam: a seta da visita precisa das que estão longe dela
    if (v.descidas !== this.terreno.descidas) m.d = v.descidas = this.terreno.descidas;
    const novos = new Map();
    const delta = (campo, lista) => {
      const muda = [];
      for (const o of lista) {
        const s = JSON.stringify(o);
        novos.set(o.id, s);
        if (v.visto.get(o.id) !== s) muda.push(o);
      }
      if (muda.length) m[campo] = muda;
    };
    delta('j', this.mundo.presentes.filter((o) => o !== j).map(pessoaPublica));
    this.#bichosPara(v, m, novos);
    delta('vj', this.viajantes.filter((o) => Math.hypot(o.x - j.x, o.z - j.z) < VISTA));
    delta('go', this.golens.filter((o) => Math.hypot(o.x - j.x, o.z - j.z) < VISTA));
    delta('bo', this.mundo.bolinhas.filter((o) => Math.hypot(o.x - j.x, o.z - j.z) < VISTA).map((o) => ({ id: o.id, n: o.n, x: cent(o.x), z: cent(o.z) })));
    const foram = [...v.visto.keys()].filter((id) => !novos.has(id));
    if (foram.length) m.f = foram;
    v.visto = novos;
    if (this.mundo.tiros.length || v.tinha)
      m.ti = this.mundo.tiros.map((t) => ({ id: t.id, tipo: t.tipo, x: cent(t.x), z: cent(t.z), vx: t.vx, vz: t.vz, ...((t.tipo === 'onda' || t.tipo === 'bumerangue') && { arma: t.arma }), ...(t.tipo === 'bumerangue' && { j: t.j }) }));
    if (this.mundo.pocas.length || v.tinha) m.po = this.mundo.pocas.map((p) => ({ id: p.id, x: cent(p.x), z: cent(p.z), t: cent(p.t), ...(p.tipo && { tipo: p.tipo, r: p.r }) }));
    v.tinha = this.mundo.tiros.length + this.mundo.pocas.length > 0;
    if (v.v !== j.v) {
      m.eu = privado(j);
      v.v = j.v;
    } else {
      m.q = {
        x: cent(j.x),
        z: cent(j.z),
        vida: cent(j.vida),
        fome: cent(j.fome),
        morto: cent(j.morto),
        escuro: cent(j.escuro),
        dorme: j.dorme,
        u: j.mao?.u,
        combo: j.combo,
        rola: cent(j.rola),
        carga: cent(j.carga),
        linha: j.linha,
        estamina: cent(j.estamina),
        cansado: j.cansado,
        esfria: cent(j.esfria),
        pontos: j.pontos,
      };
      if (j.corrige !== v.corrige) m.q.corrige = j.corrige;
    }
    v.corrige = j.corrige;
    if (v.ev.length) m.ev = v.ev.splice(0, 60);
    v.link.enviar(m);
  }
  // do bicho que a visita já conhece, só vai o que mudou em BASE; ela completa com o que tinha
  #bichosPara(v, m, novos) {
    const muda = [];
    for (const b of this.bichos) {
      const longe = Math.hypot(b.x - v.j.x, b.z - v.j.z);
      if (b.sumido || longe >= VISTA) continue;
      const antes = v.visto.get(b.id);
      if (antes && longe > PERTINHO && this.segundo % 2) {
        novos.set(b.id, antes);
        continue;
      }
      const o = bichoPublico(b);
      const s = JSON.stringify(o);
      if (antes?.s === s) {
        novos.set(b.id, antes);
        continue;
      }
      novos.set(b.id, { s, o });
      const vai = { ...o };
      if (antes) for (const k of BASE) if (antes.o[k] === o[k]) delete vai[k];
      muda.push(vai);
    }
    if (muda.length) m.b = muda;
  }
  fechar() {
    this.despedir();
    this.parar?.();
    this.parar = null;
    for (const p of this.saindo.values()) clearTimeout(p);
    this.sala?.fechar();
    this.sala = null;
  }
}
