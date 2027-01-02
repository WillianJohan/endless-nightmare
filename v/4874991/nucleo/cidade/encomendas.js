// O que se encomenda ao artesão da cidade: as peças `artesao: true`, que quem joga não sabe fazer. A encomenda é da oficina, e não de quem
// está nela: o artesão caiu ou mudou de trabalho, outro continua, ou ela espera. Sem artesão nenhum na cidade, o material volta.
// O material sai na hora do pedido e fica inteiro dentro da encomenda (`pagou`) até a peça sair (`pronta`); por isso, a qualquer momento, o
// que ela tem dentro é o que volta para alguém, e nada some nem dobra.
import { ITENS } from '../dados/itens.js';
import { DIA } from '../dados/regras.js';
import { ENCOMENDA as E } from '../dados/trabalhos.js';
import { novo } from '../bolsa.js';
import { oficinaDe } from '../comandos/comum.js';
import { contarCapricho, temNaCidade, vaiPoupar } from './cozinha.js';
import { emLote, guardar } from './estoque.js';
import { mexeu } from './fundar.js';
import { disponivelPara, lidaDe, rendimento } from './trabalho.js';

export const encomendavel = (i) => typeof i === 'string' && Object.hasOwn(ITENS, i) && !!ITENS[i].artesao && !!ITENS[i].receita;
// segundos de trabalho, para alguém normal
export const tempoDaPeca = (i) => {
  const { receita, banca } = ITENS[i];
  const partes = Object.values(receita).reduce((s, n) => s + n, 0);
  return Math.min(E.tempo.ate, E.tempo.base + E.tempo.cada * partes + (banca === 'bigorna' ? E.tempo.bigorna : 0));
};
export const temOficinaDe = (m, i) => temNaCidade(m, oficinaDe(ITENS[i]));
export const ehArtesao = (g) => lidaDe(g) === 'artesao';

// as que dá para fazer agora, na ordem em que foram pedidas
const naFila = (m) => m.cidade.encomendas.filter((e) => !e.pronta && temOficinaDe(m, e.i));
const naBancada = (m) => m.cidade.gente.filter((g) => ehArtesao(g) && disponivelPara(m, g));
// está ocupado com encomenda? Então a lista da oficina espera
export const comEncomenda = (m, g) => {
  const k = naBancada(m).indexOf(g);
  return k >= 0 && k < naFila(m).length;
};
// há o que fazer: ninguém tira o artesão da bancada por conta própria (./distribuir.js)
export const haEncomenda = (m) => m.cidade.encomendas.some((e) => !e.pronta);

// ---- o que há dentro dela sai para algum lugar
const conteudo = (e) => [...(e.pronta ? [novo(e.i)] : []), ...e.pagou];
const tirarDaLista = (m, e) => (m.cidade.encomendas = m.cidade.encomendas.filter((o) => o !== e));
// para os baús com regra, e o que não couber, ao pé do Carretel. Devolve se coube tudo
function paraACidade(m, e) {
  tirarDaLista(m, e);
  let coube = true;
  emLote(m, () => {
    for (const coisa of conteudo(e)) {
      const resta = guardar(m, coisa);
      if (!resta) continue;
      coube = false;
      m.largar(resta, m.cidade.x + 0.5, m.cidade.z + 1.6, 0.6);
    }
  });
  mexeu(m);
  return coube;
}
export function paraAPessoa(m, e, j) {
  tirarDaLista(m, e);
  for (const coisa of conteudo(e)) m.dar(j, coisa);
  mexeu(m);
}

// ---- o relógio: de dia e no entardecer ele costura; de noite, dorme
const acordado = (t) => Math.floor(t / DIA.total) * (DIA.claro + DIA.entardecer) + Math.min(t % DIA.total, DIA.claro + DIA.entardecer);
function terminar(m, g, e, t) {
  const deGraca = vaiPoupar(g);
  contarCapricho(g, deGraca);
  if (!deGraca) e.pagou = []; // o caprichoso aproveitou o retalho: o material vai junto com a peça
  Object.assign(e, { pronta: true, falta: 0, em: t });
  m.evento('encomendaPronta', m.cidade.x + 0.5, m.cidade.z + 0.5, { j: e.por, v: g.id, i: e.i, ...(deGraca && { sobra: 1 }) });
  mexeu(m);
}
// de `de` até `ate`, em horas do mundo. Vale com gente perto ou longe
export function andarEncomendas(m, de, ate) {
  if (!m.cidade?.encomendas.length) return;
  const s = acordado(ate) - acordado(de);
  const fila = s > 0 ? naFila(m) : [];
  for (const g of fila.length ? naBancada(m) : []) {
    let pode = s * rendimento(m, g);
    while (pode > 0 && fila.length) {
      const e = fila.shift();
      const usa = Math.min(pode, e.falta);
      e.falta -= usa;
      pode -= usa;
      if (e.falta <= 1e-6) terminar(m, g, e, ate);
    }
  }
  conferirEncomendas(m);
}
// sem artesão, tudo volta; e a peça que ninguém buscou vai esperar no baú
export function conferirEncomendas(m) {
  const c = m.cidade;
  const tem = c.gente.some(ehArtesao);
  for (const e of [...c.encomendas]) {
    const esperou = e.pronta && m.tempo - e.em > E.espera;
    if (tem && !esperou) continue;
    const coube = paraACidade(m, e);
    m.evento(e.pronta ? 'encomendaGuardada' : 'encomendaVoltou', c.x + 0.5, c.z + 0.5, { j: e.por, i: e.i, ...(!coube && { chao: 1 }) });
  }
}
// a cidade vai acabar: nada fica dentro dela
export function fecharEncomendas(m) {
  for (const e of [...m.cidade.encomendas]) paraACidade(m, e);
}
// o que a tela mostra de cada uma: quanto falta, em segundos, e o que a está segurando
export function encomendaPublica(m, e) {
  const [g] = naBancada(m);
  const para = e.pronta ? null : !temOficinaDe(m, e.i) ? 'semOficina' : !g ? 'semMao' : null;
  return { id: e.id, i: e.i, por: e.por, ...(e.pronta ? { pronta: 1 } : { falta: Math.ceil(e.falta / (g ? rendimento(m, g) : 1) / 5) * 5 }), ...(para && { para }) };
}
