// A arma que sobe de nível (1 a 5) e ganha um atributo por degrau. Números e frases em ./dados/atributos.js; subir, escolher e consertar são
// comandos (./comandos/armas.js). Na arma: `nv` (2 a 5; sem ele, é 1), `at` (os atributos, na ordem) e `op` (as opções da última subida, até
// a escolha) e `es: 2` (o segundo especial é o que está no botão; sem ele, é o primeiro). Listas trocadas inteiras, nunca mexidas por dentro: quem copia o item pode dividir a mesma com o original.
// Toda função daqui recebe a arma, e nenhuma lê a mão de ninguém.
import { ITENS } from './dados/itens.js';
import { BICHOS } from './dados/bichos.js';
import { ESTILOS } from './dados/combate.js';
import { HABILIDADES, NIVEL_DO_SEGUNDO, SEGUNDAS } from './dados/habilidades.js';
import { ATRIBUTOS, CONSERTO, DEGRAUS, FRIO, GASTA, NIVEL_MAX, OPCOES } from './dados/atributos.js';
import { VAMPIRO } from './dados/vampiro.js';
import { VIAJANTE } from './dados/viajantes.js';
import { usosMax } from './bolsa.js';
import { aceitaPonta, imbuivel } from './encantos.js';
import { aplicarElemento } from './elementos.js';
import { materialDoConserto } from './vilas/oficios.js';

const NADA = [];
export const nivelDe = (e) => e?.nv ?? 1;
// a arma evoluída que chegou ao fim não some: bate fraco até o conserto
export const gasta = (e) => nivelDe(e) > 1 && !(e.u > 0);
// os atributos que estão valendo
export const atributosDe = (e) => (gasta(e) ? NADA : (e?.at ?? NADA));
// multiplica o que cada atributo tem em `campo`; sem nenhum, 1
export const vezes = (at, campo) => (at ?? NADA).reduce((k, a) => k * (ATRIBUTOS[a][campo] ?? 1), 1);

// o que o golpe leva da arma: o encantamento do fragmento e os atributos. Guarde antes de bater: a arma pode acabar naquele golpe
export const poderDe = (e) => (gasta(e) || !e ? {} : { ...(e.e && { encanto: e.e }), ...(e.at?.length && { atributos: e.at }) });
// o mesmo, com os nomes que o tiro usa
export const poderDoTiro = ({ encanto, atributos } = {}) => ({ e: encanto, at: atributos });

// a ficha de luta (`mao`, em dados/itens) já com o que a arma tem de seu, ou null
export function fichaDaArma(e) {
  const d = (e && ITENS[e.i].mao) || null;
  if (!d || nivelDe(e) < 2) return d;
  if (gasta(e)) return { ...d, dano: d.dano * GASTA };
  const at = atributosDe(e);
  const estilo = ESTILOS[d.estilo];
  const perto = at.reduce((s, a) => s + (ATRIBUTOS[a].perto ?? 0), 0);
  return {
    ...d,
    ritmo: (d.ritmo ?? estilo.ritmo) / vezes(at, 'ritmo'),
    alcance: (d.alcance ?? estilo.alcance) + perto,
    ...(d.longe && { longe: d.longe * vezes(at, 'longe') }),
    ...(at.some((a) => ATRIBUTOS[a].fura) && { fura: true }),
  };
}

// ---- qual dos dois especiais está no botão
const estiloDe = (e) => ITENS[e?.i]?.mao?.estilo ?? 'mao';
// a arma já abriu o segundo especial?
export const abriuSegundo = (e) => nivelDe(e) >= NIVEL_DO_SEGUNDO && Object.hasOwn(SEGUNDAS, estiloDe(e));
// é o segundo que sai agora? A arma gasta guarda a escolha, mas solta o primeiro
export const usaSegundo = (e) => e?.es === 2 && abriuSegundo(e) && !gasta(e);
// { nome, diz, espera... } do que sai agora; sem arma, o da mão vazia
export const habilidadeDe = (e) => (usaSegundo(e) ? SEGUNDAS : HABILIDADES)[estiloDe(e)];
// escolhe o primeiro (1) ou o segundo (2); devolve se mudou
export function escolherEspecial(e, q) {
  if (!abriuSegundo(e) || (q !== 1 && q !== 2) || q === (e.es ?? 1)) return false;
  if (q === 2) e.es = 2;
  else delete e.es;
  return true;
}

// ---- no golpe
const cheiaDe = (b) =>
  b.golem || b.cheia ? b.cheia : b.viajante ? (b.vampiro?.revelado ? VAMPIRO.vida : VIAJANTE.vida[b.humor]) : BICHOS[b.tipo][b.virou ? 'avesso' : 'dia'].vida;
// por quanto o golpe se multiplica, pela vida de quem apanha
export function danoPelaVida(at, b) {
  let k = 1;
  for (const a of at ?? NADA) {
    const { dano, ate, de } = ATRIBUTOS[a];
    if (!dano) continue;
    const parte = b.vida / cheiaDe(b);
    if (ate ? parte <= ate : parte >= de) k *= dano;
  }
  return k;
}
// o fogo, o gelo e o raio, depois de ferir. `i` é a arma e `parte`, quanto este acerto vale de um golpe inteiro
export function soltarElementos(m, b, dano, j, at, i, parte = 1) {
  for (const a of at ?? NADA) {
    const { elemento } = ATRIBUTOS[a];
    if (!elemento) continue;
    const ritmo = ITENS[i]?.mao?.ritmo ?? ESTILOS[ITENS[i]?.mao?.estilo]?.ritmo ?? FRIO.max;
    aplicarElemento(m, b, elemento, dano, j, { forca: Math.min(FRIO.max, Math.max(FRIO.min, ritmo)) * parte });
  }
}

// ---- subir e escolher
export const evolui = (e) => imbuivel(e);
// este atributo cabe numa arma `i` que já tem `at`?
export function cabe(i, at, a) {
  if (typeof a !== 'string' || !Object.hasOwn(ATRIBUTOS, a) || at.includes(a)) return false;
  const { nao, so, briga } = ATRIBUTOS[a];
  const { estilo } = ITENS[i].mao;
  return !nao?.includes(estilo) && (!so || so.includes(estilo)) && !at.includes(briga);
}
export const escolhendo = (e) => !!e?.op?.length;
// o que custa o próximo degrau: { nivel, itens }; null no fim, ou enquanto falta escolher o atributo do último
export const precoDeSubir = (e) => (evolui(e) && !escolhendo(e) && nivelDe(e) < NIVEL_MAX ? DEGRAUS[nivelDe(e) - 1] : null);
export function subir(m, e) {
  const livres = Object.keys(ATRIBUTOS).filter((a) => cabe(e.i, e.at ?? NADA, a));
  const op = [];
  while (op.length < OPCOES && livres.length) op.push(livres.splice(Math.floor(m.sorte() * livres.length), 1)[0]);
  Object.assign(e, { nv: nivelDe(e) + 1, op });
}
export function escolher(e, a) {
  if (!escolhendo(e) || !e.op.includes(a)) return false;
  e.at = [...(e.at ?? NADA), a];
  delete e.op;
  return true;
}
// o material do conserto na bancada, ou null: só a arma evoluída, e só gasta em alguma coisa
export function precoDoReparo(e) {
  if (!evolui(e) || nivelDe(e) < 2 || e.u >= usosMax(e)) return null;
  const [i, n] = materialDoConserto(e);
  return { [i]: n * CONSERTO };
}

// ---- passar adiante e salvar
// o nível, os atributos, as opções e o especial escolhido de `e` que valem numa arma `i`. O nível é sempre o de quem tem aquela conta de atributos
export function evolucaoLimpa(e, i) {
  if (!evolui({ i }) || !Number.isInteger(e?.nv) || e.nv < 2) return {};
  const at = [];
  for (const a of Array.isArray(e.at) ? e.at : NADA) if (at.length < Math.min(e.nv, NIVEL_MAX) - 1 && cabe(i, at, a)) at.push(a);
  const falta = at.length < Math.min(e.nv, NIVEL_MAX) - 1;
  const op = falta && Array.isArray(e.op) ? [...new Set(e.op)].filter((a) => cabe(i, at, a)).slice(0, OPCOES) : NADA;
  const nv = 1 + at.length + (op.length ? 1 : 0);
  return nv < 2 ? {} : { nv, ...(at.length && { at }), ...(op.length && { op }), ...(e.es === 2 && abriuSegundo({ i, nv }) && { es: 2 }) };
}
// uma arma que virou outra (fabricar com ela, ou o ferreiro): a nova sai inteira, com tudo o que a velha tinha
export function herdar(nova, velha) {
  if (!velha || !imbuivel(nova)) return nova;
  if (velha.e) nova.e = velha.e;
  if (velha.ponta && aceitaPonta(nova)) nova.ponta = 1;
  Object.assign(nova, evolucaoLimpa(velha, nova.i));
  nova.u = usosMax(nova);
  return nova;
}
