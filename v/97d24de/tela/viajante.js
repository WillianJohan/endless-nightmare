// Os acontecimentos dos viajantes: som, balão de fala e aviso.
import { FALAS, FALAS_DE_AMIGO, comNome } from '../nucleo/dados/viajantes.js';
import { VILAS } from '../nucleo/dados/vilas/indice.js';
import { CHAMADO, COBRANCA, DESFECHO } from '../nucleo/dados/conversas.js';

// Os que não estão aqui tocam o som do próprio nome do evento (tela/som/escolhas.js).
export const SONS_DE_VIAJANTE = {
  brandiu: { som: () => 'golpe' },
  ameacou: { vibra: (e, meu, junto) => junto < 9 && [0.4, 0.3, 260] },
  armouCilada: { vibra: (e, meu) => meu && [0.5, 0.5, 320] },
  trocou: { som: () => 'pegou' },
  presenteou: { som: () => 'comeu' },
};

// o que o amigo diz em cada acontecimento, do jeito dele
const DE_AMIGO = { amigou: 'virou', reconheceu: 'reviu', magoou: 'bravo', partiu: 'partiu', aliou: 'junto' };

// o que diz quem propõe negócio ou arma cilada
const DO_ENCONTRO = {
  chamouGente: (e) => CHAMADO[e.humor],
  armouCilada: (e) => COBRANCA[e.humor],
  pagouCilada: () => DESFECHO.pagou,
  blefou: (e) => DESFECHO[e.colou ? 'colou' : 'furou'],
  desdenhou: () => DESFECHO.vazio,
};
let avisouCilada = false; // na primeira, o jogo explica as saídas
function aoEncontro(e, meu, painel) {
  painel.baloes.dizer(e.v, DO_ENCONTRO[e.t](e)[e.n], e.t === 'armouCilada' || (e.t === 'blefou' && !e.colou) ? 'ameaca' : '');
  if (!meu) return;
  if (e.t === 'armouCilada') {
    painel.aviso(avisouCilada ? 'É cilada!' : 'É cilada! Fale para pagar ou blefar, ou parta para a briga.', 'forte', 'cilada');
    avisouCilada = true;
  }
  if (e.t === 'blefou') painel.aviso(e.colou ? 'O blefe colou.' : 'O blefe não colou!', e.colou ? 'boa' : 'forte', 'cilada');
}

export function aoViajante(e, eu, painel) {
  if (DO_ENCONTRO[e.t]) aoEncontro(e, e.j === eu.id, painel);
  if (e.t === 'disse') painel.baloes.dizer(e.v, VILAS[e.vila].povo.falas[e.qual][e.n], ['alerta', 'ladrao', 'cobra'].includes(e.qual) ? 'ameaca' : '');
  if (e.t === 'ameacou') painel.baloes.dizer(e.v, (e.revide ? FALAS.revide : FALAS.ameaca)[e.n], 'ameaca');
  else if (DE_AMIGO[e.t]) painel.baloes.dizer(e.v, comNome(FALAS_DE_AMIGO[e.humor][DE_AMIGO[e.t]][e.n], e.nome ?? ''));
  else if (e.t === 'presenteou') painel.baloes.dizer(e.v, 'Obrigado.');
  // o nível que entra tem o aviso dele (`subiuNivel`)
  if (e.t === 'trocou' && e.j === eu.id && e.i !== 'nivel') painel.ganhou(e.i, e.n);
  if (e.t === 'amigou' && e.j === eu.id) painel.aviso('Vocês viraram amigos, e é pra sempre.', 'boa');
  if (e.t === 'caiuViajante' && e.amigos?.includes(eu.id)) painel.aviso(e.morreu ? 'Seu amigo morreu.' : 'Seu amigo caiu. Ele vai se tratar e volta outro dia.', 'forte');
}
