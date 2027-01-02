// O segundo especial de cada estilo de arma, que abre no nível 3 dela. Números e frases em SEGUNDAS (./dados/habilidades.js); qual dos dois
// sai é da arma (`usaSegundo`, em ./armas.js). Estilo novo: uma entrada em SOLTAR (os que atiram têm função própria) e outra em SEGUNDAS.
// Todos levam o encantamento e os atributos da arma. Cada um recebe a arma, em vez de ler a mão.
// O que fica para daqui a pouco mora em `j.armado` ({ tipo, t, arma, golpe... }): a guarda da espada, o salto do machado e o embalo do
// primeiro golpe do mangual. `parar` o larga.
import { GENTE, PASSO } from './dados/regras.js';
import { AVANCO_VEL, BUMERANGUE, VEL_DO_TIRO } from './dados/combate.js';
import { SEGUNDAS, jeitoDe } from './dados/habilidades.js';
import { poderDe, poderDoTiro } from './armas.js';
import { causaDeGolpe } from './esquiva.js';
import { BICHOS } from './dados/bichos.js';
import { aoPegar, gastarSequencia } from './dons.js';
import { emPaz, ferirCom, feriveis, fichaDe, gastar, juntoDe, vivosPerto } from './golpes.js';
import { brilhar, crescer } from './habilidades.js';
import { armaDoTiro, comMao, ladoDo } from './maos.js';
import { alvos, bater, contarGolpe, darImpulso, lancar } from './pancada.js';

const aqui = (j) => ({ x: j.x, z: j.z });
// um alvo só: o mais perto que não está em paz e, sem nenhum, o mais perto
function umSo(m, j, a, longe) {
  const perto = alvos(m, j.x, j.z, a, longe, 0.6);
  return perto.find(({ b }) => !emPaz(b)) ?? perto[0];
}
// onde cai o que se manda de longe: em cima de quem está na frente até `longe` ou, sem ninguém, a `ate` blocos; parede segura antes
export function naPonta(m, j, a, longe, ate) {
  const alvo = umSo(m, j, a, longe)?.b;
  const onde = alvo ?? { x: j.x + Math.cos(a) * ate, z: j.z + Math.sin(a) * ate };
  const k = alvo ? 1 : m.terreno.linhaLivre(j.x, j.z, onde.x, onde.z, m.tempo);
  return { alvo, ponto: { x: j.x + (onde.x - j.x) * k, z: j.z + (onde.z - j.z) * k } };
}
// anda em linha reta até `passo` blocos, em `dura` segundos (sem ele, na velocidade do golpe), e conta à tela; parede para antes
function avancar(m, j, a, passo, n, dura) {
  const fim = aqui(j);
  if (passo > 0) m.terreno.mover(fim, Math.cos(a) * passo, Math.sin(a) * passo, GENTE.raio, m.tempo, 'nada');
  const andou = Math.hypot(fim.x - j.x, fim.z - j.z);
  j.a = a;
  const tempo = dura ?? andou / AVANCO_VEL;
  if (andou > 1e-3) darImpulso(m, j, andou, tempo);
  contarGolpe(m, j, a, { d: andou, v: dura ? andou / dura : AVANCO_VEL, n, seg: true });
  return fim;
}
// fere cada um de `quem` com o golpe, empurrando para longe de `de`, e gasta um uso
export function ferirCada(m, j, quem, golpe, arma, poder, de = j) {
  const { dano, nivel, empurra, parte = 1, sangra, atordoa } = golpe;
  for (const b of quem) ferirCom(m, b, dano * parte, j, arma, { nivel, empurra, sangra, atordoa, parte, enche: true, ...poder, a: Math.atan2(b.z - de.z, b.x - de.x) });
  if (!quem.length) return;
  gastar(m, j);
  aoPegar(m, j, arma);
}
export const semPaz = (lista) => lista.map(({ b }) => b).filter((b) => !emPaz(b));

// cada uma recebe o golpe pesado já com o dano da carga, e devolve onde a pessoa parou
const SOLTAR = {
  espada(m, j, a, c, golpe, arma) {
    const guarda = crescer(SEGUNDAS.espada.guarda, c);
    j.a = a;
    j.armado = { tipo: 'guarda', t: guarda, arma: arma.i, golpe, poder: poderDe(arma), troco: null };
    j.recarga = Math.max(j.recarga, guarda);
    m.evento('guardou', j.x, j.z, { j: j.id, a, s: guarda });
    return aqui(j);
  },
  adaga(m, j, a, c, golpe, arma) {
    const h = SEGUNDAS.adaga;
    const poder = poderDe(arma);
    const fim = avancar(m, j, a, 0, golpe.n);
    ferirCada(m, j, semPaz(alvos(m, j.x, j.z, 0, crescer(h.raio, c), Math.PI)), { ...golpe, nivel: 1, parte: h.parte }, arma.i, poder);
    return fim;
  },
  // sem ninguém na frente não pula: para golpear o ar não tirar a pessoa da luz
  machado(m, j, a, c, golpe, arma) {
    const h = SEGUNDAS.machado;
    const alvo = umSo(m, j, a, golpe.alcance + crescer(h.busca, c));
    if (!alvo) return bater(m, j, a, { ...golpe, seg: true }).fim;
    const para = Math.atan2(alvo.b.z - j.z, alvo.b.x - j.x);
    const poder = poderDe(arma);
    const fim = avancar(m, j, para, Math.max(0, alvo.d - juntoDe(alvo.b)), golpe.n, h.ar);
    j.armado = { tipo: 'salto', t: h.ar, arma: arma.i, golpe, poder, alvo: alvo.b.id, fim };
    return fim;
  },
  lanca(m, j, a, c, golpe, arma) {
    const h = SEGUNDAS.lanca;
    const fim = avancar(m, j, a, 0, golpe.n);
    // `solta`: passa por quem está em paz
    lancar(m, j, a, 'lancada', h.vel, { arma: arma.i, resta: crescer(h.longe, c), dano: golpe.dano, empurra: golpe.empurra, nivel: 2, fura: null, solta: true, ...poderDoTiro(poderDe(arma)) });
    return fim;
  },
  manopla(m, j, a, c, golpe, arma) {
    const h = SEGUNDAS.manopla;
    const poder = poderDe(arma);
    const fim = avancar(m, j, a, 0, golpe.n);
    ferirCada(m, j, semPaz(alvos(m, j.x, j.z, a, crescer(h.raio, c), h.arco)), { ...golpe, empurra: h.empurra, parte: h.parte }, arma.i, poder);
    return fim;
  },
  foice(m, j, a, c, golpe, arma) {
    const h = SEGUNDAS.foice;
    const alvo = umSo(m, j, a, golpe.alcance + crescer(h.busca, c));
    if (!alvo) return bater(m, j, a, { ...golpe, seg: true }).fim;
    const poder = poderDe(arma);
    const para = Math.atan2(alvo.b.z - j.z, alvo.b.x - j.x);
    const fim = avancar(m, j, para, Math.max(0, Math.min(golpe.avanco + h.busca, alvo.d - juntoDe(alvo.b))), golpe.n);
    ferirCada(m, j, [alvo.b], { ...golpe, sangra: h.sangra }, arma.i, poder);
    return fim;
  },
  // o dano já vem com a sequência; gastá-la soma mais
  bastao(m, j, a, c, golpe, arma) {
    const h = SEGUNDAS.bastao;
    const alvo = umSo(m, j, a, golpe.alcance + crescer(h.busca, c));
    if (!alvo) return bater(m, j, a, { ...golpe, seg: true }).fim;
    const poder = poderDe(arma);
    const n = gastarSequencia(m, j, arma.i);
    const para = Math.atan2(alvo.b.z - j.z, alvo.b.x - j.x);
    const fim = avancar(m, j, para, Math.max(0, Math.min(golpe.avanco + h.busca, alvo.d - juntoDe(alvo.b))), golpe.n);
    ferirCada(m, j, [alvo.b], { ...golpe, parte: h.parte + h.cada * n, empurra: h.empurra }, arma.i, poder);
    gastarSequencia(m, j, arma.i); // esta pancada fecha a conta, e não abre outra
    return fim;
  },
  mangual(m, j, a, c, golpe, arma) {
    const h = SEGUNDAS.mangual;
    const alvo = umSo(m, j, a, golpe.alcance + crescer(h.busca, c));
    if (!alvo) return bater(m, j, a, { ...golpe, seg: true }).fim;
    const { b, d } = alvo;
    const poder = poderDe(arma);
    const fim = avancar(m, j, Math.atan2(b.z - j.z, b.x - j.x), 0, golpe.n);
    m.evento('enlacou', j.x, j.z, { j: j.id, x2: Math.round(b.x * 100) / 100, z2: Math.round(b.z * 100) / 100 });
    ferirCada(m, j, [b], { ...golpe, parte: h.parte, empurra: 0, atordoa: h.atordoa }, arma.i, poder);
    // bicho pesado vem menos
    const peso = b.viajante || b.golem ? 1 : Math.max(1, fichaDe(b).peso ?? BICHOS[b.tipo].peso);
    const puxa = Math.max(0, d - juntoDe(b) - 0.2) / peso;
    if (b.vida > 0 && puxa > 0) b.emp = { x: ((j.x - b.x) / d) * (puxa / 0.15), z: ((j.z - b.z) / d) * (puxa / 0.15), t: 0.15 };
    return fim;
  },
  // quem solta a segunda magia é `soltarMagia`, em ./combate.js
  cajado(m, j, a, c, golpe, arma) {
    const h = SEGUNDAS.cajado;
    const fim = avancar(m, j, a, 0, golpe.n);
    j.eco = { i: arma.i, ate: m.tempo + h.eco };
    ferirCada(m, j, semPaz(alvos(m, j.x, j.z, a, crescer(h.raio, c), Math.PI)), { ...golpe, parte: h.parte, empurra: h.empurra }, arma.i, poderDe(arma));
    return fim;
  },
  cetro(m, j, a, c, golpe, arma) {
    const h = SEGUNDAS.cetro;
    const alvo = umSo(m, j, a, golpe.alcance + crescer(h.busca, c))?.b;
    if (!alvo) return bater(m, j, a, { ...golpe, seg: true }).fim;
    const fim = avancar(m, j, Math.atan2(alvo.z - j.z, alvo.x - j.x), 0, golpe.n);
    ferirCada(m, j, [alvo], { ...golpe, parte: h.parte, empurra: 0.3 }, arma.i, poderDe(arma));
    if (alvo.vida > 0 && !alvo.morreu) {
      alvo.marca = { mais: h.mais, ate: m.tempo + h.dura };
      m.evento('marcou', alvo.x, alvo.z, { j: j.id, b: alvo.id, s: h.dura });
    }
    return fim;
  },
};
export const soltarSegundo = (m, j, a, estilo, c, golpe, arma) => SOLTAR[estilo](m, j, a, c, golpe, arma);

// ---- a guarda, o salto e o embalo do mangual, que terminam depois
// o golpe que chega na guarda não fere: devolve true, e o troco sai no passo seguinte, fora da vez de quem bateu
export function aparar(m, j, causa, quem) {
  const r = j.armado;
  if (r?.tipo !== 'guarda' || !causaDeGolpe(causa) || j.mao?.i !== r.arma) return false;
  r.troco = { quem: quem?.id ?? null, a: quem ? Math.atan2(quem.z - j.z, quem.x - j.x) : j.a };
  j.invencivel = Math.max(j.invencivel, SEGUNDAS.espada.livre);
  m.evento('aparou', j.x, j.z, { j: j.id, a: r.troco.a });
  return true;
}
const TERMINAR = {
  guarda(m, j, { golpe, poder, arma, troco }) {
    if (!troco) return;
    const h = SEGUNDAS.espada;
    j.a = troco.a;
    j.recarga = Math.min(j.recarga, 0.2);
    contarGolpe(m, j, troco.a, { d: 0, v: 1, n: golpe.n, seg: true });
    const quem = alvos(m, j.x, j.z, troco.a, golpe.alcance + h.alcanca, golpe.arco).map(({ b }) => b).filter((b) => b.id === troco.quem || !emPaz(b));
    ferirCada(m, j, quem, { ...golpe, parte: h.parte }, arma, poder);
  },
  embalo(m, j, { golpe, a }) {
    bater(m, j, a, golpe);
  },
  // cai em quem escolheu; se ele saiu, em quem estiver ali
  salto(m, j, { golpe, poder, arma, alvo, fim }) {
    const h = SEGUNDAS.machado;
    m.evento('racha', fim.x, fim.z, { j: j.id, r: h.cai });
    const ali = (b) => !b.sumido && !b.morreu && Math.hypot(b.x - fim.x, b.z - fim.z) <= juntoDe(b) + h.cai && m.terreno.ve(fim, b, m.tempo);
    const b = feriveis(m).find((o) => o.id === alvo && ali(o)) ?? semPaz(alvos(m, fim.x, fim.z, 0, h.cai, Math.PI))[0];
    if (b) ferirCada(m, j, [b], { ...golpe, parte: h.parte }, arma, poder, fim);
  },
};
export function seguirArmado(m, j, dt) {
  const r = j.armado;
  // trocou de arma no meio: não sai mais nada
  if (j[ladoDo(r)]?.i !== r.arma) return void (j.armado = null);
  r.t -= dt;
  if (!r.troco && r.t > 1e-9) return;
  j.armado = null;
  comMao(j, ladoDo(r), () => TERMINAR[r.tipo](m, j, r));
}

// ---- os que atiram. `arma` é o item e `ficha`, a dele na luta
export function ciranda(m, j, a, c, dano, arma, ficha) {
  const h = SEGUNDAS.bumerangue;
  const falta = crescer(h.dura, c);
  j.recarga += falta; // pegar na volta libera antes
  lancar(m, j, a, 'bumerangue', 0, {
    arma: arma.i, resta: 1, dano, empurra: ficha.empurra, nivel: 2, fura: [], ...poderDoTiro(poderDe(arma)), vive: BUMERANGUE.dura, gasta: true, ciranda: { falta, a, levou: {} },
  });
  const brilho = jeitoDe(arma.i)?.brilho;
  if (brilho) brilhar(m, j, j, brilho);
  m.evento('atirou', j.x, j.z, { j: j.id, a, m: 'bumerangue', forte: true, seg: 1 });
}
// um passo da volta; false quando acabou. Cada um leva outra de `cada` em `cada` segundos, e só a primeira é golpe forte
export function girarEmVolta(m, t, j) {
  const h = SEGUNDAS.bumerangue;
  const g = t.ciranda;
  g.falta -= PASSO;
  g.a += h.volta * PASSO;
  Object.assign(t, { x: j.x + Math.cos(g.a) * h.raio, z: j.z + Math.sin(g.a) * h.raio, vx: 0, vz: 0 });
  for (const b of semPaz(alvos(m, j.x, j.z, g.a, h.raio, 0.5))) {
    if (g.levou[b.id] > m.tempo) continue;
    const nivel = b.id in g.levou ? 0 : 1;
    g.levou[b.id] = m.tempo + h.cada;
    ferirCom(m, b, t.dano * h.parte, j, t.arma, { nivel, empurra: t.empurra, enche: nivel > 0, parte: h.parte, encanto: t.e, atributos: t.at, a: Math.atan2(b.z - j.z, b.x - j.x) });
    if (t.gasta && armaDoTiro(j, t)) gastar(m, j, ladoDo(t));
    t.gasta = false;
  }
  if (g.falta > 1e-9) return true;
  t.ciranda = null;
  return false;
}

// cai em cima de quem está na frente ou, sem ninguém, a `ate` blocos; parede segura antes
export function chover(m, j, a, c, dano, arma, ficha) {
  const h = SEGUNDAS.arco;
  const { ponto } = naPonta(m, j, a, ficha.longe, h.ate);
  lancar(m, j, a, 'chuva', 0, { ...ponto, arma: arma.i, dano, nivel: 1, empurra: 0.1, r: crescer(h.raio, c), cai: h.cai, levas: h.levas, ...poderDoTiro(poderDe(arma)) });
  const brilho = jeitoDe(arma.i)?.brilho;
  if (brilho) brilhar(m, j, ponto, brilho);
  m.evento('atirou', j.x, j.z, { j: j.id, a, forte: true, seg: 1 });
}
// um passo da chuva: espera, e depois cai uma leva de cada vez. Só a primeira enche a Linha e gasta o arco
export function passarChuva(m, t, j) {
  const h = SEGUNDAS.arco;
  t.cai -= PASSO;
  if (t.cai > 1e-9) return;
  t.cai += h.cada;
  const primeira = t.levas === h.levas;
  m.evento('choveu', t.x, t.z, { j: t.j, r: t.r });
  const quem = vivosPerto(m, t, t.r).filter((b) => !emPaz(b));
  for (const b of quem) ferirCom(m, b, t.dano * h.parte, j, t.arma, { nivel: t.nivel, empurra: t.empurra, enche: primeira, parte: h.parte, encanto: t.e, atributos: t.at, a: Math.atan2(b.z - t.z, b.x - t.x) });
  if (quem.length && !t.gastou && armaDoTiro(j, t)) {
    gastar(m, j, ladoDo(t));
    t.gastou = true;
  }
  if (--t.levas <= 0) t.fim = true;
}

// uma centelha para cada um dos mais perto, de qualquer lado; com menos gente que centelhas, elas se repetem
export function enxame(m, j, a, c, dano, arma, ficha) {
  const h = SEGUNDAS.varinha;
  const perto = semPaz(alvos(m, j.x, j.z, a, ficha.longe, Math.PI)).slice(0, h.quantas);
  const poder = poderDoTiro(poderDe(arma));
  for (let k = 0; k < h.quantas; k++) {
    lancar(m, j, a + (k - (h.quantas - 1) / 2) * h.abre, 'centelha', VEL_DO_TIRO.centelha, {
      arma: arma.i, resta: ficha.longe * 1.5, dano, parte: h.parte, empurra: ficha.empurra, nivel: 1, fura: null, ...poder,
      busca: perto[k % (perto.length || 1)]?.id, ...(k ? { solta: true } : { passa: true }),
    });
  }
  const brilho = jeitoDe(arma.i)?.brilho;
  if (brilho) brilhar(m, j, j, brilho);
  m.evento('atirou', j.x, j.z, { j: j.id, a, m: 'varinha', forte: true, seg: 1 });
}
// vira o tiro para quem ele persegue; se esse já caiu, segue reto
export function perseguir(m, t) {
  const b = feriveis(m).find((o) => o.id === t.busca);
  if (!b || b.sumido || b.morreu) return void (t.busca = null);
  const vel = Math.hypot(t.vx, t.vz);
  const vai = Math.atan2(t.vz, t.vx);
  const falta = Math.atan2(b.z - t.z, b.x - t.x) - vai;
  const vira = SEGUNDAS.varinha.vira * PASSO;
  const a = vai + Math.max(-vira, Math.min(vira, Math.atan2(Math.sin(falta), Math.cos(falta))));
  Object.assign(t, { vx: Math.cos(a) * vel, vz: Math.sin(a) * vel });
}
