// O que a roupa faz além de cortar dano: cada peça multiplica a parte dela, e as que a pessoa veste se somam.
import { ITENS } from './dados/itens.js';
import { VESTE } from './dados/regras.js';

// `campo`: `esquiva`, `folego`, `gastaFome`, `discreto`, `linha` ou `poupa` (dados/itens/vestir.js). Sem nada vestido, 1
export const efeitoDaRoupa = (j, campo) => VESTE.reduce((k, l) => k * (ITENS[j[l]?.i]?.[campo] ?? 1), 1);
export const algumaRoupa = (j, campo) => VESTE.some((l) => !!ITENS[j[l]?.i]?.[campo]);
