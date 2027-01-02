// A arma que sobe de nível: quanto custa cada degrau e os atributos que ela pode ganhar. Quem faz a conta é ../armas.js.
// Os primeiros degraus são baratos, porque morrer zera o nível de quem joga (a arma, não: ela cai na trouxa com o que tem).

// o degrau que sai do nível `k + 1`
export const DEGRAUS = [
  { nivel: 1, itens: { pedra: 5 } },
  { nivel: 2, itens: { couro: 2 } },
  { nivel: 4, itens: { navalha: 2 } },
  { nivel: 6, itens: { ferro: 3 } },
];
export const NIVEL_MAX = DEGRAUS.length + 1;
export const OPCOES = 3; // quantos atributos aparecem a cada subida
export const GASTA = 0.35; // a arma gasta bate com esta parte do dano, sem atributo nem encantamento
// consertar na bancada de imbuir pede tantas vezes o material que o ferreiro pediria, e nenhum nível
export const CONSERTO = 2;
// quanto de frio um golpe junta (ver `gelo`, em ./elementos.js): o ritmo da arma, entre estes dois. Assim a adaga não congela num piscar
export const FRIO = { min: 0.25, max: 0.6 };

// Cada um vale uma vez por arma. `nao`: os estilos em que ele não faria diferença; `so`: os únicos em que faz; `briga`: o que não entra junto
// (fogo e gelo se apagam). Número que se multiplica: `ritmo`, `empurra`, `linha`, `espera` (a do especial), `poupa` (a chance de gastar).
// `perto` soma blocos ao alcance e `longe` multiplica o de quem voa; `dano` vale em quem tem até a parte `ate` da vida, ou a partir de `de`
export const ATRIBUTOS = {
  queima: { nome: 'Em brasa', diz: 'Queima ao acertar.', cor: [1, 0.55, 0.18], elemento: 'fogo', briga: 'gela' },
  gela: { nome: 'Gelada', diz: 'Gela ao acertar.', cor: [0.6, 0.86, 1], elemento: 'gelo', briga: 'queima' },
  eletriza: { nome: 'Elétrica', diz: 'Eletriza ao acertar.', cor: [1, 0.9, 0.35], elemento: 'raio' },
  // o bumerangue espera voltar para a mão, com pressa ou sem
  ligeira: { nome: 'Ligeira', diz: 'Bate mais rápido.', cor: [0.55, 0.95, 0.7], ritmo: 1.15, nao: ['bumerangue'] },
  comprida: { nome: 'Comprida', diz: 'Alcança mais longe.', cor: [0.7, 0.8, 0.95], perto: 0.4, longe: 1.25, nao: ['arco'] },
  fiandeira: { nome: 'Fiandeira', diz: 'Enche mais Linha.', cor: [0.86, 0.55, 1], linha: 1.5 },
  resistente: { nome: 'Resistente', diz: 'Gasta menos.', cor: [0.8, 0.72, 0.58], poupa: 0.55 },
  carrasca: { nome: 'Carrasca', diz: 'Bate mais forte em quem tem pouca vida.', cor: [0.95, 0.25, 0.3], dano: 1.5, ate: 0.4 },
  certeira: { nome: 'Certeira', diz: 'Bate mais forte em quem ainda não se feriu.', cor: [1, 0.78, 0.5], dano: 1.5, de: 1 },
  pronta: { nome: 'Pronta', diz: 'O especial volta antes.', cor: [0.45, 0.7, 1], espera: 0.7 },
  // a foice puxa para perto: empurrar iria contra ela
  bruta: { nome: 'Bruta', diz: 'Joga mais longe quem acerta.', cor: [0.9, 0.6, 0.35], empurra: 1.8, nao: ['foice'] },
  perfurante: { nome: 'Perfurante', diz: 'O tiro atravessa o bicho.', cor: [0.75, 0.95, 0.95], fura: true, so: ['arco', 'varinha'] },
};
