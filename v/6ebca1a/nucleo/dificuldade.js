// O que a dificuldade do mundo manda agora: `vale(m)` devolve os números de dados/dificuldade.js já no dia em que o mundo está.
import { MODOS, PADRAO } from './dados/dificuldade.js';
import { BICHOS } from './dados/bichos.js';
import { diaDe } from './dados/regras.js';

export const modoValido = (v) => (typeof v === 'string' && Object.hasOwn(MODOS, v) ? v : PADRAO);

const noDia = (v, dia) => (Array.isArray(v) ? v[Math.min(dia, v.length) - 1] : v);
// depois do último item da lista mais comprida nada muda: guarda só até ali
const prontos = Object.fromEntries(
  Object.entries(MODOS).map(([modo, { tipos, ...d }]) => {
    const teto = Math.max(...Object.values(d).map((v) => (Array.isArray(v) ? v.length : 1)), ...tipos.map(([dia]) => dia));
    return [
      modo,
      Array.from({ length: teto }, (_, k) => ({
        ...Object.fromEntries(Object.entries(d).map(([c, v]) => [c, noDia(v, k + 1)])),
        tipos: tipos.filter(([dia]) => dia <= k + 1).map(([, tipo]) => tipo),
      })),
    ];
  }),
);
export const vale = (m) => noDia(prontos[m.dificuldade], diaDe(m.tempo));
// os monstrões chegam fracos e crescem com as noites; os outros valem sempre 1
export const forcaDe = (m, b) => (b?.virou && BICHOS[b.tipo]?.diurno ? vale(m).monstrao : 1);
