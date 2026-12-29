// Os viajantes na tela: o mesmo boneco, os mesmos gestos e o mesmo desenho da gente, com as roupas deles.
import { Gente, estiloDe } from './gente.js';
import { golpeDe } from './boneco.js';
import { RASTRO, AVISO } from './efeitos.js';
import { F } from './particulas.js';

// o amigo de passagem anda de lampião; na briga, a arma vem para a mão
const naMao = (v) => (v.humor === 'amigo' && !v.dono && !v.hostil && !v.golpe ? 'lanterna' : v.arma);

export class Viajantes {
  constructor(camera) {
    this.gente = new Gente(new Map());
    this.gente.R = camera.R;
    this.lista = [];
  }
  limpar() {
    this.gente.limpar();
    this.lista = [];
  }
  corpo(id) {
    return this.gente.corpos.get(id);
  }
  passo(vista, dt) {
    this.lista = vista.viajantes;
    const jogadores = this.lista.map((v) => ({
      id: v.id,
      on: true,
      x: v.x,
      z: v.z,
      a: v.a,
      skin: v.skin,
      mao: { i: naMao(v) },
      mochila: v.skin === 'viajante_amigo',
      carga: v.golpe,
      dorme: v.faz === 'descansar',
    }));
    this.gente.passo({ jogadores, terreno: vista.terreno }, dt);
  }
  desenhar(pintor) {
    for (const [id, c] of this.gente.corpos) if (pintor.visivel(c.x, c.z)) this.gente.desenhar(pintor, id, c, false);
  }
  // o lampião do amigo clareia um pouco em volta (é só luz de enfeite: não protege ninguém)
  luzes() {
    return this.lista
      .filter((v) => naMao(v) === 'lanterna')
      .map((v) => ({ x: v.x, z: v.z, h: 1, r: 3.4, cor: [1, 0.72, 0.38], i: 0.8, halo: true }));
  }
  apanhou(id) {
    this.gente.gesto(id, 'apanhar');
  }
}

export const REACOES_DE_VIAJANTE = {
  // o aviso do golpe: o arco vermelho no chão, como o dos bichos
  avisa(c, e) {
    c.fx.criar({ modo: AVISO, x: e.x, z: e.z, raio: e.raio + 0.3, ang: e.a, arco: 1.15, cor: 0xff3550, vida: e.em, some: 0.12, chave: e.v });
  },
  brandiu(c, e) {
    const estilo = estiloDe(e.arma);
    const q = c.viajantes.gente.gesto(e.v, 'golpe', { n: 1, golpeEstilo: estilo, dir: [Math.cos(e.a), Math.sin(e.a)] });
    const g = golpeDe(estilo, 1);
    if (g.arco) c.fx.criar({ modo: RASTRO, x: e.x, z: e.z, raio: g.raio, ang: e.a, arco: g.arco, cor: 0xffd98a, vida: 0.22, some: 0.45, segue: q });
  },
  catou(c, e) {
    c.viajantes.gente.gesto(e.v, 'usar');
  },
  caiu(c, e) {
    c.part.varias(20, () => {
      const a = Math.random() * 6.283;
      const v = 0.5 + Math.random() * 3;
      return {
        forma: F.algodao,
        x: e.x,
        y: 0.7,
        z: e.z,
        vx: Math.cos(a) * v,
        vz: Math.sin(a) * v,
        vy: 1.5 + Math.random() * 3,
        g: 6,
        atrito: 1.8,
        tam: 0.25 + Math.random() * 0.3,
        giro: Math.random() * 8 - 4,
        vida: 1.2 + Math.random(),
        cor: [0.97, 0.93, 0.86],
        chao: true,
        entra: 0,
      };
    });
  },
};
