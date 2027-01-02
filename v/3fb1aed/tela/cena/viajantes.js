// Os viajantes na tela: o mesmo boneco, os mesmos gestos e o mesmo desenho da gente. A roupa e a mochila de cada um vêm no código dele (`skin`).
import { Gente, estiloDe } from './gente.js';
import { golpeDe } from './boneco.js';
import { RASTRO, AVISO, ONDA } from './efeitos.js';
import { TIPOS } from '../../nucleo/dados/gente.js';
import { F } from './particulas.js';
import { desenharEstados } from './elementos.js';

// o viajante comum, de passagem, anda de lampião; na briga, a arma vem para a mão. O mago não larga o cajado
// morador sem arma anda de mãos vazias; a trabalho, leva o que traz ou a ferramenta (`usa`)
const naMao = (v) => (v.carrega || v.usa) && !v.golpe ? (v.carrega ?? v.usa) : v.vila || v.mora ? v.arma && (TIPOS[v.humor]?.segura ?? v.arma) : (v.humor === 'amigo' && !v.dono && !v.hostil && !v.golpe ? 'lanterna' : (TIPOS[v.humor]?.segura ?? v.arma));

const ALTO = 1.75; // a cabeça de um boneco, em blocos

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
      escala: TIPOS[v.humor]?.escala,
      mao: naMao(v) ? { i: naMao(v) } : null,
      carga: v.golpe,
      dorme: v.leito ?? (v.faz === 'descansar' || !!v.caido), // com `leito`, deita na cama
    }));
    this.gente.passo({ jogadores, terreno: vista.terreno }, dt);
  }
  desenhar(pintor) {
    for (const [id, c] of this.gente.corpos) if (pintor.visivel(c.x, c.z)) this.gente.desenhar(pintor, id, c, false);
    for (const v of this.lista) {
      const c = v.estados && this.gente.corpos.get(v.id);
      if (c && pintor.visivel(c.x, c.z)) desenharEstados(pintor, v.estados, c.x, c.z, { alto: ALTO * (c.escala ?? 1), raio: 0.4 });
    }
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
  // o aviso do golpe: o arco vermelho no chão, como o dos bichos; `volta` é o círculo inteiro
  avisa(c, e) {
    c.fx.criar({ modo: AVISO, x: e.x, z: e.z, raio: e.raio + 0.3, ang: e.a, arco: e.volta ? 6.29 : 1.15, cor: 0xff3550, vida: e.em, some: 0.12, chave: e.v });
  },
  brandiu(c, e) {
    const estilo = estiloDe(e.arma);
    const q = c.viajantes.gente.gesto(e.v, 'golpe', { n: 1, golpeEstilo: estilo, dir: [Math.cos(e.a), Math.sin(e.a)] });
    const g = golpeDe(estilo, 1);
    if (g.arco) c.fx.criar({ modo: RASTRO, x: e.x, z: e.z, raio: g.raio, ang: e.a, arco: g.arco, cor: 0xffd98a, vida: 0.22, some: 0.45, segue: q });
    if (e.roda) c.fx.criar({ modo: ONDA, x: e.x, z: e.z, raio: e.roda, cor: 0xffd98a, vida: 0.3 });
  },
  // o feitiço do mago estoura no chão
  estourou(c, e) {
    c.fx.criar({ modo: ONDA, x: e.x, z: e.z, raio: e.r, cor: 0x8fd6ff, vida: 0.34 });
    c.part.varias(16, () => {
      const a = Math.random() * 6.283;
      const d = Math.random() * e.r;
      return { forma: F.estrela, x: e.x + Math.cos(a) * d, y: 0.1, z: e.z + Math.sin(a) * d, vy: 2 + Math.random() * 2.5, tam: 0.2 + Math.random() * 0.2, cresce: -0.3, vida: 0.6, cor: [0.6, 0.85, 1], add: 1, entra: 0 };
    });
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
