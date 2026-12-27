// Os acontecimentos dos viajantes: som, balão de fala e aviso.
import { FALAS } from '../nucleo/dados/viajantes.js';

// Os que não estão aqui tocam o som do próprio nome do evento (tela/som/escolhas.js).
export const SONS_DE_VIAJANTE = {
  brandiu: { som: () => 'golpe' },
  ameacou: { vibra: (e, meu, junto) => junto < 9 && [0.4, 0.3, 260] },
  trocou: { som: () => 'pegou' },
  presenteou: { som: () => 'comeu' },
};

export function aoViajante(e, eu, painel) {
  if (e.t === 'ameacou') painel.baloes.dizer(e.v, (e.revide ? FALAS.revide : FALAS.ameaca)[e.n], 'ameaca');
  else if (e.t === 'partiu') painel.baloes.dizer(e.v, FALAS.partiu[e.n]);
  else if (e.t === 'aliou') painel.baloes.dizer(e.v, FALAS.aliado[0]);
  else if (e.t === 'presenteou') painel.baloes.dizer(e.v, 'Obrigado.');
  if (e.t === 'trocou' && e.j === eu.id) painel.ganhou(e.i, e.n);
  if (e.t === 'caiuViajante' && e.dono === eu.id) painel.aviso('Seu aliado caiu.', 'forte');
}
