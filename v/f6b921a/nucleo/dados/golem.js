// A ficha do golem da natureza: pedra, madeira e musgo costurados, que guardam um lugar. Tempo em segundos, distância em blocos.
// Como ele se comporta está em ../golem.js; quem ele defende e quem ataca, em ../lado.js.
export const GOLEM = {
  nome: 'Golem da natureza',
  raio: 0.6, // onde o golpe pega nele
  corpo: 0.85, // meia largura do desenho
  vel: { ronda: 1.3, luta: 3.3 },
  // bate em arco, devagar e pesado: `prepara` é o aviso, `ritmo` a espera depois
  golpe: { dano: 34, gente: 24, alcance: 2, prepara: 0.65, ritmo: 1.25, empurra: 0.9 },
  sai: 4, // quanto passa da borda do território atrás de quem já escolheu
  protege: 6, // inimigo a menos disto de alguém que ele defende vem primeiro
  pausa: [3, 6], // quanto para em cada ponto da ronda
  ferido: 0.45, // com menos vida que esta parte, aparece rachado
  // consertar: cada vez gasta isto e devolve tantos pontos de vida
  conserto: { custo: { pedra: 3, capim: 2 }, cura: 90, espera: 0.6 },
  // bater nele, ou em viajante em paz dentro da vila, tantas vezes em `janela` segundos faz dele inimigo por `dura`
  culpa: { pancadas: 3, janela: 20, dura: 90 },
};
// O da base, que o jogador constrói (a peça `golem`, em pecas/defesa.js). Não sara sozinho, e um só cabe a cada `longe` blocos.
// O `territorio` passa da luz da fogueira gigante (13): é na beira dela que os mutantes rondam
export const GOLEM_DE_BASE = { vida: 420, territorio: 16, ronda: 5, longe: 30 };
// Os que já vêm com o lugar, pelo `tipo` da vila (dados/vilas/). Outra vila ou cidade ganha os seus com uma linha aqui.
// `quantos` por lugar; `folga` é o território além da cerca; `sara` por segundo, de dia; caído, o povo o refaz em `volta` segundos.
// `territorio`, no lugar da `folga`, é o raio em volta do centro: ele cuida só do miolo, e não ronda os portões
export const GOLEM_DE_VILA = {
  vilaTribal: { quantos: 1, vida: 900, folga: 6, sara: 3, volta: 1200 },
  cidade: { quantos: 1, vida: 1100, territorio: 21, sara: 4, volta: 1200 },
};
