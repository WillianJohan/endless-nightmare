// O traçado 'clareira': o monte de tralha no meio, a feirinha em volta, trilhas até a borda e casinhas de porta para o sul (é o
// lado que se vê). Sem muro: só uns pedaços de cerca torta.
import { PECAS } from '../dados/itens.js';
import { AO_REDOR, LADOS, k } from './grade.js';

export function clareira(o) {
  const { ficha, cx, cz, raio, sorte, seco, entre, um, obst, caminho, planta, longe, livre, peca } = o;
  const celasDe = (tipo, x, z) => {
    const { w, h } = PECAS[tipo];
    return Array.from({ length: w * h }, (_, i) => [x + (i % w), z + Math.floor(i / w)]);
  };
  // ocupa o lugar; `torta` sai espelhada
  const assentar = (tipo, x, z, torta) => {
    for (const [a, b] of celasDe(tipo, x, z)) {
      obst.add(k(a, b));
      caminho.delete(k(a, b));
    }
    return peca(tipo, x, z, torta ? { v: 1 } : {});
  };

  // ---- o meio: o terreiro, o monte de tralha e as bancas
  const P = ficha.praca;
  planta.praca = { x: cx, z: cz, raio: P };
  for (let z = cz - P; z < cz + P; z++)
    for (let x = cx - P; x < cx + P; x++) if (longe(x, z) <= P && seco(x, z)) caminho.add(k(x, z));
  if (celasDe(ficha.centro, cx - 1, cz - 1).every(([a, b]) => seco(a, b))) assentar(ficha.centro, cx - 1, cz - 1);
  const cantos = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map((q) => [sorte(), q]).sort((a, b) => a[0] - b[0]).slice(0, entre(...ficha.bancas));
  for (const [, [sx, sz]] of cantos) {
    const x = cx + sx * 3 - 1 + (sorte() < 0.5 ? 0 : sx);
    const z = cz + sz * 2 - (sz < 0 ? 1 : 0);
    // a banca e a frente dela, onde se para
    if (![...celasDe(ficha.banca, x, z), [x, z + 1], [x + 1, z + 1]].every(([a, b]) => seco(a, b) && !obst.has(k(a, b)))) continue;
    const id = assentar(ficha.banca, x, z, sorte() < 0.5);
    caminho.add(k(x, z + 1)).add(k(x + 1, z + 1));
    planta.trabalhos.push({ tipo: 'feira', x: x + 1, z: z + 1.5, peca: id });
  }

  // ---- as trilhas: do terreiro até a borda, pelo rumo menos molhado
  const nEntradas = entre(...ficha.entorno.entradas);
  const trilha = (a) => {
    const celas = new Map();
    for (let t = P - 1; t <= raio + 1; t += 0.25) {
      const [x, z] = [Math.floor(cx + Math.cos(a) * t), Math.floor(cz + Math.sin(a) * t)];
      celas.set(k(x, z), [x, z]);
    }
    return [...celas.values()];
  };
  let melhor = null;
  for (let t = 0; t < 8; t++) {
    const base = sorte() * Math.PI * 2;
    const rumos = Array.from({ length: nEntradas }, (_, i) => base + (i / nEntradas) * Math.PI * 2 + (sorte() - 0.5) * 0.8);
    const molhado = rumos.reduce((s, a) => s + trilha(a).filter(([x, z]) => !seco(x, z)).length, 0);
    if (!melhor || molhado < melhor.molhado) melhor = { rumos, molhado };
  }
  for (const a of melhor.rumos) {
    for (const [x, z] of trilha(a)) {
      if (obst.has(k(x, z)) || !seco(x, z) || longe(x, z) > raio) continue;
      caminho.add(k(x, z));
      // na diagonal a trilha ganha o canto, para se andar sem raspar em nada
      if (!caminho.has(k(x + 1, z)) && !caminho.has(k(x - 1, z)) && !obst.has(k(x + 1, z)) && seco(x + 1, z)) caminho.add(k(x + 1, z));
    }
    planta.entradas.push({ x: cx + Math.cos(a) * (raio + 1.5), z: cz + Math.sin(a) * (raio + 1.5) });
  }

  // ---- as casinhas, em roda, cada uma com a sua porta e um fio de caminho até ela
  const n = entre(...ficha.casas.quantas);
  const base = sorte() * Math.PI * 2;
  for (let i = 0; i < n; i++)
    for (let t = 0; t < 60; t++) {
      const a = base + (i / n) * Math.PI * 2 + (sorte() - 0.5) * (0.4 + t * 0.06);
      const d = P + 2 + sorte() * (raio - P - 3.5);
      const tipo = um(ficha.casas.tipos);
      const { w, h } = PECAS[tipo];
      const x = Math.round(cx + Math.cos(a) * d - w / 2);
      const z = Math.round(cz + Math.sin(a) * d - h / 2);
      const celas = celasDe(tipo, x, z);
      if (!o.cabe(celas)) continue;
      const soleira = [x + ((w - 1) >> 1), z + h];
      const rua = o.atehCaminho(soleira, new Set(celas.map((p) => k(...p))));
      if (!rua) continue;
      o.reservar(rua);
      assentar(tipo, x, z, sorte() < 0.5);
      const porta = { x: soleira[0] + 0.5, z: soleira[1] + 0.5 };
      planta.casas.push({ ...porta, porta, camas: [] });
      break;
    }

  // uma peça num bloco livre qualquer da faixa, sem tapar caminho
  const solta = (tipo, de, ate, rumo = null) => {
    for (let t = 0; t < 40; t++) {
      const a = rumo === null ? sorte() * Math.PI * 2 : rumo + (sorte() - 0.5) * 0.9;
      const d = de + sorte() * (ate - de);
      const [x, z] = [Math.floor(cx + Math.cos(a) * d), Math.floor(cz + Math.sin(a) * d)];
      if (o.cabe(celasDe(tipo, x, z))) return assentar(tipo, x, z, sorte() < 0.5);
    }
    return null;
  };
  // ---- um lampiãozinho em cada entrada, mais alguns, e a tralha
  for (const a of melhor.rumos) solta(ficha.luz.peca, raio - 4, raio - 1.5, a);
  for (let i = entre(...ficha.luz.quantas); i > 0; i--) solta(ficha.luz.peca, P - 1, raio - 2);
  for (let i = entre(...ficha.tralhas.quantas); i > 0; i--) solta(um(ficha.tralhas.lista), P - 1, raio - 1.5);

  // ---- a cerquinha, aos pedaços, na borda
  const lim = Math.ceil(raio);
  for (let z = cz - lim; z <= cz + lim; z++)
    for (let x = cx - lim; x <= cx + lim; x++) {
      if (longe(x, z) > raio || !LADOS.some(([a, b]) => longe(x + a, z + b) > raio)) continue;
      if (sorte() >= ficha.cerquinha.chance || !livre(x, z, 0) || caminho.has(k(x, z))) continue;
      if (AO_REDOR.some(([a, b]) => caminho.has(k(x + a, z + b)))) continue;
      peca(ficha.cerquinha.peca, x, z);
      obst.add(k(x, z));
    }

  for (let i = 0; i < 14; i++) {
    const [x, z] = [cx + entre(-lim, lim), cz + entre(-lim, lim)];
    if (longe(x, z) <= raio && seco(x, z) && !obst.has(k(x, z))) planta.enfeites.push({ tipo: um(ficha.remendos), x, z });
  }
}
