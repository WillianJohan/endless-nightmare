// Onde pôr o rótulo do que dá para usar: junto da coisa, sem cobrir o boneco. Só conta pixels.
// `em` é o ponto acima da coisa e `pe` o pé dela; `boneco` é o retângulo dele na tela. O rótulo é ancorado no meio de baixo.
export function porDica({ em, pe, largura, altura, boneco, tela }) {
  const folga = 6;
  const dentro = (x) => Math.max(largura / 2 + folga, Math.min(tela.largura - largura / 2 - folga, x));
  const livre = ({ x, y }) =>
    y - altura >= 0 &&
    y <= tela.altura &&
    (x + largura / 2 <= boneco.esq || x - largura / 2 >= boneco.dir || y <= boneco.topo || y - altura >= boneco.base);
  const opcoes = [
    { x: em.x, y: em.y },
    { x: pe.x, y: pe.y + altura + folga },
    { x: boneco.dir + largura / 2 + folga, y: pe.y },
    { x: boneco.esq - largura / 2 - folga, y: pe.y },
  ].map((o) => ({ x: dentro(o.x), y: o.y }));
  return opcoes.find(livre) ?? { x: dentro(em.x), y: boneco.base + altura + folga };
}
