// A conversa com quem mora na cidade de quem joga, com quem pede para morar, com o amigo que se quer trazer e com o guerreiro que se contrata.
import { el, imagemDaTroca } from '../base.js';
import { CONTRATO } from '../../../nucleo/dados/ataque.js';
import { VOCACOES } from '../../../nucleo/dados/jeitos.js';
import { registrarAcao } from '../acoesDaConversa.js';
import { quantoTem } from '../trocas.js';
import { pessoaDaCidade } from '../cidadeTextos.js';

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
      !cabe && el('small', {}, 'Falta uma cama livre entre paredes fechadas.'),
    );
  },
});

registrarAcao({
  nome: 'ficha',
  ordem: 35,
  quando: (c) => !!pessoa(c) && !pessoa(c).pede,
  chave: (c) => `${!!pessoa(c).sai}`,
  desenhar: (c) => pessoa(c).sai && el('p.de-trouxa', {}, 'Está de trouxa feita. Um presente ganha mais um dia.'),
  botao: (c) => ({ icone: 'livro', nome: 'Ficha e trabalho', teste: 'ver-ficha', aperta: () => c.p.abrirCidade('gente', { gente: pessoa(c).id }) }),
});

registrarAcao({
  nome: 'vemMorar',
  ordem: 60,
  quando: ({ o, v, amigo }) => amigo && !o.mora && !o.vila && !!v.cidade && !v.cidade.caiu,
  chave: ({ v }) => `${v.cidade.vagas > 0}`,
  botao: ({ v, manda, bravo }) => ({
    icone: 'cama', nome: `Morar em ${v.cidade.nome}`, teste: 'vem-morar', aperta: manda({ t: 'convidar' }),
    porque: bravo ? 'Ele está bravo. Comida ajuda.' : v.cidade.vagas > 0 ? '' : 'Falta uma cama livre na cidade.',
  }),
});

registrarAcao({
  nome: 'contratar',
  ordem: 62,
  quando: ({ o, v }) => o.humor === 'guerreiro' && !o.mora && !o.vila && !o.dono && !!v.cidade && !v.cidade.caiu,
  chave: ({ v }) => `${v.cidade.vagas > 0}`,
  botao: () => ({ icone: 'lanca', nome: 'Contratar', teste: 'contratar', painel: true }),
  desenhar({ eu, v, p, manda, estado }) {
    if (estado.painel !== 'contratar') return null;
    const semCama = v.cidade.vagas < 1;
    const opcao = (com, n, texto) => {
      const falta = semCama ? 'Falta uma cama livre na cidade.' : quantoTem(eu, com) >= n ? '' : 'Falta com que pagar.';
      return el(`button.fazer${falta ? '.nao' : ''}`, { 'data-foco': `contratar:${com}`, 'data-teste': `contratar-${com}`, onclick: falta ? () => p.aviso(falta) : manda({ t: 'contratar', com }) }, imagemDaTroca(com), texto);
    };
    return el(
      '.cobranca',
      { 'data-teste': 'contrato' },
      el('h3', {}, 'Contratar para defender a cidade'),
      el('.saidas', {}, opcao('fio', CONTRATO.fio, `Dar ${CONTRATO.fio} m de fio`), opcao('couro', CONTRATO.couro, `Dar ${CONTRATO.couro} couros`)),
      el('small', {}, `Luta por ${CONTRATO.dias} dias. Ocupa uma cama e janta como todos.`),
    );
  },
});
