// O vampiro para quem joga: o que ele diz, os avisos (cada explicação sai uma vez só) e a vibração.
import { DESISTE, DESPEDIDA, PERTO_DA_LUZ, RECUSA, REVELA } from '../nucleo/dados/vampiro.js';

export const SONS_DE_VAMPIRO = {
  vampiroRevelou: { vibra: (e, meu, junto) => junto < 9 && [0.6, 0.8, 420] },
  vampiroPulou: { vibra: (e, meu, junto) => junto < 5 && [0.4, 0.2, 90] },
  vampiroMordeu: { vibra: (e, meu) => meu && [0.7, 0.8, 220] },
};
const DIZ = { vampiroRevelou: REVELA, vampiroDesistiu: DESISTE, despediu: DESPEDIDA, recusouComida: RECUSA, pertoDaLuz: PERTO_DA_LUZ };
const BRAVO = new Set(['vampiroRevelou', 'vampiroDesistiu']);
const explicou = new Set();
function umaVez(painel, qual, texto) {
  if (explicou.has(qual)) return;
  explicou.add(qual);
  painel.aviso(texto, 'forte', 'vampiro');
}

export function aoVampiro(e, eu, junto, painel) {
  if (DIZ[e.t]) painel.baloes.dizer(e.v, DIZ[e.t][e.n], BRAVO.has(e.t) ? 'ameaca' : '');
  if (e.t === 'recusouComida' && e.j === eu.id) painel.aviso('Ele não quis a comida.');
  if (junto > 14) return;
  if (e.t === 'vampiroRevelou') umaVez(painel, 'luz', 'É um vampiro! Ele teme luz forte, como a da fogueira. Tocha não segura.');
  if (e.t === 'vampiroMordeu' && e.j === eu.id) umaVez(painel, 'mordida', 'A mordida cura o vampiro. Saia do círculo antes do pulo.');
  if (e.t === 'vampiroCansou') umaVez(painel, 'cansou', 'Ele errou o pulo e cansou. Bata agora!');
}
