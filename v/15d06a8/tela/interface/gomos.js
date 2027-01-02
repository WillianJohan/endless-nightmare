// O lugar de cada gomo na roda: `a` é o ângulo do meio e `larga`, a abertura, em radianos. Conta pura, sem tela.
const VOLTA = Math.PI * 2;
const noArco = (itens, de, arco) => itens.map((it, i) => ({ ...it, larga: arco / itens.length, a: de + ((i + 0.5) * arco) / itens.length }));

// a volta inteira em partes iguais, com a primeira no alto
export const emVolta = (itens) => noArco(itens, -Math.PI / 2 - Math.PI / (itens.length || 1), VOLTA);
// armas na metade de cima e magias na de baixo, da esquerda para a direita nas duas: a magia fica sempre no mesmo lugar, tenha a pessoa
// quantas armas tiver. Só com um dos dois, ele toma a volta
export function arrumar(armas, magias) {
  if (!armas.length || !magias.length) return emVolta([...armas, ...magias]);
  return [...noArco(armas, Math.PI, Math.PI), ...noArco([...magias].reverse(), 0, Math.PI).reverse()];
}
// em que gomo cai o ângulo `a`, ou -1 sem nenhum
export function gomoEm(itens, a) {
  let melhor = -1;
  let menor = Infinity;
  itens.forEach((it, i) => {
    const d = Math.abs(Math.atan2(Math.sin(a - it.a), Math.cos(a - it.a))) / it.larga;
    if (d < menor) [menor, melhor] = [d, i];
  });
  return melhor;
}
