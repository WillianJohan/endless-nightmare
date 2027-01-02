// Quem se acha no caminho: surge fora da vista, atravessa o mapa, conversa, briga e, se quiser, vem junto. Golpe, dano, luz,
// linha de visão e movimento são os mesmos dos outros; aqui só mora o que cada um decide.
import { CHUNK, DIA, GENTE, PASSO, CORPO_FOLGA, diaDe, ehNoite, faseDe } from './dados/regras.js';
import { ITENS, PECAS } from './dados/itens.js';
import { BICHOS, manso } from './dados/bichos.js';
import { AMIZADE, ESTOQUE, FALAS, FALAS_DE_AMIGO, OFERTAS, PROPRIAS, SAQUE, TROCAS, VIAJANTE as V } from './dados/viajantes.js';
import { ARMA_FORTE, TIPOS } from './dados/gente.js';
import { falasDaVez } from './dados/conversas.js';
import { LENTO } from './dados/combate.js';
import { medidas } from './terreno.js';
import { camadaDe } from './andares.js';
import { naCaverna } from './cavernas.js';
import { novo } from './bolsa.js';
import { comTom, sortearPessoa } from './pessoa.js';
import { ferirBicho, raioDoAlvo } from './golpes.js';
import { estilhacar, maisDano, marcado, quebrarGelo } from './elementos.js';
import { bencaoDe } from './dons.js';
import { ESTILHACO } from './dados/elementos.js';
import { soltarBolinhas } from './nivel.js';
import { CACA } from './dados/nivel.js';
import { afastar, brigou, contra, ehAmigo, estranhos, lesar, magoar, nascer, voltarAmigos } from './amizade.js';
import { vidaPropria } from './vidaPropria.js';
import { agrediu, culpado, golensNoMundo } from './lado.js';
import { apanhouNaVila, morreuNaVila, viverNaVila } from './vilas/moradores.js';
import { lembrarSuspeito } from './vilas/denuncia.js';
import { fichaDe } from './vilas/ficha.js';
import { apanhouNaCidade, recolher, viverNaCidade } from './cidade/gente.js';
import { apanhouNoBando, viverNoBando } from './cidade/bando.js';
import { noChao } from './cidade/caido.js';
import { aparar } from './cidade/vestir.js';
import { marcarAutor } from './derrotas.js';
import { atende } from './vilas/oficios.js';
import { bateuEmPaz } from './sistemas/fama.js';
import { correrParaAvisar, ehMalfeitor, ehTemido } from './fama.js';
import { DA_TESTEMUNHA } from './dados/fama.js';
import { PROCURADO, TRATO } from './dados/missoes.js';
import { relacaoCom } from './faccoes.js';
import { cairVampiro, deNoite, retratoDoVampiro, vampiroApanhou } from './vampiro.js';
import { abordar, assalta, cobrando, intencaoDaVez, intencaoPadrao, propoe, quemVem } from './intencao.js';

export const longe = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export const rumo = (de, para) => Math.atan2(para.z - de.z, para.x - de.x);
export const um = (m, lista) => lista[Math.floor(m.sorte() * lista.length)];
export const entre = (m, [de, ate]) => de + m.sorte() * (ate - de);
export const maisPerto = (v, lista, ate) => {
  let achou = null;
  for (const o of lista) {
    const d = longe(v, o);
    if (d < ate) [ate, achou] = [d, o];
  }
  return achou;
};

export const donoPresente = (m, v) => !v.dono || !!m.jogadores[v.dono]?.on;
// os que estão no mundo agora: o aliado de quem saiu espera fora dele
export const viajantesNoMundo = (m) => (m.viajantes?.size ? [...m.viajantes.values()].filter((v) => donoPresente(m, v)) : []);
export const aliadosDe = (m, id) => [...m.viajantes.values()].filter((v) => v.dono === id);

// o que ele tem para trocar: quem tem trocas só do tipo dele traz `PROPRIAS` dessas, e o resto das comuns
export function ofertas(m, tipo) {
  const tira = (lista) => lista.splice(Math.floor(m.sorte() * lista.length), 1)[0];
  const quais = (serve) => TROCAS.flatMap((t, k) => (serve(t) ? [k] : []));
  const dele = quais((t) => t.de?.includes(tipo));
  const comuns = quais((t) => !t.de);
  const proprias = dele.length ? Array.from({ length: PROPRIAS }, () => [tira(dele), 1]) : [];
  return [...proprias, ...Array.from({ length: OFERTAS - proprias.length }, () => [tira(comuns), Math.round(entre(m, ESTOQUE))])];
}
// `intencao` é o que ele quer desta vez (dados/intencoes.js); sem dizer, a primeira do tipo
export function criarViajante(m, tipo, x, z, destino = { x, z }, intencao) {
  const humor = Object.hasOwn(TIPOS, tipo) ? tipo : 'amigo';
  const { armas, fortes } = TIPOS[humor];
  const quer = intencao === undefined ? intencaoPadrao(humor) : intencao;
  const id = `v${m.prox++}`;
  const v = nascer({
    id,
    ...sortearPessoa(humor, `${m.semente}|${id}`),
    humor,
    intencao: quer,
    arma: um(m, fortes && diaDe(m.tempo) >= ARMA_FORTE ? fortes : armas),
    x,
    z,
    a: rumo({ x, z }, destino),
    vida: V.vida[humor],
    destino,
    ofertas: humor === 'amigo' || quer === 'negocio' || quer === 'cilada' ? ofertas(m, humor) : [],
    fala: Math.floor(m.sorte() * FALAS.amigo.length),
    ...(quer === 'assalto' && { malfeitor: true }),
  });
  const diz = falasDaVez(humor, quer);
  v.fala = diz[v.fala % diz.length];
  m.viajantes.set(v.id, v);
  return v;
}

// dá para falar com ele agora? O bandido ouve até no meio do assalto, mas só uma vez: insistir de mãos vazias não adianta
const ouve = (v) => v.missao ? false : v.bando ? !!v.cobra : v.caido ? false : v.vila || v.mora ? !v.foge && v.faz?.t !== 'descansar' : (v.hostil ? assalta(v) && !v.ouviu && !v.briga : !v.foge);
// o retrato que a vista e a rede levam
export const viajantePublico = (v) => ({
  id: v.id,
  humor: v.humor,
  // `tom`: o que se nota em quem chega de noite; passa quando vira amigo de alguém
  skin: v.tom && !v.amigos.length ? comTom(v.skin, v.tom) : v.skin,
  ...(!v.mora && { nome: v.nome }),
  x: Math.round(v.x * 100) / 100,
  z: Math.round(v.z * 100) / 100,
  a: Math.round(v.a * 100) / 100,
  vida: Math.ceil((v.vida / V.vida[v.humor]) * 100),
  arma: v.desarmado ? null : v.arma,
  hostil: v.hostil,
  golpe: v.golpe ? 1 : 0,
  dono: v.dono,
  fala: v.fala,
  amigos: [...v.amigos],
  bravo: [...Object.keys(v.bravo), ...v.rompeu],
  ouve: ouve(v),
  ...(v.briga && { briga: v.briga }),
  // gente de vila: de qual ficha, o que é nela, com quem briga e quem deve à vila
  ...(v.vila && { vila: fichaDe(v.vila).id, lugar: v.lugar, papel: v.papel, ...(v.hostil && { contra: v.alvo }), ...(v.deve && { deve: { ...v.deve } }) }),
  // quem mora na cidade de quem joga. Nome, tendências e trabalho não vêm aqui: estão na cidade, pelo mesmo id
  ...(v.mora && { mora: 1, ...(v.faz?.leito && { leito: v.faz.leito }), ...(v.carrega && { carrega: v.carrega }), ...(v.usa && ['oficio', 'fora'].includes(v.faz?.t) && { usa: v.usa }), ...(v.caido && { caido: Math.round(v.caido) }) }),
  // quem veio atacar a cidade, e quem manda neles
  ...(v.bando && { bando: 1, ...(v.chefe && { chefe: 1 }) }),
  // quem uma missão pôs no mundo (./missoes/gente.js): o procurado ou quem se escolta
  ...(v.missao && { missao: v.procurado ? 'procurado' : 'escolta' }),
  // quem presta serviço na cidade: o ofício, em qual delas e se está no balcão
  ...(v.oficio && { oficio: v.oficio, daVila: v.vila, ...(atende(v) && { atende: 1 }) }),
  // a conta que ele está cobrando, e de quem. A intenção mesmo não sai daqui
  ...(v.cobra && { cobra: { ...v.cobra } }),
  // viu o que alguém fez e corre para contar: quem foi, e até quando dá para calá-lo
  ...(v.avisa && { avisa: { ...v.avisa } }),
  ...(v.indo && { indo: 1 }),
  // o morador faz o gesto do golpe enquanto ajuda ou explora: sem isto, o rótulo dele piscaria a cada gesto
  ...(v.faz && (!v.golpe || v.mora) && { faz: v.faz.t }),
  ...(v.estados && { estados: v.estados }),
  ofertas: v.ofertas.map((o) => [...o]),
  // só depois que ele se mostra; antes, nada aqui o entrega
  ...(v.vampiro && retratoDoVampiro(v)),
});

// ---- apanhar
export function hostilizar(v, quem) {
  Object.assign(v, { hostil: true, foge: false, ameaca: 0, tregua: 0, cobra: null });
  if (propoe(v)) v.intencao = null;
  if (!v.amigos.length) v.ofertas = [];
  if (quem) v.alvo = quem.id;
  brigou(v, quem);
}
// o golpe de gente nunca pega no aliado. No amigo solto e no morador da cidade de quem joga, só não pega no meio de uma luta: em paz, quem bate
// neles quis bater
export const protegido = (m, v) =>
  !!v.dono ||
  ((!!v.mora || (v.amigos.length > 0 && !v.hostil)) && emLuta(m, v));
const emLuta = (m, v) =>
  ([...m.bichos.values()].some((b) => !b.sumido && !b.morreu && !manso(b) && longe(b, v) < (b.virou || b.bravo > 0 ? 9 : 3)) ||
    viajantesNoMundo(m).some((o) => o.hostil && longe(o, v) < 10));
// quem foi mexido demais parte para cima ou corre
export function revidar(m, v, quem) {
  if (m.sorte() < 0.5) {
    hostilizar(v, quem);
    m.evento('ameacou', v.x, v.z, { v: v.id, n: Math.floor(m.sorte() * FALAS.revide.length), revide: true });
  } else {
    v.foge = true;
    brigou(v, quem);
  }
}
// `quem` é uma pessoa, um viajante, um golem ou null (bicho)
export function ferirViajante(m, v, dano, quem, { nivel = 0, empurra = 0, a, magia } = {}) {
  if (v.vida <= 0 || v.caido || !donoPresente(m, v)) return;
  if (v.vampiro) vampiroApanhou(m, v, quem);
  const pessoa = quem && !quem.viajante && !quem.golem;
  if (pessoa) {
    quem.paz = 0;
    if (protegido(m, v)) return;
    // dentro de uma vila, quem bate em gente de paz se vê com o golem; quem só revida continua sendo a vítima
    const vila = v.mora ? null : v.vila ?? ((!v.hostil && !(v.ameaca > 0)) || v.vitima === quem.id ? m.terreno.vilaEm(v.x, v.z)?.id : null);
    if (vila) {
      v.vitima = quem.id;
      agrediu(m, vila, quem);
    }
    v.deGente = true;
    if (!v.vampiro) bateuEmPaz(m, v, quem, !v.hostil && !(v.ameaca > 0) && !v.cobra && !ehMalfeitor(v));
    v.bateu = { j: quem.id, em: m.tempo };
  }
  v.porPessoa = !!pessoa;
  // só o golpe que acerta gasta a armadura do soldado; e ele ainda aguenta mais que os outros
  const inteiro = (aparar(m, v, dano) / (v.casca ?? 1)) * maisDano(m, v);
  const quebrou = quebrarGelo(m, v, { nivel, magia }, quem);
  dano = inteiro * (quebrou ? ESTILHACO.dano : 1);
  marcarAutor(m, v, quem);
  // pancada de amigo dói e deixa bravo, mas não derruba; insistindo, vira briga de verdade
  const amigo = pessoa && !contra(v, quem.id);
  v.vida = amigo ? Math.max(1, v.vida - dano) : v.vida - dano;
  m.evento('acertou', v.x, v.z, { b: v.id, n: Math.round(dano), j: quem?.id, forte: nivel > 0 });
  if (quebrou) estilhacar(m, v, inteiro, quem);
  if (v.vida <= 0) return cair(m, v);
  if (empurra && a !== undefined) v.emp = { x: (Math.cos(a) * empurra) / 0.15, z: (Math.sin(a) * empurra) / 0.15, t: 0.15 };
  if (nivel > 0 && !(v.imune > 0)) {
    v.atordoado = nivel === 2 ? 0.7 : 0.3;
    v.imune = v.atordoado + 2;
    v.golpe = null;
  }
  if (v.bando) return apanhouNoBando(m, v, quem);
  if (v.vila) return apanhouNaVila(m, v, quem);
  if (v.mora) {
    if (amigo && magoar(m, v, quem)) v.briga = null; // morador não parte para cima de ninguém da casa
    return apanhouNaCidade(m, v, quem);
  }
  if (amigo) {
    if (!magoar(m, v, quem)) return;
    Object.assign(v, { dono: null, indo: false, faz: null, casa: { x: v.x, z: v.z }, ficaAte: m.tempo + entre(m, AMIZADE.fica) });
    hostilizar(v, quem);
    m.evento('ameacou', v.x, v.z, { v: v.id, n: Math.floor(m.sorte() * FALAS.revide.length), revide: true });
  }
  else if (quem && !v.dono) {
    if (v.hostil) v.alvo = quem.id;
    else if (TIPOS[v.humor].jeito === 'arisco') revidar(m, v, quem);
    else if (pessoa || assalta(v)) hostilizar(v, quem);
  }
  if (v.hostil && v.fugiu === undefined && v.vida < V.vida[v.humor] * V.foge.vida) {
    v.fugiu = m.sorte() < V.foge.chance;
    if (v.fugiu) Object.assign(v, { foge: true, hostil: false, golpe: null });
  }
}
export function cair(m, v) {
  if (v.vampiro) return cairVampiro(m, v);
  const { id, humor, dono, amigos } = v;
  if (v.mora) {
    // não larga nada: espera ajuda no chão (cidade/caido.js) ou, se ninguém da sala está por perto, volta para a cidade e fica de cama
    m.derrotou(v, 'golpe', false);
    if (!v.visita && noChao(m, v)) return;
    m.evento('caiuViajante', v.x, v.z, { v: id, humor, dono, mora: 1 });
    return recolher(m, v, true);
  }
  m.derrotou(v, 'golpe', !amigos.length || !!v.briga);
  if (v.vila) morreuNaVila(m, v);
  if (amigos.length && !v.briga) {
    // caiu ajudando ou na vida dele: vai se tratar e reaparece. Morto na briga com o amigo, não volta
    v.dono = null;
    afastar(m, v, AMIZADE.tratar);
    m.evento('caiuViajante', v.x, v.z, { v: id, humor, dono, amigos: [...amigos] });
    return;
  }
  // só rende quem assaltava ou armou cilada: derrubar quem estava em paz não vale a pena
  const mau = v.malfeitor || assalta(v);
  const larga = mau ? [um(m, SAQUE.bandido), um(m, SAQUE.bandido)] : SAQUE.outros;
  for (const [i, n] of larga) m.largar(novo(i, n), v.x, v.z, 0.8);
  if (v.levou) m.largar(v.levou, v.x, v.z, 0.4);
  if (mau) {
    if (!TIPOS[humor].segura) {
      const arma = novo(v.arma);
      arma.u = Math.ceil(arma.u * (0.3 + m.sorte() * 0.4));
      m.largar(arma, v.x, v.z, 0.5);
    }
    if (v.deGente) soltarBolinhas(m, CACA.bandido, v.x, v.z);
  }
  m.viajantes.delete(id);
  m.evento('caiuViajante', v.x, v.z, { v: id, humor, dono, ...(amigos.length && { amigos: [...amigos], morreu: 1 }) });
}

// ---- andar
// um passo no rumo; devolve se saiu do lugar
export function andar(m, v, ang, vel) {
  if (v.lento > m.tempo) vel *= LENTO;
  const { x, z } = v;
  const meio = v.dono || m.terreno.naAgua(x, z) ? 'nada' : 'terra';
  m.terreno.mover(v, Math.cos(ang) * vel * PASSO, Math.sin(ang) * vel * PASSO, V.raio, m.tempo, meio);
  v.a = ang;
  return Math.hypot(v.x - x, v.z - z) > vel * PASSO * 0.3;
}
// vai na direção e, se travar, contorna por um lado durante um tempo
export function ir(m, v, x, z, vel) {
  if (v.desvia > 0) v.desvia -= PASSO;
  if (andar(m, v, rumo(v, { x, z }) + (v.desvia > 0 ? v.lado * 1.3 : 0), vel)) {
    v.preso = Math.max(0, (v.preso ?? 0) - PASSO * 0.5);
    return;
  }
  v.preso = (v.preso ?? 0) + PASSO;
  v.lado = v.desvia > 0 ? -v.lado : m.sorte() < 0.5 ? 1 : -1;
  v.desvia = 0.7;
}
export const olhar = (v, o) => {
  v.a = rumo(v, o);
};
// deixa o mundo; o amigo e o inimigo jurado de alguém só se afastam, para reaparecer depois
function deixar(m, v) {
  if (v.mora) return recolher(m, v);
  if (v.amigos.length || v.jurado) return afastar(m, v);
  lembrarSuspeito(m, v);
  m.viajantes.delete(v.id);
}
// deixa o mundo quando ninguém mais vê
export function partir(m, v, gente) {
  const j = maisPerto(v, gente, Infinity);
  if (!j || longe(v, j) > 30) return deixar(m, v);
  v.partindo = (v.partindo ?? 0) + PASSO;
  // seguido por muito tempo, some no escuro
  if (v.partindo > 30 && longe(v, j) > 14 && !m.terreno.luzForte(v.x, v.z, m.tempo)) return deixar(m, v);
  ir(m, v, v.x * 2 - j.x, v.z * 2 - j.z, V.vel.passeio);
}

// ---- o golpe: a arma dá o alcance e o dano, e a `luta` do tipo, o ritmo e o estilo (dados/gente.js)
const fichaArma = (v) => ITENS[v.arma].mao;
const lutaDe = (v) => TIPOS[v.humor].luta ?? {};
function regraDe(v) {
  const { prepara, ritmo, dano } = V.golpe[v.hostil ? 'bandido' : 'aliado'];
  const { tempo = 1, forca = 1 } = lutaDe(v);
  return { prepara: prepara * tempo, ritmo: ritmo * tempo, dano: dano * forca * (v.forca ?? 1) };
}
const alcance = (v) => lutaDe(v).magia?.longe ?? fichaArma(v).alcance;
const RODA = { cada: 3, prepara: 1.4, alcance: 0.3 }; // o golpe em toda a volta
const SEGUNDO = 0.6; // o preparo do segundo golpe da sequência, diante do primeiro
// começa o golpe, com o aviso no chão: um arco à frente, a volta inteira ou, na magia, um círculo onde o alvo está
function preparar(m, v, alvo, segundo = false) {
  const { estilo, magia } = lutaDe(v);
  const roda = estilo === 'roda' && (v.golpes = (v.golpes ?? 0) + 1) % RODA.cada === 0;
  olhar(v, alvo);
  v.golpe = { t: regraDe(v).prepara * (roda ? RODA.prepara : segundo ? SEGUNDO : 1), a: v.a, alvo: alvo.id, roda, segundo };
  const onde = magia ? { x: alvo.x, z: alvo.z } : v;
  if (magia) Object.assign(v.golpe, onde);
  const raio = magia ? magia.raio : alcance(v) + (roda ? RODA.alcance : 0);
  m.evento('avisa', onde.x, onde.z, { v: v.id, em: v.golpe.t, a: v.a, raio, alvo: alvo.id, ...((roda || magia) && { volta: 1 }) });
}
const afastarDe = (m, v, o, vel) => ir(m, v, v.x * 2 - o.x, v.z * 2 - o.z, vel);
export function brigar(m, v, alvo, vel) {
  const d = longe(v, alvo);
  // bateu e sai, ou o mago com alguém em cima: abre distância enquanto a espera corre
  if (v.recua > 0) {
    v.recua -= PASSO;
    return afastarDe(m, v, alvo, vel);
  }
  if (v.espera > 0 && d < (lutaDe(v).magia?.perto ?? 0)) return afastarDe(m, v, alvo, V.vel.passeio);
  if (d > alcance(v) * 0.85 || !m.terreno.ve(v, alvo, m.tempo)) return ir(m, v, alvo.x, alvo.z, vel);
  olhar(v, alvo);
  if (v.espera > 0) return;
  preparar(m, v, alvo);
}
const alguem = (m, id) => {
  const o = m.jogadores[id] ?? m.viajantes.get(id) ?? m.bichos.get(id);
  return o && !o.morto && !o.morreu && !o.sumido ? o : null;
};
function golpear(m, v) {
  const g = v.golpe;
  if ((g.t -= PASSO) > 0) return;
  const regra = regraDe(v);
  const arma = fichaArma(v);
  const { estilo, magia } = lutaDe(v);
  v.golpe = null;
  v.espera = regra.ritmo;
  if (estilo === 'recua') v.recua = 0.6;
  m.evento('brandiu', v.x, v.z, { v: v.id, a: g.a, arma: TIPOS[v.humor].segura ?? v.arma, ...(g.roda && { roda: alcance(v) + RODA.alcance }) });
  if (magia) m.evento('estourouFeitico', g.x, g.z, { v: v.id, r: magia.raio });
  const pega = (o, raio) => {
    if (magia) return longe(g, o) <= magia.raio + raio && m.terreno.ve(g, o, m.tempo);
    const d = longe(v, o);
    if (d > alcance(v) + raio + (g.roda ? RODA.alcance : 0)) return false;
    return (g.roda || Math.cos(rumo(v, o) - g.a) > 0.3 || d < 0.7) && m.terreno.ve(v, o, m.tempo);
  };
  const dano = (magia ? magia.dano : arma.dano) * regra.dano * bencaoDe(m, v);
  if (v.hostil) {
    const pegos = inimigos(m, v).filter((o) => pega(o, 0.35));
    // o golpe comum pega um só
    for (const o of magia || g.roda ? pegos : pegos.slice(0, 1)) m.ferir(o, dano, v.vila ? 'vila' : TIPOS[v.humor].jeito === 'assalta' ? 'bandido' : 'viajante', false, v);
  } else {
    const golpe = { empurra: arma.empurra, a: g.a };
    for (const b of [...m.bichos.values()]) if (!b.sumido && !b.morreu && pega(b, raioDoAlvo(b))) ferirBicho(m, b, dano, v, golpe);
    for (const o of viajantesNoMundo(m)) if (o !== v && inimigoDe(m, v, o) && pega(o, 0.3)) ferirViajante(m, o, dano, v, golpe);
  }
  // a sequência: vira para o alvo e emenda o segundo, com aviso mais curto
  const outro = estilo === 'sequencia' && !g.segundo && alguem(m, g.alvo);
  if (outro && longe(v, outro) < alcance(v) + 0.8) preparar(m, v, outro, true);
}

// ---- cada jeito de viver
const alvoDe = (m, v, id) => (v.vila ? culpado(m, v.vila, id) : contra(v, id));
// `o`, que está brigando, é inimigo de `v`? O morador que persegue um culpado não é, a não ser do próprio e de quem anda com ele
const inimigoDe = (m, v, o, dono = v.dono) => o.hostil && (!o.vila || (!v.vila && !!dono && culpado(m, o.vila, dono)));
// em quem o hostil bate: nunca num amigo, a não ser o que insistiu em bater nele, nem em quem anda com ele
// gente de vila só bate em quem a vila persegue
export const inimigos = (m, v) => [
  ...m.vivos.filter((j) => alvoDe(m, v, j.id) && !j.dorme && !(j.paz > 0)),
  ...viajantesNoMundo(m).filter((o) => o !== v && ((o.dono && alvoDe(m, v, o.dono)) || ((o.mora || (o.vila && !v.vila)) && !o.caido && (o.alvo === v.id || (!!v.bando && o.mora && !o.visita && !o.abrigado))))),
  ...golensNoMundo(m).filter((g) => g.alvo === v.id), // o golem que veio para cima dele
];
// o que ameaça o aliado ou o dono
export function ameacas(m, v, dono) {
  const lista = viajantesNoMundo(m).filter((o) => inimigoDe(m, v, o, dono.id) && longe(o, dono) < 10);
  for (const b of m.bichos.values()) {
    if (b.sumido || b.morreu || b.recua > 0 || longe(b, dono) > 9) continue;
    if (b.virou || (b.bravo > 0 && (b.alvo === dono.id || b.alvo === v.id) && BICHOS[b.tipo].dia.dano)) lista.push(b);
  }
  return lista.filter((o) => m.terreno.ve(v, o, m.tempo));
}
// onde passar a noite: a fogueira acesa mais perto e, sem nenhuma, qualquer outra luz forte (lampião, farol, cristal)
export function fogoPerto(m, v, ate) {
  const fogos = [];
  const outras = [];
  for (const p of m.terreno.luzes.values()) {
    if (!m.terreno.acesa(p, m.tempo)) continue;
    const d = medidas(p);
    (PECAS[p.tipo].cozinha ? fogos : outras).push({ x: p.x + d.w / 2, z: p.z + d.h / 2 });
  }
  return maisPerto(v, fogos, ate) ?? maisPerto(v, outras, ate);
}
const FILEIRA = 0.8;
function companheiro(m, v) {
  const dono = m.jogadores[v.dono];
  if (m.tempo >= v.ate) return soltar(m, v, true);
  // com o dono caído, só se defende onde está
  if (dono.morto) {
    const perto = maisPerto(v, ameacas(m, v, { id: dono.id, x: v.x, z: v.z }), 5);
    if (perto) brigar(m, v, perto, V.vel.segue);
    return;
  }
  const d = longe(v, dono);
  if (d > 18) return chamarParaPerto(m, v, dono);
  const turma = aliadosDe(m, v.dono);
  // de dois em dois, cada fileira para um pouco mais atrás
  const para = Math.floor(turma.indexOf(v) / 2) * FILEIRA;
  // de noite, com o dono na luz, não sai dela
  const luz = (ehNoite(m.tempo) || naCaverna(dono.z)) && m.terreno.luzForte(dono.x, dono.z, m.tempo);
  const antes = { x: v.x, z: v.z };
  // o que o dono marcou com o cetro vem primeiro
  const perigos = d < 9 ? ameacas(m, v, dono) : [];
  const alvo = maisPerto(v, perigos.filter((o) => marcado(m, o)), 9) ?? maisPerto(v, perigos, 9);
  if (alvo) brigar(m, v, alvo, V.vel.segue);
  else {
    v.vida = Math.min(V.vida[v.humor], v.vida + V.cura * PASSO);
    if (d > 2.6 + para || (luz && !m.terreno.luzForte(v.x, v.z, m.tempo))) ir(m, v, dono.x, dono.z, d > 7 ? V.vel.corre : V.vel.segue);
    else if (d < 2) olhar(v, dono);
  }
  darLugar(m, v, turma);
  if (luz && m.terreno.luzForte(antes.x, antes.z, m.tempo) && !m.terreno.luzForte(v.x, v.z, m.tempo)) Object.assign(v, antes);
}
// os aliados não se montam: cada um se afasta do outro, um pouco de lado para não ficarem em fila indo e vindo
function darLugar(m, v, turma) {
  const { a } = v;
  for (const o of turma) {
    const falta = o === v ? 0 : GENTE.corpo * 2 - longe(v, o);
    if (falta <= 0) continue;
    const sai = longe(v, o) > 0.01 ? rumo(o, v) + 0.5 : turma.indexOf(v) * 1.25;
    andar(m, v, sai, Math.min(falta / PASSO, 2));
  }
  v.a = a;
}
// ficou para trás (ou o dono renasceu longe): aparece atrás dele
function chamarParaPerto(m, v, dono) {
  for (let k = 0; k < 16; k++) {
    const a = dono.a + Math.PI + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * (Math.PI / 8);
    const x = dono.x + Math.cos(a) * 2.5;
    const z = dono.z + Math.sin(a) * 2.5;
    if (aliadosDe(m, v.dono).some((o) => o !== v && longe(o, { x, z }) < GENTE.corpo * 2)) continue;
    if (!m.terreno.solido(x, z, V.raio, m.tempo)) return Object.assign(v, { x, z, golpe: null });
  }
  Object.assign(v, { x: dono.x, z: dono.z, golpe: null });
}
// deixa de seguir, e continua amigo. `indo`: já vai embora cuidar da vida; senão, fica um tempo por ali
export function soltar(m, v, indo = false) {
  const j = v.dono;
  Object.assign(v, { dono: null, golpe: null, indo, faz: null, casa: { x: v.x, z: v.z }, ficaAte: m.tempo + entre(m, AMIZADE.fica) });
  if (indo) m.evento('partiu', v.x, v.z, { v: v.id, j, humor: v.humor, n: Math.floor(m.sorte() * FALAS_DE_AMIGO[v.humor].partiu.length) });
}
function hostil(m, v) {
  const gente = inimigos(m, v);
  let alvo = gente.find((o) => o.id === v.alvo);
  if (!alvo || longe(v, alvo) > V.desiste) alvo = maisPerto(v, gente, V.ve);
  if (!alvo) {
    // venceu ou perdeu de vista: vai embora
    Object.assign(v, { hostil: false, indo: !v.amigos.length, alvo: null, briga: null, sossego: m.tempo + AMIZADE.sossego });
    return;
  }
  v.alvo = alvo.id;
  brigar(m, v, alvo, V.vel.caca);
}
// o bandido, antes da briga: chega perto, encara, ameaça e só então ataca
function tocaia(m, v, gente) {
  // ouvindo alguém, ou de boca cheia: enquanto isso, dá para pagar ou blefar
  if (!(v.tregua > m.tempo)) v.cobra = null;
  if (v.tregua > m.tempo) {
    const j = maisPerto(v, gente, V.ve);
    if (j) olhar(v, j);
    return true;
  }
  if (v.ameaca > 0) {
    const j = m.jogadores[v.alvo];
    if (!j?.on || j.morto || longe(v, j) > V.desiste) {
      v.ameaca = 0;
      return true;
    }
    if (longe(v, j) > V.encosta) ir(m, v, j.x, j.z, V.vel.passeio);
    else olhar(v, j);
    if ((v.ameaca -= PASSO) <= 0) v.hostil = true;
    return true;
  }
  const j = maisPerto(v, gente.filter((o) => !(o.paz > 0) && !o.dorme), V.ve);
  if (!j || !m.terreno.ve(v, j, m.tempo)) return false;
  // bandido comum não se mete com quem é temido: muda de caminho. O capanga não liga. E nenhum mexe com amigo da Corta-Linha
  if (!v.procurado && ((ehTemido(j) && v.humor !== 'capanga') || relacaoCom(m, 'corta') >= TRATO.corta)) {
    if (!v.desviou) m.evento('desviou', v.x, v.z, { v: v.id, j: j.id, n: Math.floor(m.sorte() * DA_TESTEMUNHA.desviou.length) });
    v.desviou = true;
    if (!v.amigos.length) v.indo = true;
    return false;
  }
  v.alvo = j.id;
  if (longe(v, j) > 6) ir(m, v, j.x, j.z, V.vel.passeio);
  else {
    v.ameaca = V.ameaca;
    lesar(v, j.id);
    olhar(v, j);
    m.evento('ameacou', v.x, v.z, { v: v.id, n: Math.floor(m.sorte() * FALAS.ameaca.length) });
  }
  return true;
}
// o desconfiado para e observa; perseguido ou apertado demais, ataca ou foge
function desconfiar(m, v, gente) {
  const j = maisPerto(v, gente, v.indo ? 5 : 8);
  if (!j) return false;
  const falando = v.conversa > m.tempo;
  if (v.indo) {
    v.segue = (v.segue ?? 0) + PASSO;
    if (v.segue > 6) revidar(m, v, j);
    return false;
  }
  olhar(v, j);
  if (falando) return true;
  v.aperto = longe(v, j) < 1.6 ? (v.aperto ?? 0) + PASSO : 0;
  if (v.aperto > 6) revidar(m, v, j);
  if ((v.olhando = (v.olhando ?? 0) + PASSO) > 20) v.indo = true;
  return true;
}
// quem o entregou ao guarda está à vista: parte para cima, sem conversa
function vingar(m, v, gente) {
  const j = maisPerto(v, gente.filter((o) => v.rompeu.includes(o.id) && !(o.paz > 0) && !o.dorme), V.ve);
  if (!j || !m.terreno.ve(v, j, m.tempo)) return false;
  hostilizar(v, j);
  m.evento('ameacou', v.x, v.z, { v: v.id, n: Math.floor(m.sorte() * FALAS.revide.length), revide: true });
  return true;
}
// o procurado de uma missão não sai do canto dele: ameaça quem chega, briga e volta. Com ele não há conversa nem conta para pagar
function viverProcurado(m, v, gente) {
  if (v.hostil) hostil(m, v);
  else if (!(longe(v, v.casa) < PROCURADO.volta && tocaia(m, v, gente)) && longe(v, v.casa) > 1.5) ir(m, v, v.casa.x, v.casa.z, V.vel.passeio);
  v.indo = false;
}
function decidir(m, v, gente) {
  if (v.bando) return viverNoBando(m, v);
  if (v.missao && v.procurado) return viverProcurado(m, v, gente);
  if (v.avisa && !v.hostil && !v.foge && correrParaAvisar(m, v, gente)) return;
  if (v.vila) return viverNaVila(m, v, gente);
  if (v.mora) return viverNaCidade(m, v, gente);
  if (v.hostil) return hostil(m, v);
  if (v.foge) return fugir(m, v, gente);
  if (v.jurado && vingar(m, v, gente)) return;
  // bicho em cima: se defende
  const bicho = maisPerto(v, [...m.bichos.values()].filter((b) => !b.sumido && !b.morreu && b.alvo === v.id && b.bravo > 0), 3);
  if (bicho) return brigar(m, v, bicho, V.vel.passeio);
  if (v.cobra && !assalta(v)) return cobrando(m, v);
  // bandido que é amigo de alguém continua bandido para os outros
  if (assalta(v) && !v.indo && !(v.sossego > m.tempo) && tocaia(m, v, estranhos(v, gente))) return;
  if (v.amigos.length) return vidaPropria(m, v, gente);
  if (ehNoite(m.tempo)) {
    const fogo = fogoPerto(m, v, 22);
    if (!fogo) return partir(m, v, gente);
    if (longe(v, fogo) > 2.2) ir(m, v, fogo.x, fogo.z, V.vel.passeio);
    else olhar(v, fogo);
    return;
  }
  if (propoe(v) && abordar(m, v, gente)) return;
  if (v.conversa > m.tempo) {
    const j = maisPerto(v, gente, V.conversa + 1);
    if (j) return olhar(v, j);
  }
  const { jeito } = TIPOS[v.humor];
  if (jeito === 'arisco' && desconfiar(m, v, gente)) return;
  if (jeito === 'manso' && !v.indo) {
    // para quando alguém chega, por um tempo
    const j = maisPerto(v, gente, 3.2);
    if (j && (v.parado ?? 0) < 25) {
      v.parado = (v.parado ?? 0) + PASSO;
      return olhar(v, j);
    }
  }
  if (v.indo || longe(v, v.destino) < 1 || v.preso > 3) {
    v.indo = true;
    return partir(m, v, gente);
  }
  ir(m, v, v.destino.x, v.destino.z, V.vel.passeio);
}
function fugir(m, v, gente) {
  const j = maisPerto(v, gente, Infinity);
  if (!j || longe(v, j) > 30) return deixar(m, v);
  ir(m, v, v.x * 2 - j.x, v.z * 2 - j.z, V.vel.foge);
}

function viver(m, v, gente) {
  if (!donoPresente(m, v)) return;
  // o morador da cidade se recolhe na conta dela (cidade/gente.js)
  if (!v.dono && !v.mora && !v.bando && !gente.some((j) => longe(v, j) <= V.some) && gente.length) return deixar(m, v);
  for (const id in v.bravo) if (v.bravo[id] <= m.tempo) delete v.bravo[id];
  v.espera = Math.max(0, v.espera - PASSO);
  v.imune = Math.max(0, (v.imune ?? 0) - PASSO);
  if (v.emp) {
    m.terreno.mover(v, v.emp.x * PASSO, v.emp.z * PASSO, V.raio, m.tempo, v.dono ? 'nada' : 'terra');
    if ((v.emp.t -= PASSO) <= 1e-9) v.emp = null;
  }
  if (v.atordoado > 0) {
    v.atordoado -= PASSO;
    return;
  }
  if (v.golpe && !v.vampiro) return golpear(m, v);
  if (v.dono) companheiro(m, v);
  else if (!deNoite(m, v, gente)) decidir(m, v, gente);
  if (v.caido) return;
  // corpos não se montam
  const min = GENTE.corpo * 2 - CORPO_FOLGA;
  for (const j of gente) {
    const d = longe(v, j);
    if (d < min) andar(m, v, d > 0.01 ? rumo(j, v) : v.a + Math.PI, Math.min(min - d, 4 * PASSO) / PASSO);
  }
}

// ---- quem chega
// um ponto fora da vista, em terra firme, e o destino que passa rente a `j`
export function lugar(m, j) {
  for (let k = 0; k < 24; k++) {
    const a = m.sorte() * Math.PI * 2;
    const d = entre(m, V.nasce);
    const x = j.x + Math.cos(a) * d;
    const z = j.z + Math.sin(a) * d;
    if (!m.terreno.chunks.has(`${Math.floor(x / CHUNK)},${Math.floor(z / CHUNK)}`)) continue;
    if (m.terreno.naAgua(x, z) || m.terreno.solido(x, z, 0.5, m.tempo)) continue;
    if (m.presentes.some((o) => Math.hypot(o.x - x, o.z - z) < V.nasce[0] - 3)) continue;
    const lado = (m.sorte() < 0.5 ? 1 : -1) * (2 + m.sorte() * 2);
    const rente = { x: j.x - Math.sin(a) * lado, z: j.z + Math.cos(a) * lado };
    return { x, z, destino: { x: rente.x + (rente.x - x), z: rente.z + (rente.z - z) } };
  }
  return null;
}
// só de dia, e com tempo de atravessar antes de escurecer
const horaDeChegar = (m) => faseDe(m.tempo) === 'dia' && DIA.claro - (m.tempo % DIA.total) >= 30;
function surgir(m) {
  const vistos = new Set();
  for (const j of m.vivos) {
    if (vistos.has(j.id) || camadaDe(j.z) !== 0) continue; // ninguém passeia embaixo da terra nem no andar de cima
    const grupo = m.vivos.filter((o) => longe(o, j) < V.grupo);
    for (const o of grupo) vistos.add(o.id);
    for (const o of grupo) if (!m.viajanteEm.has(o.id)) m.viajanteEm.set(o.id, Math.max(m.tempo, V.nada) + entre(m, V.primeiro));
    if (grupo.some((o) => m.viajanteEm.get(o.id) > m.tempo)) continue;
    if ([...m.viajantes.values()].filter((v) => !v.dono && !v.vila && !v.mora && !v.bando && !v.amigos.length && longe(v, j) < V.grupo).length >= V.perto) continue;
    const onde = lugar(m, j);
    if (!onde) continue;
    const tipo = quemVem(m);
    criarViajante(m, tipo, onde.x, onde.z, onde.destino, intencaoDaVez(m, tipo));
    const proximo = m.tempo + entre(m, V.cada);
    for (const o of grupo) m.viajanteEm.set(o.id, proximo);
  }
}
export function passoViajantes(m) {
  if (m.passos % 20 === 0 && horaDeChegar(m)) {
    if (m.comViajantes) surgir(m);
    voltarAmigos(m);
  }
  if (!m.viajantes.size) return;
  const gente = m.vivos;
  for (const v of [...m.viajantes.values()]) if (m.viajantes.has(v.id)) viver(m, v, gente);
}
