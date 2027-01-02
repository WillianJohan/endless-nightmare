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
  corre: 6.6, // segurando o dash
  // um coração vale 20 de vida e uma coxinha, 20 de fome: começa com quatro de cada, e as evoluções somam
  vida: 80,
  fome: 80,
  espacos: 12,
  comMochila: 20,
  alcanceMao: 2.4,
  alcanceGolpe: 1.5,
  ritmo: 0.5,
  danoMao: 5,
  renasce: 5,
  vidaAoVoltar: 60,
  fomeAoVoltar: 40,
  curaDormindo: 1,
  sonoAcelera: 4,
  raioTocha: 4,
  max: 6,
  some: 10,
};
// onde se veste, na ordem da tela; os de `ARMADURA` cortam dano e se gastam
export const ARMADURA = ['cabeca', 'corpo', 'pes'];
// as mãos e as ferramentas de coletar (../maos.js). `mao` é a direita, a da arma principal
export const CAMPOS = ['mao', 'esquerda', 'machado', 'picareta'];
export const LUGARES = [...CAMPOS, ...ARMADURA, 'capa', 'mochila'];
export const VESTE = [...ARMADURA, 'capa'];
// quem já construiu uma destas faz em qualquer lugar as construções que a pedem; ferramenta e arma continuam pedindo a oficina por perto
export const LIBERA_OBRA = ['bancada', 'fornalha', 'bigorna'];
// na água todo mundo nada, devagar: `corre` é segurando o dash, e o próprio dash rende só uma parte
export const NADO = { vel: 2, corre: 2.8, dash: 0.45 };
// bancada, forno e baú a até tantos blocos servem para fabricar e construir: ninguém carrega material de um lado para o outro
export const BASE_PERTO = 20;
export const ALCANCE_OBRA = 10; // até onde se constrói e se muda de lugar, em blocos
export const LETRAS = 60; // quanto cabe numa plaquinha
export const COZINHAR = 5;
// quanto demora para voltar o que se tirou do mundo. `catar` é a planta que se colhe; `solto`, o que está caído no chão (graveto, pedra,
// sílex...) e o cogumelo, que cresce depressa; `pedra`, o que se quebra de picareta. Quem escolhe é `voltaDe`, em ../volta.js
export const VOLTA = { catar: 1200, solto: 600, arvore: 3000, pedra: 1200, bicho: 1200, presa: 600, longeDePeca: 3 };
// o que se arrancou pela raiz não volta: `tirados` guarda isto no lugar da hora (-1 é só não voltar, e o toco fica à vista)
export const ARRANCADO = -2;
// o toco sai com o machado, em parte das batidas que a árvore inteira pede (`parte`), ou com a mão, devagar
export const TOCO = { parte: 0.5 };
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
// A comida paga o esforço. Parado, a pessoa gasta só `porDia` de fome por dia de jogo; cada ponto de vida que volta sozinho custa
// `vida` de fome, e cada ponto de estamina recuperado, `estamina`. Um dia de luta e corrida pede de duas a três coxinhas. A vida só volta
// sozinha com pelo menos `minimo` de fome (quanto e depois de quanto tempo, em ./dificuldade.js). Barriga vazia não fere: a vida não
// volta, e a estamina volta a `vazia` da velocidade
export const CURA = { minimo: 20 };
export const GASTO = { porDia: 20, vida: 0.5, estamina: 0.007, vazia: 0.25 };
// ao renascer, por `protegido` segundos nada fere. E por `paz` segundos nenhum bicho que ataca persegue quem voltou nem fica a
// menos de `livre` blocos: o mutante some por `fora` segundos e o bicho de dia vai para `longe` blocos. A paz acaba quando a
// pessoa acerta um bicho. Quem está lutando com outra pessoa, a menos de `luta` blocos dela, fica onde está
// Uma vez por morte, chegar a `livre` blocos de uma trouxa sua abre o mesmo espaço em volta por `trouxa` segundos: dá para pegar e sair
export const RENASCER = { livre: 20, protegido: 5, fora: 30, paz: 30, trouxa: 20, longe: [24, 40], luta: 10 };
// o bicho ferido que corre de gente aguenta `longe` blocos; daí em diante vai a `vel`, e só recupera o fôlego com `descansa` segundos sem correr
export const FUGA = { longe: 14, vel: 2.2, descansa: 8 };
// quem tem `territorio` na ficha vai até `bravo` vezes isso quando acabou de apanhar, e de volta só sossega a `casa` blocos do meio
export const TERRITORIO = { bravo: 1.6, casa: 3 };
// fundar a cidade com um acampamento de goblins a menos disto do Carretel avisa
export const ACAMPAMENTO_PERTO = 42;
// no primeiro dia o lobo não mora nem caça a menos disto do começo
export const LOBO_LONGE = 90;
// mutante ferido por quem está na luz: foge por `dura`, some por `some`, volta a `longe` blocos e fica arredio por `receio`.
// Acertado de novo nesse tempo, some por `exilio`
// Ele só some depois de sair da vista: a pelo menos `vista` blocos de todo mundo
export const RECUO = { dura: 0.9, vel: 7, some: 20, receio: 30, exilio: 90, longe: [22, 30], vista: 22 };
// bicho a menos disto de alguém não sai da memória, mesmo com o chunk onde nasceu descarregado
export const FICA_PERTO = 48;
// o grupo que ronda a borda: o primeiro `primeira` segundos depois de anoitecer, depois outros enquanto for noite (quantos e de quanto em quanto,
// em ./dificuldade.js).
// Nasce de `nasce` blocos fora da luz e anda a `longe` da borda, ou a `perto` dela quando o fogo está fraco. Quem está no escuro é caçado: o grupo nasce a `caca` blocos da pessoa.
// Sem lugar para nascer (água, parede, luz por todo lado), o lugar se afasta `afasta` blocos a cada `cabe` sorteios; não achou nenhum, tenta de
// novo em `tenta` segundos, em vez de deixar a noite vazia
export const RONDA = { primeira: 20, nasce: 8, longe: 3, perto: 0.5, procura: 18, caca: 13, cabe: 6, afasta: 6, tenta: 5 };
// A luz machuca quem é do avesso: perde `queima` da vida cheia por segundo na luz forte e `tocha` na luz de mão. Com medo, ele
// ronda a borda enquanto a coragem cresce até um limite sorteado em `hesita` segundos (vezes o `hesita` da dificuldade).
// Então encara a pessoa por `encara` segundos e avança, ou desiste. Lá dentro fica no máximo `dura` segundos ou
// alguns ataques, e foge com menos de `foge` da vida. Depois passa `trauma` segundos sem coragem. Quantos
// de uma vez, quantos ataques e a chance de desistir estão em ./dificuldade.js
export const MEDO = {
  queima: 0.09, tocha: 0.03, hesita: [12, 26], encara: 1.3, dura: 8, foge: 0.45, trauma: 12, fareja: 18, sara: 0.02,
};
// segundos de fogo que faltam quando vêm os avisos; a chama fica fraca a partir do primeiro
export const FOGO = { fraco: 30, fim: 10 };
// comer com menos que isto de fome faltando (e a vida cheia) é gasto à toa; lenha em fogo a menos que isto do teto, também
export const CHEIO = { fome: 5, fogo: 5 };
// quanto um corpo de bicho fica longe do de gente, além dos dois raios
export const CORPO_FOLGA = 0.15;
// entre dois bichos sobra esta parte da soma das duas larguras
export const CORPO_ENTRE_BICHOS = 0.95;
