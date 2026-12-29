// A história do jogo: dois irmãos brigam pelo mesmo pano. Lume costura o mundo de dia; Avesso desmancha tudo de noite. Não tem final,
// de propósito. Uma frase por cena do filme da abertura (tela/interface/arte/filme.js).
export const ABERTURA = [
  'No começo só havia pano, uma agulha e dois irmãos.',
  'Lume costurou o dia: a grama, o coelho e você.',
  'Avesso achou sem graça. Esperou a irmã dormir e virou tudo do lado de dentro.',
  'Desde então ela costura de dia e ele desmancha de noite. Ninguém pediu a sua opinião.',
  'Fique perto da luz. É onde o ponto dela segura.',
];

// Os bilhetes que os dois deixam pelo mapa. Chegam sempre nesta ordem, seja qual for o lugar: um responde ao outro.
export const BILHETES = [
  { de: 'avesso', texto: 'Arrumei seu coelho. Agora ele tem navalhas. De nada.' },
  { de: 'lume', texto: 'Quem deu navalhas ao coelho? Não responda. Eu sei quem foi.' },
  { de: 'lume', texto: 'Os duendes levaram meu dedal. Se você comprou, devolva.' },
  { de: 'avesso', texto: 'Comprei. Barato. Agora moram abelhas nele.' },
  { de: 'avesso', texto: 'Fiz um urso novo. Não faça carinho.' },
  { de: 'lume', texto: 'A vila foi embora por sua causa. Levaram até os carretéis.' },
  { de: 'avesso', texto: 'Eu só queria que alguém ficasse acordado comigo.' },
  { de: 'lume', texto: 'Achei o gigante que a gente costurou junto. A mão ainda segura o seu botão.' },
  { de: 'avesso', texto: 'Deixa com ele. Eu enxergo bem no escuro.' },
  { de: 'lume', texto: 'O boneco pequeno continua de pé. Fui eu que costurei.' },
  { de: 'avesso', texto: 'Por fora. Já viu o olho dele de noite? Esse fui eu que fiz.' },
  { de: 'dois', texto: 'Amanhã a gente continua.' },
];
export const QUEM = { lume: 'Lume', avesso: 'Avesso', dois: 'Lume e Avesso' };

export const DUENDE_LARGA = 0.5; // chance de um duende derrubado largar um bilhete
export const DUENDE_PERTO = 14; // até onde, em blocos, quem joga vê o bilhete cair
