// Os efeitos do vampiro na cena: a névoa de quando se mostra ou vai embora, a garra, o pulo, a mordida, o cansaço e a cinza.
import { RASTRO, ONDA } from './efeitos.js';
import { F } from './particulas.js';

const entre = (a, b) => a + Math.random() * (b - a);
const VERMELHO = [0.95, 0.16, 0.3];
function nevoa(c, x, z, n, cor = [0.2, 0.12, 0.26]) {
  c.part.varias(n, () => {
    const a = entre(0, 6.283);
    const v = entre(0.3, 1.8);
    return { forma: F.algodao, x, y: entre(0.2, 1.3), z, vx: Math.cos(a) * v, vz: Math.sin(a) * v, vy: entre(0.2, 1), atrito: 1.4, tam: entre(0.4, 0.8), cresce: 0.4, a: 0.7, vida: entre(0.7, 1.4), cor };
  });
}
// pontos de luz que sobem: nada de sangue
function faiscas(c, x, z, n, cor, sobe = 2) {
  c.part.varias(n, () => ({
    forma: F.bola, x: x + entre(-0.3, 0.3), y: entre(0.3, 1.1), z: z + entre(-0.2, 0.2), vx: entre(-1, 1), vz: entre(-0.6, 0.6), vy: entre(0.6, sobe),
    atrito: 1.5, tam: entre(0.06, 0.15), vida: entre(0.4, 1), cor, add: 1,
  }));
}

export const REACOES_DE_VAMPIRO = {
  vampiroRevelou(c, e) {
    nevoa(c, e.x, e.z, 26);
    faiscas(c, e.x, e.z, 14, VERMELHO, 3);
    c.fx.criar({ modo: ONDA, x: e.x, z: e.z, raio: 2.4, cor: 0xd42a40, vida: 0.5 });
  },
  virouNevoa(c, e) {
    nevoa(c, e.x, e.z, 22);
  },
  vampiroGarra(c, e) {
    const q = c.viajantes.gente.gesto(e.v, 'golpe', { n: 1, golpeEstilo: 'mao', dir: [Math.cos(e.a), Math.sin(e.a)] });
    for (const [k, raio] of [1.3, 1.6, 1.9].entries())
      c.fx.criar({ modo: RASTRO, x: e.x, z: e.z, raio, ang: e.a + (k - 1) * 0.12, arco: 1.7, cor: 0xff4a56, vida: 0.24, some: 0.45, segue: q });
  },
  vampiroPulou(c, e) {
    nevoa(c, e.x, e.z, 8);
  },
  vampiroMordeu(c, e) {
    faiscas(c, e.x, e.z, 20, VERMELHO, 3);
    c.part.criar({ forma: F.halo, x: e.x, y: 0.8, z: e.z, tam: 2.4, cresce: 0.4, a: 0.55, vida: 0.3, cor: VERMELHO, add: 1, entra: 0 });
  },
  vampiroCansou(c, e) {
    const q = c.viajantes.corpo(e.v) ?? e;
    c.viajantes.gente.gesto(e.v, 'apanhar');
    c.part.varias(6, () => ({ forma: F.estrela, x: q.x + entre(-0.4, 0.4), y: entre(1.3, 1.7), z: q.z + entre(-0.2, 0.2), vy: 0.3, tam: entre(0.16, 0.26), vida: e.em * entre(0.6, 1), cor: [1, 0.88, 0.4], add: 1, entra: 0 }));
  },
  vampiroQueimou(c, e) {
    faiscas(c, e.x, e.z, 10, [1, 0.6, 0.25], 3);
    nevoa(c, e.x, e.z, 3, [0.4, 0.36, 0.4]);
  },
  // vira cinza, sem corpo
  vampiroCaiu(c, e) {
    nevoa(c, e.x, e.z, 24, [0.36, 0.32, 0.36]);
    faiscas(c, e.x, e.z, 26, [1, 0.5, 0.25], 4);
  },
};
