// Os números do combate. Tempo em segundos, distância em blocos, ângulo em radianos.

// comando que chega no fim de uma espera fica guardado e sai sozinho
export const GUARDA = 0.15;
// depois que a espera do golpe acaba, quanto tempo ainda dá para emendar o próximo do combo
export const JANELA_COMBO = 0.45;
export const AVANCO_VEL = 7; // blocos por segundo do passo do golpe
// quanto o golpe atordoa, e por quanto tempo depois disso o bicho não pode ser atordoado nem interrompido de novo
export const ATORDOA = { comum: 0.3, forte: 0.7, imune: 3 };

// O dash sai no máximo e freia até parar: `dist` blocos em `dura` segundos, com `freia` de peso (1 é velocidade igual do começo ao
// fim). Enquanto dura `prende` não sai outra ação; o resto é a freada, que andar, golpear ou carregar cortam. `invencivel` conta do
// começo; `espera` é de um dash ao outro; `sobra` é a tolerância da rede para o visitante andar
// `embalo`: até quantos segundos do começo dele o golpe comum vira o golpe do dash (`DO_DASH`, em ./habilidades.js)
export const ROLAR = { dura: 0.44, dist: 4.8, freia: 2.3, prende: 0.28, invencivel: 0.27, espera: 0.55, sobra: 0.6, embalo: 0.7 };

// A esquiva certeira: dash com um golpe a `antes` segundos de cair em cima da pessoa, ou que passa por ela no instante invencível.
// Devolve o fôlego do dash, dá `linha`, adianta a recarga do especial em `adianta` e, por `dura` segundos, o próximo golpe é o
// revide: vale `dano` vezes e atordoa como o pesado
export const ESQUIVA = { antes: 0.3, folga: 0.8, perto: 0.9, linha: 15, adianta: 2, dura: 2, dano: 1.5 };

// O fôlego de quem joga. `max` é com quanto todos começam; o de cada um é `j.estaminaMax`, que pode crescer até `teto`. `dash` e
// `pesado` são por vez e `corrida` é por segundo. Volta `volta` por segundo, depois de `demora` segundos sem gastar. Quem corre até
// zerar fica cansado, sem poder correr, até ter `refaz` de novo
export const ESTAMINA = { max: 100, teto: 300, dash: 25, pesado: 30, corrida: 9, volta: 42, demora: 0.5, refaz: 30 };

// Cada estilo de arma tem ritmo próprio. `ritmo` é a espera do 1º golpe; `tempos` e `danos` multiplicam os três passos;
// `avanco` é o passo à frente; `arco` é meia abertura; `carga` é o tempo do golpe pesado e `forte` o que ele multiplica cheio.
// `maos: 2` é o que se segura com as duas; a ficha do item pode dizer outra coisa (a clava é machado, e se usa com uma)
export const ESTILOS = {
  mao: {
    ritmo: 0.4,
    tempos: [1, 1, 1.5],
    danos: [1, 1, 1.6],
    avanco: [0.3, 0.3, 0.55],
    alcance: 1.5,
    arco: 1.15,
    empurra: 0.25,
    carga: 0.7,
    forte: 2.4,
  },
  adaga: {
    ritmo: 0.24,
    tempos: [1, 1, 1.75],
    danos: [1, 1, 1.8],
    avanco: [0.25, 0.25, 0.5],
    alcance: 1.35,
    arco: 1,
    empurra: 0.2,
    carga: 0.5,
    forte: 2.8,
  },
  espada: {
    ritmo: 0.4,
    tempos: [1, 1, 1.6],
    danos: [1, 1, 1.7],
    avanco: [0.35, 0.35, 0.65],
    alcance: 1.7,
    arco: 1.25,
    empurra: 0.4,
    carga: 0.7,
    forte: 2.5,
  },
  machado: {
    maos: 2,
    ritmo: 0.65,
    tempos: [1, 1, 1.45],
    danos: [1, 1, 1.8],
    avanco: [0.3, 0.3, 0.6],
    alcance: 1.8,
    arco: 1.5,
    empurra: 0.7,
    carga: 1,
    forte: 2.8,
  },
  lanca: {
    maos: 2,
    ritmo: 0.45,
    tempos: [1, 1, 1.55],
    danos: [1, 1, 1.6],
    avanco: [0.45, 0.45, 0.9],
    alcance: 2.4,
    arco: 0.5,
    empurra: 0.5,
    carga: 0.8,
    forte: 2.4,
  },
  // socos: o mais rápido e o de menor alcance
  manopla: {
    maos: 2,
    ritmo: 0.2,
    tempos: [1, 1, 1.6],
    danos: [1, 1, 1.7],
    avanco: [0.25, 0.25, 0.5],
    alcance: 1.35,
    arco: 1,
    empurra: 0.12,
    carga: 0.55,
    forte: 4,
  },
  // o arco mais aberto de todos
  foice: {
    maos: 2,
    ritmo: 0.55,
    tempos: [1, 1, 1.5],
    danos: [1, 1, 1.7],
    avanco: [0.3, 0.3, 0.55],
    alcance: 2.1,
    arco: 1.9,
    empurra: 0.2,
    carga: 0.9,
    forte: 2.6,
  },
  // `ritmo` é o tempo de ida e volta sem nada no caminho; pegar na volta libera antes
  bumerangue: {
    ritmo: 0.95,
    tempos: [1, 1, 1],
    danos: [1, 1, 1.3],
    avanco: [0, 0, 0],
    alcance: 6,
    arco: 0.2,
    empurra: 0.25,
    carga: 0.8,
    forte: 2.4,
  },
  arco: {
    maos: 2,
    ritmo: 0.6,
    tempos: [1, 1, 1.5],
    danos: [1, 1, 1.6],
    avanco: [0, 0, 0],
    alcance: 9,
    arco: 0.2,
    empurra: 0.3,
    carga: 0.9,
    forte: 2.5,
  },
  // começa fraco e cresce a cada acerto seguido (DONS, em ./habilidades.js)
  bastao: {
    maos: 2,
    ritmo: 0.32,
    tempos: [1, 1, 1.6],
    danos: [1, 1, 1.2],
    avanco: [0.3, 0.3, 0.5],
    alcance: 1.9,
    arco: 1.6,
    empurra: 0.2,
    carga: 0.65,
    forte: 3,
  },
  // `prepara`: os segundos em que a bola ganha embalo antes do primeiro golpe do combo cair; os seguintes já saem embalados
  mangual: {
    ritmo: 0.55,
    prepara: 0.22,
    tempos: [1, 1, 1.45],
    danos: [1, 1, 1.7],
    avanco: [0.25, 0.25, 0.5],
    alcance: 2.6,
    arco: 1.75,
    empurra: 0.55,
    carga: 1,
    forte: 2.7,
  },
  // atira sem gastar flecha: mais fraca e de alcance menor que o arco
  varinha: {
    ritmo: 0.45,
    tempos: [1, 1, 1.5],
    danos: [1, 1, 1.5],
    avanco: [0, 0, 0],
    alcance: 7,
    arco: 0.2,
    empurra: 0.15,
    carga: 0.8,
    forte: 2.5,
  },
  cajado: {
    maos: 2,
    ritmo: 0.7,
    tempos: [1, 1, 1.4],
    danos: [1, 1, 1.6],
    avanco: [0.25, 0.25, 0.5],
    alcance: 2,
    arco: 1.1,
    empurra: 0.6,
    carga: 0.9,
    forte: 2.6,
  },
  cetro: {
    ritmo: 0.42,
    tempos: [1, 1, 1.55],
    danos: [1, 1, 1.6],
    avanco: [0.3, 0.3, 0.55],
    alcance: 1.6,
    arco: 1.15,
    empurra: 0.35,
    carga: 0.75,
    forte: 2.5,
  },
};
// Com uma arma em cada mão o combo alterna as duas, e cada golpe espera `ritmo` do que esperaria. `arcoDoEscudo` é meia abertura do que ele cobre
export const MAOS = { ritmo: 0.9, arcoDoEscudo: 1.2 };
// a que velocidade voa o que cada arma atira; o resto, que se joga da mão, vai a 10
export const VEL_DO_TIRO = { flecha: 16, centelha: 13 };
// `anda` é a parte da velocidade que sobra a quem está carregando
// sem ninguém na frente o passo é curto: golpear o ar não pode tirar a pessoa da luz
export const NO_AR = 0.4;
export const PESADO = { minimo: 0.3, folgaRede: 0.1, espera: 1.5, arco: 1.2, alcance: 1.15, empurra: 2.5, avanco: 1.5, anda: 0.45 };

// O bumerangue no ar: velocidade, a largura que ele pega, a que distância a mão o apanha e quanto dura no máximo
export const BUMERANGUE = { vel: 14, pega: 0.35, mao: 0.6, dura: 5 };

// O que se joga da mão e gasta na hora. `poca` é o que fica no chão: fogo fere bicho aos poucos, névoa deixa lento.
export const ARREMESSOS = {
  frasco: {},
  poteFogo: { poca: { tipo: 'fogo', r: 1.7, t: 5, dano: 12 } },
  bombaEsporo: { poca: { tipo: 'nevoa', r: 2.5, t: 6 } },
  rede: { prende: { area: 1, dura: 3, grande: 1.5, folga: 8 } },
};
// quanto da velocidade sobra a quem está na névoa
export const LENTO = 0.4;
// a corneta: até onde se ouve, por quanto tempo o bicho corre e de quanto em quanto ele se assusta de novo
export const CORNETA = { raio: 7, dura: 3, folga: 12, vel: 4.6 };

// A barra Linha enche ao acertar com arma, e paga as magias.
// As de fogo, gelo e raio (em ../magias.js) deixam um estado no alvo (./elementos.js). `busca`: sem mira travada, até onde a tela procura o
// inimigo para apontar. Cada Raio sorteia um de `tipos`: `chance` (somam 1), `vale` multiplica o dano, `pulos` é a quantos mais ele passa,
// `pulo`, até que distância, e `perde`, por quanto o dano se multiplica a cada um. Na média, de um a seis alvos, dá o dano do Raio de antes do
// sorteio (28 no primeiro, três pulos perdendo 25%), com folga de 10%: mexeu num tipo, acerte os outros
// Sozinha ela volta só até `sozinha.ate` (uma Agulha), 1 ponto a cada `cada` segundos, depois de `demora` sem soltar magia
export const LINHA = { max: 100, golpe: 8, forte: 12, sozinha: { ate: 25, cada: 0.4, demora: 6 } };
export const MAGIAS = {
  agulha: { nome: 'Agulha', custo: 25, espera: 0.35, dano: 35, vel: 14, longe: 10, empurra: 0.4 },
  novelo: { nome: 'Novelo', custo: 40, espera: 0.5, dano: 22, vel: 7.5, longe: 7, raio: 1.2, empurra: 2 },
  remendo: { nome: 'Remendo', custo: 50, espera: 0.3, cura: 25, demora: 1.5 },
  brasa: { nome: 'Brasa', custo: 40, espera: 0.5, dano: 26, vel: 11, longe: 9, raio: 1.7, empurra: 0.6 },
  geada: { nome: 'Geada', custo: 35, espera: 0.5, dano: 12, raio: 3.2, empurra: 0.2 },
  raio: {
    nome: 'Raio', custo: 35, espera: 0.45, dano: 28, longe: 8, arco: 0.45, empurra: 0.2,
    tipos: {
      concentrado: { chance: 0.45, vale: 1.2, pulos: 1, pulo: 3.6, perde: 0.75 },
      espalhado: { chance: 0.45, vale: 0.65, pulos: 5, pulo: 5.4, perde: 0.95 },
      forte: { chance: 0.1, vale: 1.85, pulos: 3, pulo: 3.6, perde: 0.75 },
    },
  },
};
