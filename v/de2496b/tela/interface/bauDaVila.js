// Na janela de um armazém ou de um baú da cidade: quem usa e o que se guarda ali. A regra inteira (quanto juntar, quanto deixar e a lista do
// artesão) fica na folha Armazéns do livro (./cidade.js).
import { el } from './base.js';
import { PECAS } from '../../nucleo/dados/itens.js';
import { CIDADE_SUA as C } from '../../nucleo/dados/cidade.js';
import { CUIDA } from '../../nucleo/dados/trabalhos.js';
import { pecaNaCidade, podeSerDaVila } from '../../nucleo/cidade/armazens.js';

// { bau, regra, dentro, chave } da peça `p`, ou null no que os moradores nunca usam. `regra`: a do retrato da cidade, ou undefined se ninguém a usa
export function regraDaqui(v, p) {
  const bau = podeSerDaVila(p);
  if (!bau && !PECAS[p.tipo].armazem) return null;
  const dentro = !!v.cidade && pecaNaCidade(v.cidade, p);
  if (bau && !dentro) return null; // fora da cidade, baú é só baú
  const regra = v.cidade?.armazens?.find((a) => a.p === p.id);
  return { bau, regra, dentro, chave: `${dentro}|${regra?.cuida}|${regra?.nome}` };
}
const verRegra = (painel, regra, texto) =>
  el('button.fazer', { 'data-foco': 'regra-do-armazem', 'data-teste': 'regra-do-armazem', onclick: () => painel.abrirCidade('armazens', { armazem: regra.id }) }, texto);
const opcao = (texto, ligada, foco, faz) => el('button.escolha', { ariaPressed: String(ligada), 'data-foco': foco, 'data-teste': foco, onclick: () => !ligada && faz() }, texto);

export function ladoDaVila(painel, p, { bau, regra, dentro }) {
  if (!bau)
    return el(
      '.linha.do-armazem',
      {},
      el('p', { 'data-teste': 'do-armazem' }, regra ? `Os moradores guardam e pegam aqui: ${CUIDA[regra.cuida].nome.toLowerCase()}.` : dentro ? `A cidade só cuida de ${C.max.armazens} armazéns: os moradores não usam este.` : 'Fora da área da cidade: os moradores não usam.'),
      regra && verRegra(painel, regra, 'Escolher o que guarda'),
    );
  const por = (sim) => painel.mandar({ t: 'bauDaVila', id: p.id, sim });
  return el(
    '.do-bau',
    { 'data-teste': 'do-bau' },
    el(
      '.linha.do-armazem',
      {},
      el('.escolhas', { role: 'group', ariaLabel: 'Quem usa' }, opcao('Privado', !regra, 'bau-privado', () => por(false)), opcao('Da vila', !!regra, 'bau-da-vila', () => por(true))),
      el('p', { 'data-teste': 'do-armazem' }, regra ? 'Os moradores guardam e pegam aqui.' : 'Só de vocês: os moradores não mexem.'),
      regra && verRegra(painel, regra, 'Quanto juntar'),
    ),
    regra && el('.escolhas', { role: 'group', ariaLabel: 'O que guarda' }, Object.entries(CUIDA).map(([q, d]) => opcao(d.nome, regra.cuida === q, `guarda-${q}`, () => painel.mandar({ t: 'armazem', id: regra.id, cuida: q })))),
  );
}
