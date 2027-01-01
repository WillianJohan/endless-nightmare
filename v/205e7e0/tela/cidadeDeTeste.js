// A cidade pronta do modo de teste (`cidade=6`, em modoTeste.js): o Carretel ao lado de quem joga, casas com cama e fogo, a cozinha com
// comida, os moradores, uma cama sobrando e alguém chegando para pedir morada.
import { PECAS } from '../nucleo/dados/itens.js';
import { CIDADE_SUA } from '../nucleo/dados/cidade.js';
import { novo } from '../nucleo/bolsa.js';
import { chaveDe } from '../nucleo/terreno.js';
import { bausDe, conferirCasas } from '../nucleo/cidade/casas.js';
import { fundar } from '../nucleo/cidade/fundar.js';
import { darNota } from '../nucleo/cidade/segura.js';
import { sortearVizinho } from '../nucleo/cidade/vizinhos.js';

const LADO = 5; // de cada casa, por dentro
const CAMAS = 4;
// o canto de cada casa, contado do Carretel: a cozinha primeiro
const DEPOSITO = [['machadoPedregulho', 1], ['picaretaPedregulho', 1], ['lanca', 1], ['tora', 30], ['graveto', 40], ['pedra', 30], ['silex', 20], ['capim', 40]];
const CASAS = [[4, -8], [-9, -8], [-9, 4], [4, 5], [12, -8]];

export function montarCidade(m, eu, n) {
  const t = m.terreno;
  const [cx, cz] = [Math.floor(eu.x) + 2, Math.floor(eu.z)];
  const poe = (tipo, x, z, mais = {}) => {
    const d = PECAS[tipo];
    const p = { id: `${chaveDe(x, z)}|c${m.prox++}`, tipo, x, z, vida: d.vida, ...mais };
    if (d.luz && !d.luz.sempre) p.fogo = { r: d.luz.max, em: m.tempo };
    if (d.guarda) p.itens = Array(d.guarda).fill(null);
    t.por(p);
    return p;
  };
  // o terreno limpo e seco
  for (let z = cz - 11; z <= cz + 12; z++)
    for (let x = cx - 11; x <= cx + 19; x++) {
      if (t.coisaEm(x, z)) t.tirar(x, z, -1);
      if (t.naAgua(x + 0.5, z + 0.5)) poe('chaoTabua', x, z);
    }
  const quantas = Math.min(CASAS.length, Math.ceil((n + 1) / CAMAS));
  CASAS.slice(0, quantas).forEach(([a, b], k) => {
    const [x, z] = [cx + a, cz + b];
    for (let i = 0; i < LADO; i++) {
      poe('paredeMadeira', x + i, z, { g: 0 });
      poe(i === 2 ? 'portaMadeira' : 'paredeMadeira', x + i, z + LADO, { g: 0 });
      for (const lado of [x, x + LADO]) poe('paredeMadeira', lado, z + i, { g: 1 });
    }
    poe('telhadoMadeira', x, z, { celas: Array.from({ length: LADO * LADO }, (_, q) => [q % LADO, Math.floor(q / LADO)]) });
    for (let q = 0; q < CAMAS; q++) poe('cama', x + q + (q > 1 ? 1 : 0), z);
    poe('fogueiraPedra', x + 1, z + LADO + 1);
    if (!k) ['carneAssada', 'sopaCogumelo', 'fruta'].forEach((i, q) => (poe('bau', x + [0, 3, 4][q], z + 3).itens[0] = novo(i, 20)));
    if (k === 1) poe('bau', x + 3, z + 3).itens.splice(0, DEPOSITO.length, ...DEPOSITO.map(([i, q]) => novo(i, q)));
  });
  poe('bancada', cx - 3, cz + 5);
  poe('bau', cx - 3, cz + 7);
  fundar(m, eu, poe('carretelMestre', cx, cz));
  const c = m.cidade;
  Object.assign(c.casas.find((o) => bausDe(m, o)[0]?.itens[0]?.i === 'carneAssada'), { nome: 'Cozinha', cuida: 'comida' });
  // o segundo cômodo guarda de tudo, e o baú de fora é a oficina
  for (const o of c.casas) {
    if (o.cuida || !bausDe(m, o).length) continue;
    const oficina = bausDe(m, o)[0].itens.every((e) => !e);
    Object.assign(o, oficina ? { nome: 'Oficina', cuida: 'oficina', manter: [['flecha', 20], ['curativo', 4]] } : { nome: 'Depósito', cuida: 'geral', deixe: 10 });
  }
  for (let k = 0; k < n; k++) c.gente.push({ ...sortearVizinho(m), desde: m.tempo });
  if (n < CIDADE_SUA.max.gente) c.pedidos.push({ ...sortearVizinho(m), chega: m.tempo + 5, ate: 0 });
  conferirCasas(m);
  darNota(m);
  m.eventos = m.eventos.filter((e) => e.t !== 'fundou'); // já nasce fundada: o livro não abre para dar o nome
}
