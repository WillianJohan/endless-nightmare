// A cidade pronta do modo de teste (`cidade=6`, em modoTeste.js): o Carretel ao lado de quem joga, casas com cama e fogo, a cozinha com
// comida, os moradores, uma cama sobrando e alguém chegando para pedir morada.
import { PECAS } from '../nucleo/dados/itens.js';
import { CIDADE_SUA } from '../nucleo/dados/cidade.js';
import { novo } from '../nucleo/bolsa.js';
import { chaveDe } from '../nucleo/terreno.js';
import { conferirCasas } from '../nucleo/cidade/casas.js';
import { fundar } from '../nucleo/cidade/fundar.js';
import { darNota } from '../nucleo/cidade/segura.js';
import { sortearVizinho } from '../nucleo/cidade/vizinhos.js';

const LADO = 5; // de cada casa, por dentro
const CAMAS = 4;
// o canto de cada casa, contado do Carretel: a cozinha primeiro
const DEPOSITO = [['machadoPedregulho', 1], ['picaretaPedregulho', 1], ['lanca', 1], ['tora', 30], ['graveto', 40], ['pedra', 30], ['silex', 20], ['capim', 40]];
const CASAS = [[4, -8], [-9, -8], [-9, 4], [4, 5], [12, -8]];

export function montarCidade(m, eu, n, carreteis = 1) {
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
  });
  poe('bancada', cx - 3, cz + 5);
  // um baú só de quem joga, e os armazéns da vila: o de comida, o de tudo e o da oficina
  poe('bau', cx - 3, cz + 7).itens[0] = novo('tora', 12);
  poe('armazem', cx + 1, cz - 6).itens.splice(0, 3, ...['carneAssada', 'sopaCogumelo', 'fruta'].map((i) => novo(i, 20)));
  poe('armazem', cx - 3, cz - 6).itens.splice(0, DEPOSITO.length, ...DEPOSITO.map(([i, q]) => novo(i, q)));
  poe('armazem', cx - 6, cz + 5);
  fundar(m, eu, poe('carretelMestre', cx, cz));
  const c = m.cidade;
  // os outros, em fila para leste, cada um no primeiro lugar que serve
  for (let k = 1; k < carreteis; k++) {
    const x = cx + k * 46;
    const onde = Array.from({ length: 17 }, (_, q) => cz + (q % 2 ? 1 : -1) * Math.ceil(q / 2)).find((z) => !t.naAgua(x + 0.5, z + 0.5)) ?? cz;
    if (t.coisaEm(x, onde)) t.tirar(x, onde, -1);
    fundar(m, eu, poe('carretelMestre', x, onde));
  }
  const regra = (x, mais) => Object.assign(c.armazens.find((a) => a.x === cx + x), mais);
  regra(1, { nome: 'Cozinha', cuida: 'comida', deixe: 0 });
  regra(-3, { nome: 'Depósito', cuida: 'geral', deixe: 10 });
  regra(-6, { nome: 'Oficina', cuida: 'oficina', deixe: 0, manter: [['flecha', 20], ['curativo', 4]] });
  for (let k = 0; k < n; k++) c.gente.push({ ...sortearVizinho(m), desde: m.tempo });
  if (n < CIDADE_SUA.max.gente) c.pedidos.push({ ...sortearVizinho(m), chega: m.tempo + 5, ate: 0 });
  conferirCasas(m);
  darNota(m);
  m.eventos = m.eventos.filter((e) => !['fundou', 'armazemPronto'].includes(e.t)); // já nasce fundada: o livro não abre para dar o nome
}
