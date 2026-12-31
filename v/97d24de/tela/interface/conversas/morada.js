// A conversa com quem mora na cidade de quem joga, com quem pede para morar, com o amigo que se quer trazer e com o guerreiro que se contrata.
import { el, imagem } from '../base.js';
import { CONTRATO } from '../../../nucleo/dados/ataque.js';
import { VOCACOES } from '../../../nucleo/dados/jeitos.js';
import { registrarAcao } from '../acoesDaConversa.js';
import { quantoTem } from '../trocas.js';
import { humorDe, pessoaDaCidade, trabalhoDe } from '../cidadeTextos.js';

const pessoa = ({ v, o }) => (o.mora ? pessoaDaCidade(v, o.id) : null);

registrarAcao({
  nome: 'pedido',
  ordem: 5,
  quando: (c) => !!pessoa(c)?.pede,
  chave: ({ v }) => `${v.cidade.vagas > 0}`,
  desenhar(c) {
    const { v, p, manda, conversa } = c;
    const g = pessoa(c);
    const cabe = v.cidade.vagas > 0;
    const recusar = () => {
      manda({ t: 'morar', sim: false })();
      conversa.fechar();
    };
    return el(
      '.cobranca',
      { 'data-teste': 'pede-morada' },
      el('h3', {}, `${g.nome} quer morar aqui`),
      el('p', {}, `Gosta de ${VOCACOES[g.voc]?.faz ?? 'sossego'} e detesta ${VOCACOES[g.odeia]?.faz ?? 'pressa'}.`),
      el(
        '.saidas',
        {},
        el(`button.fazer${cabe ? '' : '.nao'}`, { 'data-foco': 'morar', 'data-teste': 'morar', onclick: cabe ? manda({ t: 'morar', sim: true }) : () => p.aviso('Falta uma cama livre.') }, 'Pode morar'),
        el('button.fazer', { 'data-foco': 'recusar', 'data-teste': 'recusar', onclick: recusar }, 'Hoje não'),
      ),
      !cabe && el('small', {}, 'Falta uma cama livre num cômodo fechado e coberto.'),
    );
  },
});

registrarAcao({
  nome: 'ficha',
  ordem: 35,
  quando: (c) => !!pessoa(c) && !pessoa(c).pede,
  chave: (c) => `${humorDe(pessoa(c).animo)}|${pessoa(c).sai ?? ''}|${trabalhoDe(pessoa(c))}`,
  desenhar(c) {
    const g = pessoa(c);
    return el(
      '.convite',
      {},
      el('button.fazer', { 'data-foco': 'ficha', 'data-teste': 'ver-ficha', onclick: () => c.p.abrirCidade('gente', { gente: g.id }) }, 'Ficha e trabalho'),
      el('small', {}, g.sai ? 'Está de trouxa feita. Um presente ganha mais um dia.' : `${trabalhoDe(g)}. Humor: ${humorDe(g.animo).toLowerCase()}.`),
    );
  },
});

registrarAcao({
  nome: 'vemMorar',
  ordem: 60,
  quando: ({ o, v, amigo }) => amigo && !o.mora && !o.vila && !!v.cidade && !v.cidade.caiu,
  chave: ({ v }) => `${v.cidade.vagas > 0}`,
  desenhar({ v, p, manda, bravo }) {
    const porque = bravo ? 'Ele está bravo. Comida ajuda.' : v.cidade.vagas > 0 ? '' : 'Falta uma cama livre na cidade.';
    return el(
      '.convite',
      {},
      el(`button.fazer${porque ? '.nao' : ''}`, { 'data-foco': 'vem-morar', 'data-teste': 'vem-morar', onclick: porque ? () => p.aviso(porque) : manda({ t: 'convidar' }) }, 'Vem morar aqui'),
      el('small', {}, porque || `Ele passa a morar em ${v.cidade.nome}.`),
    );
  },
});

registrarAcao({
  nome: 'contratar',
  ordem: 62,
  quando: ({ o, v }) => o.humor === 'guerreiro' && !o.mora && !o.vila && !o.dono && !!v.cidade && !v.cidade.caiu,
  chave: ({ v }) => `${v.cidade.vagas > 0}`,
  desenhar({ eu, v, p, manda }) {
    const semCama = v.cidade.vagas < 1;
    const opcao = (com, n, texto) => {
      const falta = semCama ? 'Falta uma cama livre na cidade.' : quantoTem(eu, com) >= n ? '' : 'Falta com que pagar.';
      return el(`button.fazer${falta ? '.nao' : ''}`, { 'data-foco': `contratar:${com}`, 'data-teste': `contratar-${com}`, onclick: falta ? () => p.aviso(falta) : manda({ t: 'contratar', com }) }, imagem(com), texto);
    };
    return el(
      '.cobranca',
      { 'data-teste': 'contratar' },
      el('h3', {}, 'Contratar para defender a cidade'),
      el('.saidas', {}, opcao('nivel', CONTRATO.nivel, `Dar ${CONTRATO.nivel} níveis`), opcao('couro', CONTRATO.couro, `Dar ${CONTRATO.couro} couros`)),
      el('small', {}, `Luta por ${CONTRATO.dias} dias. Ocupa uma cama e janta como todos.`),
    );
  },
});
