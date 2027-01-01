// O que cada arma faz de seu. A habilidade é do estilo e sai no golpe pesado; o jeito é do material, e separa duas armas do
// mesmo estilo. Distância em blocos, tempo em segundos; `parte` é a fração do dano do golpe pesado.
import { ITENS } from './itens.js';

// carregada pela metade a habilidade alcança menos: `ALCANCE_MINIMO` é o que sobra com a carga em zero
export const ALCANCE_MINIMO = 0.5;

// O especial solta a mesma habilidade com um toque, valendo `carga` de carga: sai na hora, mas fere e alcança menos que o golpe
// carregado até o fim, e só volta depois da `espera` do estilo. `carga` no estilo troca a comum: os socos da manopla rendem tanto que, com ela, o especial perderia. O carregado não tem recarga: custa o tempo parado na frente do bicho
export const ESPECIAL = { carga: 0.45 };

export const HABILIDADES = {
  espada: { nome: 'Onda de corte', diz: 'solta uma onda que corta quem estiver no caminho', espera: 5, longe: 6, vel: 13, largura: 0.7, parte: 0.5 },
  adaga: { nome: 'Travessia', diz: 'atravessa o inimigo e corta pelas costas', espera: 4, busca: 2.2, passo: 4, vel: 15, largura: 0.3, livre: 0.25 },
  machado: { nome: 'Racha-chão', diz: 'racha o chão e atordoa quem está em volta', espera: 6, raio: 3.2, parte: 0.4 },
  lanca: { nome: 'Investida', diz: 'avança e fura todos os que estão na fila', espera: 5, busca: 3, vel: 13, largura: 0.35 },
  manopla: { nome: 'Rajada', diz: 'solta cinco socos seguidos', espera: 5, carga: 0.9, socos: 5, cada: 0.1 },
  foice: { nome: 'Ceifa', diz: 'gira e puxa para perto quem está em volta', espera: 6, raio: 3.6, parte: 0.45 },
  bumerangue: { nome: 'Redemoinho', diz: 'fica girando onde acerta e depois volta', espera: 6, gira: 1.2, cada: 0.3, raio: 1.6, parte: 0.35 },
  arco: { nome: 'Leque', diz: 'solta três flechas e gasta uma', espera: 5, abre: 0.24, parte: 0.4 },
  mao: { nome: 'Soco', diz: 'joga longe', espera: 3.5, empurra: 3 },
};

// O golpe que sai do dash, no lugar do primeiro do combo. `dano`, `empurra` e `espera` multiplicam os do estilo; `avanco` é o passo
// em blocos, `mais` soma no alcance e `arco` é a meia abertura
export const DO_DASH = {
  mao: { nome: 'Ombrada', diz: 'entra de ombro e derruba para longe', dano: 2, avanco: 1.5, mais: 0, arco: 1, empurra: 5, espera: 1.2 },
  adaga: { nome: 'Duas facadas', diz: 'espeta duas vezes na chegada', dano: 1, avanco: 1.3, mais: 0.1, arco: 1, empurra: 0, espera: 1.5, repete: { vezes: 1, cada: 0.12 } },
  espada: { nome: 'Corte corrido', diz: 'passa cortando quem estiver na frente', dano: 1.5, avanco: 1.8, mais: 0.2, arco: 1.7, empurra: 1.5, espera: 1.2 },
  machado: { nome: 'Machadada de cima', diz: 'cai rachando o chão', dano: 1.4, avanco: 1, mais: 0, arco: 1, empurra: 1.2, espera: 1.1, racha: { raio: 2, parte: 0.5 } },
  lanca: { nome: 'Estocada longa', diz: 'fura bem mais longe', dano: 1.5, avanco: 1.2, mais: 1.4, arco: 0.35, empurra: 2, espera: 1.2 },
  manopla: { nome: 'Gancho', diz: 'joga o inimigo para longe', dano: 2, avanco: 1.3, mais: 0, arco: 0.9, empurra: 12, espera: 1.8 },
  foice: { nome: 'Rasteira', diz: 'corta a volta inteira', dano: 1.3, avanco: 0.6, mais: 0.2, arco: Math.PI, empurra: 1, espera: 1.2 },
  bumerangue: { nome: 'Pião', diz: 'gira no fim do caminho antes de voltar', dano: 1.2, espera: 1, gira: 0.6 },
  arco: { nome: 'Tiro de recuo', diz: 'salta para trás e a flecha atravessa', dano: 1.3, espera: 1, recua: 1.6 },
};
// O terceiro golpe do combo, por estilo. `alcance`, `empurra` e `atordoa` multiplicam; empurrão negativo puxa
export const FINAIS = {
  mao: { diz: 'empurra longe', empurra: 3 },
  adaga: { diz: 'faz sangrar', sangra: { parte: 0.3, dura: 3 } },
  espada: { diz: 'corta a volta inteira', arco: Math.PI },
  machado: { diz: 'atordoa por mais tempo', atordoa: 2 },
  lanca: { diz: 'fura mais longe', alcance: 1.35 },
  manopla: { diz: 'joga para longe', empurra: 4 },
  foice: { diz: 'puxa para perto', empurra: -2 },
  bumerangue: { diz: 'vai mais longe', alcance: 1.4 },
  arco: { diz: 'solta duas flechas e gasta uma', dupla: { abre: 0.12, parte: 0.4 } },
};

// `carga` multiplica o tempo de carregar. O resto vale no terceiro golpe e no pesado: `empurra` e `atordoa` multiplicam;
// `sangra` tira mais essa parte do golpe, aos poucos
export const JEITOS = {
  reforcada: { diz: 'atordoa por mais tempo', atordoa: 1.7 },
  navalha: { diz: 'faz sangrar', sangra: { parte: 0.35, dura: 3 } },
  chifre: { diz: 'arremessa quem acerta', empurra: 2 },
  ferro: { diz: 'carrega mais rápido', carga: 0.75 },
  prata: { diz: 'fere mais os mutantes' },
  cristal: { diz: 'deixa um brilho no chão', brilho: { r: 3, t: 5 } },
  clava: { diz: 'racha o chão também no terceiro golpe', racha: { raio: 2.2, parte: 0.35 } },
  besta: { diz: 'o virote estoura onde para', estoura: { raio: 1.8, parte: 0.5 } },
};

export const jeitoDe = (i) => JEITOS[ITENS[i]?.jeito] ?? null;

// a frase da ficha: o que a arma faz, em palavras de quem joga. Vazia no que não é arma de estilo
export function fraseDaArma(i) {
  const estilo = ITENS[i]?.mao?.estilo;
  if (!estilo) return '';
  const jeito = jeitoDe(i);
  // a besta atira um virote só, no lugar do leque
  if (jeito?.estoura) return `Golpe pesado: ${jeito.diz}.`;
  return `Golpe pesado: ${HABILIDADES[estilo].diz}${jeito ? `; ${jeito.diz}` : ''}.`;
}
