// As duas mãos e os dois campos de ferramenta. `j.mao` é a mão direita, a arma principal; `j.esquerda`, a outra; `j.machado` e `j.picareta`
// são o que se usa para coletar, sem sair do campo. Quem diz onde cada item vai é a ficha dele (./dados/itens): `esquerda`, `corta`, `mina`
// e, na arma, quantas mãos pede (`maos`, dela ou do estilo). Mexer no que está equipado é por aqui: nada some nem se duplica.
import { ITENS } from './dados/itens.js';
import { ESTILOS, MAOS } from './dados/combate.js';
import { CAMPOS, GENTE, LUGARES } from './dados/regras.js';
import { espacosCom } from './bolsa.js';

const fichaDe = (e) => (e && ITENS[e.i]) || null;

// ---- o que cabe onde
// quantas mãos o item `i` pede. Machado e picareta de trabalho se usam com uma
export function maosDe(i) {
  const d = ITENS[i];
  return d?.maos ?? (d?.corta || d?.mina ? 1 : (ESTILOS[d?.mao?.estilo]?.maos ?? 1));
}
export const duasMaos = (e) => !!e && maosDe(e.i) === 2;
// arma de verdade: tem estilo e não é ferramenta de trabalho
const ehArma = (d) => !!d?.mao?.estilo && !d.corta && !d.mina;
// o item `i` pode ficar no lugar `l`?
export function cabeNo(l, i) {
  const d = ITENS[i];
  if (!d) return false;
  if (l === 'esquerda') return !!d.esquerda || (ehArma(d) && maosDe(i) === 1);
  if (l === 'machado') return !!d.corta;
  if (l === 'picareta') return !!d.mina;
  return LUGARES.includes(l) && !!d[l];
}
// para onde o item vai quando só se toca nele, ou null
export const lugarDe = (i) => ['machado', 'picareta'].find((l) => cabeNo(l, i)) ?? (ITENS[i]?.esquerda ? 'esquerda' : (LUGARES.find((l) => cabeNo(l, i)) ?? null));

// o lugar do item `i` nesta pessoa, se está vazio e dá para pôr nele já, ou null. Comida de bicho, munição e o que se empilha não contam: isso é
// da bolsa. A arma de duas mãos pede as duas livres, para ninguém ficar sem a tocha por causa dela
export function lugarVago(j, i) {
  const d = ITENS[i];
  const l = d.mochila ? 'mochila' : lugarDe(i);
  if (!l || j[l] || d.pilha > 1) return null;
  if ((l === 'mao' && maosDe(i) === 2 && j.esquerda) || (l === 'esquerda' && duasMaos(j.mao))) return null;
  return l;
}
// põe a coisa no lugar dela, se está vago (`lugarVago`), e devolve o lugar, ou null. A mochila abre os espaços que tem a mais
export function porNoLugar(j, coisa) {
  const l = lugarVago(j, coisa.i);
  if (!l) return null;
  j[l] = coisa;
  if (l === 'mochila') while (j.bolsa.length < espacosCom(coisa)) j.bolsa.push(null);
  return l;
}
// o que se acaba de fabricar e já sai no lugar: arma, ferramenta, escudo e mochila. Roupa se veste quando se quer, e a tocha gastaria à toa
export const saiNoLugar = (i) => {
  const d = ITENS[i];
  return !!(d.mochila || d.corta || d.mina || d.escudo || ehArma(d));
};

// ---- pegar e pôr pelo nome do lugar, ou pelo número do espaço da bolsa
export const noEspaco = (j, k) => (typeof k === 'number' ? j.bolsa[k] : CAMPOS.includes(k) ? j[k] : null) ?? null;
export function porNoEspaco(j, k, e) {
  if (typeof k === 'number') j.bolsa[k] = e;
  else j[k] = e;
}
// tudo o que está em uso e vale como material, fora a bolsa. A ordem é a de quem paga primeiro
export const EM_USO = [...CAMPOS, 'corpo'];
export const emUso = (j) => EM_USO.map((l) => j[l] ?? null);
// a bolsa e o que está em uso, para fazer conta sem mexer na pessoa
export const copiaDe = (j) => ({ evolui: j.evolui, bolsa: j.bolsa.map((e) => e && { ...e }), mochila: j.mochila ?? null, ...Object.fromEntries(EM_USO.map((l) => [l, j[l] ? { ...j[l] } : null])) });

// ---- equipar
// Põe no lugar `l` o que está no espaço `k` da bolsa; o que estava lá vai para o espaço que vagou. Arma de duas mãos tira o que estiver na
// outra mão. Devolve false, sem mexer em nada, se isso não couber na bolsa
export function equipar(j, k, l) {
  const e = j.bolsa[k];
  const antes = j[l] ?? null; // em mundo antigo o lugar pode nem existir
  // a tocha que está na direita passa para a esquerda em vez de ir para a bolsa: trocar de arma não apaga a luz de ninguém
  if (l === 'mao' && antes && !j.esquerda && fichaDe(antes).esquerda && fichaDe(e).mao?.estilo && !duasMaos(e)) {
    Object.assign(j, { esquerda: antes, mao: e });
    j.bolsa[k] = null;
    return true;
  }
  const outra = l === 'mao' && duasMaos(e) && j.esquerda ? 'esquerda' : l === 'esquerda' && duasMaos(j.mao) ? 'mao' : null;
  const vago = !outra ? -1 : antes ? j.bolsa.indexOf(null) : k;
  if (outra && vago < 0) return false;
  j[l] = e;
  j.bolsa[k] = antes;
  if (outra) {
    j.bolsa[vago] = j[outra];
    j[outra] = null;
  }
  return true;
}
// passa o que está em cada mão para a outra, se couber. Devolve se mudou
export function inverterMaos(j) {
  const { mao = null, esquerda = null } = j;
  if ((!mao && !esquerda) || duasMaos(mao) || (mao && !cabeNo('esquerda', mao.i)) || (esquerda && !cabeNo('mao', esquerda.i))) return false;
  Object.assign(j, { mao: esquerda, esquerda: mao });
  return true;
}
// o que ficou num lugar em que não cabe (a arma que virou outra no ferreiro, um arquivo mexido) sai de lá e é devolvido, para quem chama guardar
export function desalojar(j) {
  const sai = [];
  for (const l of CAMPOS) {
    const e = j[l];
    if (!e || l === 'mao' || (cabeNo(l, e.i) && !(l === 'esquerda' && duasMaos(j.mao)))) continue;
    sai.push(e);
    j[l] = null;
  }
  return sai;
}

// ---- lutar com duas
// a arma da mão esquerda que entra no combo, ou null: tocha e escudo não golpeiam
export const segundaArma = (j) => (j.esquerda && !duasMaos(j.mao) && ehArma(fichaDe(j.esquerda)) ? j.esquerda : null);
// O golpe é sempre de uma mão só. `j.vez` diz de qual enquanto ele sai (sem nada, a direita), e por aqui a pancada, o tiro e o desgaste
// sabem de que arma são
export const vezDe = (j) => j.vez ?? 'mao';
export const armaDaVez = (j) => j[vezDe(j)] ?? null;
export function comMao(j, vez, fazer) {
  const era = j.vez;
  j.vez = vez;
  try {
    return fazer();
  } finally {
    if (era) j.vez = era;
    else delete j.vez;
  }
}
// o que o evento e o tiro levam quando são da esquerda
export const doLado = (j) => (vezDe(j) === 'esquerda' ? { esq: 1 } : null);
export const ladoDo = (t) => (t.esq ? 'esquerda' : 'mao');
// a arma de que saiu o tiro `t`, se ela continua na mesma mão, ou null
export function armaDoTiro(j, t) {
  const e = j?.[ladoDo(t)];
  return e?.i === t.arma ? e : null;
}
// com que se começa o combo e com que se segue: trocou qualquer uma das duas, ele recomeça
export const parDe = (j) => (segundaArma(j) ? `${j.mao?.i ?? ''}+${j.esquerda.i}` : (j.mao?.i ?? null));
// quanto o golpe de quem luta com duas armas espera pelo seguinte. Com bumerangue não muda: a outra mão já bate enquanto ele voa
export const ritmoDoPar = (j) => (segundaArma(j) && ehArma(fichaDe(j.mao)) && ![j.mao, j.esquerda].some((e) => ITENS[e.i].mao.tiro === 'bumerangue') ? MAOS.ritmo : 1);

// ---- a luz que se carrega
const TOCHAS = ['tocha', 'tochaResistente'];
export const nasMaos = (j) => [j?.mao, j?.esquerda].filter(Boolean);
export const comTocha = (j) => nasMaos(j).some((e) => TOCHAS.includes(e.i));
export const luzDe = (i) => (i === 'tocha' ? GENTE.raioTocha : (ITENS[i]?.luz ?? 0));
// o raio da luz das duas mãos, a maior. `quente`: só a que chamusca
export const raioNaMao = (j, quente = false) => Math.max(0, ...nasMaos(j).filter((e) => !quente || !ITENS[e.i].fria).map((e) => luzDe(e.i)));

// ---- o escudo
const noArco = (j, quem, arco) => Math.abs(Math.atan2(Math.sin(Math.atan2(quem.z - j.z, quem.x - j.x) - j.a), Math.cos(Math.atan2(quem.z - j.z, quem.x - j.x) - j.a))) <= arco;
// quanto do golpe que vem de `quem` o escudo de `j` segura: de 0 a 1. De trás, ou sem saber de onde veio, nada
export const seguraDe = (j, quem) => {
  const { escudo } = fichaDe(j.esquerda) ?? {};
  return escudo && quem && !j.dorme && noArco(j, quem, MAOS.arcoDoEscudo) ? escudo.segura : 0;
};
