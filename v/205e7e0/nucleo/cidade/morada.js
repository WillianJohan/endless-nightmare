// Quem passa a morar na cidade: o pedido aceito, o pedido recusado e o amigo convidado.
import { CIDADE_SUA as C } from '../dados/cidade.js';
import { ehAmigo } from '../amizade.js';
import { limparMorador } from '../salvo/mundo/cidade.js';
import { largarPorta } from '../vilas/caminho.js';
import { conferirCasas } from './casas.js';
import { distribuir } from './distribuir.js';
import { anotarNoDiario, mexeu } from './fundar.js';
import { irEmbora, porNoMundo } from './gente.js';
import { sortearJeito } from './vizinhos.js';

function morar(m, g, j, evento = 'foiMorar') {
  const c = m.cidade;
  const novo = { ...limparMorador(g), desde: m.tempo };
  c.gente.push(novo);
  c.pedidos = c.pedidos.filter((o) => o.id !== g.id);
  conferirCasas(m);
  distribuir(m);
  anotarNoDiario(m, evento === 'foiMorar' ? 'chegou' : evento, novo.nome);
  mexeu(m);
  m.evento(evento, c.x + 0.5, c.z + 0.5, { v: novo.id, j: j.id, nome: novo.nome, n: Math.floor(m.sorte() * 60), todos: true });
  return novo;
}
// há onde pôr mais um?
export const cabeMais = (m) => m.cidade.gente.length < C.max.gente && m.vagas > 0;
export function responder(m, g, j, sim) {
  if (!sim) {
    m.evento('naoDeu', m.cidade.x, m.cidade.z, { v: g.id, j: j.id, n: Math.floor(m.sorte() * 60) });
    irEmbora(m, g);
    return true;
  }
  if (!cabeMais(m)) return false;
  morar(m, g, j);
  return true;
}
// `v` é um amigo de `j`: traz o nome, o boneco, a arma e as amizades, e já chega confiando em quem o chamou
export const podeConvidar = (m, v, j) =>
  !!m.cidade && !m.cidade.caiu && !!v && ehAmigo(v, j.id) && !v.bravo[j.id] && !v.mora && !v.vila && !v.vampiro && (!v.dono || v.dono === j.id) && cabeMais(m);
export function convidar(m, v, j) {
  entrarNaCidade(m, v, j, { conf: Object.fromEntries(v.amigos.map((id) => [id, C.conf.segredo])), ...sortearJeito(m, v.humor) });
  return true;
}
// quem estava na estrada passa a ser da cidade, com `mais` do que só a cidade sabe. O boneco é o mesmo, no lugar em que estava; o que era
// da vida na estrada fica para trás
export function entrarNaCidade(m, v, j, mais, evento) {
  const { id, humor, nome, skin, arma, vida, amigos } = v;
  const g = morar(m, { id, humor, nome, skin, arma, vida, amigos, ...mais }, j, evento);
  largarPorta(m, v);
  porNoMundo(m, g, m.cidade.gente.indexOf(g), v, { a: v.a, conversa: m.tempo + 8 });
  return g;
}
