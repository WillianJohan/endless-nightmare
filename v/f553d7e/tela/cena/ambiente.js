// O que vive sozinho: brasas e fumaça dos fogos, folhas, vaga-lumes, pólen, poeira do passo, carga e o mato que se abre.
import { F } from './particulas.js';

const sorte = (a, b) => a + Math.random() * (b - a);

export class Ambiente {
  constructor() {
    this.acc = {};
    this.dobrando = new Set();
    this.passoPe = new Map();
  }
  limpar() {
    this.dobrando.clear();
    this.passoPe.clear();
  }
  // quantas vezes algo acontece neste passo, a `porSegundo`
  vezes(nome, porSegundo, dt) {
    this.acc[nome] = (this.acc[nome] ?? Math.random()) + porSegundo * dt;
    const n = Math.floor(this.acc[nome]);
    this.acc[nome] -= n;
    return n;
  }
  folha(c, x, y, z, av) {
    const cores = av ? [[0.45, 0.36, 0.72], [0.55, 0.2, 0.42]] : [[0.51, 0.71, 0.33], [0.82, 0.52, 0.2], [0.45, 0.62, 0.3]];
    c.part.criar(
      {
        forma: F.folha,
        x: x + sorte(-0.6, 0.6),
        y: y + sorte(-0.2, 0.5),
        z: z + sorte(-0.4, 0.4),
        vx: sorte(0.2, 1.1),
        vz: sorte(-0.2, 0.5),
        vy: sorte(-0.75, -0.3),
        tam: sorte(0.16, 0.27),
        rot: sorte(0, 6),
        giro: sorte(-3, 3),
        voa: sorte(0.1, 6),
        vida: sorte(2, 4.2),
        cor: cores[Math.floor(sorte(0, cores.length - 0.01))]
      }
    );
  }
  passo(c, dt, fogos, copas, esporos) {
    const part = c.part;
    const cam = c.camera.alvo;
    const q = part.quanto;
    for (const f of fogos) {
      const k = Math.min(2.2, f.h / 0.9); // a gigante solta mais, e de mais alto
      // fagulhas: riscos finos que saltam da chama e esfriam subindo
      for (let i = this.vezes(`fagulha${f.id}`, 9 * q * k, dt); i > 0; i--)
        part.criar({
          forma: F.bola,
          x: f.x + sorte(-0.3, 0.3) * k,
          y: sorte(0.5, 1.3) * k,
          z: f.z + sorte(-0.15, 0.15),
          vx: sorte(-0.45, 0.6),
          vy: sorte(1.3, 3.2),
          atrito: 0.7,
          voa: sorte(0.1, 6),
          tam: sorte(0.04, 0.085),
          vida: sorte(0.7, 1.8),
          cor: [1, 0.86, 0.4],
          esfria: [1, 0.14, 0.06],
          add: 1,
          pisca: sorte(8, 16)
        });
      // brasas que vagam longe, com brilho próprio em volta
      for (let i = this.vezes(`brasa${f.id}`, 1.5 * q * k, dt); i > 0; i--) {
        const base = {
          x: f.x + sorte(-0.4, 0.4) * k,
          y: sorte(0.7, 1.4) * k,
          z: f.z + sorte(-0.2, 0.2),
          vx: sorte(-0.5, 0.7),
          vy: sorte(0.35, 0.9),
          voa: sorte(0.1, 6),
          vida: sorte(2.4, 4.4),
          add: 1,
          entra: 0.3
        };
        part.criar({ ...base, forma: F.bola, tam: sorte(0.07, 0.12), cor: [1, 0.7, 0.3], esfria: [1, 0.2, 0.1] });
        part.criar({ ...base, forma: F.halo, tam: sorte(0.6, 0.9), cor: [1, 0.36, 0.12], esfria: [0.8, 0.08, 0.1], a: 0.5 });
      }
      for (let i = this.vezes(`fumaca${f.id}`, 1.6 * q, dt); i > 0; i--)
        part.criar(
          {
            forma: F.fumaca,
            x: f.x + sorte(-0.1, 0.1),
            y: 1.9 * k,
            z: f.z,
            vx: sorte(0.25, 0.6),
            vy: sorte(0.65, 1),
            vz: sorte(-0.1, 0.1),
            tam: sorte(0.4, 0.6),
            cresce: 2.6,
            rot: sorte(0, 6),
            giro: sorte(-0.6, 0.6),
            cor: [0.42, 0.36, 0.5],
            a: 0.18,
            vida: sorte(2.2, 3.4),
            entra: 0.5
          }
        );
    }
    for (let i = this.vezes('folhaCopa', 2.6 * q, dt); i > 0 && copas.length; i--) {
      const o = copas[Math.floor(Math.random() * copas.length)];
      this.folha(c, o.x, sorte(2, 3.2), o.z, c.avesso(o.x, o.z));
    }
    const perto = () => [cam.x + sorte(-13, 13), cam.z + sorte(-9, 9)];
    for (let i = this.vezes('folhaVento', 0.9 * q, dt); i > 0; i--) {
      const [x, z] = perto();
      this.folha(c, x, sorte(1, 3), z, c.avesso(x, z));
    }
    for (let i = this.vezes('vaga', 11 * q, dt); i > 0; i--) {
      const [x, z] = perto();
      if (!c.avesso(x, z)) {
        part.criar(
          {
            forma: F.bola,
            x,
            y: sorte(0.4, 2.6),
            z,
            vx: sorte(0.05, 0.3),
            vy: sorte(-0.05, 0.1),
            voa: sorte(0.1, 6),
            tam: sorte(0.035, 0.07),
            vida: sorte(3, 6),
            cor: [1, 0.93, 0.62],
            a: 0.7,
            add: 1,
            entra: 0.8
          }
        );
        continue;
      }
      const base = {
        x,
        y: sorte(0.4, 1.8),
        z,
        voa: sorte(0.1, 6),
        vida: sorte(4, 8),
        pisca: sorte(1.5, 4),
        add: 1,
        entra: 0.8,
        vx: sorte(-0.2, 0.2),
        vz: sorte(-0.2, 0.2)
      };
      part.criar({ ...base, forma: F.bola, tam: 0.14, cor: [0.93, 1, 0.55] });
      part.criar({ ...base, forma: F.halo, tam: 0.9, cor: [0.65, 0.95, 0.35], a: 0.5 });
    }
    for (let i = this.vezes('esporo', esporos.length * 0.35 * q, dt); i > 0; i--) {
      const o = esporos[Math.floor(Math.random() * esporos.length)];
      part.criar(
        {
          forma: F.bola,
          x: o.x + sorte(-0.5, 0.5),
          y: 0.2,
          z: o.z + sorte(-0.3, 0.3),
          vy: sorte(0.2, 0.6),
          voa: sorte(0.1, 6),
          tam: sorte(0.05, 0.1),
          vida: sorte(2, 4),
          cor: [0.8, 0.65, 1],
          add: 1,
          entra: 0.6
        }
      );
    }
    // as gentes: poeira do passo, carga juntando e o mato que se abre
    for (const [id, p] of c.gente.corpos) {
      if (p.morto) continue;
      if (p.anim === 'andar') {
        const t = (this.passoPe.get(id) ?? 0) - dt;
        if (t <= 0) {
          this.passoPe.set(id, 0.22);
          part.varias(
            2,
            () => (
              {
                forma: F.fumaca,
                x: p.x - p.dir[0] * 0.25 + sorte(-0.2, 0.2),
                y: 0.1,
                z: p.z - p.dir[1] * 0.25,
                vx: sorte(-0.8, 0.8),
                vz: sorte(-0.6, 0.6),
                vy: sorte(0.2, 0.7),
                atrito: 4,
                tam: sorte(0.2, 0.36),
                cresce: 1.1,
                cor: [0.86, 0.73, 0.62],
                a: 0.5,
                vida: sorte(0.35, 0.65),
                rot: sorte(0, 6)
              }
            )
          );
        } else this.passoPe.set(id, t);
      }
      if (p.anim === 'carregar') {
        for (let i = this.vezes('carga', 28 * q, dt); i > 0; i--) {
          const a = sorte(0, 6.283);
          const d = sorte(1, 1.7);
          part.criar(
            {
              forma: F.bola,
              x: p.x + Math.cos(a) * d,
              y: sorte(0.2, 1.6),
              z: p.z + Math.sin(a) * d,
              vx: -Math.cos(a) * d * 3,
              vz: -Math.sin(a) * d * 3,
              tam: sorte(0.07, 0.14),
              vida: 0.3,
              cor: [1, 0.78, 0.35],
              add: 1
            }
          );
        }
      }
      this.#mato(c, p, p.vel > 0.5);
    }
    for (const b of c.bichos.corpos.values()) if (!b.b.sumido && c.pintor.visivel(b.x, b.z, 1)) this.#mato(c, b, false);
    for (const o of this.dobrando) {
      o.dobra ??= 0;
      o.vd ??= 0;
      o.vd += (((o.alvoDobra ?? 0) - o.dobra) * 110 - o.vd * 6.5) * dt;
      o.dobra += o.vd * dt;
      o.alvoDobra = 0;
      if (Math.abs(o.dobra) < 0.004 && Math.abs(o.vd) < 0.02) {
        o.dobra = 0;
        this.dobrando.delete(o);
      }
    }
  }
  #mato(c, a, folhas) {
    const cx = Math.floor(a.x / 3);
    const cz = Math.floor(a.z / 3);
    for (let i = -1; i <= 1; i++)
      for (let j = -1; j <= 1; j++)
        for (const o of c.mundo.plantas.get(`${cx + i},${cz + j}`) ?? []) {
          const dx = o.x - a.x;
          const dz = o.z - a.z;
          const d = Math.hypot(dx, dz);
          if (d > 0.95) continue;
          const lado = dx * c.camera.R.x + dz * c.camera.R.z;
          o.alvoDobra = (lado >= 0 ? 1 : -1) * (1 - d / 0.95) * 0.8;
          if (folhas && !this.dobrando.has(o) && Math.random() < 0.5) this.folha(c, o.x, 0.7, o.z, c.avesso(o.x, o.z));
          this.dobrando.add(o);
        }
  }
}
