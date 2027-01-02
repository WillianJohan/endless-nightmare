// Quem mora em cada chunk, a virada da noite e o que cada bicho decide a cada passo.
import { ITENS } from './dados/itens.js';
import {
  PASSO, VOLTA, NOITE_DO_URSO, PROCURA_PECA, CHUNK, AREA, GENTE, RECUO, RONDA, FOGO, CORPO_ENTRE_BICHOS, RENASCER, LOBO_LONGE,
  FICA_PERTO, MEDO, LUZ_MARGEM, diaDe, ehNoite,
} from './dados/regras.js';
import { BICHOS, manso, temAvesso, FAUNA_DAGUA, FAUNA_EXTRA, FAUNA_LONGE_DE_PECA, VAGAS_DAGUA } from './dados/bichos.js';
import { PECAS } from './dados/itens.js';
import { distPeca, medidas } from './terreno.js';
import { bateramNaBase } from './base.js';
import { DE_AREIA } from './clima.js';
import { camadaDe } from './andares.js';
import { naCaverna } from './cavernas.js';
import { correrDeSusto } from './sustos.js';
import { aSalvo, fichaDe, avisar, banir, juntoDe, abater, escuro, resguardado } from './golpes.js';
import { aproximar, deuComum, distanciaBoa, escolherAtaque, manobrar, naVez, voltear } from './ataques.js';
import { efeitoDaRoupa } from './roupa.js';
import { andar, corajoso, daAgua, fugir, maisPerto, mancar, meioDe, passear, rumar } from './andar.js';
import { disposto, nascerCom, sentir } from './animo.js';
import { cacar, entocar, entocado, inseto, quemCaca, quemTeme, rumoDaToca, voar } from './caca.js';
import { foraDeHora } from './hora.js';
import { acharBeira, cavar, emboscar, estourar, nadarJunto, revoar } from './campo.js';
import { passaro } from './passaros.js';
import { fechado } from './casca.js';
import { urubu } from './urubu.js';
import { JEITO, fada, recolhido } from './monstrinhos.js';
import { lembrarRoubo } from './roubos.js';
import { cansar, podeVirar, seguirEspecial } from './monstroes.js';
import { CADEIA } from './dados/cadeia.js';
import { CRIACAO } from './dados/criacao.js';
import { acompanhar, anotar, esquecer, pastar, reviver } from './rebanho.js';
import { vale } from './dificuldade.js';
import { viajantesNoMundo } from './viajantes.js';
import { golensNoMundo } from './lado.js';
import { voltarParaCasa } from './territorio.js';
import { aldear } from './aldeoes.js';
import { aldeiaEm } from './tregua.js';

const LONGE_DE_GENTE = 26; // reposição só nasce fora da vista
// quanto da vista da presa sobra para quem vem por trás, e para quem vem devagar (menos que `DEVAGAR` blocos por segundo)
const ATRAS = 0.55;
const QUIETO = 0.6;
const DEVAGAR = 2.6;

// ---- entrar e sair da memória
// Quem o gerador 1 não conhece entra por aqui, em vagas acima das dele, sem mexer em quem já morava no mundo salvo.
// Gerador novo traz a própria fauna.
export function vagasExtras(t, cx, cz) {
  if (t.versaoGerador !== 1) return [];
  const ax = Math.floor(cx / AREA);
  const az = Math.floor(cz / AREA);
  const lado = AREA * CHUNK;
  const lista = [];
  FAUNA_EXTRA.forEach((f, i) => {
    if (t.sorte(ax, az, 200 + i) >= f.chance) return;
    const x = ax * lado + 6 + t.sorte(ax, az, 210 + i) * (lado - 12);
    const z = az * lado + 6 + t.sorte(ax, az, 220 + i) * (lado - 12);
    if (!f.onde.includes(t.bioma(x, z))) return;
    const n = f.min + Math.floor(t.sorte(ax, az, 230 + i) * (f.max - f.min + 1));
    for (let k = 0; k < n; k++) {
      const vx = x + (k % 2) * 1.6;
      const vz = z + Math.floor(k / 2) * 1.6;
      if (Math.floor(vx / CHUNK) !== cx || Math.floor(vz / CHUNK) !== cz) continue;
      if (Math.hypot(vx, vz) < f.longe || t.margem(vx, vz) < 0.05) continue;
      lista.push({ id: `${ax}_${az}_${20 + i * 5 + k}`, area: `${ax}_${az}`, tipo: f.tipo, x: vx, z: vz, nova: true });
    }
  });
  return lista;
}
// quem mora na água: uns poucos pontos por chunk, e o que nasce depende da fundura. Vale nos dois geradores e em mundo já salvo
export function vagasDagua(t, cx, cz) {
  const lista = [];
  let temFera = false;
  for (let k = 0; k < VAGAS_DAGUA; k++) {
    const x = (cx + t.sorte(cx, cz, 300 + k)) * CHUNK;
    const z = (cz + t.sorte(cx, cz, 320 + k)) * CHUNK;
    const fundo = -t.margem(x, z);
    if (fundo < 0.012) continue;
    const quem = FAUNA_DAGUA.filter((f) => fundo >= f.fundo && Math.hypot(x, z) >= f.longe && !(f.fera && temFera));
    let s = t.sorte(cx, cz, 340 + k) * quem.reduce((n, f) => n + f.peso, 0);
    const f = quem.find((q) => (s -= q.peso) < 0);
    if (!f) continue;
    temFera ||= !!f.fera;
    lista.push({ id: `${cx}_${cz}_${300 + k}`, area: `${cx}_${cz}`, tipo: f.tipo, x, z });
  }
  return lista;
}
const vagasDe = (t, c) =>
  camadaDe(c.cz * CHUNK) !== 0
    ? t.moradores(c.cx, c.cz)
    : [...t.moradores(c.cx, c.cz), ...vagasExtras(t, c.cx, c.cz), ...vagasDagua(t, c.cx, c.cz), ...c.sitios.flatMap((s) => s.vagas)];
// a fauna nova não estreia dentro da base de um mundo já salvo
const naBase = (m, vaga) => vaga.nova && m.terreno.pecaPerto(Math.floor(vaga.x), Math.floor(vaga.z), FAUNA_LONGE_DE_PECA);

// no primeiro dia a alcateia fica longe do começo
const loboCedo = (m, tipo) => tipo === 'lobo' && diaDe(m.tempo) === 1;
const noComeco = (o) => Math.hypot(o.x, o.z) < LOBO_LONGE;
// numa caverna vencida não nasce mais nada
const naoMoraAgora = (m, vaga) => (loboCedo(m, vaga.tipo) && noComeco(vaga)) || (naCaverna(vaga.z) && m.terreno.cavernaLivre(vaga.x, vaga.z));
// quem ataca: o do avesso, e de dia quem tem como ferir
const ataca = (b) => b.virou || !!BICHOS[b.tipo].dia.dano;
const pertoDeAlguem = (m, o, d) => m.presentes.some((j) => Math.hypot(j.x - o.x, j.z - o.z) < d);

export function morar(m, c) {
  const r = m.terreno.registro(c.chave);
  estrearCasas(m, c, r);
  for (const vaga of vagasDe(m.terreno, c)) {
    let s = r.bichos[vaga.id];
    // mundo salvo entre a morte e o passo seguinte: guardou vida zero ou negativa, e o bicho voltaria imortal
    if (s && !s.volta && s.v <= 0) {
      s = r.bichos[vaga.id] = { volta: m.tempo + VOLTA.bicho };
      m.terreno.sujos.add(c.chave);
    }
    // quem ficou na memória porque havia gente perto continua sendo o mesmo
    if (m.bichos.has(vaga.id)) continue;
    if (s?.volta || (!s && naBase(m, vaga)) || naoMoraAgora(m, vaga)) {
      (c.esperam ??= []).push(vaga);
      continue;
    }
    nascer(m, c, vaga, s);
  }
  reviver(m, c.chave);
}
// na primeira visita de um mundo já salvo, ninho e toca não aparecem no quintal de quem já construiu ali
function estrearCasas(m, c, r) {
  const leva = Math.max(0, ...c.sitios.filter((s) => s.casa !== null).map((s) => s.estreia));
  const antes = r.fauna ?? 0;
  if (antes >= leva) return;
  r.fauna = leva;
  m.terreno.sujos.add(c.chave);
  for (const { casa, estreia } of c.sitios) {
    if (casa === null || estreia <= antes) continue;
    const x = c.cx * CHUNK + (casa % CHUNK);
    const z = c.cz * CHUNK + Math.floor(casa / CHUNK);
    if (m.terreno.pecaPerto(x, z, FAUNA_LONGE_DE_PECA)) r.tirados[casa] ??= -1;
  }
}
function nascer(m, c, vaga, s) {
  const b = {
    id: vaga.id,
    area: vaga.area,
    tipo: vaga.tipo,
    casa: c.chave,
    cx: vaga.x,
    cz: vaga.z,
    x: s?.x ?? vaga.x,
    z: s?.z ?? vaga.z,
    a: 0,
    virou: false,
    vida: 0,
    faz: 'para',
    t: m.sorte() * 3,
    espera: 0,
  };
  if (s?.p) b.pronto = s.p;
  if (s?.leva) b.leva = { ...s.leva };
  if (b.tipo === 'duende') lembrarRoubo(m, b);
  b.vida = BICHOS[b.tipo].dia.vida * (s?.v ?? 1);
  nascerCom(b, m.sorte, s?.f);
  m.bichos.set(b.id, b);
  if (BICHOS[b.tipo].diurno) {
    b.sumido = escuro(m, b) && !podeVirar(m, b);
    if (escuro(m, b) && !b.sumido) virar(m, b);
  } else if (foraDeHora(m, b, true)) return b;
  else if (temAvesso(b.tipo) && escuro(m, b) && !m.terreno.luzForte(b.x, b.z, m.tempo)) virar(m, b);
  return b;
}
export function guardarMoradores(m, c, fica = false) {
  const r = m.terreno.registro(c.chave);
  for (const b of [...m.bichos.values()]) {
    // os da vila de duendes não se guardam: quem cuida deles é sistemas/aldeias.js
    if (b.casa !== c.chave || b.aldeao) continue;
    // quem está perto de alguém não some só porque o lugar onde nasceu saiu da memória
    if (!fica && pertoDeAlguem(m, b, FICA_PERTO)) continue;
    // quem só veio rondar não é morador, e inseto volta sempre para o mesmo canto: não se guardam
    if (b.ronda || b.tocaia || (BICHOS[b.tipo].manso && !b.morreu)) {
      if (!fica) m.bichos.delete(b.id);
      continue;
    }
    if (b.morreu) {
      morrer(m, b);
      continue;
    }
    if (b.criado) {
      anotar(m, b);
      // passou para um chunk que continua na memória: fica com ele
      if (!fica && !(b.casa !== c.chave && m.terreno.chunks.has(b.casa))) m.bichos.delete(b.id);
      continue;
    }
    const v = Math.max(0.01, Math.round((b.vida / fichaDe(b).vida) * 100) / 100);
    // só guarda quem saiu do estado inicial
    if (v < 1 || b.leva || b.veio || b.pronto > m.tempo || Math.hypot(b.x - b.cx, b.z - b.cz) > 0.5) {
      r.bichos[b.id] = { x: Math.round(b.x * 10) / 10, z: Math.round(b.z * 10) / 10, v, ...(b.leva && { leva: b.leva }), ...(b.pronto > m.tempo && { p: Math.round(b.pronto) }), ...(CADEIA[b.tipo]?.come && { f: Math.round(b.fome * 100) / 100 }) };
      m.terreno.sujos.add(c.chave);
    }
    if (!fica) m.bichos.delete(b.id);
  }
}

export function guardarTodos(m) {
  const casas = new Set([...m.terreno.chunks.keys(), ...[...m.bichos.values()].map((b) => b.casa)]);
  for (const chave of casas) guardarMoradores(m, { chave }, true);
}
// os que ficaram na memória sem o chunk de casa saem quando ninguém mais está perto
function recolher(m) {
  for (const b of [...m.bichos.values()]) if (!m.terreno.chunks.has(b.casa)) guardarMoradores(m, { chave: b.casa });
}

// ---- a paz de quem acabou de renascer
// está no meio de uma luta com outra pessoa (não com `menos`)
const lutando = (m, b, menos) =>
  m.vivos.some((o) => o !== menos && !(o.paz > 0) && b.alvo === o.id && Math.hypot(o.x - b.x, o.z - b.z) < RENASCER.luta);
// um lugar livre a `RENASCER.longe` blocos de `j`, de preferência para o lado em que o bicho já está
function mandarLonge(m, b, j) {
  const [de, ate] = RENASCER.longe;
  const rumo = Math.atan2(b.z - j.z, b.x - j.x);
  for (let k = 0; k < 48; k++) {
    const a = rumo + (k % 2 ? 1 : -1) * Math.ceil((k % 16) / 2) * (Math.PI / 8);
    const d = de + (k / 47) * (ate - de);
    const x = j.x + Math.cos(a) * d;
    const z = j.z + Math.sin(a) * d;
    if (!m.terreno.chunks.has(`${Math.floor(x / CHUNK)},${Math.floor(z / CHUNK)}`)) continue;
    if (m.terreno.coberto(x, z) || m.terreno.solido(x, z, BICHOS[b.tipo].raio, m.tempo, meioDe(b))) continue;
    if (m.vivos.some((o) => o.paz > 0 && Math.hypot(o.x - x, o.z - z) < RENASCER.livre)) continue;
    Object.assign(b, { x, z, cx: x, cz: z, faz: 'para', t: 1, golpe: null, emp: null });
    return true;
  }
  return false;
}
// quem ataca, e não está lutando com outra pessoa, sai de perto de quem voltou: o do avesso some por um tempo, o de dia se muda
export function abrirEspaco(m, j) {
  for (const b of m.bichos.values()) {
    if (manso(b) || b.aldeao || b.criado) continue;
    if (b.alvo === j.id) Object.assign(b, { alvo: null, bravo: 0, golpe: null });
    const mutante = b.virou || (escuro(m, b) && !m.terreno.luzForte(b.x, b.z, m.tempo));
    if (b.sumido || (!mutante && !ataca(b)) || Math.hypot(b.x - j.x, b.z - j.z) >= RENASCER.livre || lutando(m, b, j)) continue;
    if (mutante) banir(m, b, RENASCER.fora);
    else mandarLonge(m, b, j);
  }
}
// durante a paz, quem chega perto dá meia-volta; preso, vai para longe de uma vez
function afastarDaPaz(m, b) {
  // um bloco antes, para a meia-volta não entrar no raio
  const j = m.vivos.find((o) => o.paz > 0 && Math.hypot(o.x - b.x, o.z - b.z) < RENASCER.livre + 1);
  if (!j || !ataca(b) || lutando(m, b, j)) return false;
  b.golpe = null;
  b.bravo = 0;
  if (andar(m, b, Math.atan2(b.z - j.z, b.x - j.x), fichaDe(b).vel)) b.preso = 0;
  else if ((b.preso = (b.preso ?? 0) + PASSO) > 0.5) mandarLonge(m, b, j);
  return true;
}

// ---- a virada
function virar(m, b) {
  if (b.tipo === 'urso') {
    const outro = [...m.bichos.values()].some((o) => o !== b && o.tipo === 'urso' && o.area === b.area && o.virou);
    if (diaDe(m.tempo) < NOITE_DO_URSO - vale(m).adianta || outro) {
      b.sumido = true;
      return;
    }
  }
  const parte = b.vida / fichaDe(b).vida;
  b.virou = true;
  b.faz = 'para';
  b.t = 0.6;
  b.vira = 0;
  b.est = undefined;
  b.guia = null;
  b.alvo = null;
  b.bravo = 0;
  b.golpe = null;
  b.vida = BICHOS[b.tipo].avesso.vida * parte;
  m.evento('virou', b.x, b.z, { b: b.id, tipo: b.tipo });
}
function desvirar(m, b) {
  b.sumido = false;
  b.some = 0;
  b.fora = 0;
  b.recua = 0;
  b.receio = 0;
  b.invade = 0;
  b.encara = 0;
  b.coragem = 0;
  b.espantado = 0;
  b.exilio = false;
  b.acordado = false;
  if (!b.virou) return;
  const parte = b.vida / fichaDe(b).vida;
  b.virou = false;
  b.faz = 'para';
  b.t = 1;
  b.alvo = null;
  b.bravo = 0;
  b.golpe = null;
  b.vida = BICHOS[b.tipo].dia.vida * parte;
  m.evento('desvirou', b.x, b.z, { b: b.id });
}

// anoiteceu ou amanheceu para ele
function trocarDeLado(m, b) {
  // o que alguém amansou não vira: dorme, mesmo no escuro
  if (!temAvesso(b.tipo) || b.criado) return;
  if (!escuro(m, b)) {
    if (b.virou || b.sumido) desvirar(m, b);
  } else if (!b.virou && !b.sumido) {
    if (m.terreno.luzForte(b.x, b.z, m.tempo)) b.vira = 0;
    else if ((b.vira = (b.vira ?? 0) + PASSO) >= 2) virar(m, b);
  }
}

export function morrer(m, b) {
  m.bichos.delete(b.id);
  if (b.aldeao) return void m.aldeoesFora.set(b.id, m.tempo + VOLTA.bicho);
  if (b.ronda || b.tocaia) return;
  if (b.criado) return esquecer(m, b);
  m.terreno.registro(b.casa).bichos[b.id] = { volta: m.tempo + (b.comido || manso(b) ? VOLTA.presa : VOLTA.bicho) };
  m.terreno.sujos.add(b.casa);
  const c = m.terreno.chunks.get(b.casa);
  const vaga = c && vagasDe(m.terreno, c).find((v) => v.id === b.id);
  if (vaga) (c.esperam ??= []).push(vaga);
}

// ---- cada passo
export function pensar(m) {
  const gente = m.vivos;
  // quem acabou de renascer não é alvo de ninguém
  const alvos = gente.filter((j) => !(j.paz > 0));
  // e quem mora na água só pega quem está nela
  const nadando = alvos.filter((j) => m.terreno.naAgua(j.x, j.z));
  // viajante também é presa
  const viajantes = viajantesNoMundo(m);
  // menos o vampiro: os do avesso não chegam perto dele, e quem repara nisso desconfia
  const comViajantes = viajantes.length ? [...alvos, ...viajantes.filter((v) => !v.vampiro && !v.caido)] : alvos;
  // o golem entra no caminho dos mutantes; de dia, só briga com ele o bicho em que ele bateu
  const golens = golensNoMundo(m);
  const comGolens = golens.length ? [...comViajantes, ...golens] : comViajantes;
  const { pressa } = vale(m);
  for (const b of [...m.bichos.values()]) {
    if (b.morreu) {
      morrer(m, b);
      continue;
    }
    if (b.aldeao) {
      if (b.emp) empurrado(m, b);
      aldear(m, b, gente);
      continue;
    }
    if (BICHOS[b.tipo].diurno && recolhido(m, b)) continue;
    if (BICHOS[b.tipo].manso) {
      if (BICHOS[b.tipo].fada) trocarDeLado(m, b);
      if (manso(b)) {
        (BICHOS[b.tipo].fada ? fada : inseto)(m, b);
        continue;
      }
    } else {
      if (entocado(m, b) || foraDeHora(m, b)) continue;
      trocarDeLado(m, b);
    }
    if (b.fora > 0) voltar(m, b);
    if (b.some > 0) reaparecer(m, b);
    if (b.sumido) continue;
    b.dor = Math.max(0, (b.dor ?? 0) - PASSO);
    b.espera = Math.max(0, b.espera - PASSO * (b.virou ? pressa : 1));
    b.bravo = Math.max(0, (b.bravo ?? 0) - PASSO);
    b.imune = Math.max(0, (b.imune ?? 0) - PASSO);
    b.receio = Math.max(0, (b.receio ?? 0) - PASSO);
    // longe de todo mundo não gasta conta
    if (!gente.some((j) => Math.abs(j.x - b.x) < CHUNK * 1.6 && Math.abs(j.z - b.z) < CHUNK * 1.6)) continue;
    b.espantado = Math.max(0, (b.espantado ?? 0) - PASSO);
    sentir(b);
    if (b.virou && queimar(m, b)) continue;
    if (b.emp) empurrado(m, b);
    if (b.recua > 0) {
      recuar(m, b);
      continue;
    }
    if (alvos.length < gente.length && afastarDaPaz(m, b)) continue;
    // atordoado não age; mas a luz manda mais que o atordoamento
    if (b.atordoado > 0 && !(b.virou && !corajoso(b) && m.terreno.luzForte(b.x, b.z, m.tempo))) {
      b.atordoado -= PASSO;
      continue;
    }
    if (correrDeSusto(m, b)) continue;
    const presas = daAgua(b) ? nadando : golens.length && (b.virou || golens.some((g) => g.id === b.alvo)) ? comGolens : comViajantes;
    if (b.virou) mutante(m, b, presas);
    else bicho(m, b, BICHOS[b.tipo].dia.foge ? gente : presas);
  }
  afastarCorpos(m, viajantes.length || golens.length ? [...gente, ...viajantes, ...golens] : gente);
  if (m.passos % 40 === 0) {
    acompanhar(m);
    recolher(m);
    repor(m);
  }
}
// a luz fere quem é do avesso, tenha entrado por coragem ou sido pego por ela. Devolve se morreu
function queimar(m, b) {
  if (BICHOS[b.tipo].semMedo) return false;
  const parte = m.terreno.luzForte(b.x, b.z, m.tempo) ? MEDO.queima : m.luzDeMao(b, true) ? MEDO.tocha : 0;
  if (!parte) return false;
  b.vida -= fichaDe(b).vida * parte * PASSO;
  b.ardeu = (b.ardeu ?? 0) + PASSO;
  if (b.ardeu >= (parte === MEDO.queima ? 0.35 : 1)) {
    b.ardeu = 0;
    m.evento('queima', b.x, b.z, { b: b.id });
  }
  if (b.vida > 0) return false;
  abater(m, b, true);
  return true;
}
// corpos não se montam: bicho não fica em cima de gente nem de outro bicho, pela largura do desenho (a investida e a nuvem
// passam por cima de propósito)
const solto = (b) => !b.sumido && !b.morreu && !manso(b) && (b.virou || !BICHOS[b.tipo].voa) && !b.golpe?.corre && !b.golpe?.nuvem;
function empurrar(m, b, a, passo) {
  const { x, z } = b;
  m.terreno.mover(b, Math.cos(a) * passo, Math.sin(a) * passo, BICHOS[b.tipo].raio, m.tempo, meioDe(b));
  if (b.virou && !corajoso(b) && m.terreno.luzForte(b.x, b.z, m.tempo, 0.35)) Object.assign(b, { x, z });
}
function afastarCorpos(m, gente) {
  // só entre os que estão à vista de alguém: longe disso ninguém vê, e não gasta conta
  const juntos = [...m.bichos.values()].filter((b) => solto(b) && gente.some((j) => Math.hypot(j.x - b.x, j.z - b.z) < 24));
  for (let k = 0; k < juntos.length; k++) {
    const b = juntos[k];
    for (let i = k + 1; i < juntos.length; i++) {
      const o = juntos[i];
      const min = (fichaDe(b).corpo + fichaDe(o).corpo) * CORPO_ENTRE_BICHOS;
      const d = Math.hypot(o.x - b.x, o.z - b.z);
      if (d >= min) continue;
      const a = d > 0.01 ? Math.atan2(o.z - b.z, o.x - b.x) : k * 2.4;
      const passo = Math.min((min - d) / 2, 3 * PASSO);
      empurrar(m, b, a + Math.PI, passo);
      empurrar(m, o, a, passo);
    }
  }
  for (const b of m.bichos.values()) {
    if (!solto(b)) continue;
    const min = juntoDe(b);
    for (const j of gente) {
      const d = Math.hypot(b.x - j.x, b.z - j.z);
      if (d >= min) continue;
      const a = d > 0.01 ? Math.atan2(b.z - j.z, b.x - j.x) : b.a + Math.PI;
      empurrar(m, b, a, Math.min(min - d, 8 * PASSO));
    }
  }
}
// ferido de dentro da luz: corre para longe de quem feriu e, só depois de sair da vista de todos, some no escuro
function recuar(m, b) {
  // cercado, não some nem fica ali apanhando parado: vira e briga
  if (!b.fuga || m.tempo - b.fuga.em > 1.2) {
    const longe = Math.hypot(b.x - b.de.x, b.z - b.de.z);
    const travou = b.fuga && longe < b.fuga.longe + 1;
    b.fuga = { em: m.tempo, longe };
    const j = travou && maisPerto(b, m.vivos.filter((o) => !o.dorme && !(o.paz > 0)), 9);
    if (j) {
      Object.assign(b, { recua: 0, exilio: false, receio: 0, fuga: null, preso: 0, espera: 0, alvo: j.id, bravo: MEDO.dura, invade: MEDO.dura, botes: 0 });
      return;
    }
  }
  const a = Math.atan2(b.z - b.de.z, b.x - b.de.x) + (b.preso > 0.1 ? (b.lado ?? 1) * 1.2 : 0);
  if (andar(m, b, a, RECUO.vel)) b.preso = Math.max(0, (b.preso ?? 0) - PASSO * 0.5);
  else {
    b.preso = (b.preso ?? 0) + PASSO;
    b.lado ??= m.sorte() < 0.5 ? 1 : -1;
    // encurralado: tenta o outro lado
    if (b.preso > 1.5) Object.assign(b, { lado: -b.lado, preso: 0.2 });
  }
  if ((b.recua -= PASSO) > 0) return;
  if (pertoDeAlguem(m, b, RECUO.vista)) {
    b.recua = PASSO;
    return;
  }
  b.recua = 0;
  b.fuga = null;
  if (b.ronda) m.bichos.delete(b.id);
  else banir(m, b, b.exilio ? RECUO.exilio : RECUO.some);
  b.exilio = false;
}
// passado o tempo, volta num canto escuro e longe
function voltar(m, b) {
  if ((b.fora -= PASSO) > 0) return;
  // o da água volta para a casa dele, quando ninguém está olhando
  if (daAgua(b)) {
    if (pertoDeAlguem(m, { x: b.cx, z: b.cz }, 12)) b.fora = 2;
    else Object.assign(b, { x: b.cx, z: b.cz, sumido: false, fora: 0, receio: RECUO.receio, alvo: null, bravo: 0, espera: 0, preso: 0 });
    return;
  }
  const j = maisPerto(b, m.vivos, Infinity);
  const [de, ate] = RECUO.longe;
  for (let k = 0; j && k < 16; k++) {
    const a = m.sorte() * Math.PI * 2;
    const d = de + m.sorte() * (ate - de);
    const x = j.x + Math.cos(a) * d;
    const z = j.z + Math.sin(a) * d;
    if (m.terreno.solido(x, z, BICHOS[b.tipo].raio, m.tempo, meioDe(b)) || m.terreno.luzForte(x, z, m.tempo, 6)) continue;
    if (m.vivos.some((o) => Math.hypot(o.x - x, o.z - z) < (o.paz > 0 ? Math.max(de, RENASCER.livre) : de))) continue;
    Object.assign(b, { x, z, refugio: { x, z }, sumido: false, fora: 0, receio: RECUO.receio, alvo: null, bravo: 0, espera: 0, preso: 0 });
    return;
  }
  b.fora = 2;
}
function repor(m) {
  for (const c of m.terreno.chunks.values()) {
    if (!c.esperam?.length) continue;
    const r = m.terreno.registro(c.chave);
    c.esperam = c.esperam.filter((vaga) => {
      const s = r.bichos[vaga.id];
      if (s?.volta > m.tempo) return true;
      if (m.presentes.some((j) => Math.hypot(j.x - vaga.x, j.z - vaga.z) < LONGE_DE_GENTE)) return true;
      if (m.terreno.coberto(vaga.x, vaga.z) || m.terreno.solido(vaga.x, vaga.z, 0.4, m.tempo, meioDe(vaga)) || naBase(m, vaga) || naoMoraAgora(m, vaga)) return true;
      delete r.bichos[vaga.id];
      m.terreno.sujos.add(c.chave);
      nascer(m, c, vaga);
      return false;
    });
  }
}

// até onde o bicho enxerga agora: a neblina encurta (a areia e a caverna não têm neblina)
const alcanceDaVista = (m, b, ve) => (m.nevoa === 1 || naCaverna(b.z) || DE_AREIA.has(m.terreno.bioma(b.x, b.z)) ? ve : ve * m.nevoa);
// o mais perto que ele nota: quem veste algo discreto só é visto de menos longe
const quemEleNota = (b, gente, ve) =>
  maisPerto(b, gente.filter((j) => { const d = Math.hypot(j.x - b.x, j.z - b.z); return d < ve && d < ve * efeitoDaRoupa(j, 'discreto'); }), ve);
// desliza com o golpe; o do avesso não é empurrado para dentro da luz
function empurrado(m, b) {
  const { x, z } = b;
  m.terreno.mover(b, b.emp.x * PASSO, b.emp.z * PASSO, BICHOS[b.tipo].raio, m.tempo, meioDe(b));
  if (b.virou && !corajoso(b) && m.terreno.luzForte(b.x, b.z, m.tempo, 0.35)) Object.assign(b, { x, z });
  if ((b.emp.t -= PASSO) <= 1e-9) b.emp = null;
}

function bicho(m, b, gente) {
  const f = BICHOS[b.tipo].dia;
  if (f.embosca) b.pousa = null;
  if (BICHOS[b.tipo].pesca) acharBeira(m, b);
  // armadilha pega bicho pequeno que passa por cima
  if (BICHOS[b.tipo].cai) {
    const p = m.terreno.celas.get(`${Math.floor(b.x)},${Math.floor(b.z)}`);
    if (p?.tipo === 'armadilha' && !p.pegou) {
      p.pegou = { ...BICHOS[b.tipo].larga };
      m.terreno.pecaMudou(p);
      m.evento('armou', b.x, b.z);
      m.derrotou(b, 'armadilha');
      b.morreu = true;
      return;
    }
  }
  // e o bando não fica na luz de noite
  const luz = (f.bando || f.foraDaLuz) && escuro(m, b) && m.terreno.luzForte(b.x, b.z, m.tempo);
  if (luz) {
    b.golpe = null;
    rumar(m, b, b.x * 2 - luz.x - 0.5, b.z * 2 - luz.z - 0.5, f.vel);
    return;
  }
  if (saiDoComeco(m, b, f)) return;
  if (loboCedo(m, b.tipo)) gente = gente.filter((j) => !noComeco(j));
  if (CRIACAO[b.tipo]) return pastar(m, b, f);
  if (voltarParaCasa(m, b, f)) return;
  if (JEITO[b.tipo]?.(m, b, f, gente)) return;
  if (b.golpe) return golpear(m, b, f, gente);
  // só de dia: à noite o avesso manda em todo mundo
  const deDia = !escuro(m, b);
  if (BICHOS[b.tipo].passaro) return passaro(m, b, f, assustador(m, b, f, gente) ?? quemCaca(m, b, (o) => assustador(m, b, f, o)));
  if (CADEIA[b.tipo]?.carnica) return urubu(m, b, f, assustador(m, b, f, gente));
  // o morcego também voa, mas briga em bando, como o lobo
  if (BICHOS[b.tipo].voa && !f.bando) return voar(m, b, f, deDia || !!CADEIA[b.tipo].noturno);
  if (f.foge) {
    b.cansado = Math.max(0, (b.cansado ?? 0) - PASSO);
    const perto = assustador(m, b, f, gente) ?? (b.bravo > 9 ? m.jogadores[b.alvo] : null) ?? quemCaca(m, b, (o) => assustador(m, b, f, o)) ?? quemTeme(m, b);
    if (f.grasna && perto) grasnar(m, b, f);
    if (fechado(b, perto)) return;
    if (perto) estourar(m, b, perto);
    if (BICHOS[b.tipo].cava && cavar(m, b, perto)) return;
    if (BICHOS[b.tipo].revoa && revoar(m, b, f, perto)) return;
    if (perto) {
      const vel = m.jogadores[perto.id] ? mancar(m, b, arrancar(b, f)) : arrancar(b, f);
      b.faz = 'foge';
      b.t = 0;
      b.come = 0;
      if (entocar(m, b)) return;
      const longe = rumoDaToca(b, perto) ?? Math.atan2(b.z - perto.z, b.x - perto.x);
      fugir(m, b, longe, vel);
      return;
    }
    if (b.faz === 'foge') {
      b.faz = 'para';
      b.t = 1;
    }
    if (!b.cansado) b.folego = f.folego;
    if (deDia && cacar(m, b, f)) return;
    if (f.rouba && !b.leva && roubar(m, b, f)) return;
    if (BICHOS[b.tipo].cardume) return nadarJunto(m, b, f);
    passear(m, b, f.vel);
    return;
  }
  // javali só revida; urso também não gosta de gente perto
  const ao = gente.filter((j) => !resguardado(m, b, j));
  let alvo = b.bravo > 0 ? ao.find((j) => j.id === b.alvo) : null;
  // barriga cheia e bom humor: deixa a pessoa em paz, e só se defende. No escuro ninguém é manso
  const ve = f.ve || CADEIA[b.tipo]?.encrenca;
  alvo ??= ve && (disposto(b) || (f.ve && !deDia)) ? quemEleNota(b, ao, alcanceDaVista(m, b, ve)) : null;
  if (alvo && Math.hypot(alvo.x - b.x, alvo.z - b.z) > f.desiste) {
    alvo = null;
    b.bravo = 0;
  }
  if (alvo && f.ve) {
    b.alvo = alvo.id;
    b.bravo = Math.max(b.bravo, 2);
  }
  // grande demais para se esconder, mas ninguém fica parado sendo mordido
  const algoz = !alvo && deDia ? quemCaca(m, b, () => true) : null;
  if (algoz) {
    b.faz = 'foge';
    fugir(m, b, Math.atan2(b.z - algoz.z, b.x - algoz.x), f.vel);
    return;
  }
  if (!alvo) return (deDia || CADEIA[b.tipo]?.noturno) && cacar(m, b, f) ? undefined : f.embosca ? emboscar(m, b, f) : passear(m, b, f.vel);
  b.come = 0;
  if (f.bando) return cercar(m, b, f, alvo);
  brigar(m, b, f, alvo);
}

// lobo dentro do raio do começo no primeiro dia: larga o que fazia e vai embora
function saiDoComeco(m, b, f) {
  if (!loboCedo(m, b.tipo) || !noComeco(b)) return false;
  b.golpe = null;
  b.bravo = 0;
  b.alvo = null;
  rumar(m, b, b.x * 2 || LOBO_LONGE, b.z * 2, f.vel);
  return true;
}
// de quem a presa foge. Quem chega devagar ou pelas costas só é notado de mais perto
function assustador(m, b, f, gente) {
  const vista = alcanceDaVista(m, b, f.ve);
  let alvo = null;
  let menor = Infinity;
  for (const j of gente) {
    const d = Math.hypot(j.x - b.x, j.z - b.z);
    let ve = f.desiste;
    // só a caça (quem tem arranco) nota menos; o corvo vê tudo de cima
    if (b.faz !== 'foge') {
      const atras = Math.cos(Math.atan2(j.z - b.z, j.x - b.x) - b.a) < -0.25;
      ve = f.arranco ? vista * (atras ? ATRAS : 1) * ((j.passoVel ?? 0) < DEVAGAR ? QUIETO : 1) : vista;
      if (d < ve) ve *= efeitoDaRoupa(j, 'discreto');
    }
    if (d < ve && d < menor) {
      menor = d;
      alvo = j;
    }
  }
  return alvo;
}
// a presa dispara mais rápido que a gente por pouco tempo, cansa e fica mais lenta por uns segundos
function arrancar(b, f) {
  if (!f.arranco) return f.vel;
  if (b.cansado > 0) return f.lento;
  b.folego = (b.folego ?? f.folego) - PASSO;
  if (b.folego <= 0) {
    b.cansado = f.cansa;
    b.folego = f.folego;
  }
  return f.arranco;
}

// a raposa leva o que estiver largado no chão (nunca a trouxa) e devolve se for abatida
function roubar(m, b, f) {
  // varrer o chão custa: olha a cada 10 passos e lembra o que viu
  if (!(m.passos < b.procuraEm)) {
    b.procuraEm = m.passos + 10;
    b.cobica = cobicar(m, b, f)?.id ?? null;
  }
  const item = b.cobica && m.solto(b.cobica);
  if (!item) return false;
  const d = Math.hypot(item.x - b.x, item.z - b.z);
  if (d > 0.6) return rumar(m, b, item.x, item.z, f.vel * 0.7);
  const { id, x, z, ...coisa } = item;
  b.leva = coisa;
  b.cx = b.x;
  b.cz = b.z;
  m.tirarSolto(item);
  m.evento('roubou', b.x, b.z, { b: b.id, i: coisa.i });
  // a gaivota sai voando com o que pegou
  if (BICHOS[b.tipo].revoa) Object.assign(b, { faz: 'foge', t: 2.5 });
  return true;
}
function cobicar(m, b, f) {
  let item = null;
  let d = f.rouba;
  for (const c of m.terreno.chunks.values()) {
    if (Math.abs(c.cx * CHUNK + CHUNK / 2 - b.x) > CHUNK || Math.abs(c.cz * CHUNK + CHUNK / 2 - b.z) > CHUNK) continue;
    for (const s of Object.values(m.terreno.registros.get(c.chave)?.soltos ?? {})) {
      if (b.tipo === 'duende' && aldeiaEm(m, s)) continue;
      const q = Math.hypot(s.x - b.x, s.z - b.z);
      if (q < d && s.i !== 'trouxa' && (!f.soComida || ITENS[s.i]?.come) && !m.terreno.solido(s.x, s.z, BICHOS[b.tipo].raio, m.tempo, meioDe(b))) {
        d = q;
        item = s;
      }
    }
  }
  return item;
}
// o corvo grasna e aponta a carcaça, o que está largado ou a construção mais perto
function grasnar(m, b, f) {
  if (m.tempo < (b.grasnaEm ?? 0)) return;
  b.grasnaEm = m.tempo + 20;
  let achou = null;
  let d = f.grasna;
  const olha = (x, z) => {
    const q = Math.hypot(x - b.x, z - b.z);
    if (q < d) {
      d = q;
      achou = { ax: Math.round(x), az: Math.round(z) };
    }
  };
  for (const r of m.terreno.registros.values()) {
    for (const s of Object.values(r.soltos)) olha(s.x, s.z);
    for (const p of Object.values(r.pecas)) olha(p.x, p.z);
  }
  for (const o of m.bichos.values()) if (o !== b && o.tipo !== 'corvo' && o.vida < fichaDe(o).vida) olha(o.x, o.z);
  m.evento('grasnou', b.x, b.z, { b: b.id, ...achou });
}
// o bando cerca: cada um toma um lado, e só ataca quem tem companhia, um de cada vez
function cercar(m, b, f, alvo) {
  const bando = [b];
  for (const o of m.bichos.values()) {
    if (o !== b && o.tipo === b.tipo && !o.virou && !o.sumido && !o.morreu && Math.hypot(o.x - b.x, o.z - b.z) < 12) bando.push(o);
  }
  bando.sort((p, q) => (p.id < q.id ? -1 : 1));
  const d = Math.hypot(alvo.x - b.x, alvo.z - b.z);
  const sozinho = bando.length < 2;
  const minhaVez = !sozinho && (b.manobra || (!b.espera && !bando.some((o) => o !== b && (o.golpe || o.manobra)) && d < 4.5));
  if (minhaVez) return brigar(m, b, f, alvo);
  for (const o of bando) {
    o.alvo ??= alvo.id;
    if (b.bravo > 0) o.bravo = Math.max(o.bravo, 2);
  }
  const lado = (bando.indexOf(b) / bando.length) * Math.PI * 2 + m.tempo * 0.25;
  const raio = sozinho ? 7 : 3.2;
  rumar(m, b, alvo.x + Math.cos(lado) * raio, alvo.z + Math.sin(lado) * raio, f.vel * (sozinho ? 0.8 : 1));
  b.a = Math.atan2(alvo.z - b.z, alvo.x - b.x);
}

// quem para mais longe por ser largo ainda precisa alcançar
const alcanceDe = (b, f) => Math.max(f.alcance, juntoDe(b) + 0.1);
function brigar(m, b, f, alvo) {
  if (manobrar(m, b, alvo)) return;
  const d = Math.hypot(alvo.x - b.x, alvo.z - b.z);
  // para à distância do golpe, nunca em cima da pessoa
  const junto = juntoDe(b) + 0.05;
  const alcance = alcanceDe(b, f);
  const quer = f.golpe === 'cuspe' ? 4.5 : f.golpe === 'investida' ? 4 : Math.max(f.alcance * 0.7, junto);
  // só confere a linha quem já está ao alcance: de longe é só chegar perto
  // o cuspe se desfaz na borda: contra quem está na luz, é preciso entrar
  const longe = f.golpe === 'cuspe' && m.abrigado(alvo) && !m.terreno.luzForte(b.x, b.z, m.tempo);
  const ve = !longe && d <= Math.max(alcance, quer) && m.terreno.ve(b, alvo, m.tempo);
  const cabe = ve && d <= Math.max(f.alcance * (f.golpe === 'area' ? 0.75 : 1), junto) && !b.espera;
  const ataque = escolherAtaque(m, b, alvo, d, cabe);
  if (ataque === true) return;
  if (ataque === 'comum' && naVez(m, b, alvo, f.prepara)) {
    deuComum(m, b);
    const a = Math.atan2(alvo.z - b.z, alvo.x - b.x);
    const gesto = f.golpe === 'investida' ? { gesto: 'dash', faixa: [a, f.alcance] } : f.golpe === 'cuspe' ? { gesto: 'leque' } : null;
    avisar(m, b, { t: f.prepara, a, x: alvo.x, z: alvo.z, alvo: alvo.id, ...gesto });
    return;
  }
  const boa = distanciaBoa(m, b, quer, junto);
  if (boa === quer && voltear(m, b, f, alvo, d, quer)) return;
  if (!ve || d > boa) aproximar(m, b, f, alvo, d, boa);
  else if (f.golpe === 'cuspe' && boa === quer && d < 2.5) andar(m, b, Math.atan2(b.z - alvo.z, b.x - alvo.x), f.vel);
}

function golpear(m, b, f, gente) {
  const g = b.golpe;
  g.t -= PASSO;
  if (g.nuvem) return nuvem(m, b, f, gente);
  if (g.especial) return seguirEspecial(m, b, f, gente);
  if (g.corre) {
    // investida: em linha reta até bater, acabar ou chegar na luz
    const foi = andar(m, b, g.a, f.velGolpe);
    g.corre -= f.velGolpe * PASSO;
    for (const j of gente) {
      if (!g.bateu && Math.hypot(j.x - b.x, j.z - b.z) < 0.9 && !aSalvo(m, b, j) && m.terreno.ve(b, j, m.tempo)) {
        g.bateu = true;
        m.ferir(j, f.dano, 'bicho', false, b);
      }
    }
    if (!foi || g.corre <= 0) {
      b.golpe = null;
      b.espera = f.ritmo - f.prepara;
    }
    return;
  }
  if (g.t > 0) return;
  if (g.uiva) return uivar(m, b, f);
  if (f.golpe === 'nuvem' && !g.peca) {
    g.nuvem = f.nuvem.dura;
    g.conta = 0;
    return;
  }
  if (g.peca) {
    const p = m.terreno.peca(g.peca);
    b.golpe = null;
    b.espera = f.ritmo - f.prepara;
    if (p && (corajoso(b) || !m.terreno.protegida(p, m.tempo))) {
      baterNaPeca(m, p, f.quebra);
      bateramNaBase(m, p);
    }
    return;
  }
  if (f.golpe === 'investida') {
    g.corre = f.alcance;
    m.evento('investiu', b.x, b.z, { b: b.id });
    return;
  }
  b.golpe = null;
  b.espera = f.ritmo - f.prepara;
  if (f.golpe === 'cuspe') {
    const d = Math.min(f.alcance, Math.hypot(g.x - b.x, g.z - b.z));
    m.tiros.push({
      id: m.prox++,
      tipo: f.tiro ?? 'cuspe',
      x: b.x,
      z: b.z,
      vx: Math.cos(g.a) * 8,
      vz: Math.sin(g.a) * 8,
      resta: Math.max(1, d),
      dano: f.dano,
      forte: corajoso(b),
      b: b.id,
    });
    m.evento('cuspiu', b.x, b.z, { b: b.id });
    return;
  }
  m.evento(f.golpe === 'area' ? 'pancada' : 'mordeu', b.x, b.z, { b: b.id });
  let pegou = false;
  for (const j of gente) {
    const d = Math.hypot(j.x - b.x, j.z - b.z);
    if (d > Math.max(f.alcance + 0.35, juntoDe(b) + 0.25)) continue;
    if (resguardado(m, b, j) || !m.terreno.ve(b, j, m.tempo)) continue;
    if (f.golpe !== 'area') {
      const da = Math.atan2(j.z - b.z, j.x - b.x) - g.a;
      if (Math.cos(da) < 0.2 && d > 0.6) continue;
    }
    pegou ||= !(j.invencivel > 0);
    m.ferir(j, f.dano, 'bicho', false, b);
    if (f.golpe !== 'area') break;
  }
  if (f.erra && !pegou) cansar(m, b, f.erra);
  else if (f.some) sumir(m, b, f, gente);
}
// a nuvem segue quem atacou e fere de tempos em tempos
function nuvem(m, b, f, gente) {
  const g = b.golpe;
  const alvo = maisPerto(b, gente.filter((j) => !aSalvo(m, b, j)), 6);
  if (alvo && Math.hypot(alvo.x - b.x, alvo.z - b.z) > 0.3) andar(m, b, Math.atan2(alvo.z - b.z, alvo.x - b.x), f.vel);
  if ((g.conta -= PASSO) <= 0) {
    g.conta += f.nuvem.cada;
    for (const j of gente) {
      if (aSalvo(m, b, j) || Math.hypot(j.x - b.x, j.z - b.z) > f.alcance + 0.35 || !m.terreno.ve(b, j, m.tempo)) continue;
      m.ferir(j, f.dano, 'bicho', false, b);
    }
  }
  if ((g.nuvem -= PASSO) <= 0) {
    b.golpe = null;
    b.espera = f.ritmo - f.prepara;
  }
}
// o uivo chama os outros mutantes de perto para o mesmo alvo
function uivar(m, b, f) {
  b.golpe = null;
  for (const o of m.bichos.values()) {
    if (o === b || !o.virou || o.sumido || Math.hypot(o.x - b.x, o.z - b.z) > f.uiva.raio) continue;
    o.alvo = b.alvo;
    o.bravo = 12;
  }
  m.evento('uivou', b.x, b.z, { b: b.id });
}
// some depois de morder, e volta pelas costas
function sumir(m, b, f, gente) {
  if (!gente.some((j) => j.id === b.alvo)) return;
  b.some = f.some;
  b.sumido = true;
  m.evento('sumiu', b.x, b.z, { b: b.id });
}
function reaparecer(m, b) {
  if ((b.some -= PASSO) > 0) return;
  b.some = 0;
  b.sumido = false;
  const f = BICHOS[b.tipo].avesso;
  const alvo = m.vivos.find((j) => j.id === b.alvo);
  if (!alvo || alvo.paz > 0 || aSalvo(m, b, alvo)) return;
  const x = alvo.x - Math.cos(alvo.a) * 1.1;
  const z = alvo.z - Math.sin(alvo.a) * 1.1;
  const s = m.terreno;
  // perto de onde sumiu, e sem parede no meio, nem de lá nem de quem ela persegue: não entra em casa fechada
  const cabe = Math.hypot(x - b.x, z - b.z) <= f.salto && !s.solido(x, z, BICHOS[b.tipo].raio, m.tempo, meioDe(b));
  if (cabe && (corajoso(b) || !s.luzForte(x, z, m.tempo, 0.35)) && s.ve(b, { x, z }, m.tempo) && s.ve(alvo, { x, z }, m.tempo)) Object.assign(b, { x, z });
  m.evento('apareceu', b.x, b.z, { b: b.id });
  b.espera = 0;
  if (Math.hypot(alvo.x - b.x, alvo.z - b.z) <= alcanceDe(b, f) + GENTE.raio) brigar(m, b, f, alvo);
}
export function baterNaPeca(m, p, dano) {
  if (p.vila || PECAS[p.tipo].desce) return; // vila e descida não se quebram
  p.vida -= dano;
  m.evento('bateuPeca', p.x + 0.5, p.z + 0.5, { p: p.id });
  if (p.vida <= 0) {
    m.evento('caiu', p.x + medidas(p).w / 2, p.z + medidas(p).h / 2, { tipo: p.tipo });
    m.derrubar(p, true);
  } else m.terreno.pecaMudou(p);
}

function mutante(m, b, gente) {
  const f = BICHOS[b.tipo].avesso;
  const luz = m.terreno.luzForte(b.x, b.z, m.tempo);
  if (b.invade > 0 && !b.golpe) cansarDaLuz(m, b, f, gente);
  // pego pela luz sem coragem: larga tudo e corre para fora
  if (luz && !corajoso(b)) {
    b.golpe = null;
    andar(m, b, Math.atan2(b.z - luz.z - 0.5, b.x - luz.x - 0.5) + ((b.preso ?? 0) > 0.5 ? (b.lado ?? 1) : 0), f.vel * 1.3, true);
    return;
  }
  // nuvem espantada a tochada: foge
  if (b.espantado > 0) {
    const perto = maisPerto(b, gente, 12);
    if (perto) andar(m, b, Math.atan2(b.z - perto.z, b.x - perto.x), f.vel * 1.2);
    return;
  }
  if (saiDoComeco(m, b, f)) return;
  if (loboCedo(m, b.tipo)) gente = gente.filter((j) => !noComeco(j));
  if (b.golpe) return golpear(m, b, f, gente);
  // a ronda acabou: volta para o escuro
  if (b.ronda && m.tempo >= b.ronda.ate && !corajoso(b)) {
    Object.assign(b, { recua: RECUO.dura, de: b.ronda, fuga: null, peca: null });
    return;
  }
  const fora = gente.filter((j) => !aSalvo(m, b, j));
  let alvo = b.bravo > 0 ? fora.find((j) => j.id === b.alvo) : null;
  alvo ??= (b.alvo ? maisPerto(b, fora, f.desiste) : quemEleNota(b, fora, alcanceDaVista(m, b, f.ve)));
  if (alvo) {
    b.alvo = alvo.id;
    b.encara = 0;
    if (f.uiva && m.tempo >= (b.uivoEm ?? 0)) {
      b.uivoEm = m.tempo + f.uiva.espera;
      avisar(m, b, { t: f.uiva.prepara, uiva: true, a: Math.atan2(alvo.z - b.z, alvo.x - b.x), alvo: alvo.id });
      return;
    }
    if ((b.preso ?? 0) > 1) {
      // cercado: quebra o que está na frente
      const p = pecaNoEscuro(m, b, 1.6);
      if (p) {
        mirarPeca(m, b, f, p);
        return;
      }
    }
    // o alvo atrás de uma construção: quebra o que está no meio
    const ate = BICHOS[b.tipo].raio + 0.6;
    const k = Math.min(1, (ate + 0.1) / Math.hypot(alvo.x - b.x, alvo.z - b.z));
    const meio = m.terreno.barreira(b.x, b.z, b.x + (alvo.x - b.x) * k, b.z + (alvo.z - b.z) * k, m.tempo)?.o;
    if (meio?.tipo && distPeca(meio, b.x, b.z) < ate && (corajoso(b) ? !PECAS[meio.tipo].luz : !m.terreno.protegida(meio, m.tempo))) {
      mirarPeca(m, b, f, meio);
      return;
    }
    brigar(m, b, f, alvo);
    if (corajoso(b) && b.golpe) b.botes++;
    return;
  }
  // o da água não sai dela: nem encara o fogo nem procura construção
  if (daAgua(b)) return passear(m, b, f.vel);
  if (tomarCoragem(m, b, f, gente)) return;
  if (!b.bravo) b.alvo = null;
  // ninguém no escuro: procura construção apagada
  if (!b.peca || m.passos % 20 === 0) b.peca = pecaNoEscuro(m, b, b.ronda ? RONDA.procura : PROCURA_PECA)?.id ?? null;
  const p = b.peca && m.terreno.peca(b.peca);
  if (p && !m.terreno.protegida(p, m.tempo)) {
    if (distPeca(p, b.x, b.z) < BICHOS[b.tipo].raio + 0.6) mirarPeca(m, b, f, p);
    else rumar(m, b, p.x + medidas(p).w / 2, p.z + medidas(p).h / 2, f.vel * 0.7);
    return;
  }
  if (b.ronda) return rodear(m, b, f);
  // arredio: fica longe, no canto onde voltou
  if (b.receio > 0) {
    if (b.refugio && Math.hypot(b.refugio.x - b.x, b.refugio.z - b.z) > 2) rumar(m, b, b.refugio.x, b.refugio.z, f.vel * 0.45);
    return;
  }
  // gente na luz: fica rondando a borda
  const naLuz = maisPerto(b, gente, alcanceDaVista(m, b, f.ve));
  if (naLuz) {
    const d = Math.hypot(naLuz.x - b.x, naLuz.z - b.z);
    const volta = Math.atan2(naLuz.z - b.z, naLuz.x - b.x);
    b.lado ??= m.sorte() < 0.5 ? 1 : -1;
    if (!andar(m, b, volta + (d > 9 ? 0.3 : 1.45) * b.lado, f.vel * 0.45)) {
      b.preso = (b.preso ?? 0) + PASSO;
      if (b.preso > 0.6) {
        b.lado = -b.lado;
        b.preso = 0;
      }
    }
    return;
  }
  passear(m, b, f.vel);
}
// o medo volta: apanhou da luz, já atacou, demorou, ou não há mais quem atacar
function cansarDaLuz(m, b, f, gente) {
  b.invade -= PASSO;
  const alvo = gente.find((j) => j.id === b.alvo && !j.dorme);
  if (alvo && b.invade > 0 && b.botes < vale(m).botes && b.vida > f.vida * MEDO.foge) return;
  Object.assign(b, { invade: 0, coragem: -MEDO.trauma, bravo: 0 });
  m.folgaDaLuz = m.tempo + vale(m).folga;
  m.evento('recuou', b.x, b.z, { b: b.id });
}
// Há gente na luz: o medo segura, a coragem cresce. Perto do limite ele chega à borda, para e encara; aí avança ou desiste.
// Devolve true quando este passo já foi decidido aqui
function tomarCoragem(m, b, f, gente) {
  const j = b.receio > 0 ? null : maisPerto(b, gente.filter((o) => !o.dorme && !o.golem && m.abrigado(o)), MEDO.fareja);
  const luz = j && m.terreno.luzForte(j.x, j.z, m.tempo, LUZ_MARGEM);
  // machucado, lambe as feridas no escuro antes de pensar nisso de novo
  const fraco = b.vida < f.vida * (MEDO.foge + 0.2);
  if (luz && fraco) b.vida += f.vida * MEDO.sara * PASSO;
  if (!luz || fraco) {
    b.encara = 0;
    b.coragem = Math.min(0, (b.coragem ?? 0) + PASSO);
    return false;
  }
  const raio = PECAS[luz.tipo].luz.raio;
  const borda = Math.hypot(b.x - luz.x - 0.5, b.z - luz.z - 0.5) - raio;
  const rumo = Math.atan2(j.z - b.z, j.x - b.x);
  if (b.encara > 0) {
    b.a = rumo;
    if ((b.encara -= PASSO) > 0) return true;
    b.encara = 0;
    b.limiar = null;
    if (m.sorte() < vale(m).desiste) {
      b.coragem = 0;
      m.evento('recuou', b.x, b.z, { b: b.id });
      return false;
    }
    Object.assign(b, { invade: MEDO.dura, botes: 0, alvo: j.id, bravo: MEDO.dura, coragem: 0, espera: 0, preso: 0 });
    m.evento('invadiu', b.x, b.z, { b: b.id, j: j.id });
    return true;
  }
  const [de, ate] = MEDO.hesita;
  b.limiar ??= (de + m.sorte() * (ate - de)) * vale(m).hesita;
  const outros = [...m.bichos.values()].filter((o) => o !== b && o.virou && !o.sumido && !o.morreu);
  // o que dá coragem: fogo morrendo, bando junto, sangue quente e gente na beirada
  let passo = 1 + 0.3 * Math.min(2, outros.filter((o) => Math.hypot(o.x - b.x, o.z - b.z) < 7).length);
  if (m.terreno.resta(luz, m.tempo) <= FOGO.fraco) passo += 1;
  if (b.bravo > 0 && b.alvo === j.id) passo += 1;
  if (raio - Math.hypot(j.x - luz.x - 0.5, j.z - luz.z - 0.5) < 1.5) passo += 0.4;
  b.coragem = (b.coragem ?? 0) + PASSO * passo;
  if (b.coragem < b.limiar) return false;
  const vez = !(m.tempo < m.folgaDaLuz) && outros.filter((o) => o.invade > 0 || o.encara > 0).length < vale(m).juntos;
  if (!vez) return false;
  if (borda < 1.5) {
    b.encara = MEDO.encara;
    m.evento('encara', b.x, b.z, { b: b.id, em: MEDO.encara, alvo: j.id });
  } else rumar(m, b, j.x, j.z, f.vel * 0.5);
  return true;
}
// o grupo da ronda anda em volta da luz; com o fogo fraco, encosta na borda
function rodear(m, b, f) {
  const { x, z, luz } = b.ronda;
  const p = m.terreno.peca(luz);
  const acesa = p && m.terreno.acesa(p, m.tempo);
  const fraco = !acesa || m.terreno.resta(p, m.tempo) <= FOGO.fraco;
  const raio = (acesa ? PECAS[p.tipo].luz.raio : 0) + (fraco ? RONDA.perto : RONDA.longe);
  b.lado ??= m.sorte() < 0.5 ? 1 : -1;
  const a = Math.atan2(b.z - z, b.x - x) + b.lado * 0.45;
  if (!rumar(m, b, x + Math.cos(a) * raio, z + Math.sin(a) * raio, f.vel * 0.6) && b.preso > 0.6) {
    b.lado = -b.lado;
    b.preso = 0;
  }
}
function mirarPeca(m, b, f, p) {
  if (b.espera) return;
  avisar(m, b, { t: f.prepara, peca: p.id, a: Math.atan2(p.z + medidas(p).h / 2 - b.z, p.x + medidas(p).w / 2 - b.x) });
}
function pecaNoEscuro(m, b, ate) {
  let melhor = null;
  let d = ate;
  const c = m.terreno;
  const vistos = new Set();
  const x0 = Math.floor((b.x - ate) / CHUNK) - 0;
  const x1 = Math.floor((b.x + ate) / CHUNK);
  const z0 = Math.floor((b.z - ate) / CHUNK);
  const z1 = Math.floor((b.z + ate) / CHUNK);
  for (let z = z0; z <= z1; z++) {
    for (let x = x0; x <= x1; x++) {
      for (const p of Object.values(c.registros.get(`${x},${z}`)?.pecas ?? {})) {
        if (vistos.has(p.id) || PECAS[p.tipo].piso || PECAS[p.tipo].teto || PECAS[p.tipo].fio || PECAS[p.tipo].aciona === 'pisa' || PECAS[p.tipo].luz?.fraca || PECAS[p.tipo].logica) continue; // na placa ele pisa, e pela tocha ele passa
        vistos.add(p.id);
        const q = distPeca(p, b.x, b.z);
        if (q < d && !c.protegida(p, m.tempo)) {
          d = q;
          melhor = p;
        }
      }
    }
  }
  return melhor;
}
