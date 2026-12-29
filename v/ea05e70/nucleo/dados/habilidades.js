// O que cada arma faz de seu. A habilidade é do estilo e sai no golpe pesado; o jeito é do material, e separa duas armas do
// mesmo estilo. Distância em blocos, tempo em segundos; `parte` é a fração do dano do golpe pesado.
import { ITENS } from './itens.js';

// carregada pela metade a habilidade alcança menos: `ALCANCE_MINIMO` é o que sobra com a carga em zero
export const ALCANCE_MINIMO = 0.5;

export const HABILIDADES = {
  espada: { nome: 'Onda de corte', diz: 'solta uma onda que corta quem estiver no caminho', longe: 6, vel: 13, largura: 0.7, parte: 0.5 },
  adaga: { nome: 'Travessia', diz: 'atravessa o inimigo e corta pelas costas', busca: 2.2, passo: 4, vel: 15, largura: 0.3, livre: 0.25 },
  machado: { nome: 'Racha-chão', diz: 'racha o chão e atordoa quem está em volta', raio: 3.2, parte: 0.4 },
  lanca: { nome: 'Investida', diz: 'avança e fura todos os que estão na fila', busca: 3, vel: 13, largura: 0.35 },
  manopla: { nome: 'Rajada', diz: 'solta cinco socos seguidos', socos: 5, cada: 0.1 },
  foice: { nome: 'Ceifa', diz: 'gira e puxa para perto quem está em volta', raio: 3.6, parte: 0.45 },
  bumerangue: { nome: 'Redemoinho', diz: 'fica girando onde acerta e depois volta', gira: 1.2, cada: 0.3, raio: 1.6, parte: 0.35 },
  arco: { nome: 'Leque', diz: 'solta três flechas e gasta uma', abre: 0.24, parte: 0.4 },
  mao: { nome: 'Soco', diz: 'joga longe', empurra: 3 },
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
