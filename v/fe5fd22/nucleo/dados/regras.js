// Os números do jogo que não são de um item, uma peça ou um bicho. Tempo em segundos, distância em blocos.
export const CHUNK = 32;
export const PASSO = 1 / 20;
export const GERADOR = 3;

export const DIA = { claro: 360, entardecer: 90, noite: 150, total: 600 };
export const VIVOS = 2; // chunks em volta de cada jogador que ficam ativos
export const DESCARTE = 4; // mais longe que isto de todos, o chunk sai da memória
export const AREA = 4; // chunks por lado de uma área de bichos
export const POR_AREA = 12;

export const GENTE = {
  raio: 0.3,
  corpo: 0.55, // meia largura do boneco desenhado
  vel: 4,
  corre: 5.8, // segurando o dash
  vida: 100,
  fome: 100,
  fomeZera: 750,
  espacos: 12,
  comMochila: 20,
  alcanceMao: 2.4,
  alcanceGolpe: 1.5,
  ritmo: 0.5,
  danoMao: 5,
  renasce: 5,
  vidaAoVoltar: 60,
  fomeAoVoltar: 50,
  curaDormindo: 1,
  sonoAcelera: 4,
  raioTocha: 4,
  max: 6,
  some: 10,
};
// onde se veste, na ordem da tela; os de `ARMADURA` cortam dano e se gastam
export const ARMADURA = ['cabeca', 'corpo', 'pes'];
export const LUGARES = ['mao', ...ARMADURA, 'mochila'];
// na água todo mundo nada, devagar: `corre` é segurando o dash, e o próprio dash rende só uma parte
export const NADO = { vel: 2, corre: 2.8, dash: 0.45 };
// bancada, forno e baú a até tantos blocos servem para fabricar e construir: ninguém carrega material de um lado para o outro
export const BASE_PERTO = 20;
export const ALCANCE_OBRA = 10; // até onde se constrói e se muda de lugar, em blocos
export const LETRAS = 60; // quanto cabe numa plaquinha
export const COZINHAR = 5;
export const VOLTA = { catar: 600, arvore: 1200, bicho: 1200, presa: 600, longeDePeca: 3 };
export const GOLPES_ARVORE = 6;
export const GOLPES_MAO = 36; // sem machado a árvore também cai, bem devagar: uns 18 s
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

// a costura conta pelos pés: até meio bloco para fora da linha desenhada a pessoa ainda está segura
export const LUZ_MARGEM = 0.5;
// barriga vazia não fere, só deixa de curar: com a fome acima desta parte e tantos segundos sem apanhar, a vida volta sozinha
// (dois corações por minuto)
export const CURA = { calma: 10, fome: 0.8, porSegundo: 40 / 60 };
// ao renascer, por `protegido` segundos nada fere. E por `paz` segundos nenhum bicho que ataca persegue quem voltou nem fica a
// menos de `livre` blocos: o mutante some por `fora` segundos e o bicho de dia vai para `longe` blocos. A paz acaba quando a
// pessoa acerta um bicho. Quem está lutando com outra pessoa, a menos de `luta` blocos dela, fica onde está
export const RENASCER = { livre: 20, protegido: 5, fora: 30, paz: 30, longe: [24, 40], luta: 10 };
// no primeiro dia o lobo não mora nem caça a menos disto do começo
export const LOBO_LONGE = 90;
// mutante ferido por quem está na luz: foge por `dura`, some por `some`, volta a `longe` blocos e fica arredio por `receio`.
// Acertado de novo nesse tempo, some por `exilio`
// Ele só some depois de sair da vista: a pelo menos `vista` blocos de todo mundo
export const RECUO = { dura: 0.9, vel: 7, some: 20, receio: 30, exilio: 90, longe: [22, 30], vista: 22 };
// bicho a menos disto de alguém não sai da memória, mesmo com o chunk onde nasceu descarregado
export const FICA_PERTO = 48;
// o grupo que ronda a borda: o primeiro `primeira` segundos depois de anoitecer, depois um a cada `cada`, por `dura` segundos.
// Nasce de `nasce` blocos fora da luz e anda a `longe` da borda, ou a `perto` dela quando o fogo está fraco. Quem está no escuro é caçado: o grupo nasce a `caca` blocos da pessoa
export const RONDA = { primeira: 20, cada: 40, dura: 25, nasce: 8, longe: 3, perto: 0.5, procura: 18, caca: 13 };
// A luz machuca quem é do avesso: perde `queima` da vida cheia por segundo na luz forte e `tocha` na luz de mão. Com medo, ele
// ronda a borda enquanto a coragem cresce até um limite sorteado em `hesita` segundos (no primeiro dia, `cedo` vezes mais).
// Então encara a pessoa por `encara` segundos e avança, ou desiste (`desiste`). Lá dentro fica no máximo `dura` segundos ou
// `botes` ataques, e foge com menos de `foge` da vida. Depois passa `trauma` segundos sem coragem. `juntos`: quantos de
// uma vez, e depois de um recuar ninguém encara por `folga` segundos
export const MEDO = {
  queima: 0.09, tocha: 0.03, hesita: [12, 26], cedo: 1.5, encara: 1.3, desiste: 0.35, dura: 8, botes: (dia) => (dia < 3 ? 1 : 2), foge: 0.45, trauma: 12, folga: 7,
  fareja: 18, sara: 0.02, juntos: (dia) => (dia < 3 ? 1 : dia < 6 ? 2 : 3),
};
// segundos de fogo que faltam quando vêm os avisos; a chama fica fraca a partir do primeiro
export const FOGO = { fraco: 30, fim: 10 };
// comer com menos que isto de fome faltando (e a vida cheia) é gasto à toa; lenha em fogo a menos que isto do teto, também
export const CHEIO = { fome: 5, fogo: 5 };
// quanto um corpo de bicho fica longe do de gente, além dos dois raios
export const CORPO_FOLGA = 0.15;
// entre dois bichos sobra esta parte da soma das duas larguras
export const CORPO_ENTRE_BICHOS = 0.95;
