// O nome e a conta do que se dá e se recebe: item ou nível.
import { nomeDe } from './base.js';
import { contar } from '../../nucleo/bolsa.js';

export const nomeDaTroca = (i, n) => (i === 'nivel' ? (n > 1 ? 'níveis' : 'nível') : nomeDe(i));
export const quantoTem = (eu, i) => (i === 'nivel' ? eu.nivel : contar(eu.bolsa, i));
