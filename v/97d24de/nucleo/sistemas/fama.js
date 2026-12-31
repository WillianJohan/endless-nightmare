// A fama e as facções no passar do tempo: quem viu corre e conta, um dia sem fazer mal ajuda a esquecer, e as relações esfriam. As regras
// estão em ../fama.js e ../faccoes.js.
import { FAMA } from '../dados/fama.js';
import { RELACAO } from '../dados/faccoes.js';
import { diaDe } from '../dados/regras.js';
import { esfriar, faccaoDe, mudarRelacao, semRelacoes } from '../faccoes.js';
import { calouDeVez, doDia, fezMal, passoTestemunhas } from '../fama.js';
import { especieDe } from '../derrotas.js';

export const fama = {
  nome: 'fama',
  iniciar(m, dados) {
    m.testemunhas = new Map(); // quem viu e ainda não contou: id -> { v, j, n, qual, ate }
    m.faccoes = { ...semRelacoes(), ...dados.faccoes };
    m.faccoes.dia ??= diaDe(m.tempo);
  },
  passo(m) {
    if (m.testemunhas.size) passoTestemunhas(m);
    if (m.passos % 20 !== 10) return;
    for (const j of m.presentes) doDia(m, j);
    const dia = diaDe(m.tempo);
    if (dia > m.faccoes.dia) esfriar(m, dia - m.faccoes.dia);
    m.faccoes.dia = dia;
  },
  aoDerrotar(m, { quem, por, ajudaram, morreu }) {
    if (especieDe(quem) !== 'viajante') return;
    calouDeVez(m, quem);
    if (!por) return;
    const pessoas = [por, ...ajudaram].filter((o) => especieDe(o) === 'pessoa');
    const faccao = faccaoDe(quem);
    if (faccao && pessoas.length) mudarRelacao(m, faccao, RELACAO.derrubar);
    if (!morreu) return;
    for (const j of pessoas) if (quem.emPaz?.[j.id]) fezMal(m, j, 'matar', quem);
  },
  cabecalho: (m) => ({ faccoes: { ...m.faccoes } }),
};
// bateu em quem estava em paz: a primeira pancada decide, porque depois ele revida. Na terceira, vira assunto
export function bateuEmPaz(m, v, j, emPaz) {
  if (!emPaz && !v.emPaz?.[j.id]) return;
  v.emPaz = { ...v.emPaz, [j.id]: (v.emPaz?.[j.id] ?? 0) + 1 };
  if (v.emPaz[j.id] === FAMA.pancadas) fezMal(m, j, 'bater', v);
}
