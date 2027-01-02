// O lado de quem criou o mundo: simula, aceita visitas e manda para cada uma só o que mudou perto dela.
import { andaresDoChunk, longeDoChunk } from '../../nucleo/andares.js';
import { PASSO, CHUNK, VIVOS, GENTE } from '../../nucleo/dados/regras.js';
import { viajantePublico, viajantesNoMundo } from '../../nucleo/viajantes.js';
import { golemPublico } from '../../nucleo/golem.js';
import { cidadePublica } from '../../nucleo/cidade/resumo.js';
import { missoesPublicas } from '../../nucleo/missoes/missoes.js';
import { golensNoMundo } from '../../nucleo/lado.js';
import { lugarDoPontinho, pontinhosNoMundo } from '../../nucleo/pontinhos/publico.js';
import { faixaDe } from '../../nucleo/fama.js';
import { vidaMaxDe } from '../../nucleo/nivel.js';
import { soOQueMudou } from './pecas.js';
import { pulsar } from './pulso.js';

export const VERSAO = 38;
const SINAL = 2000; // de quanto em quanto se diz à visita que o dono continua aqui, mesmo pausado
const ENVIO = 0.1;
const VISTA = 46;
const PERTINHO = 24; // o bicho mais longe que isto vai na metade das vezes
const GUARDADOS = 60; // personagens que um mundo lembra
const cent = (v) => Math.round(v * 100) / 100;

// o que quase nunca muda vai uma vez para cada visita, e de novo só se mudar; ela completa com o que já tinha
const deSempre = (j) => ({ nome: j.nome, cor: j.cor, skin: j.skin });
const pessoaPublica = (j) => ({
  id: j.id,
  x: cent(j.x),
  z: cent(j.z),
  a: cent(j.a),
  mao: j.mao && { i: j.mao.i, ...(j.mao.e && { e: j.mao.e }) },
  ...(j.esquerda && { esquerda: { i: j.esquerda.i, ...(j.esquerda.e && { e: j.esquerda.e }) } }),
  corpo: j.corpo && { i: j.corpo.i },
  cabeca: j.cabeca && { i: j.cabeca.i },
  pes: j.pes && { i: j.pes.i },
  capa: j.capa && { i: j.capa.i },
  mochila: j.mochila && { i: j.mochila.i },
  morto: j.morto > 0 ? 1 : 0,
  dorme: !!j.dorme,
  on: j.on,
  // da fama dos outros só vai a faixa, e só quando não é a de todo mundo
  ...(faixaDe(j).id !== 'desconhecido' && { faixa: faixaDe(j).id }),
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
  ...(b.estados && { estados: b.estados }),
  // a criação: se é filhote, se tem o que tirar e se aceita comida
  ...(b.filhote && { filhote: 1 }),
  ...(b.da && !b.virou && { da: 1 }),
  ...(b.quer && !b.virou && { quer: 1 }),
});
const BASE = ['tipo', 'x', 'z', 'a'];
const PASSO_DE_GENTE = new Set(['id', 'x', 'z', 'a']); // o que muda a cada passo do viajante, e vai à parte, sem o nome do campo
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
  // a cidade de quem joga, como a tela a mostra; null se não há
  get cidade() {
    return cidadePublica(this.mundo);
  }
  // as missões da sala e a relação com as facções; o mesmo objeto enquanto nada muda
  get missoes() {
    return missoesPublicas(this.mundo);
  }
  get golens() {
    return golensNoMundo(this.mundo).map(golemPublico);
  }
  get pontinhos() {
    return pontinhosNoMundo(this.mundo);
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
    const v = { link, j: null, visto: new Map(), fixo: new Map(), chunks: new Map(), ev: [], v: -1, vn: 0, conta: 0, desde: Date.now() };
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
      // perdeu uma mensagem de peças ou de viajantes: o registro inteiro vai de novo
      if (c.t === 'falta') return void (c.k === 'vj' ? ((v.vn = 0), (v.ci = undefined), (v.mi = undefined), v.fixo.clear()) : v.chunks.delete(c.k));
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
    const gente = this.visitas.size ? this.viajantes.map((o) => ({ o, s: JSON.stringify(o) })) : [];
    this.andam = this.visitas.size ? this.pontinhos.map((o) => ({ o, ...lugarDoPontinho(o, this.tempo) })) : [];
    for (const v of this.visitas) {
      if (this.segundo % 10 === 0) v.conta = 0;
      this.#mandarPara(v, gente);
    }
  }
  #mandarPara(v, gente) {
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
    this.#cidadePara(v, m);
    const { missoes } = this;
    if (v.mi !== missoes) m.mi = v.mi = missoes; // inteiras, e só quando mudam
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
    this.#pessoasPara(v, m, novos);
    this.#bichosPara(v, m, novos);
    this.#viajantesPara(v, gente, m, novos);
    delta('go', this.golens.filter((o) => Math.hypot(o.x - j.x, o.z - j.z) < VISTA));
    // uma mensagem por viagem: a rota, a saída, a chegada e a carga. Quem anima é a tela da visita
    delta('pt', this.andam.filter((q) => Math.hypot(q.x - j.x, q.z - j.z) < VISTA).map((q) => q.o));
    delta('bo', this.mundo.bolinhas.filter((o) => Math.hypot(o.x - j.x, o.z - j.z) < VISTA).map((o) => ({ id: o.id, n: o.n, x: cent(o.x), z: cent(o.z) })));
    const foram = [...v.visto.keys()].filter((id) => !novos.has(id));
    if (foram.length) m.f = foram;
    for (const id of foram) v.fixo.delete(id);
    v.visto = novos;
    if (this.mundo.tiros.length || v.tinha)
      m.ti = this.mundo.tiros.map((t) => ({ id: t.id, tipo: t.tipo, x: cent(t.x), z: cent(t.z), vx: t.vx, vz: t.vz, ...(['onda', 'bumerangue', 'lancada', 'centelha', 'orbe', 'estrela'].includes(t.tipo) && { arma: t.arma }), ...(['bumerangue', 'lancada'].includes(t.tipo) && { j: t.j, ...(t.esq && { esq: 1 }) }), ...(['chuva', 'orbe', 'estrela'].includes(t.tipo) && { r: cent(t.r) }) }));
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
        ...(j.esquerda?.u !== undefined && { ue: j.esquerda.u }),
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
  // a cidade vai inteira, só quando muda: `ci`, ou null quando deixa de existir. Mundo sem cidade não manda nada
  #cidadePara(v, m) {
    const c = this.cidade;
    if (v.cidade === c && v.ci !== undefined) return; // o mesmo retrato de antes
    v.cidade = c;
    const s = JSON.stringify(c);
    if (v.ci === s || (v.ci === undefined && !c)) return;
    v.ci = s;
    m.ci = c;
  }
  #pessoasPara(v, m, novos) {
    const muda = [];
    for (const o of this.mundo.presentes) {
      if (o === v.j) continue;
      const p = pessoaPublica(o);
      const s = JSON.stringify(p);
      const sempre = deSempre(o);
      const f = JSON.stringify(sempre);
      novos.set(o.id, s);
      if (v.fixo.get(o.id) !== f) muda.push({ ...p, ...sempre });
      else if (v.visto.get(o.id) !== s) muda.push(p);
      v.fixo.set(o.id, f);
    }
    if (muda.length) m.j = muda;
  }
  // O viajante vai inteiro uma vez, em `vj`. Depois, em `vm`, só o que mudou: [id, x, z, a, { campos que mudaram }, [os que sumiram]].
  // Os três números são quanto andou e virou desde o último envio, em centésimos; os dois últimos lugares só vão quando há o que dizer.
  // `vn` conta essas mensagens: se pular uma, a visita pede `falta` e tudo recomeça do 1.
  #viajantesPara(v, gente, m, novos) {
    const doZero = v.vn === 0;
    const vj = [];
    const vm = [];
    let some = 0;
    for (const { o, s } of gente) {
      const longe = Math.hypot(o.x - v.j.x, o.z - v.j.z);
      if (longe >= VISTA) continue;
      const antes = doZero ? null : v.visto.get(o.id);
      if (antes) some--;
      if (antes && (antes.s === s || (longe > PERTINHO && this.segundo % 2))) {
        novos.set(o.id, antes);
        continue;
      }
      novos.set(o.id, { s, o, gente: true });
      if (!antes) {
        vj.push(o);
        continue;
      }
      const muda = Object.fromEntries(Object.entries(o).filter(([k, valor]) => !PASSO_DE_GENTE.has(k) && JSON.stringify(valor) !== JSON.stringify(antes.o[k])));
      const sai = Object.keys(antes.o).filter((k) => !(k in o) || o[k] === undefined && antes.o[k] !== undefined);
      const andou = (c) => Math.round((o[c] - antes.o[c]) * 100);
      const vai = [o.id, andou('x'), andou('z'), andou('a')];
      if (sai.length || Object.keys(muda).length) vai.push(muda);
      if (sai.length) vai.push(sai);
      vm.push(vai);
    }
    for (const q of v.visto.values()) if (q.gente) some++;
    if (!doZero && !vj.length && !vm.length && !some) return;
    m.vn = ++v.vn;
    if (vj.length) m.vj = vj;
    if (vm.length) m.vm = vm;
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
