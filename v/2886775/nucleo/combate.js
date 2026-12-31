// O combate de gente: combo, golpe pesado, rolamento, a barra Linha e as magias. Quem anda é o aparelho de quem joga; aqui se
// decide quanto ele pode andar a mais (`extra`), e `passoImpulso` é a conta que os dois lados usam.
import { GENTE, NADO } from './dados/regras.js';
import { ITENS } from './dados/itens.js';
import { BUMERANGUE, CORNETA, ESTAMINA, ESTILOS, GUARDA, JANELA_COMBO, LINHA, MAGIAS, PESADO, ROLAR } from './dados/combate.js';
import { FINAIS, HABILIDADES, jeitoDe } from './dados/habilidades.js';
import { tirar } from './bolsa.js';
import { golpesDe, vidaMaxDe } from './nivel.js';
import { aoSoltarPesado } from './encantos.js';
import { efeitoDaRoupa } from './roupa.js';
import { descansar, gastarEstamina, respirar, temEstamina } from './estamina.js';
import { bater, darImpulso, lancar } from './pancada.js';
import { rachar, rajar, soltarHabilidade, soltarLeque } from './habilidades.js';
import { assustar } from './sustos.js';
import { gastar } from './golpes.js';
import { golpeDoDash, golpeEspecial } from './especiais.js';
import { revidar, vigiarEsquiva } from './esquiva.js';

const SOBRA = 0.05; // o resto de espera que já não conta

export const fichaArma = (j) => (j.mao && ITENS[j.mao.i].mao) || null;
// o que se usa na hora, sem combo nem carga: arremesso e corneta
export const semCarga = (arma) => !!(arma?.joga || arma?.toca);
// o tônico: quanto o golpe rende a mais enquanto dura
export const forcaDe = (j) => (j.forca?.t > 0 ? j.forca.dano : 1);
export const estiloDe = (arma) => ESTILOS[arma?.estilo ?? 'mao'];
// segundos para carregar por inteiro o golpe pesado do que está na mão
export const cargaDe = (j) => estiloDe(fichaArma(j)).carga * (jeitoDe(j.mao?.i)?.carga ?? 1) / golpesDe(j);

// o que uma pessoa tem de combate quando entra no mundo (nada disto, fora a Linha e as magias, atravessa uma saída)
export function prontoParaLutar(j) {
  j.linha ??= 0;
  j.magias ??= Object.keys(MAGIAS);
  parar(j);
  descansar(j);
  // `esfria`: o que falta para o especial voltar; `embalo`: para o golpe do dash; `revide`: depois da esquiva certeira; `fia`: ver `fiar`
  Object.assign(j, { rola: 0, rolaEspera: 0, invencivel: 0, freio: 0, extra: 0, extraAte: 0, esfria: 0, embalo: 0, revide: 0, esquivou: false, fia: 0 });
}
// larga o que estava armado: combo, carga, comando guardado e remendo
export function parar(j) {
  Object.assign(j, { combo: 0, comboAte: 0, carga: 0, carregaEm: null, carregaArma: null, fila: null, cura: null, rajada: null });
}

// quanto falta para o pedido `t` poder sair. O especial emenda no combo: corta a espera do golpe comum, mas não a do pesado nem a da magia
export function esperaDe(j, t) {
  if (t === 'rolar') return j.rolaEspera;
  if (t === 'especial') return Math.max(j.esfria, j.rola, j.combo ? 0 : j.recarga);
  return Math.max(j.recarga, j.rola);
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

// o que andar por causa de um evento `golpe` ou `rolou`. O do dash tem duração (`s`): sai no máximo e freia
export const impulsoDe = (e) => ({ a: e.t === 'rolou' ? e.a : e.dir, resta: e.d, vel: e.v, ...(e.s && { d: e.d, s: e.s, t: 0 }) });
// a que velocidade o impulso vai agora
export const velImpulso = (imp) => (imp.s ? ((imp.d * ROLAR.freia) / imp.s) * Math.max(0, 1 - imp.t / imp.s) ** (ROLAR.freia - 1) : imp.vel);
const LANCE = 0.4; // blocos por vez: o arranque é rápido, e um passo comprido pularia uma cerca
// anda o impulso `{ a, resta, vel }` em `corpo`; devolve false quando acabou. A tela usa a mesma conta
export function passoImpulso(terreno, corpo, imp, dt, tempo) {
  let anda = imp.vel * dt;
  if (imp.s) {
    imp.t += dt;
    // o que falta é pela curva, e não pela soma: quadro lento ou rápido chega no mesmo lugar
    anda = imp.resta - imp.d * Math.max(0, 1 - imp.t / imp.s) ** ROLAR.freia;
  }
  const d = Math.min(imp.resta, anda);
  if (d <= 0) return false;
  imp.resta -= d;
  const n = Math.ceil(d / LANCE);
  for (let k = 0; k < n; k++) terreno.mover(corpo, (Math.cos(imp.a) * d) / n, (Math.sin(imp.a) * d) / n, GENTE.raio, tempo, 'nada');
  return imp.resta > 1e-6;
}

// o bumerangue desta pessoa que ainda não voltou
export const noAr = (m, j) => m.tiros.some((t) => t.tipo === 'bumerangue' && t.j === j.id);
// paga o tiro: uma flecha, ou o próprio frasco da mão; o bumerangue volta. Sem flecha, avisa e não sai
export function municiar(m, j, a, arma) {
  if (arma.tiro === 'flecha') {
    if (!tirar(j.bolsa, 'flecha', 1)) {
      m.evento('semFlecha', j.x, j.z, { j: j.id });
      j.recarga = 0.5;
      j.combo = 0;
      return false;
    }
  } else if (arma.joga) {
    j.mao.n -= 1;
    if (!j.mao.n) j.mao = null;
  }
  j.v++;
  j.a = a;
  return true;
}
function atirar(m, j, a, arma, dano, nivel, dupla) {
  const e = j.mao?.e;
  if (arma.tiro === 'bumerangue') return arremessar(m, j, a, arma, dano, nivel, e);
  if (!municiar(m, j, a, arma)) return;
  lancar(m, j, a, arma.tiro, arma.tiro === 'flecha' ? 16 : 10, { resta: arma.longe, dano, area: arma.area, empurra: arma.empurra ?? 0.3, nivel, fura: null, e });
  if (dupla) lancar(m, j, a + dupla.abre, arma.tiro, 16, { resta: arma.longe, dano: dano * dupla.parte, empurra: arma.empurra ?? 0.3, nivel, fura: null, solta: true });
  m.evento('atirou', j.x, j.z, { j: j.id, a });
}

// vai até `longe` e volta para a mão. `gira` são os segundos que ele fica rodando no lugar (o golpe pesado)
export function arremessar(m, j, a, arma, dano, nivel, e, gira = 0) {
  j.a = a;
  lancar(m, j, a, 'bumerangue', BUMERANGUE.vel, {
    resta: arma.longe, dano, empurra: arma.empurra, nivel, fura: [], e, gira, vive: BUMERANGUE.dura, gasta: true, brilho: gira ? jeitoDe(j.mao.i)?.brilho : null,
  });
  m.evento('atirou', j.x, j.z, { j: j.id, a, m: 'bumerangue', ...(gira && { forte: true }) });
}
function tocar(m, j, a, arma) {
  Object.assign(j, { a, combo: 0, recarga: arma.ritmo / golpesDe(j) });
  m.evento('tocou', j.x, j.z, { j: j.id, r: CORNETA.raio });
  assustar(m, j);
  gastar(m, j);
  return true;
}

export function golpeDeCombo(m, j, a) {
  const arma = fichaArma(j);
  // de mão vazia até ele voltar
  if (arma?.tiro === 'bumerangue' && noAr(m, j)) return false;
  j.dorme = null;
  j.cura = null;
  j.protegido = 0; // quem ataca abre mão da proteção de quem acabou de renascer
  if (arma?.toca) return tocar(m, j, a, arma);
  if (arma?.joga) {
    j.combo = 0;
    j.recarga = arma.ritmo / golpesDe(j);
    atirar(m, j, a, arma, arma.dano, 0);
    return true;
  }
  if (j.embalo > 0) return golpeDoDash(m, j, a, arma);
  const e = estiloDe(arma);
  const mao = j.mao?.i ?? null;
  const n = j.comboDe === mao && m.tempo <= j.comboAte && j.combo < 3 ? j.combo + 1 : 1;
  const ritmo = ((arma?.ritmo ?? e.ritmo) * e.tempos[n - 1]) / golpesDe(j);
  const revide = revidar(m, j, a);
  const dano = (arma?.dano ?? GENTE.danoMao) * e.danos[n - 1] * forcaDe(j) * revide;
  Object.assign(j, { combo: n, comboDe: mao, comboAte: m.tempo + ritmo + JANELA_COMBO, recarga: ritmo });
  const nivel = revide > 1 ? 2 : n === 3 ? 1 : 0;
  const final = n === 3 ? FINAIS[arma?.estilo ?? 'mao'] : {};
  if (arma?.tiro) {
    atirar(m, j, a, final.alcance ? { ...arma, longe: arma.longe * final.alcance } : arma, dano, nivel, final.dupla);
    return true;
  }
  const { pegou, fim } = bater(m, j, a, {
    dano,
    alcance: (arma?.alcance ?? e.alcance) * (final.alcance ?? 1),
    arco: final.arco ?? arma?.arco ?? e.arco,
    empurra: (arma?.empurra ?? e.empurra) * (n === 3 ? (final.empurra ?? 2.2) : 1),
    atordoa: final.atordoa,
    sangra: final.sangra,
    avanco: e.avanco[n - 1],
    nivel,
    n,
  });
  const racha = n === 3 && jeitoDe(mao)?.racha;
  if (racha) rachar(m, j, fim, { ...racha, dano: dano * racha.parte, fora: pegou });
  return true;
}

// ---- golpe pesado
export function carregar(m, j) {
  const arma = fichaArma(j);
  if (semCarga(arma) || j.rola > 0 || !temEstamina(j, ESTAMINA.pesado)) return false;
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
  const real = (m.tempo - j.carregaEm + PESADO.folgaRede) / cargaDe(j);
  const vale = Math.min(1, c, real);
  return vale >= PESADO.minimo ? vale : null;
}
export function golpePesado(m, j, a, c) {
  if (!temEstamina(j, ESTAMINA.pesado)) return false;
  const arma = fichaArma(j);
  if (semCarga(arma) || (arma?.tiro === 'bumerangue' && noAr(m, j))) return false;
  const e = estiloDe(arma);
  const dano = (arma?.dano ?? GENTE.danoMao) * (1 + (e.forte - 1) * c) * forcaDe(j) * revidar(m, j, a);
  j.protegido = 0;
  Object.assign(j, { carga: 0, carregaEm: null, combo: 0, comboAte: 0, cura: null, recarga: ((arma?.ritmo ?? e.ritmo) * PESADO.espera) / golpesDe(j) });
  j.dorme = null;
  const encanto = j.mao?.e; // a arma pode quebrar neste golpe
  if (arma?.tiro === 'bumerangue') {
    const { gira } = HABILIDADES.bumerangue;
    j.recarga = arma.ritmo / golpesDe(j) + gira;
    gastarEstamina(j, ESTAMINA.pesado);
    arremessar(m, j, a, arma, dano, 2, encanto, gira * (0.5 + 0.5 * c));
    aoSoltarPesado(m, j, a, encanto, dano);
    return true;
  }
  if (arma?.tiro) {
    if (!municiar(m, j, a, arma)) return true;
    gastarEstamina(j, ESTAMINA.pesado);
    soltarLeque(m, j, a, arma, dano, encanto);
    aoSoltarPesado(m, j, a, encanto, dano);
    return true;
  }
  gastarEstamina(j, ESTAMINA.pesado);
  soltarHabilidade(m, j, a, arma?.estilo ?? 'mao', c, {
    dano,
    alcance: (arma?.alcance ?? e.alcance) * PESADO.alcance,
    arco: Math.min(Math.PI, (arma?.arco ?? e.arco) * PESADO.arco),
    empurra: (arma?.empurra ?? e.empurra) * PESADO.empurra,
    avanco: e.avanco[0] * PESADO.avanco,
    nivel: 2,
    n: 4,
  });
  aoSoltarPesado(m, j, a, encanto, dano);
  return true;
}

// ---- dash
export function rolar(m, j, a) {
  if (!temEstamina(j, ESTAMINA.dash)) return false;
  gastarEstamina(j, ESTAMINA.dash);
  parar(j);
  Object.assign(j, { a, dorme: null, recarga: 0, rola: ROLAR.prende, rolaEspera: ROLAR.espera * efeitoDaRoupa(j, 'esquiva'), invencivel: ROLAR.invencivel, embalo: ROLAR.embalo, esquivou: false });
  const dist = ROLAR.dist * (m.terreno.naAgua(j.x, j.z) ? NADO.dash : 1);
  darImpulso(m, j, dist, ROLAR.dura, ROLAR.prende);
  m.evento('rolou', j.x, j.z, { j: j.id, a, d: dist, v: dist / ROLAR.dura, s: ROLAR.dura });
  vigiarEsquiva(m, j);
  return true;
}

// ---- magias
export function soltarMagia(m, j, a, nome) {
  const f = MAGIAS[nome];
  if (j.linha < f.custo || (nome === 'remendo' && j.cura)) return false;
  j.linha -= f.custo;
  j.fia = 0;
  Object.assign(j, { a, dorme: null, carga: 0, carregaEm: null, cura: null, recarga: f.espera });
  if (nome === 'remendo') j.cura = { t: f.demora };
  else {
    j.protegido = 0;
    lancar(m, j, a, nome, f.vel, { resta: f.longe, dano: f.dano, area: f.raio, empurra: f.empurra, nivel: 1, fura: nome === 'novelo' ? [] : null });
  }
  m.evento('magia', j.x, j.z, { j: j.id, m: nome, a });
  return true;
}
// um fio de Linha volta sozinho, para sempre haver uma Agulha na mão
function fiar(j, dt) {
  const { ate, cada, demora } = LINHA.sozinha;
  if (j.linha >= ate) return void (j.fia = 0);
  j.fia += dt;
  if (j.fia < demora + cada) return;
  j.fia -= cada;
  j.linha = Math.min(ate, j.linha + 1);
}
// ---- o que corre a cada passo: tempos, carga, remendo e o comando guardado
export function tempoDeLuta(m, j, dt) {
  const desce = (campo) => {
    j[campo] = j[campo] > dt + 1e-9 ? j[campo] - dt : 0;
  };
  vigiarEsquiva(m, j);
  for (const campo of ['rola', 'rolaEspera', 'invencivel', 'freio', 'esfria', 'embalo', 'revide']) desce(campo);
  fiar(j, dt);
  respirar(m, j, dt);
  if (j.rajada) rajar(m, j, dt);
  if (j.forca && (j.forca.t -= dt) <= 1e-9) {
    j.forca = null;
    j.v++;
    m.evento('passouForca', j.x, j.z, { j: j.id });
  }
  if (j.extra && m.tempo >= j.extraAte) j.extra = 0;
  if (j.combo && m.tempo > j.comboAte) j.combo = 0;
  if (j.carregaEm !== null) {
    if (j.carregaArma !== (j.mao?.i ?? null)) {
      j.carregaEm = null;
      j.carga = 0;
    } else {
      const era = j.carga;
      j.carga = Math.max(0, Math.min(1, (m.tempo - j.carregaEm) / cargaDe(j)));
      if (j.carga >= 1 && era < 1) m.evento('carregou', j.x, j.z, { j: j.id });
    }
  }
  if (j.cura) {
    j.cura.t -= dt;
    if (j.cura.t <= 1e-9) {
      j.cura = null;
      j.vida = Math.min(vidaMaxDe(j), j.vida + MAGIAS.remendo.cura);
      m.evento('curou', j.x, j.z, { j: j.id });
    }
  }
  const f = j.fila;
  if (!f || esperaDe(j, f.t) > SOBRA) return;
  j.fila = null;
  // golpe e pesado são da arma que estava na mão ao pedir: trocou, não sai
  if (f.arma !== undefined && f.arma !== (j.mao?.i ?? null)) return;
  if (f.t === 'rolar') rolar(m, j, f.a);
  else if (f.t === 'atacar') golpeDeCombo(m, j, f.a);
  else if (f.t === 'pesado') golpePesado(m, j, f.a, f.c);
  else if (f.t === 'especial') golpeEspecial(m, j, f.a);
  else soltarMagia(m, j, f.a, f.m);
}
