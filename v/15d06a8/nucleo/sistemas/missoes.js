// As missões no passar do tempo: o prazo, quem elas põem no mundo, a companhia ao escuro e quem caiu. As regras estão em ../missoes/.
import { ehNoite } from '../dados/regras.js';
import { camadaDe } from '../andares.js';
import { cuidarDaGente } from '../missoes/gente.js';
import { contarDeMonstrao, ehMonstrao } from '../missoes/favores.js';
import { alguemCaiu, conferirPrazos, noEscuro } from '../missoes/missoes.js';
import { limparMissoes } from '../salvo/mundo/missoes.js';

export const missoes = {
  nome: 'missoes',
  iniciar(m, dados) {
    m.missoes = limparMissoes(dados.missoes);
    m.contouDeMonstrao = new Map(); // por pessoa, a última noite em que a Vigília avisou
  },
  passo(m) {
    if (m.passos % 20 !== 5) return;
    contarDeMonstrao(m);
    if (!m.missoes.ativas.length) return;
    conferirPrazos(m);
    cuidarDaGente(m);
    if (ehNoite(m.tempo)) noEscuro(m, m.vivos.filter((j) => !j.dorme && camadaDe(j.z) === 0 && !m.naLuz(j)));
  },
  aoDerrotar: (m, caso) => alguemCaiu(m, caso, ehMonstrao),
  cabecalho: ({ missoes: o }) => ({ missoes: { prox: o.prox, ativas: structuredClone(o.ativas), quadros: structuredClone(Object.fromEntries(o.quadros)), pagou: { ...o.pagou } } }),
};
