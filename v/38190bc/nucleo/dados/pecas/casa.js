// A casa que se monta. `beira`: peça fina, na linha entre dois quadrados (`w` 1 e `h` 0). `teto`: cobre de uma vez o cômodo fechado em
// volta do ponto (no aberto, um quadrado), e a receita vale por quadrado coberto. `dentro`: só serve entre paredes fechadas ou debaixo de um telhado.
const beira = { w: 1, h: 0, gira: true, beira: true, banca: true };
const teto = { w: 1, h: 1, teto: true, passa: true, banca: true, vida: 1 };

export const CASA = {
  paredeMadeira: { ...beira, nome: 'Parede de madeira', vida: 200, receita: { tora: 1 }, diz: 'Fica na beirada do quadrado. Mire uma parede igual para pôr outra em cima.' },
  portaMadeira: { ...beira, nome: 'Porta de madeira', vida: 180, receita: { tora: 2 }, porta: true, diz: 'Vai também no lugar de uma parede. Duas juntas viram porta dupla.' },
  janelaMadeira: { ...beira, nome: 'Janela de madeira', vida: 150, receita: { tora: 1, resina: 1 }, diz: 'Pode ser posta no lugar de uma parede.' },
  telhadoMadeira: { ...teto, nome: 'Telhado de palha', receita: { graveto: 1, capim: 1 }, diz: 'Vai em qualquer lugar. Em cômodo fechado, cobre tudo de uma vez. Preço por quadrado.' },
  paredePedra: { ...beira, nome: 'Parede de pedra', vida: 450, receita: { pedra: 3 }, diz: 'Aguenta mais que a de madeira.' },
  portaPedra: { ...beira, nome: 'Porta reforçada', vida: 400, receita: { tora: 2, pedra: 2 }, porta: true, diz: 'Vai também no lugar de uma parede. Duas juntas viram porta dupla.' },
  janelaPedra: { ...beira, nome: 'Janela de pedra', vida: 350, receita: { pedra: 3, resina: 1 }, diz: 'Pode ser posta no lugar de uma parede.' },
  telhadoPedra: { ...teto, nome: 'Telhado de pedra', receita: { graveto: 1, pedra: 1 }, diz: 'Vai em qualquer lugar. Em cômodo fechado, cobre tudo de uma vez. Preço por quadrado.' },
  cama: { nome: 'Cama', w: 1, h: 2, gira: true, vida: 80, banca: true, receita: { tora: 3, capim: 6 }, camas: 1, baixa: true, dentro: true, diz: 'Dormir e renascer. Precisa ficar debaixo de um telhado.' },
  escada: { nome: 'Escada', w: 1, h: 2, gira: true, vida: 200, banca: true, receita: { tora: 4, graveto: 4 }, sobe: true, diz: 'Suba andando e construa lá em cima o que quiser.' },
};
// quadrados que um telhado cobre, no máximo
export const COMODO = 100;
