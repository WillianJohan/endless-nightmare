// Escudos: vão na mão esquerda e seguram `segura` do dano que vem da frente, sem botão. `usos` é o dano que aguentam antes de quebrar.
// Um por fase: bancada, ferro e cristal.
const escudo = (nome, segura, usos, banca, receita, mais) => ({
  nome, pilha: 1, esquerda: true, escudo: { segura }, usos, banca, receita, diz: `Segura ${Math.round(segura * 100)}% do que vem da frente.`, ...mais,
});

export const ESCUDOS = {
  escudoMadeira: escudo('Escudo de madeira', 0.3, 160, true, { tora: 2, graveto: 2, capim: 4 }),
  escudoFerro: escudo('Escudo de ferro', 0.4, 420, 'bigorna', { escudoMadeira: 1, ferro: 5, couro: 1 }),
  escudoCristal: escudo('Escudo de cristal', 0.5, 800, 'bigorna', { escudoFerro: 1, prata: 3, cristal: 4 }, { jeito: 'cristal' }),
};
