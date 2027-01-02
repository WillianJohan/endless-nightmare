// A habilidade de cada estilo de arma, que sai no golpe pesado; a segunda, da arma de nível 3, está em ./segundos.js. Números e frases em ./dados/habilidades.js. Estilo novo: uma
// entrada em SOLTAR e outra em HABILIDADES. O encantamento e os atributos da arma vão no golpe e na flecha do meio; onda,
// rachadura, estouro e flecha do lado não os levam.
import { GENTE, PASSO } from './dados/regras.js';
import { ALCANCE_MINIMO, HABILIDADES, jeitoDe } from './dados/habilidades.js';
import { abencoar, aoPegar } from './dons.js';
import { BICHOS } from './dados/bichos.js';
import { poderDe, poderDoTiro, usaSegundo } from './armas.js';
import { emPaz, ferirCom, fichaDe, gastar, juntoDe, vivosPerto } from './golpes.js';
import { ferirCada, naPonta, semPaz, soltarSegundo } from './segundos.js';
import { armaDoTiro, comMao, ladoDo } from './maos.js';
import { acertar, alvos, bater, contarGolpe, darImpulso, lancar, naFaixa } from './pancada.js';

export const crescer = (n, c) => n * (ALCANCE_MINIMO + (1 - ALCANCE_MINIMO) * c);

// o chão racha em volta de `de`: fere menos que o golpe e atordoa. `fora` são os que o golpe já pegou
export function rachar(m, j, de, { raio, dano, fora }) {
  m.evento('racha', de.x, de.z, { j: j.id, r: raio });
  for (const { b } of alvos(m, de.x, de.z, 0, raio, Math.PI)) {
    if (!fora.includes(b) && !emPaz(b)) acertar(m, j, b, dano, { nivel: 2, empurra: 0.4, de });
  }
}

// corre em linha reta até `alvo` e fere todos os da faixa. `passo` é quanto se quer andar; parede para antes
function correr(m, j, alvo, passo, { golpe, vel, largura, alem = 0 }) {
  const a = Math.atan2(alvo.z - j.z, alvo.x - j.x);
  const de = { x: j.x, z: j.z };
  const fim = { ...de };
  m.terreno.mover(fim, Math.cos(a) * passo, Math.sin(a) * passo, GENTE.raio, m.tempo, 'nada');
  const andou = Math.hypot(fim.x - de.x, fim.z - de.z);
  j.a = a;
  if (andou > 1e-3) darImpulso(m, j, andou, andou / vel);
  contarGolpe(m, j, a, { d: andou, v: vel, n: golpe.n });
  const pegou = naFaixa(m, de.x, de.z, a, andou + alem, largura).filter((b) => b === alvo || !emPaz(b));
  const poder = poderDe(j.mao);
  for (const b of pegou) acertar(m, j, b, golpe.dano, { nivel: golpe.nivel, empurra: golpe.empurra, enche: true, ...poder, de: alem ? de : fim });
  if (pegou.length) gastar(m, j);
  return fim;
}
// o primeiro da frente até `longe`; sem ninguém a pessoa não corre, para golpear o ar não a tirar da luz
export const daFrente = (m, j, a, longe) => alvos(m, j.x, j.z, a, longe, 0.6)[0];

// cada uma recebe o golpe pesado já com o dano da carga e a arma, e devolve onde a pessoa parou
const SOLTAR = {
  espada(m, j, a, c, golpe) {
    const h = HABILIDADES.espada;
    const arma = j.mao?.i;
    const { pegou, fim } = bater(m, j, a, golpe);
    // a arma pode ter quebrado no talho: a onda sai do mesmo jeito
    lancar(m, j, a, 'onda', h.vel, {
      arma, resta: crescer(h.longe, c), dano: golpe.dano * h.parte, area: h.largura, empurra: golpe.empurra * 0.4, nivel: 1,
      fura: pegou.map((b) => b.id), gasta: !pegou.length,
    });
    return fim;
  },
  adaga(m, j, a, c, golpe) {
    const h = HABILIDADES.adaga;
    const alvo = daFrente(m, j, a, golpe.alcance + crescer(h.busca, c));
    if (!alvo) return bater(m, j, a, golpe).fim;
    j.invencivel = Math.max(j.invencivel, h.livre);
    return correr(m, j, alvo.b, Math.min(h.passo, alvo.d + juntoDe(alvo.b)), { ...h, golpe });
  },
  machado(m, j, a, c, golpe) {
    const h = HABILIDADES.machado;
    const { pegou, fim } = bater(m, j, a, golpe);
    rachar(m, j, fim, { raio: crescer(h.raio, c), dano: golpe.dano * h.parte, fora: pegou });
    return fim;
  },
  lanca(m, j, a, c, golpe) {
    const h = HABILIDADES.lanca;
    const busca = crescer(h.busca, c);
    const alvo = daFrente(m, j, a, golpe.alcance + busca);
    if (!alvo) return bater(m, j, a, golpe).fim;
    return correr(m, j, alvo.b, Math.max(0, Math.min(busca, alvo.d - juntoDe(alvo.b))), { ...h, golpe, alem: golpe.alcance });
  },
  // o primeiro soco sai já, com o que a mão fizer; os outros vêm em `rajar`
  manopla(m, j, a, c, golpe) {
    const { socos, cada } = HABILIDADES.manopla;
    const soco = { ...golpe, dano: golpe.dano / socos, empurra: 0, nivel: 0, parte: 1 / socos };
    j.rajada = { restam: socos - 1, t: cada, a, parte: 1 / socos, arma: j.mao.i, poder: poderDe(j.mao), soco, final: golpe.empurra };
    j.recarga = Math.max(j.recarga, socos * cada + 0.15);
    return bater(m, j, a, soco).fim;
  },
  // corta a volta inteira e puxa quem ficou longe; o que está na ponta sente menos
  foice(m, j, a, c, golpe) {
    const h = HABILIDADES.foice;
    const { pegou, fim } = bater(m, j, a, { ...golpe, arco: Math.PI, empurra: 0 });
    for (const { b, d } of alvos(m, fim.x, fim.z, 0, crescer(h.raio, c), Math.PI)) {
      if (b.vida <= 0 || (emPaz(b) && !pegou.includes(b))) continue;
      const para = Math.atan2(fim.z - b.z, fim.x - b.x);
      // bicho pesado vem menos
      const peso = b.viajante || b.golem ? 1 : Math.max(1, fichaDe(b).peso ?? BICHOS[b.tipo].peso);
      const puxa = { x: Math.cos(para), z: Math.sin(para), d: Math.max(0, d - juntoDe(b) - 0.2) / peso };
      if (!pegou.includes(b)) ferirCom(m, b, golpe.dano * h.parte, j, j.mao?.i, { nivel: 1 });
      if (b.vida > 0 && puxa.d > 0) b.emp = { x: (puxa.x * puxa.d) / 0.15, z: (puxa.z * puxa.d) / 0.15, t: 0.15 };
    }
    return fim;
  },
  // a primeira volta sai já; as outras vêm em `rajar`, e andam com a pessoa
  bastao(m, j, a, c, golpe, arma) {
    const { voltas, cada, raio, parte } = HABILIDADES.bastao;
    const poder = poderDe(arma);
    const soco = { dano: golpe.dano * parte, alcance: crescer(raio, c), arco: Math.PI };
    j.rajada = { restam: voltas - 1, t: cada, cada, a, parte, arma: arma.i, poder, soco, final: golpe.empurra, poupa: true };
    j.recarga = Math.max(j.recarga, voltas * cada + 0.1);
    contarGolpe(m, j, a, { d: 0, v: 1, n: golpe.n });
    ferirCada(m, j, semPaz(alvos(m, j.x, j.z, a, soco.alcance, Math.PI)), { dano: golpe.dano, parte, nivel: 1, empurra: 0 }, arma.i, poder);
    return { x: j.x, z: j.z };
  },
  mangual(m, j, a, c, golpe, arma) {
    const h = HABILIDADES.mangual;
    const poder = poderDe(arma);
    const { ponto, alvo } = naPonta(m, j, a, golpe.alcance + crescer(h.busca, c), h.ate);
    j.a = Math.atan2(ponto.z - j.z, ponto.x - j.x);
    contarGolpe(m, j, j.a, { d: 0, v: 1, n: golpe.n });
    const raio = crescer(h.raio, c);
    m.evento('racha', ponto.x, ponto.z, { j: j.id, r: raio });
    ferirCada(m, j, vivosPerto(m, ponto, raio).filter((b) => b === alvo || !emPaz(b)), { ...golpe, parte: h.parte, empurra: 0.6 }, arma.i, poder, ponto);
    return ponto;
  },
  cajado(m, j, a, c, golpe, arma) {
    const h = HABILIDADES.cajado;
    const { ponto } = naPonta(m, j, a, crescer(h.longe, c), h.ate);
    j.a = Math.atan2(ponto.z - j.z, ponto.x - j.x);
    contarGolpe(m, j, j.a, { d: 0, v: 1, n: golpe.n });
    lancar(m, j, j.a, 'estrela', 0, { ...ponto, arma: arma.i, dano: golpe.dano, nivel: golpe.nivel, empurra: 1, r: crescer(h.raio, c), cai: h.cai, ...poderDoTiro(poderDe(arma)) });
    return ponto;
  },
  cetro(m, j, a, c, golpe, arma) {
    const h = HABILIDADES.cetro;
    j.a = a;
    contarGolpe(m, j, a, { d: 0, v: 1, n: golpe.n });
    abencoar(m, j, h.dura);
    ferirCada(m, j, semPaz(alvos(m, j.x, j.z, a, crescer(h.raio, c), Math.PI)), { ...golpe, parte: h.parte }, arma.i, poderDe(arma));
    return { x: j.x, z: j.z };
  },
  mao(m, j, a, c, golpe) {
    return bater(m, j, a, { ...golpe, empurra: golpe.empurra * HABILIDADES.mao.empurra }).fim;
  },
};

// solta a habilidade que está no botão de `arma`, a primeira ou a segunda
export function soltarHabilidade(m, j, a, estilo, c, golpe, arma = j.mao) {
  const brilho = jeitoDe(arma?.i)?.brilho;
  const fim = usaSegundo(arma) ? soltarSegundo(m, j, a, estilo, c, golpe, arma) : SOLTAR[estilo](m, j, a, c, golpe, arma);
  if (brilho) brilhar(m, j, fim, brilho);
}

// os golpes que faltam da rajada (os socos da manopla, as voltas do bastão): param se a pessoa trocar de arma, apanhar ou esquivar (`parar`).
// `poupa`: a volta inteira passa por quem está em paz
export function rajar(m, j, dt) {
  const r = j.rajada;
  const arma = j[ladoDo(r)];
  if (arma && arma.i !== r.arma) return void (j.rajada = null);
  r.t -= dt;
  if (r.t > 1e-9) return;
  r.t += r.cada ?? HABILIDADES.manopla.cada;
  r.restam--;
  const fim = r.restam <= 0;
  const { dano, alcance, arco } = r.soco;
  comMao(j, ladoDo(r), () => contarGolpe(m, j, r.a, { d: 0, v: 1, n: fim ? (r.n ?? 3) : 1 + (r.restam % 2) }));
  const pegos = alvos(m, j.x, j.z, r.a, alcance, arco).filter(({ b }) => !r.poupa || !emPaz(b));
  for (const { b } of pegos)
    ferirCom(m, b, dano, j, r.arma, { nivel: fim ? (r.nivel ?? 2) : 0, empurra: fim ? r.final : 0, enche: fim, ...r.poder, parte: r.parte, a: Math.atan2(b.z - j.z, b.x - j.x) });
  if (pegos.length) aoPegar(m, j, r.arma);
  if (fim) j.rajada = null;
}

// ---- a varinha e o cajado: o que fica no ar
export function soltarOrbe(m, j, a, c, dano, arma, ficha) {
  const h = HABILIDADES.varinha;
  lancar(m, j, a, 'orbe', h.vel, { arma: arma.i, resta: crescer(h.longe, c), dano, empurra: ficha.empurra, r: crescer(h.raio, c), levou: {}, gasta: true, ...poderDoTiro(poderDe(arma)) });
  const brilho = jeitoDe(arma.i)?.brilho;
  if (brilho) brilhar(m, j, j, brilho);
  m.evento('atirou', j.x, j.z, { j: j.id, a, m: 'varinha', forte: true });
}
// um passo da esfera: cada um leva outra de `cada` em `cada` segundos, e só a primeira é golpe forte
export function passarOrbe(m, t, j) {
  const h = HABILIDADES.varinha;
  for (const b of vivosPerto(m, t, t.r)) {
    if (emPaz(b) || t.levou[b.id] > m.tempo) continue;
    const nivel = b.id in t.levou ? 0 : 1;
    t.levou[b.id] = m.tempo + h.cada;
    ferirCom(m, b, t.dano * h.parte, j, t.arma, { nivel, empurra: nivel ? t.empurra : 0, enche: nivel > 0, parte: h.parte, encanto: t.e, atributos: t.at, a: Math.atan2(b.z - t.z, b.x - t.x) });
    if (t.gasta && armaDoTiro(j, t)) gastar(m, j, ladoDo(t));
    t.gasta = false;
  }
}
// um passo da estrela: espera lá em cima e cai uma vez só
export function cairEstrela(m, t, j) {
  const { parte } = HABILIDADES.cajado;
  t.cai -= PASSO;
  if (t.cai > 1e-9) return;
  t.fim = true;
  m.evento('caiuEstrela', t.x, t.z, { j: t.j, r: t.r });
  const quem = vivosPerto(m, t, t.r).filter((b) => !emPaz(b));
  for (const b of quem) ferirCom(m, b, t.dano * parte, j, t.arma, { nivel: t.nivel, empurra: t.empurra, enche: true, parte, encanto: t.e, atributos: t.at, a: Math.atan2(b.z - t.z, b.x - t.x) });
  if (quem.length && armaDoTiro(j, t)) gastar(m, j, ladoDo(t));
}

// o tiro carregado: a flecha do meio atravessa e as dos lados saem de graça; a besta troca o leque por um virote que estoura
export function soltarLeque(m, j, a, arma, dano, poder) {
  const h = HABILIDADES.arco;
  const { estoura } = jeitoDe(j.mao.i) ?? {};
  // `leque` é de quem as três já pegaram: de perto, cada bicho leva uma só
  const brilho = jeitoDe(j.mao.i)?.brilho;
  const flecha = { resta: arma.longe, empurra: arma.empurra ?? 0.3, leque: [] };
  lancar(m, j, a, 'flecha', 16, { ...flecha, dano, nivel: 2, fura: estoura ? null : [], estoura, brilho, ...poderDoTiro(poder) });
  if (!estoura) for (const lado of [-h.abre, h.abre]) lancar(m, j, a + lado, 'flecha', 16, { ...flecha, dano: dano * h.parte, nivel: 1, fura: null, solta: true });
  m.evento('atirou', j.x, j.z, { j: j.id, a, forte: true });
}

// ---- o brilho do cristal: luz fraca, um por pessoa, que some sozinha
export function brilhar(m, j, { x, z }, { r, t }) {
  m.brilhos = m.brilhos.filter((o) => o.j !== j.id);
  m.brilhos.push({ x, z, r, t, j: j.id });
  m.evento('brilhou', x, z, { j: j.id, r, s: t });
}
export function esfriar(m) {
  if (!m.brilhos.length) return;
  for (const o of m.brilhos) o.t -= PASSO;
  m.brilhos = m.brilhos.filter((o) => o.t > 0);
}
