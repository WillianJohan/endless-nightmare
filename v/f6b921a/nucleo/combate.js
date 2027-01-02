// O combate de gente: combo, golpe pesado, rolamento, a barra Linha e as magias. Quem anda é o aparelho de quem joga; aqui se
// decide quanto ele pode andar a mais (`extra`), e `passoImpulso` é a conta que os dois lados usam.
import { GENTE, NADO } from './dados/regras.js';
import { ITENS } from './dados/itens.js';
import { BUMERANGUE, CORNETA, ESTAMINA, ESTILOS, GUARDA, JANELA_COMBO, LINHA, MAGIAS, PESADO, ROLAR, VEL_DO_TIRO } from './dados/combate.js';
import { FINAIS, HABILIDADES, SEGUNDAS, jeitoDe } from './dados/habilidades.js';
import { atributosDe, fichaDaArma, poderDe, poderDoTiro, usaSegundo, vezes } from './armas.js';
import { tirar } from './bolsa.js';
import { danoDaForca, golpesDe, vidaMaxDe } from './nivel.js';
import { aoSoltarPesado } from './encantos.js';
import { efeitoDaRoupa } from './roupa.js';
import { descansar, gastarEstamina, respirar, temEstamina } from './estamina.js';
import { bater, darImpulso, lancar } from './pancada.js';
import { rachar, rajar, soltarHabilidade, soltarLeque, soltarOrbe } from './habilidades.js';
import { ciranda, chover, enxame, seguirArmado } from './segundos.js';
import { bencaoDe, forcaDaMagia, maisDaSequencia } from './dons.js';
import { armaDaVez, comMao, doLado, ladoDo, parDe, ritmoDoPar, segundaArma } from './maos.js';
import { assustar } from './sustos.js';
import { gastar } from './golpes.js';
import { golpeDoDash, golpeEspecial } from './especiais.js';
import { revidar, vigiarEsquiva } from './esquiva.js';
import { SOLTAR } from './magias.js';

const SOBRA = 0.05; // o resto de espera que já não conta

export const fichaArma = (j) => fichaDaArma(j.mao);
// o que se usa na hora, sem combo nem carga: arremesso e corneta
export const semCarga = (arma) => !!(arma?.joga || arma?.toca);
// quanto o golpe da arma `i` rende a mais agora: a evolução Força, o tônico, a força que um cetro deu e a sequência do bastão
export const forcaDe = (m, j, i) => danoDaForca(j) * (j.forca?.t > 0 ? j.forca.dano : 1) * bencaoDe(m, j) * maisDaSequencia(m, j, i);
export const estiloDe = (arma) => ESTILOS[arma?.estilo ?? 'mao'];
// segundos para carregar por inteiro o golpe pesado do que está na mão
export const cargaDe = (j) => estiloDe(fichaArma(j)).carga * (jeitoDe(j.mao?.i)?.carga ?? 1) / golpesDe(j) / vezes(atributosDe(j.mao), 'ritmo');

// o que uma pessoa tem de combate quando entra no mundo (nada disto, fora a Linha e as magias, atravessa uma saída)
export function prontoParaLutar(j) {
  j.linha ??= 0;
  // todas valem desde o começo: quem vem de um mundo salvo antes de uma delas existir ganha a que falta
  j.magias = Object.keys(MAGIAS);
  parar(j);
  descansar(j);
  // `esfria`: o que falta para o especial voltar; `embalo`: para o golpe do dash; `revide`: depois da esquiva certeira; `fia`: ver `fiar`
  Object.assign(j, { rola: 0, rolaEspera: 0, invencivel: 0, freio: 0, extra: 0, extraAte: 0, esfria: 0, embalo: 0, revide: 0, esquivou: false, fia: 0, sequencia: null, eco: null, ecoa: null, bencao: null });
}
// larga o que estava armado: combo, carga, comando guardado e remendo
export function parar(j) {
  Object.assign(j, { combo: 0, comboAte: 0, carga: 0, carregaEm: null, carregaArma: null, fila: null, cura: null, rajada: null, armado: null });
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

// o bumerangue desta mão que ainda não voltou
export const noAr = (m, j, lado = 'mao') => m.tiros.some((t) => t.tipo === 'bumerangue' && t.j === j.id && ladoDo(t) === lado);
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
  const poder = poderDe(armaDaVez(j));
  if (arma.tiro === 'bumerangue') return arremessar(m, j, a, arma, dano, nivel, poder);
  if (!municiar(m, j, a, arma)) return;
  lancar(m, j, a, arma.tiro, VEL_DO_TIRO[arma.tiro] ?? 10, { resta: arma.longe, dano, area: arma.area, empurra: arma.empurra ?? 0.3, nivel, fura: arma.fura ? [] : null, junta: arma.fura, ...poderDoTiro(poder) });
  if (dupla) lancar(m, j, a + dupla.abre, arma.tiro, VEL_DO_TIRO[arma.tiro], { resta: arma.longe, dano: dano * dupla.parte, empurra: arma.empurra ?? 0.3, nivel, fura: null, solta: true });
  m.evento('atirou', j.x, j.z, { j: j.id, a, ...doLado(j), ...(arma.tiro === 'centelha' && { m: 'varinha' }) });
}

// vai até `longe` e volta para a mão. `gira` são os segundos que ele fica rodando no lugar (o golpe pesado)
export function arremessar(m, j, a, arma, dano, nivel, poder, gira = 0) {
  j.a = a;
  lancar(m, j, a, 'bumerangue', BUMERANGUE.vel, {
    resta: arma.longe, dano, empurra: arma.empurra, nivel, fura: [], ...poderDoTiro(poder), gira, vive: BUMERANGUE.dura, gasta: true, brilho: gira ? jeitoDe(armaDaVez(j).i)?.brilho : null,
  });
  m.evento('atirou', j.x, j.z, { j: j.id, a, m: 'bumerangue', ...doLado(j), ...(gira && { forte: true }) });
}
function tocar(m, j, a, arma) {
  Object.assign(j, { a, combo: 0, recarga: arma.ritmo / golpesDe(j) });
  m.evento('tocou', j.x, j.z, { j: j.id, r: CORNETA.raio });
  assustar(m, j);
  gastar(m, j);
  return true;
}

// De que mão é o golpe `n` do combo, ou null se nenhuma pode agora. Com uma arma em cada mão a direita abre e fecha, e a esquerda dá o do
// meio; a que jogou o bumerangue fica vazia até ele voltar, e a outra bate no lugar. Dois bumerangues esperam um pelo outro
function vezDoGolpe(m, j, n) {
  const gira = (e) => !!e && ITENS[e.i].mao?.tiro === 'bumerangue';
  const segunda = segundaArma(j);
  const livre = (lado) => !gira(j[lado]) || !(noAr(m, j, lado) || (gira(j.mao) && gira(segunda) && noAr(m, j, lado === 'mao' ? 'esquerda' : 'mao')));
  if (!segunda || semCarga(fichaArma(j))) return livre('mao') ? 'mao' : null;
  // sem arma na direita (vazia, ou com comida de bicho) quem luta é a esquerda
  if (!fichaArma(j)?.estilo) return livre('esquerda') ? 'esquerda' : null;
  return (n === 2 ? ['esquerda', 'mao'] : ['mao', 'esquerda']).find(livre) ?? null;
}
export function golpeDeCombo(m, j, a) {
  const n = j.comboDe === parDe(j) && m.tempo <= j.comboAte && j.combo < 3 ? j.combo + 1 : 1;
  const vez = vezDoGolpe(m, j, n);
  return vez ? comMao(j, vez, () => golpear(m, j, a, n)) : false;
}
// o golpe `n` do combo, com a arma da mão que está na vez
function golpear(m, j, a, n) {
  const arma = fichaDaArma(armaDaVez(j));
  j.dorme = null;
  j.cura = null;
  j.protegido = 0; // quem ataca abre mão da proteção de quem acabou de renascer
  if (arma?.toca) return tocar(m, j, a, arma);
  if (arma?.joga) {
    j.combo = 0;
    j.recarga = arma.ritmo / golpesDe(j);
    atirar(m, j, a, arma, arma.dano * danoDaForca(j), 0);
    return true;
  }
  if (j.embalo > 0) return golpeDoDash(m, j, a, arma);
  const e = estiloDe(arma);
  const mao = armaDaVez(j)?.i ?? null;
  // o primeiro do mangual espera a bola ganhar embalo
  const embala = n === 1 && e.prepara ? e.prepara / golpesDe(j) / vezes(atributosDe(armaDaVez(j)), 'ritmo') : 0;
  const ritmo = ((arma?.ritmo ?? e.ritmo) * e.tempos[n - 1] * ritmoDoPar(j)) / golpesDe(j) + embala;
  const revide = revidar(m, j, a);
  const dano = (arma?.dano ?? GENTE.danoMao) * e.danos[n - 1] * forcaDe(m, j, mao) * revide;
  Object.assign(j, { combo: n, comboDe: parDe(j), comboAte: m.tempo + ritmo + JANELA_COMBO, recarga: ritmo });
  const nivel = revide > 1 ? 2 : n === 3 ? 1 : 0;
  const final = n === 3 ? FINAIS[arma?.estilo ?? 'mao'] : {};
  if (arma?.tiro) {
    atirar(m, j, a, { ...arma, longe: arma.longe * (final.alcance ?? 1), fura: arma.fura || final.fura }, dano, nivel, final.dupla);
    return true;
  }
  const poder = poderDe(armaDaVez(j));
  const golpe = {
    dano,
    alcance: (arma?.alcance ?? e.alcance) * (final.alcance ?? 1),
    arco: final.arco ?? arma?.arco ?? e.arco,
    empurra: (arma?.empurra ?? e.empurra) * (n === 3 ? (final.empurra ?? 2.2) : 1),
    atordoa: final.atordoa,
    sangra: final.sangra,
    linha: final.linha,
    poupa: final.poupa,
    avanco: e.avanco[n - 1],
    nivel,
    n,
  };
  if (embala) {
    j.a = a;
    j.armado = { tipo: 'embalo', t: embala, arma: mao, a, golpe, ...doLado(j) };
    m.evento('embalou', j.x, j.z, { j: j.id, a, s: embala, ...doLado(j) });
    return true;
  }
  const { pegou, fim } = bater(m, j, a, golpe);
  // a outra ponta do bastão sai como a rajada da manopla, e para do mesmo jeito
  if (final.repete) {
    const { cada, parte } = final.repete;
    j.rajada = { restam: 1, t: cada, cada, a, arma: mao, poder, parte, soco: { ...golpe, dano: dano * parte }, final: golpe.empurra, nivel: 1, n: 2, ...doLado(j) };
  }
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
  const dano = (arma?.dano ?? GENTE.danoMao) * (1 + (e.forte - 1) * c) * forcaDe(m, j, j.mao?.i) * revidar(m, j, a);
  j.protegido = 0;
  j.armado = null; // o especial corta o golpe que ainda ganhava embalo
  Object.assign(j, { carga: 0, carregaEm: null, combo: 0, comboAte: 0, cura: null, recarga: ((arma?.ritmo ?? e.ritmo) * PESADO.espera) / golpesDe(j) });
  j.dorme = null;
  const poder = poderDe(j.mao); // a arma pode quebrar neste golpe
  if (arma?.tiro === 'centelha') {
    j.v++;
    j.a = a;
    gastarEstamina(j, ESTAMINA.pesado);
    (usaSegundo(j.mao) ? enxame : soltarOrbe)(m, j, a, c, dano, j.mao, arma);
    aoSoltarPesado(m, j, a, poder.encanto, dano);
    return true;
  }
  if (arma?.tiro && usaSegundo(j.mao)) {
    if (!municiar(m, j, a, arma)) return true;
    gastarEstamina(j, ESTAMINA.pesado);
    (arma.tiro === 'bumerangue' ? ciranda : chover)(m, j, a, c, dano, j.mao, arma);
    aoSoltarPesado(m, j, a, poder.encanto, dano);
    return true;
  }
  if (arma?.tiro === 'bumerangue') {
    const { gira } = HABILIDADES.bumerangue;
    j.recarga = arma.ritmo / golpesDe(j) + gira;
    gastarEstamina(j, ESTAMINA.pesado);
    arremessar(m, j, a, arma, dano, 2, poder, gira * (0.5 + 0.5 * c));
    aoSoltarPesado(m, j, a, poder.encanto, dano);
    return true;
  }
  if (arma?.tiro) {
    if (!municiar(m, j, a, arma)) return true;
    gastarEstamina(j, ESTAMINA.pesado);
    soltarLeque(m, j, a, arma, dano, poder);
    aoSoltarPesado(m, j, a, poder.encanto, dano);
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
  aoSoltarPesado(m, j, a, poder.encanto, dano);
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
// `arma` é a que está com a pessoa: o cajado as deixa mais fortes, e o Eco dele solta a de ataque outra vez
export function soltarMagia(m, j, a, nome, arma = j.mao) {
  const mais = forcaDaMagia(arma);
  const f = { ...MAGIAS[nome], dano: (MAGIAS[nome].dano ?? 0) * mais * danoDaForca(j) };
  if (j.linha < f.custo || (nome === 'remendo' && j.cura)) return false;
  j.linha -= f.custo;
  j.fia = 0;
  Object.assign(j, { a, dorme: null, carga: 0, carregaEm: null, cura: null, recarga: f.espera });
  if (nome === 'remendo') {
    j.cura = { t: f.demora, vida: f.cura * mais };
    m.evento('magia', j.x, j.z, { j: j.id, m: nome, a });
    return true;
  }
  j.protegido = 0;
  lancarMagia(m, j, a, nome, f);
  const { eco } = j;
  if (eco?.i === arma?.i && eco?.ate >= m.tempo) {
    const { atraso, vale } = SEGUNDAS.cajado;
    Object.assign(j, { eco: null, ecoa: { t: atraso, a, nome, f: { ...f, dano: f.dano * vale } } });
  }
  return true;
}
function lancarMagia(m, j, a, nome, f) {
  let tipo;
  if (SOLTAR[nome]) tipo = SOLTAR[nome](m, j, a, f);
  else lancar(m, j, a, nome, f.vel, { resta: f.longe, dano: f.dano, area: f.raio, empurra: f.empurra, nivel: 1, fura: nome === 'novelo' ? [] : null });
  m.evento('magia', j.x, j.z, { j: j.id, m: nome, a, ...(tipo && { tipo }) });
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
  if (j.armado) seguirArmado(m, j, dt);
  if (j.ecoa && (j.ecoa.t -= dt) <= 1e-9) {
    const { a, nome, f } = j.ecoa;
    j.ecoa = null;
    lancarMagia(m, j, a, nome, f);
  }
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
      j.vida = Math.min(vidaMaxDe(j), j.vida + (j.cura.vida ?? MAGIAS.remendo.cura));
      j.cura = null;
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
