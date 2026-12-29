// Os acontecimentos dos viajantes: som, balão de fala e aviso.
import { FALAS, FALAS_DE_AMIGO, comNome } from '../nucleo/dados/viajantes.js';

// Os que não estão aqui tocam o som do próprio nome do evento (tela/som/escolhas.js).
export const SONS_DE_VIAJANTE = {
  brandiu: { som: () => 'golpe' },
  ameacou: { vibra: (e, meu, junto) => junto < 9 && [0.4, 0.3, 260] },
  trocou: { som: () => 'pegou' },
  presenteou: { som: () => 'comeu' },
};

// o que o amigo diz em cada acontecimento, do jeito dele
const DE_AMIGO = { amigou: 'virou', reconheceu: 'reviu', magoou: 'bravo', partiu: 'partiu', aliou: 'junto' };

export function aoViajante(e, eu, painel) {
  if (e.t === 'ameacou') painel.baloes.dizer(e.v, (e.revide ? FALAS.revide : FALAS.ameaca)[e.n], 'ameaca');
  else if (DE_AMIGO[e.t]) painel.baloes.dizer(e.v, comNome(FALAS_DE_AMIGO[e.humor][DE_AMIGO[e.t]][e.n], e.nome ?? ''));
  else if (e.t === 'presenteou') painel.baloes.dizer(e.v, 'Obrigado.');
  if (e.t === 'trocou' && e.j === eu.id) painel.ganhou(e.i, e.n);
  if (e.t === 'amigou' && e.j === eu.id) painel.aviso('Vocês viraram amigos, e é pra sempre.', 'forte');
  if (e.t === 'caiuViajante' && e.amigos?.includes(eu.id)) painel.aviso(e.morreu ? 'Seu amigo morreu.' : 'Seu amigo caiu. Ele vai se tratar e volta outro dia.', 'forte');
}
