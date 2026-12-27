// O relógio anda, e a virada de fase avisa todo mundo.
import { PASSO, diaDe, faseDe } from '../dados/regras.js';

export const relogio = {
  nome: 'relogio',
  passo(m) {
    const antes = faseDe(m.tempo);
    m.tempo += PASSO;
    m.passos++;
    const agora = faseDe(m.tempo);
    if (agora === antes) return;
    m.evento('fase', 0, 0, { fase: agora, dia: diaDe(m.tempo), todos: true });
    if (agora === 'dia') for (const j of m.presentes) j.dorme = null;
  },
};
