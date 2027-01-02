// Os blocos da janela que são das máquinas novas: a receita da Costuradeira, o que a Torre pede e o cartão de evoluir a construção.
import { el, imagem, nomeDe } from './base.js';
import { comRolagem } from './rolagem.js';
import { ITENS, PECAS } from '../../nucleo/dados/itens.js';
import { contar, temTudo } from '../../nucleo/bolsa.js';
import { bausPerto, oficinaDe, obraLivre, tudoDe } from '../../nucleo/comandos.js';
import { custoDaEvolucao } from '../../nucleo/evoluir.js';
import { COSTURAVEIS, paradaPor, receitasDe } from '../../nucleo/maquinas.js';
import { nomeCom } from './textos.js';

// o que se pede e quanto há, um quadradinho por material
export const custo = (receita, tem) =>
  Object.entries(receita).map(([i, n]) => {
    const q = contar(tem, i);
    return el(`.s.custo${q >= n ? '.ok' : '.falta'}`, { title: nomeDe(i), ariaLabel: `${nomeDe(i)}: ${q} de ${n}`, role: 'img' }, imagem(i), el('b', {}, `${Math.min(q, 99)}/${n}`));
  });
const DIZ = { falta: 'Esperando material.', cheia: 'Cheia: tire o que já ficou pronto.' };

// `j` é a janela: guarda em `escolhendo` se a lista de receitas está aberta
export function ladoDaCostura(j, p, terreno) {
  const trocar = (sim) => {
    j.escolhendo = sim;
    j.visto = null;
  };
  if (!p.faz || j.escolhendo)
    return [
      el('h3', {}, 'O que ela vai repetir?'),
      comRolagem(el('.receitas.dacostura', {}, el('.itens', {}, COSTURAVEIS.map((i) =>
        el('button.s.receita.pode', {
          'data-foco': `faz:${i}`, 'data-teste': 'faz', title: nomeDe(i), ariaLabel: nomeDe(i), ariaPressed: String(i === p.faz),
          onclick: () => (trocar(false), j.p.mandar({ t: 'escolherReceita', id: p.id, i })),
        }, imagem(i), el('span.oculto', {}, nomeDe(i))))))),
      p.faz && el('button.fazer', { 'data-foco': 'faz:volta', onclick: () => trocar(false) }, 'Voltar'),
    ].filter(Boolean);
  const { rende = 1 } = ITENS[p.faz];
  const porque = paradaPor(terreno, p);
  j.costura = el('.trilho', {}, el('i'));
  return [
    el(
      '.repete',
      { 'data-teste': 'costura' },
      el('.grande-ic', {}, imagem(p.faz)),
      el('div', {}, el('b', {}, `${rende} ${nomeCom(p.faz, rende).toLowerCase()} a cada ${PECAS[p.tipo].costura} s`), j.costura, el('small', {}, DIZ[porque] ?? 'Ponha o material aqui, ou mande um Novelo trazer.')),
      el('.linha', {}, receitasDe(p.faz).flatMap((r, k) => [k > 0 && el('em.ou', {}, 'ou'), ...custo(r, p.itens)])),
      el('button.fazer', { 'data-foco': 'faz:trocar', 'data-teste': 'faz-trocar', onclick: () => trocar(true) }, 'Trocar'),
    ),
  ];
}
// quanto da costura de agora já andou, de 0 a 1
export const quantoCosturou = (terreno, p, tempo) => {
  const cada = PECAS[p.tipo].costura;
  const porque = paradaPor(terreno, p);
  return porque === 'fio' ? (p.parou ?? 0) / cada : porque ? 0 : Math.max(0, Math.min(1, (tempo - p.desde) / cada));
};

export function ladoDaTorre(p) {
  const { gasta, dano, cada, alcance } = PECAS[p.tipo].torre;
  const n = contar(p.itens, gasta);
  return el('p', { 'data-teste': 'torre' }, n ? `${n} ${nomeCom(gasta, n).toLowerCase()}. Uma a cada ${cada} s, dano ${dano}, até ${alcance} blocos.` : 'Sem flechas: ponha algumas aqui, ou mande um Novelo trazer.');
}

// o que o cartão de evoluir mostra e que muda sem a peça mudar: o material em volta
export const materialPerto = (terreno, eu, tipo) => {
  if (!PECAS[tipo].evolui) return '';
  const tem = tudoDe(eu, bausPerto(terreno, eu)).filter(Boolean);
  return Object.keys(custoDaEvolucao(tipo)).map((i) => contar(tem, i)).join();
};
export function ladoDeEvoluir(j, p, terreno, eu) {
  const vai = PECAS[p.tipo].evolui;
  if (!vai || p.vila) return null;
  const receita = custoDaEvolucao(p.tipo);
  const tem = tudoDe(eu, bausPerto(terreno, eu)).filter(Boolean);
  const livre = obraLivre(eu, PECAS[vai]);
  const pode = livre && temTudo(tem, receita);
  const nega = () => {
    j.p.som('nega');
    j.p.aviso(livre ? 'Falta material para evoluir.' : `Antes, faça uma ${PECAS[oficinaDe(PECAS[vai])].nome.toLowerCase()}.`);
  };
  return el(
    '.evolui',
    { 'data-teste': 'evolui' },
    el('.grande-ic', {}, imagem(vai)),
    el('div', {}, el('b', {}, nomeDe(vai)), el('small', {}, PECAS[vai].diz ?? `Aguenta ${PECAS[vai].vida} em vez de ${PECAS[p.tipo].vida}.`)),
    el('.linha', {}, custo(receita, tem)),
    el(`button.fazer${pode ? '' : '.nao'}`, { 'data-foco': 'evoluir', 'data-teste': 'evoluir', ariaDisabled: String(!pode), onclick: () => (pode ? j.p.mandar({ t: 'evoluirPeca', id: p.id }) : nega()) }, 'Evoluir'),
  );
}
