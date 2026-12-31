// O ataque à cidade, quem cai e quem se contrata, em avisos e balões. Entra na tabela de ./morada.js.
import { CAIU, FALAS_DO_BANDO, LEVANTOU } from '../nucleo/dados/ataque.js';
import { nomeCom } from './interface/textos.js';
import { nomeDoBando } from './interface/cidadeTextos.js';

const da = (l, n) => l[n % l.length];
const diz = (e, painel, tipo = 'ameaca') => painel.baloes.dizer(e.v, da(FALAS_DO_BANDO[e.qual], e.n), tipo);
const coisa = ({ i, n }) => `${nomeCom(i, n)}${n > 1 ? ` (${n})` : ''}`;
const FIM = {
  venceu: ['A cidade se defendeu! O bando foi embora.', 'boa'],
  resistiu: ['Atacaram a cidade, e quem estava de guarda segurou.', 'boa'],
  pagou: ['O bando foi embora, pago.', ''],
  blefou: ['O bando foi embora sem levar nada.', 'boa'],
  cansou: ['O bando foi embora.', 'forte'],
};
export const DA_DEFESA = {
  bandoAvisou: (e, meu, painel) => painel.aviso(`Um bilhete no Carretel: ${nomeDoBando(e.quem)} vêm ${e.dias > 1 ? `em ${e.dias} dias` : e.dias ? 'amanhã' : 'hoje'}. Veja em Cidade, Defesa.`, 'forte', 'ataque'),
  alarme: (e, meu, painel) => painel.aviso(`O sino! ${nomeDoBando(e.quem)} estão chegando.`, 'forte', 'ataque'),
  bandoCobrou(e, meu, painel) {
    painel.aviso('O chefe do bando espera uma resposta. Fale com ele, ou responda em Cidade, Defesa.', 'forte', 'ataque');
    diz(e, painel);
  },
  bandoPagou: (e, meu, painel) => diz(e, painel, ''),
  bandoBlefe: (e, meu, painel) => diz(e, painel, e.colou ? '' : 'ameaca'),
  bandoBriga(e, meu, painel) {
    painel.aviso('Estão atacando! Derrube o chefe, ou metade deles.', 'forte', 'ataque');
    diz(e, painel);
  },
  bandoFugiu: (e, meu, painel) => diz(e, painel, ''),
  bandoPegou: (e, meu, painel) => painel.aviso(`Um bandido pegou do baú: ${coisa(e)}. Derrube ele para ter de volta.`, 'forte', 'saque'),
  bandoLevou: (e, meu, painel) => painel.aviso(`Levaram da cidade: ${coisa(e)}.`, 'forte', 'saque'),
  bandoFoi: (e, meu, painel) => FIM[e.como] && painel.aviso(...FIM[e.como], 'ataque'),
  furtaram: (e, meu, painel) => painel.aviso(`Com vocês longe, sumiu da cidade: ${coisa(e)}. Mais segurança evita isso.`, 'forte', 'saque'),
  asArmas: (e, meu, painel) => painel.aviso('Todos às armas!', 'boa', 'ataque'),
  moradorCaiu(e, meu, painel) {
    painel.aviso(`${e.nome} caiu! Leve um curativo antes que seja tarde.`, 'forte', 'caiu');
    painel.baloes.dizer(e.v, da(CAIU, e.n), 'ameaca');
  },
  moradorLevantou(e, meu, painel) {
    painel.aviso(`${e.nome} está de pé. Um dia de cama e fica bom.`, 'boa', 'caiu');
    painel.baloes.dizer(e.v, da(LEVANTOU, e.n));
  },
  moradorMorreu: (e, meu, painel) => painel.aviso(`${e.nome} morreu. A cidade vai se lembrar.`, 'forte', 'caiu'),
  contratou: (e, meu, painel) => painel.aviso(`${e.nome} vai lutar pela cidade por uns dias.`, 'boa', 'cidade'),
  contratoAcabou: (e, meu, painel) => painel.aviso(`${e.nome} cumpriu o combinado e seguiu viagem.`, '', 'cidade'),
};
