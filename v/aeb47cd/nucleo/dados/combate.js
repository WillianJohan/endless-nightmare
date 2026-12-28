// Os números do combate. Tempo em segundos, distância em blocos, ângulo em radianos.

// comando que chega no fim de uma espera fica guardado e sai sozinho
export const GUARDA = 0.15;
// depois que a espera do golpe acaba, quanto tempo ainda dá para emendar o próximo do combo
export const JANELA_COMBO = 0.45;
export const AVANCO_VEL = 7; // blocos por segundo do passo do golpe
// quanto o golpe atordoa, e por quanto tempo depois disso o bicho não pode ser atordoado nem interrompido de novo
export const ATORDOA = { comum: 0.3, forte: 0.7, imune: 3 };

// `invencivel` conta do começo; `espera` é de um rolamento ao outro; `sobra` é a tolerância da rede para o visitante andar
export const ROLAR = { dura: 0.28, dist: 4.35, invencivel: 0.25, espera: 0.75, sobra: 0.6 };

// Cada estilo de arma tem ritmo próprio. `ritmo` é a espera do 1º golpe; `tempos` e `danos` multiplicam os três passos;
// `avanco` é o passo à frente; `arco` é meia abertura; `carga` é o tempo do golpe pesado e `forte` o que ele multiplica cheio.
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
  arco: {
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
};
// `anda` é a parte da velocidade que sobra a quem está carregando
// sem ninguém na frente o passo é curto: golpear o ar não pode tirar a pessoa da luz
export const NO_AR = 0.4;
export const PESADO = { minimo: 0.3, folgaRede: 0.1, espera: 1.5, arco: 1.2, alcance: 1.15, empurra: 2.5, avanco: 1.5, anda: 0.45 };

// A barra Linha enche ao acertar com arma, e paga as magias.
export const LINHA = { max: 100, golpe: 8, forte: 12 };
export const MAGIAS = {
  agulha: { nome: 'Agulha', custo: 25, espera: 0.35, dano: 35, vel: 14, longe: 10, empurra: 0.4 },
  novelo: { nome: 'Novelo', custo: 40, espera: 0.5, dano: 22, vel: 7.5, longe: 7, raio: 1.2, empurra: 2 },
  remendo: { nome: 'Remendo', custo: 50, espera: 0.3, cura: 25, demora: 1.5 },
};
