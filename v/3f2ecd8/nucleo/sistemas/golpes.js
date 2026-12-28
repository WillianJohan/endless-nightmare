// O que continua agindo depois do golpe: tiros que voam, poças de ácido, sangramento e o brilho do cristal.
import { voar, corroer, sangrar } from '../golpes.js';
import { esfriar } from '../habilidades.js';

export const tiros = { nome: 'tiros', passo: voar };
export const pocas = { nome: 'pocas', passo: corroer };
export const sangria = { nome: 'sangria', passo: sangrar };
export const brilhos = { nome: 'brilhos', passo: esfriar };
