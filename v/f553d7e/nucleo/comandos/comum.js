// O que vários comandos usam para conferir um pedido.
import { CHUNK, GENTE, BASE_PERTO } from '../dados/regras.js';
import { ITENS, PECAS } from '../dados/itens.js';
import { ANDAR, ANDARES, camadaDe, noTerreo } from '../andares.js';
import { distPeca } from '../terreno.js';
import { contar, tirar, por, novo, temTudo } from '../bolsa.js';
import { EM_USO, copiaDe, emUso, lugarVago, noEspaco, saiNoLugar } from '../maos.js';
import { paredeNoMeio } from '../casa.js';
import { soDela } from '../maquinas.js';

export const num = (v) => typeof v === 'number' && Number.isFinite(v);
export const vaga = (lista, k) => Number.isInteger(k) && k >= 0 && k < lista.length;
// a coisa que o pedido aponta: `k` é o espaço da bolsa, ou 'mao', 'esquerda', 'machado' ou 'picareta'
export const armaEm = (j, k) => (vaga(j.bolsa, k) || typeof k === 'string' ? noEspaco(j, k) : null);
export const perto = (j, x, z, d = GENTE.alcanceMao) => Math.hypot(j.x - x, j.z - z) <= d;
// a construção está ao alcance da mão? Com o `terreno`, parede no meio não deixa; sem ele só a distância conta (é como se desmonta)
export const alcanca = (j, p, terreno = null) => distPeca(p, j.x, j.z) <= GENTE.alcanceMao - 0.4 && !(terreno && paredeNoMeio(terreno, j, p));

// as construções a até `r` blocos da pessoa
export function pecasPerto(terreno, j, r = BASE_PERTO) {
  const c = (v) => Math.floor(v / CHUNK);
  const lista = [];
  // a peça mora no chunk do canto dela, que pode ficar alguns blocos antes
  for (let z = c(j.z - r - 4); z <= c(j.z + r); z++)
    for (let x = c(j.x - r - 4); x <= c(j.x + r); x++)
      for (const p of terreno.pecasDe(`${x},${z}`)) if (distPeca(p, j.x, j.z) <= r) lista.push(p);
  return lista;
}
// a mesma pessoa em cada andar da casa, a começar pelo dela: a oficina e os baús de baixo servem em cima, e o contrário
const emCadaAndar = (j) =>
  camadaDe(j.z) === 'caverna'
    ? [j]
    : [j.z, ...Array.from({ length: ANDARES + 1 }, (_, n) => noTerreo(j.z) + n * ANDAR).filter((z) => Math.abs(z - j.z) > 1)].map((z) => ({ x: j.x, z }));
// os baús de onde sai material para fabricar (o cocho, a costuradeira e a torre não: aquilo é deles): os do andar da pessoa, e em cada andar o mais perto primeiro
// dentro da cidade (`terreno.cidade`), valem os de toda ela, com e sem regra, além dos que estão perto
const naCidade = ({ cidade }, j) => !!cidade && camadaDe(j.z) !== 'caverna' && Math.hypot(j.x - cidade.x, noTerreo(j.z) - cidade.z) <= cidade.raio;
function pecasAoRedor(terreno, q) {
  const perto = pecasPerto(terreno, q);
  if (!naCidade(terreno, q)) return perto;
  const { x, z, raio } = terreno.cidade;
  return [...new Set([...perto, ...pecasPerto(terreno, { x: x + 0.5, z: z + 0.5 + q.z - noTerreo(q.z) }, raio)])];
}
export const bausPerto = (terreno, j) =>
  emCadaAndar(j).flatMap((q) =>
    pecasAoRedor(terreno, q)
      .filter((p) => p.itens && !p.vila && !soDela(p.tipo)) // de baú de vila não sai material sozinho
      .sort((a, b) => distPeca(a, q.x, q.z) - distPeca(b, q.x, q.z)),
  );

// há a construção pedida por perto? Fornalha só serve acesa (`tempo` é preciso para saber)
export const temBancada = (terreno, j, qual = 'bancada', tempo = 0) => oficinasPerto(terreno, j, [qual], tempo)[qual] === 'perto';
// o mesmo para a tela mostrar: de cada construção pedida, 'perto' se serve agora ou 'apagada' se está ali sem fogo
export function oficinasPerto(terreno, j, quais, tempo) {
  const achou = {};
  for (const p of emCadaAndar(j).flatMap((q) => pecasPerto(terreno, q))) {
    if (!quais.includes(p.tipo)) continue;
    if (!PECAS[p.tipo].luz || terreno.acesa(p, tempo)) achou[p.tipo] = 'perto';
    else achou[p.tipo] ??= 'apagada';
  }
  return achou;
}
// `banca: true` é a bancada; um nome é a construção com esse nome
export const oficinaDe = (d) => (d.banca === true ? 'bancada' : d.banca || null);
export const temOficina = (m, j, d) => !d.banca || temBancada(m.terreno, j, oficinaDe(d), m.tempo);
// as construções: basta já ter feito aquela oficina um dia (`j.oficinas`), ou estar perto de uma de outra pessoa
export const obraLivre = (j, d) => !d.banca || !!j.oficinas?.includes(oficinaDe(d));
export const podeConstruir = (m, j, d) => obraLivre(j, d) || temOficina(m, j, d);

// a receita pode usar o que está na bolsa, nas mãos, nos campos de ferramenta ou no corpo, e nos `baus` (de `bausPerto`)
export const tudoDe = (j, baus = []) => [...j.bolsa, ...emUso(j), ...baus.flatMap((p) => p.itens)];
// tira da bolsa, depois dos baús e só por fim do que está em uso. Devolve os baús em que mexeu
export function pagar(j, receita, baus = []) {
  const mexidos = new Set();
  for (let [i, n] of Object.entries(receita)) {
    const de = (espacos) => {
      const leva = Math.min(n, contar(espacos, i));
      if (leva) tirar(espacos, i, leva);
      n -= leva;
      return leva;
    };
    de(j.bolsa);
    for (const p of baus) if (n && de(p.itens)) mexidos.add(p);
    for (const l of EM_USO) {
      if (n <= 0 || j[l]?.i !== i) continue;
      const leva = Math.min(n, j[l].n);
      j[l].n -= leva;
      n -= leva;
      if (!j[l].n) j[l] = null;
    }
  }
  return mexidos;
}
// o que não caberia de `coisa` acabada de fabricar, com os materiais já pagos: null se vai para o lugar dela ou se cabe na bolsa
export const sobraDoFeito = (j, coisa) => (saiNoLugar(coisa.i) && lugarVago(j, coisa.i) ? null : por(j.bolsa, coisa));
// o que dá para pagar e fabricar agora, mas não cabe na bolsa: sairia caindo no chão. Para a interface avisar antes
export function semVaga(j) {
  return Object.keys(ITENS).filter((i) => {
    const d = ITENS[i];
    const receita = d.receita && !d.artesao && [d.receita, ...(d.outras ?? [])].find((r) => temTudo(tudoDe(j), r));
    if (!receita) return false;
    const copia = copiaDe(j);
    pagar(copia, receita);
    return !!sobraDoFeito(copia, novo(i, d.rende ?? 1));
  });
}
