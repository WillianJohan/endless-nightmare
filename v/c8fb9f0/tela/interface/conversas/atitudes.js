// Na conversa: calar quem viu, e o botão que abre a roda de atitudes para quem não descobriu o gesto de segurar.
import { el } from '../base.js';
import { registrarAcao } from '../acoesDaConversa.js';
import { calarNaConversa, podeAtitude, viuVoce } from '../atitudes.js';

registrarAcao({ nome: 'calar', ordem: 2, quando: viuVoce, chave: ({ eu }) => `${eu.nivel > 0}`, desenhar: calarNaConversa });
registrarAcao({
  nome: 'atitudes',
  ordem: 70,
  quando: ({ o, eu }) => podeAtitude(o, eu.id),
  desenhar: ({ o, p }) =>
    el(
      '.convite',
      {},
      el('button.fazer', { 'data-foco': 'atitudes', 'data-teste': 'atitudes', onclick: () => p.abrirAtitudes(o.id) }, 'Atitudes'),
      el('small', {}, 'Cumprimentar, elogiar, zombar, ameaçar, roubar. Segurar o botão de usar abre isto direto.'),
    ),
});
