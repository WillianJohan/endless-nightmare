// Uma batida em árvore ou pedra grande. Vale para o botão de usar e para o golpe que pega nela.
import { GOLPES_ARVORE, GOLPES_MAO } from './dados/regras.js';
import { COISAS } from './dados/biomas.js';
import { ITENS } from './dados/itens.js';
import { GANHO } from './dados/nivel.js';
import { gasta } from './armas.js';
import { novo } from './bolsa.js';
import { gastar } from './golpes.js';
import { ganhar } from './nivel.js';
import { noEspaco } from './maos.js';
import { voltaDe } from './volta.js';

// a ferramenta que a coisa pede ('corta' ou 'mina'), ou null se não se tira nada dela batendo
export const pede = (d) => (d.corta ? 'corta' : d.mina ? 'mina' : null);
export const serveNa = (mao, d) => !!(mao && !gasta(mao) && ITENS[mao.i][pede(d)] && (!d.raro || ITENS[mao.i].fina) && (!d.duro || ITENS[mao.i].corteDuro));
// a melhor ferramenta da bolsa para a coisa: a que derruba com menos batidas. Devolve o espaço, ou -1
export function ferramentaNaBolsa(bolsa, d) {
  let k = -1;
  bolsa.forEach((e, n) => {
    if (serveNa(e, d) && (k < 0 || ITENS[e.i].golpes < ITENS[bolsa[k].i].golpes)) k = n;
  });
  return k;
}
// o campo da ferramenta que a coisa pede
export const campoPara = (d) => (d.corta ? 'machado' : 'picareta');
// com o que esta pessoa coleta a coisa: o campo da ferramenta, a mão direita se ela serve, ou a melhor da bolsa (o número do espaço).
// null: com nada do que tem
export function ferramentaPara(j, d) {
  const l = [campoPara(d), 'mao'].find((q) => serveNa(j[q], d));
  if (l) return l;
  const k = ferramentaNaBolsa(j.bolsa, d);
  return k < 0 ? null : k;
}
// quantas batidas faltam com o que a pessoa tem; na mão vazia só árvore, e bem devagar. Infinity se não dá
export const batidas = (mao, d) => (serveNa(mao, d) ? Math.ceil((ITENS[mao.i].golpes ?? GOLPES_ARVORE) * (d.mole ?? 1)) : d.corta ? GOLPES_MAO : Infinity);

// o que está na câmara do tesouro só sai depois de vencido o guardião
export function trancada(t, o) {
  const d = COISAS[o.tipo];
  const camara = (d.mina || d.abre) && t.caverna(o.x, o.z)?.camara;
  return !!camara && Math.hypot(o.x + 0.5 - camara.x, o.z + 0.5 - camara.z) < camara.r + 1 && !t.cavernaLivre(o.x, o.z);
}
// o mesmo, avisando quem tentou
export function selada(m, j, o) {
  if (!trancada(m.terreno, o)) return false;
  m.evento('selada', o.x + 0.5, o.z + 0.5, { j: j.id });
  return true;
}

// quem chama já conferiu o alcance e o tempo; `d` é a ficha da coisa `o` e `onde`, o lugar da ferramenta (`ferramentaPara`), que não sai de lá:
// a tela a mostra na mão durante a batida, pelo `i` do evento
export function cortar(m, j, o, d, onde) {
  const usa = onde === null ? null : noEspaco(j, onde);
  const serve = serveNa(usa, d);
  j.a = Math.atan2(o.z + 0.5 - j.z, o.x + 0.5 - j.x);
  const k = `${o.x},${o.z}`;
  m.cortes ??= new Map(); // quanto de cada coisa já foi, de 0 a 1: trocar de ferramenta no meio não perde o que se fez
  const ate = (m.cortes.get(k) ?? 0) + 1 / batidas(usa, d);
  m.evento('cortou', o.x + 0.5, o.z + 0.5, { j: j.id, a: j.a, ox: o.x, oz: o.z, mina: !!d.mina, mao: !serve, ...(serve && { i: usa.i }) });
  if (serve) gastar(m, j, onde);
  if (ate < 1 - 1e-9) {
    m.cortes.set(k, ate);
    return;
  }
  m.cortes.delete(k);
  if (d.rocha) m.terreno.cavar(o.x, o.z);
  else m.terreno.tirar(o.x, o.z, m.tempo + voltaDe(o.tipo));
  // a madeira vai para quem derrubou, e o que não couber cai no pé dele: no lugar da árvore, as copas em volta a escondiam
  for (const [i, q] of Object.entries(d.corta ?? {})) {
    const veio = q - (m.dar(j, novo(i, q))?.n ?? 0);
    if (veio) m.evento('pegou', o.x + 0.5, o.z + 0.5, { j: j.id, i, n: veio });
  }
  for (const [i, q] of Object.entries(d.mina ?? {})) for (let v = 0; v < q; v++) m.largar(novo(i), o.x + 0.5, o.z + 0.5, 1);
  ganhar(m, j, GANHO[d.rocha ? 'rocha' : pede(d)]);
  m.evento('tombou', o.x + 0.5, o.z + 0.5, { tipo: o.tipo, mina: !!d.mina });
}
