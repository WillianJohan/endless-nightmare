// O nome e a conta do que se dá e se recebe: item ou metros de fio.
import { nomeDe } from './base.js';
import { nomeCom } from './textos.js';
import { contar } from '../../nucleo/bolsa.js';

export const nomeDaTroca = (i, n) => (i === 'fio' ? nomeCom(i, n) : nomeDe(i));
export const quantoTem = (eu, i) => (i === 'fio' ? eu.fio : contar(eu.bolsa, i));
// o aviso de quem tentou pagar sem ter
export const faltaFio = (eu, n) => `Faltam ${n - eu.fio} m de fio: você tem ${eu.fio}.`;
