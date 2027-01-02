// Quem é cada morador da cidade de quem joga: a vocação, o trabalho que detesta e as tendências. Tudo é sorteado uma vez
// (../cidade/vizinhos.js) e salvo. `peso` é a frequência diante das outras; `contra`, a que não sai junto.
export const VOCACOES = {
  catador: { nome: 'Catador', faz: 'catar' },
  lenhador: { nome: 'Lenhador', faz: 'cortar lenha' },
  mineiro: { nome: 'Mineiro', faz: 'quebrar pedra' },
  agricultor: { nome: 'Agricultor', faz: 'plantar' },
  cacador: { nome: 'Caçador', faz: 'caçar' },
  cozinheiro: { nome: 'Cozinheiro', faz: 'cozinhar' },
  artesao: { nome: 'Artesão', faz: 'fabricar' },
  construtor: { nome: 'Construtor', faz: 'construir' },
  faroleiro: { nome: 'Faroleiro', faz: 'cuidar do fogo' },
  soldado: { nome: 'Soldado', faz: 'vigiar' },
};
// quanto o tipo de gente puxa para uma vocação: as outras pesam 1
export const PUXA = {
  anao: { mineiro: 6, artesao: 6 },
  guerreiro: { soldado: 10 },
  mago: { cozinheiro: 6, faroleiro: 6 },
  desconfiado: { cacador: 10 },
};
// `diz` é o que muda, em palavras; `fala`, a dele; `pista`, o que deixa escapar antes de se saber (a segunda tendência só aparece com confiança)
export const JEITOS = {
  madrugador: { nome: 'Madrugador', peso: 1, contra: 'dorminhoco', diz: 'Levanta antes do sol.', fala: 'O sol é que acordou tarde.', pista: 'Aqui amanhece cedo? Ótimo.' },
  dorminhoco: { nome: 'Dorminhoco', peso: 1, contra: 'madrugador', diz: 'Vive de bem com a vida.', fala: 'Já vou. Já vou.', pista: 'O colchão é macio?' },
  medroso: { nome: 'Medroso', peso: 1, contra: 'valente', diz: 'Liga em dobro para a segurança.', fala: 'Ouviu isso?', pista: 'E de noite, fica tudo aceso?' },
  valente: { nome: 'Valente', peso: 1, contra: 'medroso', diz: 'Luta até de mãos vazias.', fala: 'Deixa vir.', pista: 'Se eles vierem, eu fico na frente.' },
  comilao: { nome: 'Comilão', peso: 1, diz: 'Come o dobro. Prato do caldeirão o deixa ainda mais feliz.', fala: 'Isso era a entrada?', pista: 'Que cheiro bom. É para hoje?' },
  caprichoso: { nome: 'Caprichoso', peso: 1, diz: 'Faz devagar e bem feito.', fala: 'Torto eu não entrego.', pista: 'Aquela parede está um pouco torta.' },
  conversador: { nome: 'Conversador', peso: 1, diz: 'Alegra quem mora na mesma casa.', fala: 'Você não sabe da última.', pista: 'Tenho cada história para contar.' },
  resmungao: { nome: 'Resmungão', peso: 1, diz: 'Reclama de tudo um pouco.', fala: 'No meu tempo o escuro era escuro.', pista: 'Andei o dia todo. Ninguém varre essa estrada?' },
  maoLeve: { nome: 'Mão-leve', peso: 0.9, diz: 'Some coisa do armazém até ele confiar em alguém.', fala: 'Sumiu? Que coisa.', pista: 'Que armazém bonito. Tem tranca?' },
  bomCoracao: { nome: 'Bom coração', peso: 1, diz: 'Quem se machuca fica metade do tempo de cama.', fala: 'Senta aqui. Deixa eu ver.', pista: 'Você está machucado? Deixa ver.' },
  curioso: { nome: 'Curioso', peso: 1, diz: 'De vez em quando traz um achado.', fala: 'Achei isto. Não sei o que é.', pista: 'O que tem atrás daquele morro?' },
  filhoDoEscuro: { nome: 'Filho do escuro', peso: 1, diz: 'O escuro não o incomoda.', fala: 'Ele só queria companhia.', pista: 'Tanta luz. Vocês têm medo de quê?' },
};
// o que o curioso acha, e o que o contente deixa de presente
export const ACHADOS_DO_CURIOSO = ['semente', 'corda', 'resina', 'prata'];
export const AGRADOS = [['fruta', 3], ['corda', 2], ['resina', 2], ['silex', 4], ['mel', 1]];
