// Os ofícios da cidade: quem presta serviço, como a tela o chama e quanto cobra. Não há dinheiro: cada preço é em nível ou num dos
// conjuntos de itens de `ou`, à escolha de quem paga.
//   ponto   o tipo de trabalho (`trabalhos` da planta) em que ele fica
//   loja    as TROCAS dele; `ofertas` é quantas põe à venda por dia
//   hora    as fases do dia em que atende; fora delas, vive como os outros
//   bate    de quanto em quanto tempo, em segundos, mexe no que está à frente
//   fora    o que a janela diz do serviço quando ele não está no ponto
export const OFICIOS = {
  ferreiro: { nome: 'Ferreiro', ponto: 'ferraria', loja: 'ferraria', ofertas: 4, tipo: 'anao', hora: ['dia', 'entardecer'], bate: [1.6, 3], fora: 'A forja está fria. Venha de dia, na ferraria.' },
  mercador: { nome: 'Mercador', ponto: 'mercado', loja: 'mercado', ofertas: 8, tipo: 'mago', hora: ['dia', 'entardecer'], bate: [9, 18] },
  taverneiro: { nome: 'Taverneiro', ponto: 'taverna', loja: 'taverna', ofertas: 4, tipo: 'amigo', hora: ['dia', 'entardecer', 'noite'], bate: [6, 14], fora: 'O quarto se acerta no balcão da taverna.' },
  feirante: { nome: 'Feirante', ponto: 'feira', loja: 'feira', ofertas: 4, tipo: 'amigo', hora: ['dia'], bate: [8, 16] },
};
export const ATENDE = 2.5; // a até quantos blocos do ponto dele ainda está atendendo

export const FERRARIA = {
  // deixa como nova qualquer coisa que se gasta. O item pedido é o primeiro destes que entra na receita dela; sem nenhum, `resto`
  conserto: { nivel: 1, itens: [['cristal', 1], ['prata', 1], ['ferro', 1], ['chifre', 1], ['navalha', 1], ['couro', 1], ['silex', 2]], resto: ['pedra', 3] },
  // sobe a arma um degrau na escada do estilo dela (ARMAS_POR_ESTILO), com o encantamento. Em item, custa o que a receita pede além
  // da arma; em nível, isto, pelo jeito da nova
  melhora: { nivel: { comum: 1, clava: 2, reforcada: 2, ferro: 4, navalha: 5, chifre: 5, prata: 6, besta: 6 }, naoFaz: ['cristal'] },
};
// a cama da taverna vale até amanhecer; quem paga a menos de `folga` segundos do dia leva também a noite seguinte
export const QUARTO = { nivel: 1, ou: [{ couro: 1 }, { carne: 3 }, { tora: 4 }, { fruta: 8 }], folga: 40 };
