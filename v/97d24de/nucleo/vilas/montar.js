// O montador de vilas: da ficha em dados sai a planta, em peças no mundo. Só depende da ficha, do centro, do raio, da sorte e do
// chão seco que lhe dão: a mesma semente dá a mesma vila. Os caminhos são reservados antes de qualquer peça poder cair neles.
// Aqui fica o que todo traçado usa; onde vai cada coisa é de cada um (roda.js, ruas.js, clareira.js).
import { LADOS, AO_REDOR, k } from './grade.js';
import { roda } from './roda.js';
import { ruas } from './ruas.js';
import { clareira } from './clareira.js';

const TRACADOS = { roda, ruas, clareira };

// `sorte()` devolve o próximo número de 0 a 1; `seco(x, z)` diz se no bloco dá para construir
export function montar(ficha, { x: cx, z: cz, raio }, sorte, seco) {
  const entre = (a, b) => a + Math.floor(sorte() * (b - a + 1));
  const um = (l) => l[Math.floor(sorte() * l.length)];
  const obst = new Set(); // blocos ocupados por peça ou por dentro de casa
  const caminho = new Set(); // blocos que ficam livres
  const planta = { pecas: [], caminhos: [], enfeites: [], casas: [], guardas: [], trabalhos: [], entradas: [], predios: [], praca: null };

  // distância do meio do bloco até o centro da vila
  const longe = (x, z) => Math.hypot(x + 0.5 - cx, z + 0.5 - cz);
  const chao = (x, z, folga) => longe(x, z) <= raio - folga && seco(x, z);
  const livre = (x, z, folga = 1.5) => chao(x, z, folga) && !obst.has(k(x, z));
  // cabe um conjunto de blocos: seco, fora dos caminhos e a um bloco de qualquer outra coisa
  const cabe = (celas) =>
    celas.every(([x, z]) => livre(x, z) && !caminho.has(k(x, z)) && AO_REDOR.every(([a, b]) => !obst.has(k(x + a, z + b))));
  const peca = (tipo, x, z, mais) => planta.pecas.push({ tipo, x, z, ...mais }) - 1;

  // do bloco até o caminho mais perto, sem atravessar peça: [[x, z]], ou null
  function atehCaminho(de, fora = new Set()) {
    if (!livre(...de, 1.2) || fora.has(k(...de))) return null;
    const veio = new Map([[k(...de), null]]);
    const fila = [de];
    for (const p of fila) {
      if (caminho.has(k(...p))) {
        const saida = [];
        for (let q = p; q; q = veio.get(k(...q))) saida.push(q);
        return saida;
      }
      for (const [a, b] of LADOS) {
        const q = [p[0] + a, p[1] + b];
        const c = k(...q);
        if (veio.has(c) || fora.has(c) || !livre(...q, 1.2)) continue;
        veio.set(c, p);
        fila.push(q);
      }
    }
    return null;
  }
  const reservar = (celas) => celas.forEach(([x, z]) => caminho.add(k(x, z)));

  TRACADOS[ficha.tracado]({ ficha, cx, cz, raio, sorte, seco, entre, um, obst, caminho, planta, longe, livre, cabe, peca, atehCaminho, reservar });

  // ---- o chão por onde se anda, e uma flor aqui e ali
  const lim = Math.ceil(raio);
  planta.caminhos = [...caminho].map((c) => c.split(',').map(Number));
  for (const [x, z] of planta.caminhos) planta.enfeites.push({ tipo: ficha.chao, x, z });
  for (let t = 0; t < 30; t++) {
    const [x, z] = [cx + entre(-lim, lim), cz + entre(-lim, lim)];
    if (livre(x, z) && !caminho.has(k(x, z))) planta.enfeites.push({ tipo: ficha.flores, x, z });
  }
  porQuadro(ficha, planta, { cx, cz, lim, longe, chao, obst, caminho });
  return planta;
}
// O quadro de avisos chegou depois de haver vila visitada: é a última peça, não gasta sorteio e não tira nada do lugar, porque o id de
// peça de vila é a posição dela na lista. Fica fora do caminho, na beira dele, o mais perto do meio que der e, se possível, sem vizinho.
function porQuadro(ficha, planta, { cx, cz, lim, longe, chao, obst, caminho }) {
  planta.quadro = null;
  if (!ficha.quadro) return;
  const usados = new Set([...planta.pecas, ...planta.enfeites, ...[...planta.guardas, ...planta.trabalhos].map((p) => ({ x: Math.floor(p.x), z: Math.floor(p.z) }))].map((p) => k(p.x, p.z)));
  let melhor = null;
  for (let z = cz - lim; z <= cz + lim; z++)
    for (let x = cx - lim; x <= cx + lim; x++) {
      if (!chao(x, z, 1.5) || obst.has(k(x, z)) || caminho.has(k(x, z)) || usados.has(k(x, z))) continue;
      if (!LADOS.some(([a, b]) => caminho.has(k(x + a, z + b)))) continue;
      const aperto = AO_REDOR.filter(([a, b]) => obst.has(k(x + a, z + b))).length;
      const nota = longe(x, z) + aperto * 3 + (z > cz ? 1.5 : 0); // no fundo da praça ele se vê de frente
      if (!melhor || nota < melhor.nota) melhor = { nota, x, z };
    }
  if (melhor) planta.quadro = planta.pecas.push({ tipo: ficha.quadro, x: melhor.x, z: melhor.z }) - 1;
}
