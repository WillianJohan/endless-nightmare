// O especial de um toque e o golpe que sai do dash. Os números e as frases estão em ./dados/habilidades.js; o que cada estilo solta é o
// de ./habilidades.js ou, se a pessoa escolheu o segundo na arma, de ./segundos.js: o mesmo do golpe carregado.
import { GENTE } from './dados/regras.js';
import { AVANCO_VEL, ESTAMINA, JANELA_COMBO, VEL_DO_TIRO } from './dados/combate.js';
import { DO_DASH, ESPECIAL, jeitoDe } from './dados/habilidades.js';
import { atributosDe, habilidadeDe, poderDe, poderDoTiro, vezes } from './armas.js';
import { contar } from './bolsa.js';
import { arremessar, estiloDe, fichaArma, forcaDe, golpePesado, municiar, noAr, semCarga } from './combate.js';
import { temEstamina } from './estamina.js';
import { revidar } from './esquiva.js';
import { armaDaVez, doLado, parDe } from './maos.js';
import { rachar } from './habilidades.js';
import { golpesDe } from './nivel.js';
import { bater, contarGolpe, darImpulso, lancar } from './pancada.js';

// por que o especial não sai agora, ou null: 'item' (o que está na mão não tem), 'flecha', 'voando' (o bumerangue), 'estamina' ou
// 'recarga'. A tela pergunta o mesmo, para dizer o motivo no botão
export function porQueNaoEspecial(m, j, comRecarga = true) {
  const arma = fichaArma(j);
  if (semCarga(arma)) return 'item';
  if (arma?.tiro === 'flecha' && !contar(j.bolsa, 'flecha')) return 'flecha';
  if (arma?.tiro === 'bumerangue' && noAr(m, j)) return 'voando';
  if (!temEstamina(j, ESTAMINA.pesado)) return 'estamina';
  return comRecarga && j.esfria > 0 ? 'recarga' : null;
}

export function golpeEspecial(m, j, a) {
  if (porQueNaoEspecial(m, j)) return false;
  const { espera, carga = ESPECIAL.carga } = habilidadeDe(j.mao);
  const volta = espera * vezes(atributosDe(j.mao), 'espera'); // antes do golpe, que pode ser o último da arma
  if (!golpePesado(m, j, a, carga)) return false;
  j.esfria = volta;
  return true;
}

// o golpe comum pedido no embalo do dash, com a arma da mão que está na vez. Conta como o primeiro do combo
export function golpeDoDash(m, j, a, arma) {
  const e = estiloDe(arma);
  const d = DO_DASH[arma?.estilo ?? 'mao'];
  const mao = armaDaVez(j)?.i ?? null;
  const poder = poderDe(armaDaVez(j)); // a arma pode quebrar neste golpe
  j.embalo = 0;
  const revide = revidar(m, j, a);
  const nivel = revide > 1 ? 2 : 1;
  const dano = (arma?.dano ?? GENTE.danoMao) * d.dano * forcaDe(m, j, mao) * revide;
  const ritmo = ((arma?.ritmo ?? e.ritmo) * d.espera) / golpesDe(j);
  Object.assign(j, { combo: 1, comboDe: parDe(j), comboAte: m.tempo + ritmo + JANELA_COMBO, recarga: ritmo });
  if (arma?.tiro === 'bumerangue') {
    arremessar(m, j, a, arma, dano, nivel, poder, d.gira);
    return true;
  }
  if (arma?.tiro === 'centelha') {
    contarGolpe(m, j, a, { d: 0, v: 1, n: 5 });
    for (const lado of [-1, 1])
      lancar(m, j, a + lado * d.abre, 'centelha', VEL_DO_TIRO.centelha, { resta: arma.longe, dano, empurra: arma.empurra, nivel, fura: arma.fura ? [] : null, solta: lado > 0, ...poderDoTiro(poder) });
    m.evento('atirou', j.x, j.z, { j: j.id, a, m: 'varinha', ...doLado(j) });
    return true;
  }
  if (arma?.tiro) {
    if (!municiar(m, j, a, arma)) return true;
    lancar(m, j, a, 'flecha', 16, { resta: arma.longe, dano, empurra: arma.empurra ?? 0.3, nivel, fura: [], ...poderDoTiro(poder) });
    const fim = { x: j.x, z: j.z };
    m.terreno.mover(fim, -Math.cos(a) * d.recua, -Math.sin(a) * d.recua, GENTE.raio, m.tempo, 'nada');
    const andou = Math.hypot(fim.x - j.x, fim.z - j.z);
    if (andou > 1e-3) darImpulso(m, j, andou, andou / AVANCO_VEL);
    contarGolpe(m, j, a + Math.PI, { d: andou, v: AVANCO_VEL, n: 5 });
    m.evento('atirou', j.x, j.z, { j: j.id, a });
    return true;
  }
  const golpe = { dano, alcance: (arma?.alcance ?? e.alcance) + d.mais, arco: d.arco, empurra: (arma?.empurra ?? e.empurra) * d.empurra, avanco: d.avanco, nivel, n: 5, atordoa: d.atordoa, poupa: d.poupa };
  const { pegou, fim } = bater(m, j, a, golpe);
  if (d.racha) rachar(m, j, fim, { raio: d.racha.raio, dano: dano * d.racha.parte, fora: pegou });
  // as facadas que faltam saem como a rajada da manopla, e param do mesmo jeito
  if (d.repete) j.rajada = { restam: d.repete.vezes, t: d.repete.cada, cada: d.repete.cada, a, arma: mao, poder, soco: golpe, final: arma.empurra, nivel: 1, n: 2, ...doLado(j) };
  if (jeitoDe(mao)?.racha && !d.racha) rachar(m, j, fim, { ...jeitoDe(mao).racha, dano: dano * jeitoDe(mao).racha.parte, fora: pegou });
  return true;
}
