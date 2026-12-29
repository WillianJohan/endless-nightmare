// Moldes de corpo para a fauna: quadrúpede, miúdo, ave e rastejante. Cada espécie diz as cores e o que tem de próprio (rabo, orelha,
// marcas); o molde devolve as peças prontas para `bicho` (registro.js).
import { pesponto, botao, dentroDe } from '../traco.js';
import { AV, olhos, boca, espinhos, rasgo, bl, pol, ov, cordao, risco, oval, forma, K } from './comum.js';

const PONTO = '#f7e7c4';
export const olhinho = (g, x, y, r = 6) => botao(g, x, y, r, '#3b2d4c', '#5d4a72');

const perna = (n, x, y, w, h, cor, pe, fase) => ({
  n,
  papel: 'perna',
  fase,
  pivo: [x, -h],
  fn: (g) => {
    bl(g, [[x - w / 2, -h, 1], [x - w * 0.42, y - 6], [x - w * 0.5, y, 1], [x + w * 0.7, y, 1], [x + w * 0.45, y - 7], [x + w / 2, -h, 1]], cor, 0);
    if (pe) bl(g, [[x - w * 0.5, y, 1], [x - w * 0.42, y - 7], [x + w * 0.45, y - 7], [x + w * 0.7, y, 1]], pe, 0);
  },
});
// de quatro, do tamanho de cachorro, gato e texugo. `c`: { pelo, sombra, barriga, pe }; `h`: altura da perna; `gordo`: barriga funda
export function quadrupede({ c, h = 30, gordo = 0, rabo, marcas, cabeca, avesso, extra = [] }) {
  const topo = -h - 32;
  const tronco = (g) =>
    dentroDe(
      g,
      [[-44, -h], [-42, topo + 8], [-14, topo - gordo], [20, topo + 2], [38, topo + 16], [32, -h + 4], [0, -h + 10 + gordo], [-28, -h + 8 + gordo]],
      c.pelo,
      () => {
        forma(g, [[-60, -h - 4], [-20, -h - 4], [8, -h + 4], [36, -h - 4], [30, -h + 26], [-50, -h + 26]], c.barriga);
        marcas?.(g, topo, h);
      },
    );
  return [
    perna('p0', -30, 0, 12, h, c.sombra, c.pe, 1),
    perna('p1', 12, 0, 12, h, c.sombra, c.pe, 0),
    ...(rabo ? [{ n: 'rabo', papel: 'rabo', pivo: [-38, topo + 18], fn: (g) => rabo(g, topo, h) }] : []),
    {
      n: 'corpo',
      papel: 'corpo',
      fn: (g) => {
        if (avesso) espinhos(g, [[-32, topo + 10, -0.5], [-14, topo + 3, -0.2], [6, topo + 4, 0.1]], 22);
        tronco(g);
        if (avesso) rasgo(g, -14, topo + 18);
        else pesponto(g, [[-6, topo + 2], [-10, -h + 6]], PONTO, 10, 4);
      },
    },
    perna('p2', -18, 3, 13, h, c.pelo, c.pe, 0),
    perna('p3', 24, 3, 13, h, c.pelo, c.pe, 1),
    { n: 'cabeca', papel: 'cabeca', pivo: [22, topo + 12], fn: (g) => (g.translate(0, topo + 62), cabeca(g)) },
    ...extra,
  ];
}
// a cabeça de lado, com o focinho comprido (`bico` 20) ou curto (`bico` 4). Desenhada para um corpo com o topo em -62
export const cara = (g, pelo, focinho, bico = 14) =>
  dentroDe(g, [[2, -62], [6, -88], [28, -100], [50, -92], [60 + bico * 0.2, -74], [62 + bico, -64], [60 + bico * 0.6, -52], [32, -46], [12, -50]], pelo, () =>
    forma(g, [[20, -62], [40, -70], [58, -68], [90, -72], [84, -40], [20, -38]], focinho), 3.6);
export const orelhas = (g, cor, dentro, { alto = 24, larg = 11, xs = [14, 42], cai = 0 } = {}) => {
  for (const x of xs) {
    bl(g, [[x - larg, -86], [x - 2 + cai, -92 - alto, 1], [x + larg, -88]], cor, 3.4);
    bl(g, [[x - larg * 0.45, -89], [x - 1 + cai * 0.7, -90 - alto * 0.65, 1], [x + larg * 0.45, -90]], dentro, 0);
  }
};
// a cara do avesso: olhos acesos e, à parte, a boca que abre e fecha
export const caraBrava = (g, x = 24, y = -78, r = 9, abre = 24) => olhos(g, x, y, r, abre);
export const bocarra = (x, y, larg, alto) => ({ n: 'boca', papel: 'boca', pivo: [x, y], solta: true, fn: (g) => boca(g, x, y, larg, alto) });

// miúdo de barriga no chão: esquilo e ouriço. `costas` desenha por trás do corpo
export function miudo({ c, rabo, costas, cabeca, frente, avesso }) {
  const pe = (n, x, fase) => ({ n, papel: 'perna', fase, pivo: [x, -8], fn: (g) => ov(g, x, -4, 8.5, 5, c.pe, 2.2) });
  return [
    ...(rabo ? [{ n: 'rabo', papel: 'rabo', pivo: [-26, -12], fn: rabo }] : []),
    pe('p0', -18, 1),
    pe('p1', 16, 0),
    {
      n: 'corpo',
      papel: 'corpo',
      fn: (g) => {
        costas?.(g);
        dentroDe(g, [[-34, -12], [-32, -34], [-10, -46], [16, -42], [30, -24], [22, -6], [-22, -4]], c.pelo, () => forma(g, [[-40, -14], [0, -15], [36, -24], [26, 4], [-30, 4]], c.barriga), 3.2);
        frente?.(g);
        if (!avesso) pesponto(g, [[-16, -40], [-18, -14]], PONTO, 8, 3);
      },
    },
    { n: 'cabeca', papel: 'cabeca', pivo: [14, -28], fn: cabeca },
  ];
}

// ave de galho: duas asas abertas no ar e uma fechada no pouso, como a rapina. `c`: { pena, asa, ponta, peito, pe }
const asaFechada = (g, c) => {
  bl(g, [[8, -52], [2, -30], [-20, -20], [-46, -16, 1], [-30, -38], [-14, -54]], c.asa, 3);
  bl(g, [[-16, -23], [-46, -16, 1], [-28, -36], [-14, -36]], c.ponta, 1.6);
};
const asaAberta = (g, cor, ponta) => {
  bl(g, [[12, -46], [10, -78], [-6, -108], [-22, -122, 1], [-28, -106], [-44, -108, 1], [-42, -90], [-54, -84, 1], [-40, -62], [-10, -38]], cor, 3.2);
  bl(g, [[-22, -122, 1], [-28, -106], [-44, -108, 1], [-42, -90], [-54, -84, 1], [-42, -76], [-20, -98]], ponta, 1.6);
};
export function ave({ c, rabo, cabeca, peito, gorda = 0 }) {
  return [
    { n: 'longe', papel: 'aberta', fase: 1, pivo: [2, -46], fn: (g) => (g.translate(10, 3), asaAberta(g, c.longe ?? c.asa, c.ponta)) },
    { n: 'rabo', papel: 'corpo', fn: rabo },
    {
      n: 'pes',
      papel: 'garra',
      fn: (g) => {
        for (const x of [-4, 8]) {
          cordao(g, [[x, -20], [x + 1, -4]], 3.8, c.pe, 2);
          for (const d of [-5, 1, 6]) cordao(g, [[x + 1, -5], [x + 1 + d, 0]], 2.6, c.pe, 1.6);
        }
      },
    },
    {
      n: 'corpo',
      papel: 'corpo',
      fn: (g) => {
        dentroDe(g, [[-30, -28], [-22, -52 - gorda], [4, -62 - gorda], [24 + gorda * 0.5, -50], [24 + gorda * 0.5, -28], [4, -14], [-18, -16]], c.pena, () => {
          forma(g, [[4, -58], [44, -54], [36, -10], [-6, -8], [-2, -34]], c.peito);
          peito?.(g);
        }, 3.2);
        pesponto(g, [[-14, -48], [-12, -22]], PONTO, 8, 3);
      },
    },
    { n: 'fechada', papel: 'fechada', fn: (g) => asaFechada(g, c) },
    { n: 'perto', papel: 'aberta', fase: 0, pivo: [2, -46], fn: (g) => asaAberta(g, c.asa, c.ponta) },
    { n: 'cabeca', papel: 'cabeca', pivo: [16, -56 - gorda], fn: (g) => (g.translate(0, -gorda), cabeca(g)) },
  ];
}

// rastejante: o corpo é um cordão ondulado em três pedaços, que balançam fora de passo
export function rastejante({ cor, barriga, marca, cabeca, avesso }) {
  const gomo = (g, pts, w) => {
    cordao(g, pts, w, cor, 3);
    cordao(g, pts.map(([x, y]) => [x, y + w * 0.22]), w * 0.34, barriga, 0);
    pts.slice(0, -1).forEach(([x, y], i) => {
      const [u, v] = pts[i + 1];
      if (avesso) pol(g, [[(x + u) / 2 - 6, (y + v) / 2 - w * 0.4], [(x + u) / 2, (y + v) / 2 - w * 0.4 - 15], [(x + u) / 2 + 7, (y + v) / 2 - w * 0.4]], marca, 2.4);
      else ov(g, (x + u) / 2, (y + v) / 2 - w * 0.14, w * 0.36, w * 0.24, marca, 1.6);
    });
  };
  return [
    { n: 'cauda', papel: 'rabo', pivo: [-34, -10], fn: (g) => gomo(g, [[-30, -10], [-50, -20], [-70, -8], [-92, -12]], 9) },
    { n: 'corpo', papel: 'corpo', fn: (g) => gomo(g, [[-36, -10], [-18, -24], [2, -12], [18, -10]], 15) },
    {
      n: 'cabeca',
      papel: 'cabeca',
      pivo: [16, -12],
      fn: (g) => {
        gomo(g, [[12, -10], [28, -20], [28, -38]], 14);
        cabeca(g);
      },
    },
  ];
}
export { AV, olhos, boca, espinhos, rasgo, bl, pol, ov, cordao, risco, oval, forma, K, pesponto, dentroDe };
