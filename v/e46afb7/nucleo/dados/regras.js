// Os números do jogo que não são de um item, uma peça ou um bicho. Tempo em segundos, distância em blocos.
export const CHUNK = 32;
export const PASSO = 1 / 20;
export const GERADOR = 2;

export const DIA = { claro: 360, entardecer: 90, noite: 150, total: 600 };
export const VIVOS = 2; // chunks em volta de cada jogador que ficam ativos
export const DESCARTE = 4; // mais longe que isto de todos, o chunk sai da memória
export const AREA = 4; // chunks por lado de uma área de bichos
export const POR_AREA = 12;

export const GENTE = {
  raio: 0.3,
  vel: 4,
  vida: 100,
  fome: 100,
  fomeZera: 750,
  danoFome: 1,
  espacos: 12,
  comMochila: 20,
  alcanceMao: 2.4,
  alcanceGolpe: 1.5,
  ritmo: 0.5,
  danoMao: 5,
  avisoEscuro: 3,
  danoEscuro: 15,
  ritmoEscuro: 4,
  renasce: 5,
  vidaAoVoltar: 60,
  fomeAoVoltar: 50,
  curaDormindo: 1,
  sonoAcelera: 4,
  raioTocha: 4,
  max: 6,
  some: 10,
};
export const BANCADA_PERTO = 4;
export const COZINHAR = 5;
export const VOLTA = { catar: 1800, arvore: 3000, bicho: 1200, longeDePeca: 3 };
export const GOLPES_ARVORE = 6;
export const NOITE_DO_URSO = 5;
export const PROCURA_PECA = 12;

export const diaDe = (t) => Math.floor(t / DIA.total) + 1;
export const faseDe = (t) => {
  const h = t % DIA.total;
  return h < DIA.claro ? 'dia' : h < DIA.claro + DIA.entardecer ? 'entardecer' : 'noite';
};
export const ehNoite = (t) => t % DIA.total >= DIA.claro + DIA.entardecer;
// quantos segundos de noite se passaram desde o começo do mundo
const noitesAte = (t) => Math.floor(t / DIA.total) * DIA.noite + Math.max(0, (t % DIA.total) - DIA.claro - DIA.entardecer);
export const noiteEntre = (a, b) => noitesAte(b) - noitesAte(a);
