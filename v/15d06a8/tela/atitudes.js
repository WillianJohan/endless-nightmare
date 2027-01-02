// O que acontece com a fama e as atitudes vira balão, aviso e vibração.
import { DA_TESTEMUNHA, ELOGIOS, RESPOSTAS } from '../nucleo/dados/fama.js';
import { ITENS } from '../nucleo/dados/itens.js';
import { nomeCom } from './interface/textos.js';
import { nomeDaFaixa } from './interface/atitudes.js';

export const SONS_DE_ATITUDE = {
  atitude: { som: (e) => (e.r === 'levou' ? 'toque' : 'falou') },
  testemunhou: { vibra: (e, meu) => meu && [0.4, 0.4, 240] },
  avisouGuarda: { vibra: (e, meu) => meu && [0.3, 0.5, 260] },
};
const BRAVO = ['briga', 'enfrenta', 'percebeu', 'irrita'];
const PORQUE = { zombar: 'viram você zombar', ameacar: 'viram você ameaçar', roubar: 'viram você roubar', bater: 'viram você bater', matar: 'viram você matar', cumprimentar: 'cumprimentou', entregar: 'entregou um bandido', quitar: 'pagou o estrago', levantar: 'levantou um ferido', defender: 'defendeu a cidade', missao: 'missão cumprida', prazo: 'missão não cumprida', suja: 'serviço sujo' };
const DA_FALA = { testemunhou: 'viu', avisouGuarda: 'contou', desviou: 'desviou' };
const quanto = ({ i, q }) => (i === 'fio' ? `${q} m de fio` : `${nomeCom(i, q)}${q > 1 ? ` (${q})` : ''}`);

let explicou = false; // na primeira testemunha, o jogo diz o que dá para fazer
function aoAgir(e, meu, painel) {
  const fala = e.jeito ? ELOGIOS[e.jeito] : RESPOSTAS[e.r]?.[e.n];
  if (fala) painel.baloes.dizer(e.v, fala, BRAVO.includes(e.r) ? 'ameaca' : '');
  if (!meu) return;
  if (ITENS[e.i]) painel.ganhou(e.i, e.q);
  if (e.r === 'levou') painel.aviso(`Você roubou: ${quanto(e)}.`, 'boa', 'atitude');
  if (e.r === 'entrega') painel.aviso(`Entregou: ${quanto(e)}.`, 'boa', 'atitude');
  if (e.r === 'presente') painel.aviso(`Um presente: ${quanto(e)}.`, 'boa', 'atitude');
  if (e.r === 'percebeu') painel.aviso('Você foi pego com a mão no bolso.', 'forte', 'atitude');
}
export function aoAtitude(e, eu, painel) {
  const meu = e.j === eu.id;
  if (e.t === 'atitude') aoAgir(e, meu, painel);
  if (DA_FALA[e.t]) painel.baloes.dizer(e.v, DA_TESTEMUNHA[DA_FALA[e.t]][e.n], e.t === 'desviou' ? '' : 'ameaca');
  if (e.t === 'calou') painel.baloes.dizer(e.v, DA_TESTEMUNHA[e.com][e.n]);
  if (!meu) return;
  if (e.t === 'testemunhou') {
    painel.aviso(explicou ? 'Alguém viu!' : 'Alguém viu! Alcance essa pessoa e pague pelo silêncio, ou ameace, antes que ela conte.', 'forte', 'testemunha');
    explicou = true;
  }
  if (e.t === 'calou') painel.aviso('Essa pessoa não vai contar.', 'boa', 'testemunha');
  if (e.t === 'fama') {
    if (PORQUE[e.porque]) painel.aviso(`Fama ${e.n > 0 ? '+' : ''}${e.n}: ${PORQUE[e.porque]}.`, e.n > 0 ? 'boa' : 'forte', 'fama');
    if (e.faixa) painel.aviso(`Sua fama agora é: ${nomeDaFaixa(e.faixa)}. O livro diz o que muda, em Nível.`, e.n > 0 ? 'boa' : 'forte', 'faixa');
  }
}
