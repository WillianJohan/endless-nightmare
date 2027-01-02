// O Carretel-mestre: a peça que é a cidade. O primeiro funda e é o principal (`c.x, c.z, c.carretel`); cada outro, encostado nela, entra em
// `c.outros` e soma o círculo dele (./area.js). Mudar de lugar leva a área junto. Cai o principal, o mais antigo dos outros assume; caem
// todos, há um dia para pôr outro por perto. Uma queda pode deixar a cidade em pedaços: ela continua uma só, com todos os que estão de pé.
import { CIDADE_SUA as C } from '../dados/cidade.js';
import { PECAS } from '../dados/itens.js';
import { ACAMPAMENTO_PERTO, diaDe } from '../dados/regras.js';
import { limparCidade } from '../salvo/mundo/cidade.js';
import { carreteisDe } from './area.js';
import { moveuArmazem } from './armazens.js';
import { conferirCasas, moveuCasa } from './casas.js';
import { acampamentoPerto } from '../territorio.js';
import { darNota } from './segura.js';

// uma linha do diário da cidade: [dia, tipo, a, b]
export function anotarNoDiario(m, tipo, a = null, b = null) {
  const { diario } = m.cidade;
  diario.push([diaDe(m.tempo), tipo, a, b]);
  if (diario.length > C.max.diario) diario.splice(0, diario.length - C.max.diario);
}
// algo mudou por ordem de alguém: o resumo que a tela lê precisa ser refeito (resumo.js), mesmo com o mundo parado pelo livro
export const mexeu = (m) => (m.cidadeMexida = (m.cidadeMexida ?? 0) + 1);

// O terreno sabe onde é a cidade: é por ele que obra, livro e visita contam os baús (../comandos/comum.js) e que a peça sabe se cabe.
// `falta`: não há Carretel de pé, e outro pode ser fincado por perto
export function marcarNoTerreno(m) {
  const c = m.cidade;
  m.terreno.cidade = c && { x: c.x, z: c.z, raio: C.raio, ...(c.outros.length && { outros: c.outros.map(({ x, z }) => ({ x, z })) }), ...(c.caiu > 0 && { falta: true }) };
}
export const manda = (m, j) => !!j.dono || m.cidade?.por === j.id;
// esta peça é um dos Carretéis da cidade?
export const ehCarretel = (m, id) => !!m.cidade && carreteisDe(m.cidade).some((o) => o.carretel === id);

// o Carretel `p` acabou de ser fincado por `j`
export function fundar(m, j, p) {
  const c = m.cidade;
  if (c) olharCarretel(m); // um que caiu agora mesmo já não conta
  const cresceu = !!c && !c.caiu && !!c.carretel;
  if (cresceu) {
    c.outros.push({ x: p.x, z: p.z, carretel: p.id });
    anotarNoDiario(m, 'cresceu', j.nome);
  } else if (c) {
    // outro no lugar do que caiu: a cidade é a mesma
    Object.assign(c, { x: p.x, z: p.z, carretel: p.id, caiu: 0 });
    anotarNoDiario(m, 'voltou', j.nome);
  } else {
    m.cidade = limparCidade({ nome: `Cidade de ${j.nome}`, x: p.x, z: p.z, por: j.id, desde: m.tempo, hora: m.tempo, carretel: p.id, paz: C.segura.pazAoFundar, sem: C.pedido.certeza });
    anotarNoDiario(m, 'fundou', j.nome);
  }
  marcarNoTerreno(m);
  conferirCasas(m);
  if (!c) darNota(m);
  mexeu(m);
  const campo = acampamentoPerto(m, p.x + 0.5, p.z + 0.5, ACAMPAMENTO_PERTO);
  m.evento('fundou', p.x + 0.5, p.z + 0.5, { j: j.id, nome: m.cidade.nome, ...(c && !cresceu && { volta: 1 }), ...(cresceu && { soma: carreteisDe(c).length }), ...(campo && { goblins: [Math.round(campo.x), Math.round(campo.z)] }) });
}
// ainda estão de pé? Chamado uma vez por segundo
export function olharCarretel(m) {
  const c = m.cidade;
  if (!c.carretel || c.caiu) return;
  const todos = carreteisDe(c).map(({ x, z, carretel }) => ({ x, z, carretel }));
  const [principal, ...outros] = todos.filter((o) => m.terreno.peca(o.carretel));
  const resta = principal ? outros.length + 1 : 0;
  if (resta === todos.length) return;
  if (principal) Object.assign(c, principal, { outros });
  else Object.assign(c, { caiu: Math.max(1, m.tempo), outros: [] });
  marcarNoTerreno(m);
  anotarNoDiario(m, resta ? 'encolheu' : 'semCarretel');
  mexeu(m);
  for (const o of todos)
    if (!m.terreno.peca(o.carretel)) m.evento('carretelCaiu', o.x + 0.5, o.z + 0.5, { ...(resta && { resta }), todos: true });
}
export function moveuPeca(m, de, para) {
  const c = m.cidade;
  if (!c) return;
  const qual = PECAS[de.tipo].funda && carreteisDe(c).find((o) => o.carretel === de.id);
  if (qual) {
    Object.assign(qual, { x: para.x, z: para.z, carretel: para.id });
    marcarNoTerreno(m);
  } else {
    moveuCasa(m, de, para);
    moveuArmazem(m, de, para);
  }
  mexeu(m);
}
