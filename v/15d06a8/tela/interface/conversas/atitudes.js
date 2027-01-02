// Na conversa: calar quem viu, e o botão que abre a roda de atitudes para quem não descobriu o gesto de segurar.
import { registrarAcao } from '../acoesDaConversa.js';
import { calarNaConversa, podeAtitude, viuVoce } from '../atitudes.js';

registrarAcao({ nome: 'calar', ordem: 2, quando: viuVoce, chave: ({ eu }) => `${eu.fio}`, desenhar: calarNaConversa });
registrarAcao({
  nome: 'atitudes',
  ordem: 70,
  quando: ({ o, eu }) => podeAtitude(o, eu.id),
  botao: ({ o, p }) => ({ icone: 'coracao', nome: 'Atitudes', teste: 'atitudes', aperta: () => p.abrirAtitudes(o.id) }),
});
