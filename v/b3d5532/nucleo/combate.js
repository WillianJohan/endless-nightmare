// O combate de gente: combo, golpe pesado, rolamento, a barra Linha e as magias. Quem anda é o aparelho de quem joga; aqui se
// decide quanto ele pode andar a mais (`extra`), e `passoImpulso` é a conta que os dois lados usam.
import { GENTE, NADO } from './dados/regras.js';
import { COISAS } from './dados/biomas.js';
import { ITENS } from './dados/itens.js';
import { BICHOS } from './dados/bichos.js';
import { AVANCO_VEL, ESTILOS, GUARDA, JANELA_COMBO, MAGIAS, NO_AR, PESADO, ROLAR } from './dados/combate.js';
import { tirar } from './bolsa.js';
import { ferirBicho, gastar, juntoDe } from './golpes.js';
import { cortar, serveNa } from './corte.js';

const SOBRA = 0.05; // o resto de espera que já não conta
const volta = (a) => Math.atan2(Math.sin(a), Math.cos(a));

export const fichaArma = (j) => (j.mao && ITENS[j.mao.i].mao) || null;
export const estiloDe = (arma) => ESTILOS[arma?.estilo ?? 'mao'];

// o que uma pessoa tem de combate quando entra no mundo (nada disto, fora a Linha e as magias, atravessa uma saída)
export function prontoParaLutar(j) {
  j.linha ??= 0;
  j.magias ??= Object.keys(MAGIAS);
  parar(j);
  Object.assign(j, { rola: 0, rolaEspera: 0, invencivel: 0, freio: 0, extra: 0, extraAte: 0 });
}
// larga o que estava armado: combo, carga, comando guardado e remendo
export function parar(j) {
  Object.assign(j, { combo: 0, comboAte: 0, carga: 0, carregaEm: null, carregaArma: null, fila: null, cura: null });
}

// guarda o pedido que chegou um pouco antes da hora; `espera` é quanto falta para poder
export function naHora(j, espera, fazer, guardar) {
  if (espera <= SOBRA) return fazer();
  if (espera > GUARDA + 1e-9) return false;
  // o rolamento guardado é a fuga: o que chega depois não toma o lugar dele
  if (j.fila?.t === 'rolar' && guardar.t !== 'rolar') return false;
  j.fila = guardar;
  return true;
}

// ---- o passo do golpe e do rolamento
function darImpulso(m, j, dist, dura) {
  // não soma: vale o maior entre o que ainda resta e o novo, senão golpear o ar junta folga para um salto
  if (dist >= (m.tempo < j.extraAte ? j.extra : 0)) {
    j.extra = dist;
    j.extraAte = m.tempo + dura + ROLAR.sobra;
  }
  j.freio = Math.max(j.freio, dura);
}
// anda o impulso `{ a, resta, vel }` em `corpo`; devolve false quando acabou. A tela usa a mesma conta
export function passoImpulso(terreno, corpo, imp, dt, tempo) {
  const d = Math.min(imp.resta, imp.vel * dt);
  if (d <= 0) return false;
  imp.resta -= d;
  terreno.mover(corpo, Math.cos(imp.a) * d, Math.sin(imp.a) * d, GENTE.raio, tempo, 'nada');
  return imp.resta > 1e-6;
}

function alvos(m, x, z, a, alcance, arco) {
  const achados = [];
  for (const b of m.bichos.values()) {
    if (b.sumido || b.morreu) continue;
    const dx = b.x - x;
    const dz = b.z - z;
    const d = Math.hypot(dx, dz);
    if (d > alcance + BICHOS[b.tipo].raio) continue;
    if (Math.abs(volta(Math.atan2(dz, dx) - a)) > arco && d > 0.7) continue;
    if (!m.terreno.ve({ x, z }, b, m.tempo)) continue;
    achados.push({ b, d });
  }
  return achados.sort((p, q) => p.d - q.d);
}

// de onde o tiro sai: um pouco à frente, sem passar para dentro do que for alto
function saida(m, j, a) {
  const x = j.x + Math.cos(a) * 0.4;
  const z = j.z + Math.sin(a) * 0.4;
  const k = m.terreno.linhaLivre(j.x, j.z, x, z, m.tempo);
  return { x: j.x + (x - j.x) * k, z: j.z + (z - j.z) * k };
}

// o golpe de perto: avança um passo (sem atravessar quem está na frente), vira para o mais perto e acerta todos do arco
function bater(m, j, a, { dano, alcance, arco, empurra, avanco, nivel, n }) {
  const frente = alvos(m, j.x, j.z, a, alcance + avanco, Math.min(arco, 0.8))[0];
  const passo = frente ? Math.max(0, Math.min(avanco, frente.d - juntoDe(frente.b))) : avanco * NO_AR;
  const fim = { x: j.x, z: j.z };
  if (passo) m.terreno.mover(fim, Math.cos(a) * passo, Math.sin(a) * passo, GENTE.raio, m.tempo, 'nada');
  const andou = Math.hypot(fim.x - j.x, fim.z - j.z);
  const achados = new Map(alvos(m, j.x, j.z, a, alcance, arco).map((o) => [o.b, o]));
  for (const o of alvos(m, fim.x, fim.z, a, alcance, arco)) if (!achados.has(o.b)) achados.set(o.b, o);
  const primeiro = [...achados.values()].sort((p, q) => p.d - q.d)[0];
  j.a = primeiro ? Math.atan2(primeiro.b.z - j.z, primeiro.b.x - j.x) : a;
  if (andou > 1e-3) darImpulso(m, j, andou, andou / AVANCO_VEL);
  // `d` e `v` contam à tela o passo que ela deve dar, na direção `dir`
  const passoDado = { d: Math.round(andou * 100) / 100, v: AVANCO_VEL, dir: a };
  m.evento('golpe', j.x, j.z, { j: j.id, a: j.a, n, arma: j.mao?.i ?? null, ...passoDado });
  const prata = ITENS[j.mao?.i]?.contraAvesso ?? 1;
  for (const { b } of achados.values()) {
    const para = Math.atan2(b.z - j.z, b.x - j.x);
    ferirBicho(m, b, b.virou ? dano * prata : dano, j, { nivel, empurra, a: para, enche: true });
  }
  if (achados.size) gastar(m, j);
  else baterNaCoisa(m, j, a, alcance, arco);
}
// o golpe que não pegou em bicho e pega numa árvore vale uma batida de E; sem a ferramenta, só o som surdo
function baterNaCoisa(m, j, a, alcance, arco) {
  let melhor = null;
  let menor = Infinity;
  const bx = Math.floor(j.x);
  const bz = Math.floor(j.z);
  for (let z = bz - 3; z <= bz + 3; z++) {
    for (let x = bx - 3; x <= bx + 3; x++) {
      const o = m.terreno.coisaEm(x, z, m.tempo);
      if (!o || o.tirado) continue;
      const d = COISAS[o.tipo];
      // só o que se corta ou minera e o que é duro; o que se cata não é alvo de golpe
      if (!d.corta && !d.solido) continue;
      const centro = { x: x + 0.5, z: z + 0.5 };
      const longe = Math.hypot(centro.x - j.x, centro.z - j.z);
      if (longe > Math.min(GENTE.alcanceMao, alcance + (m.terreno.raioDe(o.tipo) || 0)) || longe >= menor) continue;
      if (Math.abs(volta(Math.atan2(centro.z - j.z, centro.x - j.x) - a)) > arco && longe > 0.7) continue;
      if (!m.terreno.ve(j, centro, m.tempo)) continue;
      menor = longe;
      melhor = { o, d };
    }
  }
  if (!melhor) return;
  const { o, d } = melhor;
  if (serveNa(j.mao, d)) cortar(m, j, o, d);
  else m.evento('surdo', o.x + 0.5, o.z + 0.5, { j: j.id });
}

function atirar(m, j, a, arma, dano, forte) {
  if (arma.tiro === 'flecha') {
    if (!tirar(j.bolsa, 'flecha', 1)) {
      m.evento('semFlecha', j.x, j.z, { j: j.id });
      j.recarga = 0.5;
      j.combo = 0;
      return false;
    }
  } else {
    j.mao.n -= 1;
    if (!j.mao.n) j.mao = null;
  }
  j.v++;
  j.a = a;
  const vel = arma.tiro === 'flecha' ? 16 : 10;
  m.tiros.push({
    id: m.prox++,
    tipo: arma.tiro,
    ...saida(m, j, a),
    vx: Math.cos(a) * vel,
    vz: Math.sin(a) * vel,
    resta: arma.longe,
    dano,
    area: arma.area,
    empurra: arma.empurra ?? 0.3,
    nivel: forte === 2 ? 2 : forte,
    fura: forte === 2 ? [] : null,
    j: j.id,
  });
  m.evento('atirou', j.x, j.z, { j: j.id, a, ...(forte === 2 && { forte: true }) });
  return true;
}

export function golpeDeCombo(m, j, a) {
  const arma = fichaArma(j);
  j.dorme = null;
  j.cura = null;
  j.protegido = 0; // quem ataca abre mão da proteção de quem acabou de renascer
  if (arma?.tiro === 'frasco') {
    j.combo = 0;
    j.recarga = arma.ritmo;
    atirar(m, j, a, arma, arma.dano, 0);
    return true;
  }
  const e = estiloDe(arma);
  const mao = j.mao?.i ?? null;
  const n = j.comboDe === mao && m.tempo <= j.comboAte && j.combo < 3 ? j.combo + 1 : 1;
  const ritmo = (arma?.ritmo ?? e.ritmo) * e.tempos[n - 1];
  const dano = (arma?.dano ?? GENTE.danoMao) * e.danos[n - 1];
  Object.assign(j, { combo: n, comboDe: mao, comboAte: m.tempo + ritmo + JANELA_COMBO, recarga: ritmo });
  const nivel = n === 3 ? 1 : 0;
  if (arma?.tiro) {
    atirar(m, j, a, arma, dano, nivel);
    return true;
  }
  bater(m, j, a, {
    dano,
    alcance: arma?.alcance ?? e.alcance,
    arco: arma?.arco ?? e.arco,
    empurra: (arma?.empurra ?? e.empurra) * (n === 3 ? 2.2 : 1),
    avanco: e.avanco[n - 1],
    nivel,
    n,
  });
  return true;
}

// ---- golpe pesado
export function carregar(m, j) {
  const arma = fichaArma(j);
  if (arma?.tiro === 'frasco' || j.rola > 0) return false;
  j.dorme = null;
  j.cura = null;
  // apertar de novo sem soltar não zera o que já carregou
  if (j.carregaEm !== null && j.carregaArma === (j.mao?.i ?? null)) return true;
  j.carregaEm = m.tempo;
  j.carregaArma = j.mao?.i ?? null;
  j.carga = 0;
  return true;
}
// quanto carregou de verdade, medido aqui; null se não carregou o bastante
export function cargaValida(m, j, c) {
  if (j.carregaEm === null || j.carregaArma !== (j.mao?.i ?? null)) return null;
  const real = (m.tempo - j.carregaEm + PESADO.folgaRede) / estiloDe(fichaArma(j)).carga;
  const vale = Math.min(1, c, real);
  return vale >= PESADO.minimo ? vale : null;
}
export function golpePesado(m, j, a, c) {
  const arma = fichaArma(j);
  const e = estiloDe(arma);
  const dano = (arma?.dano ?? GENTE.danoMao) * (1 + (e.forte - 1) * c);
  j.protegido = 0;
  Object.assign(j, { carga: 0, carregaEm: null, combo: 0, comboAte: 0, cura: null, recarga: (arma?.ritmo ?? e.ritmo) * PESADO.espera });
  j.dorme = null;
  if (arma?.tiro) {
    atirar(m, j, a, arma, dano, 2);
    return true;
  }
  bater(m, j, a, {
    dano,
    alcance: (arma?.alcance ?? e.alcance) * PESADO.alcance,
    arco: Math.min(Math.PI, (arma?.arco ?? e.arco) * PESADO.arco),
    empurra: (arma?.empurra ?? e.empurra) * PESADO.empurra,
    avanco: e.avanco[0] * PESADO.avanco,
    nivel: 2,
    n: 4,
  });
  return true;
}

// ---- rolamento
export function rolar(m, j, a) {
  parar(j);
  Object.assign(j, { a, dorme: null, recarga: 0, rola: ROLAR.dura, rolaEspera: ROLAR.espera, invencivel: ROLAR.invencivel });
  const dist = ROLAR.dist * (m.terreno.naAgua(j.x, j.z) ? NADO.dash : 1);
  darImpulso(m, j, dist, ROLAR.dura);
  m.evento('rolou', j.x, j.z, { j: j.id, a, d: dist, v: dist / ROLAR.dura });
  return true;
}

// ---- magias
export function soltarMagia(m, j, a, nome) {
  const f = MAGIAS[nome];
  if (j.linha < f.custo || (nome === 'remendo' && j.cura)) return false;
  j.linha -= f.custo;
  Object.assign(j, { a, dorme: null, carga: 0, carregaEm: null, cura: null, recarga: f.espera });
  if (nome === 'remendo') j.cura = { t: f.demora };
  else {
    j.protegido = 0;
    m.tiros.push({
      id: m.prox++,
      tipo: nome,
      ...saida(m, j, a),
      vx: Math.cos(a) * f.vel,
      vz: Math.sin(a) * f.vel,
      resta: f.longe,
      dano: f.dano,
      area: f.raio,
      empurra: f.empurra,
      nivel: 1,
      fura: nome === 'novelo' ? [] : null,
      j: j.id,
    });
  }
  m.evento('magia', j.x, j.z, { j: j.id, m: nome, a });
  return true;
}
// ---- o que corre a cada passo: tempos, carga, remendo e o comando guardado
export function tempoDeLuta(m, j, dt) {
  const desce = (campo) => {
    j[campo] = j[campo] > dt + 1e-9 ? j[campo] - dt : 0;
  };
  for (const campo of ['rola', 'rolaEspera', 'invencivel', 'freio']) desce(campo);
  if (j.extra && m.tempo >= j.extraAte) j.extra = 0;
  if (j.combo && m.tempo > j.comboAte) j.combo = 0;
  if (j.carregaEm !== null) {
    if (j.carregaArma !== (j.mao?.i ?? null)) {
      j.carregaEm = null;
      j.carga = 0;
    } else {
      const era = j.carga;
      j.carga = Math.max(0, Math.min(1, (m.tempo - j.carregaEm) / estiloDe(fichaArma(j)).carga));
      if (j.carga >= 1 && era < 1) m.evento('carregou', j.x, j.z, { j: j.id });
    }
  }
  if (j.cura) {
    j.cura.t -= dt;
    if (j.cura.t <= 1e-9) {
      j.cura = null;
      j.vida = Math.min(GENTE.vida, j.vida + MAGIAS.remendo.cura);
      m.evento('curou', j.x, j.z, { j: j.id });
    }
  }
  const f = j.fila;
  if (!f || (f.t === 'rolar' ? j.rolaEspera : Math.max(j.recarga, j.rola)) > SOBRA) return;
  j.fila = null;
  // golpe e pesado são da arma que estava na mão ao pedir: trocou, não sai
  if (f.arma !== undefined && f.arma !== (j.mao?.i ?? null)) return;
  if (f.t === 'rolar') rolar(m, j, f.a);
  else if (f.t === 'atacar') golpeDeCombo(m, j, f.a);
  else if (f.t === 'pesado') golpePesado(m, j, f.a, f.c);
  else soltarMagia(m, j, f.a, f.m);
}
