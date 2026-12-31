// O que acontece com as missões e as facções vira aviso. Todos da sala ouvem, porque a missão é de todos.
import { BICHOS } from '../nucleo/dados/bichos.js';
import { pagaDe, tituloDe } from './interface/missoesTextos.js';
import { ondeFica } from './interface/cidadeTextos.js';

const FALHOU = { prazo: 'O prazo acabou', caiu: 'Não chegou ao fim', largou: 'Missão largada', sumiu: 'Já não faz sentido' };
const nomeDeQuem = (painel, id) => painel.vista?.jogadores.find((j) => j.id === id)?.nome ?? 'Alguém';
const DIZ = {
  pegou: (o, e, meu, painel) => painel.aviso(meu ? `Missão aceita: ${tituloDe(o)}.` : `${nomeDeQuem(painel, e.j)} pegou uma missão: ${tituloDe(o)}.`, 'boa', 'missao'),
  andou: (o, e, meu, painel) => painel.aviso(`${tituloDe(o)}: ${o.feito} de ${o.n}.`, '', 'missao'),
  pronta: (o, e, meu, painel) => painel.aviso(`Missão cumprida! Entregue num quadro: ${tituloDe(o)}.`, 'boa', 'missao'),
  entregou(o, e, meu, painel) {
    const paga = pagaDe(o).map(([, t]) => t).join(' e ');
    painel.aviso(meu ? `Missão entregue! Você ganhou ${paga}.` : `${nomeDeQuem(painel, e.j)} entregou: ${tituloDe(o)}.`, 'boa', 'missao');
  },
};
export function aoMissao(e, eu, painel) {
  const meu = e.j === eu.id;
  if (e.t === 'missao') {
    if (DIZ[e.oq]) DIZ[e.oq](e.qual, e, meu, painel);
    else if (FALHOU[e.oq]) painel.aviso(`${FALHOU[e.oq]}: ${tituloDe(e.qual)}.`, 'forte', 'missao');
  }
  if (e.t === 'trocouNoQuadro' && meu) painel.ganhou(e.i, e.n);
  if (e.t === 'guardaDaLiga') painel.aviso(`A Liga do Dedal mandou ${e.nome} para ajudar na defesa.`, 'boa', 'liga');
  if (e.t === 'chegouEscolta') painel.aviso(`${e.nome} gostou daqui e quer morar. Responda em Cidade.`, 'boa', 'cidade');
  if (e.t === 'bandoApagou') painel.aviso('Apagaram uma luz da cidade!', 'forte', 'saque');
  if (e.t === 'vigiliaContou' && meu) painel.aviso(`A Vigília sussurra: ${BICHOS[e.tipo].avesso.nome}, ${ondeFica(eu, e)}.`, 'forte', 'vigilia');
}
