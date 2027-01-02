// O que se vê de cada acontecimento da partida. Acontecimento novo: uma entrada em REACOES.
// Todo evento traz x, z; `c` é a Cena.
import { PECAS } from '../../nucleo/dados/itens.js';
import { BICHOS } from '../../nucleo/dados/bichos.js';
import { ATRIBUTOS } from '../../nucleo/dados/atributos.js';
import { ENCANTOS } from '../../nucleo/dados/encantos.js';
import { F } from './particulas.js';
import { DOR, VIRADA } from './bichos.js';
import { chaoDe } from './andares.js';
import { RASTRO, RODA, AVISO, ONDA, FAIXA, MIRA } from './efeitos.js';
import { corDoRaio } from './clima.js';
import { golpeDe, estiloDe } from './gente.js';
import { FINAIS } from '../../nucleo/dados/habilidades.js';
import { POUSO } from './boneco.js';
import { REACOES_DE_VIAJANTE } from './viajantes.js';
import { REACOES_DE_PONTINHO } from './pontinhos.js';
import { REACOES_DE_VAMPIRO } from './vampiro.js';
import { REACOES_DE_ELEMENTO } from './elementos.js';
import { paraRaiosEm } from '../../nucleo/paraRaios.js';
import { lugarDoNumero, DURA } from './numeros.js';

const sorte = (a, b) => a + Math.random() * (b - a);
const PANOS = [[0.55, 0.38, 0.8], [0.34, 0.22, 0.55], [0.84, 0.19, 0.3], [1, 0.81, 0.24]];
const TERRA = [0.62, 0.48, 0.36];
const PONTA = 2; // a altura da ponta do para-raios
const ALGODAO = [0.97, 0.93, 0.86];

function fumaca(c, x, z, n, cor = [0.86, 0.76, 0.66], espalha = 0.4, y = 0.3) {
  // na água não sobe poeira: espirra
  if (c.terreno?.naAgua(x, z)) return espirrar(c, x, z, n);
  c.part.varias(
    n,
    () => (
      {
        forma: F.fumaca,
        x: x + sorte(-espalha, espalha),
        y: y + sorte(0, 0.6),
        z: z + sorte(-espalha, espalha) * 0.7,
        vx: sorte(-1.3, 1.3),
        vz: sorte(-0.9, 0.9),
        vy: sorte(0.2, 1.4),
        atrito: 3,
        tam: sorte(0.35, 0.7),
        cresce: 1.1,
        cor,
        a: 0.75,
        vida: sorte(0.4, 0.9),
        rot: sorte(0, 6)
      }
    )
  );
}
export function espirrar(c, x, z, n, v = 2) {
  lascas(c, x, z, Math.min(16, n * 2), [0.82, 0.95, 0.96], 0.15, F.gota, v);
}
function lascas(c, x, z, n, cor, y = 0.8, forma = F.retalho, v = 3.5) {
  c.part.varias(
    n,
    () => (
      {
        forma,
        x,
        y,
        z,
        vx: sorte(-v, v) * 0.7,
        vz: sorte(-v, v) * 0.5,
        vy: sorte(1.5, 4.5),
        g: 11,
        atrito: 0.6,
        tam: sorte(0.1, 0.22),
        rot: sorte(0, 6),
        giro: sorte(-9, 9),
        cor,
        vida: sorte(0.6, 1.3),
        chao: true
      }
    )
  );
}
function fagulhas(c, x, z, n, cor, y = 0.7) {
  c.part.varias(
    n,
    () => (
      {
        forma: F.bola,
        x: x + sorte(-0.3, 0.3),
        y,
        z: z + sorte(-0.2, 0.2),
        vx: sorte(-1, 1),
        vz: sorte(-0.6, 0.6),
        vy: sorte(0.8, 2.8),
        atrito: 1.5,
        tam: sorte(0.06, 0.14),
        vida: sorte(0.4, 1.1),
        cor,
        add: 1
      }
    )
  );
}
function brilho(c, x, z, cor, tam = 2.2, y = 0.7) {
  c.part.criar({ forma: F.halo, x, y, z, tam, cresce: 0.4, a: 0.55, vida: 0.24, cor, add: 1, entra: 0 });
}
const hexDe = (cor) => cor.reduce((h, v) => h * 256 + Math.round(v * 255), 0);
const corpoDe = (c, id) => c.gente.corpos.get(id);

function numero(c, n, x, z, forte, cor = forte ? [1, 0.82, 0.3] : [1, 0.97, 0.9]) {
  const s = String(n);
  const tam = forte ? 0.95 : 0.66;
  const R = c.camera.R;
  const { lado, alto } = lugarDoNumero((c.numeros ??= []), x, z, c.t);
  [...s].forEach((d, i) => {
    const o = (i - (s.length - 1) / 2) * tam * 0.46 + lado;
    c.part.criar(
      {
        forma: F.num + Number(d),
        x: x + R.x * o,
        y: 1.6 + alto,
        z: z + R.z * o,
        vy: 2.6,
        g: 6,
        tam,
        cresce: -0.2,
        vida: DURA,
        cor,
        semLuz: 1,
        entra: 0
      }
    );
  });
}

// ---- o golpe especial: cada estilo de arma tem o seu, na cor do que ela é feita
const DO_QUE = [
  [/Cristal/, 0x7df0ff, [0.5, 0.94, 1]],
  [/Prata/, 0xdfe8ff, [0.87, 0.92, 1]],
  [/Navalha|Osso/, 0xff5a6a, [1, 0.35, 0.42]],
  [/Ferro/, 0xffc46a, [1, 0.77, 0.42]],
];
export const corDaArma = (i) => DO_QUE.find(([de]) => de.test(i ?? '')) ?? [null, 0xff9a3c, [1, 0.62, 0.26]];
const riscos = (c, x, z, a, n, { cor, espalha = 0.3, v = 8, longe = 0, tam = 0.12, alonga = 9, vida = 0.24 }) =>
  c.part.varias(n, () => {
    const r = a + sorte(-espalha, espalha);
    const [dx, dz] = [Math.cos(r), Math.sin(r)];
    const d = sorte(0, longe);
    return {
      forma: F.risco, x: x + dx * d, y: sorte(0.35, 1), z: z + dz * d, vx: dx * v, vz: dz * v, atrito: 5, tam: sorte(0.6, 1) * tam, alonga,
      rot: c.anguloNaTela(dx, 0, dz), vida: sorte(0.6, 1) * vida, cor, add: 1, entra: 0,
    };
  });
const ESPECIAL = {
  // dois talhos cruzados, tão rápidos que o segundo sai em cima do primeiro
  adaga(c, q, a, hex, cor, e) {
    riscos(c, e.x, e.z, a, 12, { cor, espalha: 0.05, v: 6, longe: Math.max(1, e.d), tam: 0.15, alonga: 14, vida: 0.32 });
    for (const [k, s] of [[0, 1], [0.07, -1]])
      c.depois(k, () => c.fx.criar({ modo: RASTRO, x: q.x, z: q.z, raio: 2.1, ang: a + s * 0.35, arco: 2.4 * s, cor: hex, vida: 0.2, some: 0.4, segue: q }));
    riscos(c, q.x, q.z, a + 0.7, 5, { cor, espalha: 0.15, v: 11 });
    riscos(c, q.x, q.z, a - 0.7, 5, { cor, espalha: 0.15, v: 11 });
  },
  // a lua cheia: o corte; a onda que segue adiante é um tiro (ver `desenharTiros`)
  espada(c, q, a, hex, cor) {
    c.fx.criar({ modo: RASTRO, x: q.x + Math.cos(a) * 0.5, z: q.z + Math.sin(a) * 0.5, raio: 2.4, ang: a, arco: 2.5, cor: hex, vida: 0.24, some: 0.5 });
    riscos(c, q.x, q.z, a, 9, { cor, espalha: 0.9, v: 9, longe: 1.2 });
  },
  // a machadada levanta o chão; os aros da rachadura vêm no evento `racha`
  machado(c, q, a) {
    const x = q.x + Math.cos(a) * 1.4;
    const z = q.z + Math.sin(a) * 1.4;
    lascas(c, x, z, 16, [0.5, 0.42, 0.4], 0.1, F.retalho, 5);
    fumaca(c, x, z, 14, undefined, 1.2, 0);
  },
  // a estocada atravessa: um risco só, comprido, e um aro na ponta
  lanca(c, q, a, hex, cor, e) {
    const ponta = Math.max(0, e.d) + 2.6;
    riscos(c, e.x + Math.cos(a) * 0.8, e.z + Math.sin(a) * 0.8, a, 14, { cor, espalha: 0.05, v: 14, longe: ponta - 0.6, tam: 0.17, alonga: 15 });
    c.fx.criar({ modo: ONDA, x: e.x + Math.cos(a) * ponta, z: e.z + Math.sin(a) * ponta, raio: 1.3, cor: hex, vida: 0.26 });
  },
  // a volta inteira, com riscos vindo de fora para dentro: é o que puxa
  foice(c, q, a, hex, cor) {
    c.fx.criar({ modo: RASTRO, x: q.x, z: q.z, raio: 3.2, ang: a + Math.PI, arco: 6.28, cor: hex, vida: 0.32, some: 0.5, segue: q });
    for (let i = 0; i < 12; i++) {
      const r = (i * Math.PI) / 6;
      riscos(c, q.x + Math.cos(r) * 3.4, q.z + Math.sin(r) * 3.4, r + Math.PI, 1, { cor, espalha: 0.05, v: 11, alonga: 12, vida: 0.3 });
    }
    c.fx.criar({ modo: ONDA, x: q.x, z: q.z, raio: 3.2, cor: hex, vida: 0.34 });
  },
  manopla(c, q, a, hex, cor) {
    riscos(c, q.x + Math.cos(a) * 0.6, q.z + Math.sin(a) * 0.6, a, 7, { cor, espalha: 0.35, v: 9, longe: 0.6 });
    c.fx.criar({ modo: ONDA, x: q.x + Math.cos(a) * 1.1, z: q.z + Math.sin(a) * 1.1, raio: 1.1, cor: hex, vida: 0.22 });
  },
  // a ventania: um aro de vento por volta, que anda com a pessoa
  bastao(c, q, a, hex, cor) {
    for (let k = 0; k < 4; k++)
      c.depois(k * 0.2, () => {
        c.fx.criar({ modo: RASTRO, x: q.x, z: q.z, raio: 2.3 + (k % 2) * 0.3, ang: a + k * 1.6, arco: 6.28, cor: hex, vida: 0.24, some: 0.5, segue: q });
        fumaca(c, q.x, q.z, 2, undefined, 1.4, 0);
        for (let i = 0; i < 4; i++) {
          const r = k + i * 1.57;
          riscos(c, q.x + Math.cos(r) * 1.9, q.z + Math.sin(r) * 1.9, r + 1.57, 1, { cor, espalha: 0.1, v: 9, alonga: 9 });
        }
      });
  },
  // a bola voa na ponta da corrente; o aro e as pedras vêm no evento `racha`
  mangual(c, q, a, hex, cor) {
    riscos(c, q.x, q.z, a, 12, { cor, espalha: 0.08, v: 13, longe: 2.4, tam: 0.18, alonga: 12 });
    fumaca(c, q.x + Math.cos(a) * 2.6, q.z + Math.sin(a) * 2.6, 10, undefined, 1, 0);
  },
  // o clarão de quem chama; a estrela é um tiro (ver `desenharTiros`)
  cajado(c, q, a, hex, cor) {
    brilho(c, q.x, q.z, cor, 2.6, 1.9);
    for (let i = 0; i < 6; i++) c.part.criar({ forma: F.risco, x: q.x + sorte(-0.3, 0.3), y: 1.7, z: q.z, vy: sorte(8, 13), tam: 0.13, alonga: 9, rot: Math.PI / 2, vida: 0.3, cor, add: 1, entra: 0 });
  },
  // dois aros de luz que se abrem até onde o brado fere
  cetro(c, q, a, hex, cor) {
    for (const k of [0, 0.1]) c.depois(k, () => c.fx.criar({ modo: ONDA, x: q.x, z: q.z, raio: 2.9 - k * 8, cor: k ? 0xfff0c0 : hex, vida: 0.38, segue: q }));
    brilho(c, q.x, q.z, [1, 0.88, 0.5], 3, 1.5);
    for (let i = 0; i < 10; i++) riscos(c, q.x, q.z, (i * Math.PI) / 5, 1, { cor, espalha: 0.05, v: 12, longe: 0.6, tam: 0.15, alonga: 9, vida: 0.3 });
  },
  mao(c, q, a, hex, cor) {
    const x = q.x + Math.cos(a) * 1.2;
    const z = q.z + Math.sin(a) * 1.2;
    c.part.criar({ forma: F.estrela, x, y: 0.7, z, tam: 1.9, cresce: 1.5, vida: 0.2, cor, add: 1, entra: 0 });
    c.fx.criar({ modo: ONDA, x, z, raio: 1.9, cor: hex, vida: 0.3 });
  },
};

// o do segundo especial, de nucleo/segundos.js. O arco e o bumerangue estão em `atirou`, e a guarda da espada, em `guardou`
const SEGUNDO = {
  // o troco: dois talhos que se abrem de quem aparou, num clarão
  espada(c, q, a, hex, cor) {
    for (const [k, s] of [[0, 1], [0.06, -1]])
      c.depois(k, () => c.fx.criar({ modo: RASTRO, x: q.x, z: q.z, raio: 2.9, ang: a + s * 0.3, arco: 2.6 * s, cor: hex, vida: 0.24, some: 0.5, segue: q }));
    riscos(c, q.x, q.z, a, 12, { cor: [1, 0.96, 0.8], espalha: 0.5, v: 12, longe: 1, tam: 0.15, alonga: 12 });
  },
  // oito lâminas que saem em estrela
  adaga(c, q, a, hex, cor) {
    for (let i = 0; i < 8; i++) riscos(c, q.x, q.z, a + (i * Math.PI) / 4, 2, { cor: i % 2 ? cor : [0.95, 0.97, 1], espalha: 0.03, v: 15, longe: 0.8, tam: 0.18, alonga: 9, vida: 0.34 });
    c.fx.criar({ modo: ONDA, x: q.x, z: q.z, raio: 3.4, cor: hex, vida: 0.3 });
  },
  // no fim do gesto ele já caiu; o aro e as pedras vêm no evento `racha`
  machado(c, q, a, hex) {
    fumaca(c, q.x, q.z, 12, undefined, 0.9, 0);
    c.fx.criar({ modo: RASTRO, x: q.x, z: q.z, raio: 1.8, ang: a, arco: 3, cor: hex, vida: 0.22, some: 0.4, segue: q });
  },
  // o vento de quem atira com o corpo todo; a lança é um tiro (ver `desenharTiros`)
  lanca(c, q, a, hex, cor) {
    riscos(c, q.x, q.z, a, 8, { cor, espalha: 0.08, v: 15, longe: 1.6, tam: 0.14, alonga: 14 });
    fumaca(c, q.x - Math.cos(a) * 0.5, q.z - Math.sin(a) * 0.5, 5, undefined, 0.3, 0);
  },
  // três aros que andam para a frente, cada um maior
  manopla(c, q, a, hex, cor) {
    for (const k of [0, 1, 2]) c.depois(k * 0.05, () => c.fx.criar({ modo: ONDA, x: q.x + Math.cos(a) * (1 + k * 0.9), z: q.z + Math.sin(a) * (1 + k * 0.9), raio: 1 + k * 0.5, cor: hex, vida: 0.3 }));
    riscos(c, q.x, q.z, a, 14, { cor, espalha: 0.85, v: 13, longe: 1.2, tam: 0.14, alonga: 10 });
    fumaca(c, q.x + Math.cos(a) * 1.6, q.z + Math.sin(a) * 1.6, 8, undefined, 1.1, 0);
  },
  // um corte só, de cima para baixo, e as gotas
  foice(c, q, a, hex) {
    const [x, z] = [q.x + Math.cos(a) * 1.5, q.z + Math.sin(a) * 1.5];
    riscos(c, x, z, a + Math.PI / 2, 5, { cor: [1, 0.9, 0.85], espalha: 0.06, v: 9, tam: 0.2, alonga: 14 });
    riscos(c, x, z, a - Math.PI / 2, 5, { cor: [1, 0.9, 0.85], espalha: 0.06, v: 9, tam: 0.2, alonga: 14 });
    lascas(c, x, z, 9, [0.85, 0.12, 0.2], 0.7, F.gota, 2.4);
    c.fx.criar({ modo: ONDA, x, z, raio: 1.2, cor: hex, vida: 0.24 });
  },
};

Object.assign(SEGUNDO, {
  // uma pancada reta, e tudo o que estava guardado sai pela ponta
  bastao(c, q, a, hex, cor) {
    const [x, z] = [q.x + Math.cos(a) * 1.8, q.z + Math.sin(a) * 1.8];
    riscos(c, q.x, q.z, a, 14, { cor, espalha: 0.12, v: 16, longe: 1.8, tam: 0.18, alonga: 13 });
    c.part.criar({ forma: F.estrela, x, y: 0.8, z, tam: 2.3, cresce: 1.6, vida: 0.22, cor, add: 1, entra: 0 });
    for (const r of [1, 1.9]) c.fx.criar({ modo: ONDA, x, z, raio: r, cor: hex, vida: 0.3 });
  },
  // a corrente esticada vem no evento `enlacou`
  mangual: (c, q, a, hex, cor) => riscos(c, q.x + Math.cos(a) * 1.4, q.z + Math.sin(a) * 1.4, a + Math.PI, 8, { cor, espalha: 0.3, v: 8, longe: 0.8 }),
  // o aro que afasta, e as runas que ficam girando em volta: a próxima magia sai em dobro
  cajado(c, q, a, hex, cor) {
    c.fx.criar({ modo: ONDA, x: q.x, z: q.z, raio: 2.4, cor: hex, vida: 0.32 });
    c.fx.criar({ modo: RODA, x: q.x, z: q.z, raio: 1.2, cor: 0xc9a2ff, vida: 1.6, segue: q });
    fumaca(c, q.x, q.z, 8, undefined, 1.2, 0);
    fagulhas(c, q.x, q.z, 16, [0.8, 0.64, 1], 0.4);
  },
  // o raio de luz que aponta quem é; a marca vem no evento `marcou`
  cetro(c, q, a, hex, cor) {
    riscos(c, q.x, q.z, a, 14, { cor: [1, 0.9, 0.55], espalha: 0.03, v: 15, longe: 3, tam: 0.15, alonga: 15 });
    brilho(c, q.x + Math.cos(a) * 0.7, q.z + Math.sin(a) * 0.7, cor, 1.8, 0.9);
  },
});

// o golpe que sai do dash: poucos riscos e um aro, cada estilo do seu jeito. O gesto é o do terceiro golpe
const DO_DASH = {
  mao: (c, q, a, hex, cor) => c.part.criar({ forma: F.estrela, x: q.x + Math.cos(a), y: 0.7, z: q.z + Math.sin(a), tam: 1.5, cresce: 1.2, vida: 0.18, cor, add: 1, entra: 0 }),
  adaga: (c, q, a, hex) => c.depois(0.1, () => c.fx.criar({ modo: RASTRO, x: q.x, z: q.z, raio: 1.6, ang: a, arco: -2, cor: hex, vida: 0.16, some: 0.4, segue: q })),
  machado: (c, q, a) => fumaca(c, q.x + Math.cos(a), q.z + Math.sin(a), 6, undefined, 0.8, 0),
  lanca: (c, q, a, hex, cor) => riscos(c, q.x + Math.cos(a), q.z + Math.sin(a), a, 6, { cor, espalha: 0.04, v: 14, longe: 2.6, tam: 0.16, alonga: 14 }),
  foice: (c, q, a, hex) => c.fx.criar({ modo: RASTRO, x: q.x, z: q.z, raio: 2.4, ang: a + Math.PI, arco: 6.28, cor: hex, vida: 0.26, some: 0.5, segue: q }),
  arco: (c, q, a) => fumaca(c, q.x, q.z, 4, undefined, 0.3, 0),
  bastao: (c, q, a) => fumaca(c, q.x - Math.cos(a) * 1.5, q.z - Math.sin(a) * 1.5, 7, undefined, 0.5, 0),
  mangual: (c, q, a, hex, cor) => riscos(c, q.x + Math.cos(a), q.z + Math.sin(a), a, 7, { cor, espalha: 0.1, v: 13, longe: 2.4, tam: 0.18, alonga: 11 }),
  varinha: (c, q, a, hex, cor) => brilho(c, q.x + Math.cos(a) * 0.7, q.z + Math.sin(a) * 0.7, cor, 1.5),
  cajado: (c, q, a, hex) => c.fx.criar({ modo: ONDA, x: q.x, z: q.z, raio: 2.3, cor: hex, vida: 0.3 }),
  cetro: (c, q, a, hex, cor) => c.part.criar({ forma: F.estrela, x: q.x + Math.cos(a) * 1.1, y: 0.9, z: q.z + Math.sin(a) * 1.1, tam: 1.7, cresce: 1.2, vida: 0.2, cor, add: 1, entra: 0 }),
};
const daOmbrada = (c, q, a, hex, cor) => riscos(c, q.x, q.z, a, 5, { cor, espalha: 0.25, v: 9, longe: 0.8, tam: 0.14, alonga: 10 });

function golpear(c, e) {
  const estilo = estiloDe(e.arma);
  const doDash = e.n === 5;
  const n = doDash ? 3 : Math.min(4, e.n ?? 1);
  const gesto = e.seg ? `${estilo}2` : estilo;
  const g = golpeDe(gesto, n);
  const q = c.gente.gesto(e.j, 'golpe', { n, golpeEstilo: gesto, esq: !!e.esq, dir: [Math.cos(e.a), Math.sin(e.a)] });
  const quem = q ?? { x: e.x, z: e.z };
  const forte = n >= 3;
  // o rastro sai quando a batida começa
  c.depois(g.ant, () => {
    if (g.arco) c.fx.criar(
      {
        modo: RASTRO,
        x: quem.x,
        z: quem.z,
        raio: g.raio,
        ang: e.a,
        arco: n === 3 && !doDash && FINAIS[estilo]?.arco >= Math.PI ? 6.28 : g.arco, // o terceiro que corta a volta inteira
        cor: n === 4 || doDash ? corDaArma(e.arma)[1] : 0xffd98a,
        vida: forte ? 0.3 : 0.22,
        some: 0.45,
        segue: q
      }
    );
    else if (estilo === 'lanca' || estilo === 'mao' || estilo === 'adaga' || estilo === 'manopla') {
      // estocada: riscos retos para a frente
      for (let i = -1; i <= 1; i++) {
        const d = g.raio * 0.75;
        const x = quem.x + Math.cos(e.a) * d - Math.sin(e.a) * i * 0.16;
        const z = quem.z + Math.sin(e.a) * d + Math.cos(e.a) * i * 0.16;
        c.part.criar(
          {
            forma: F.risco,
            x,
            y: 0.65,
            z,
            tam: 0.16 - Math.abs(i) * 0.05,
            alonga: 9,
            rot: c.anguloNaTela(Math.cos(e.a), 0, Math.sin(e.a)),
            vida: 0.16,
            cor: [1, 0.9, 0.62],
            add: 1,
            entra: 0
          }
        );
      }
    }
    c.luzTemp({ x: quem.x + Math.cos(e.a), z: quem.z + Math.sin(e.a), h: 0.8, r: 3, cor: [1, 0.85, 0.55], i: 0.7 }, 0.14);
    fumaca(c, quem.x, quem.z, forte ? 4 : 1, undefined, 0.2, 0);
    if (n === 4) {
      const [, hex, cor] = corDaArma(e.arma);
      ((e.seg && SEGUNDO[estilo]) || (ESPECIAL[estilo] ?? ESPECIAL.mao))(c, quem, e.a, hex, cor, e);
    } else if (doDash) {
      const [, hex, cor] = corDaArma(e.arma);
      daOmbrada(c, quem, e.a, hex, cor);
      DO_DASH[estilo]?.(c, quem, e.a, hex, cor);
    } else if (forte) {
      c.fx.criar(
        {
          modo: ONDA,
          x: quem.x + Math.cos(e.a) * 1.2,
          z: quem.z + Math.sin(e.a) * 1.2,
          raio: 1.5,
          cor: 0xffe9c0,
          vida: 0.28
        }
      );
    }
    // cada golpe empurra a tela um pouco para onde ele vai; o terceiro e o pesado também tremem
    if (e.j === c.eu)
      c.impacto({
        treme: [0, 0.02, 0.07, 0.17][n - 1],
        dir: [Math.cos(e.a), Math.sin(e.a)],
        tranco: [0.06, 0.07, 0.13, 0.22][n - 1],
        separa: [0, 0, 0.2, 0.5][n - 1],
      });
  });
}

function acertar(c, e) {
  const b = c.bichos.get(e.b);
  const q = corpoDe(c, e.j);
  let dx = q ? e.x - q.x : 0.7;
  let dz = q ? e.z - q.z : 0.3;
  const d = Math.hypot(dx, dz) || 1;
  dx /= d;
  dz /= d;
  const forte = !!e.forte;
  if (b) {
    b.pisca = 0.16;
    b.dor = DOR;
    const f = forte ? 9 : 5;
    b.kx = dx * f;
    b.kz = dz * f;
  }
  if (e.j === c.eu) {
    c.impacto({
      treme: forte ? 0.2 : 0.09,
      dir: [dx, dz],
      tranco: forte ? 0.24 : 0.12,
      separa: forte ? 0.7 : 0.25,
      clarao: forte ? 0.12 : 0.06,
      pausa: forte ? 0.1 : 0.06,
    });
  }
  const x = e.x - dx * 0.3;
  const z = e.z - dz * 0.3;
  const part = c.part;
  part.criar({ forma: F.estrela, x, y: 0.7, z, tam: forte ? 1.6 : 1.2, cresce: -0.5, vida: 0.16, cor: [1, 0.96, 0.85], add: 1, entra: 0 });
  part.criar({ forma: F.aro, x, y: 0.7, z, tam: 0.4, cresce: 4, vida: 0.2, cor: [1, 0.8, 0.5], add: 1, entra: 0 });
  part.varias(forte ? 16 : 10, () => {
    const a = Math.atan2(dz, dx) + sorte(-1.2, 1.2);
    const v = sorte(3, 9);
    const sobe = sorte(0.5, 5);
    return {
      forma: F.risco,
      x,
      y: 0.7,
      z,
      vx: Math.cos(a) * v,
      vz: Math.sin(a) * v,
      vy: sobe,
      g: 9,
      atrito: 4,
      tam: sorte(0.07, 0.13),
      alonga: 4.5,
      rot: c.anguloNaTela(Math.cos(a) * v, sobe, Math.sin(a) * v),
      vida: sorte(0.16, 0.34),
      cor: [1, sorte(0.7, 0.95), 0.45],
      add: 1,
      entra: 0
    };
  });
  part.varias(
    forte ? 6 : 3,
    () => (
      {
        forma: F.algodao,
        x,
        y: 0.7,
        z,
        vx: dx * sorte(1, 4) + sorte(-1, 1),
        vz: dz * sorte(1, 4) + sorte(-1, 1),
        vy: sorte(2, 4.5),
        g: 11,
        atrito: 1,
        tam: sorte(0.16, 0.3),
        giro: sorte(-6, 6),
        vida: sorte(0.7, 1.3),
        chao: true
      }
    )
  );
  if (e.n) numero(c, e.n, x, z, forte);
}

function abater(c, e) {
  const part = c.part;
  c.impacto({ treme: e.virou ? 0.2 : 0.1 });
  brilho(c, e.x, e.z, [1, 0.8, 0.95], 2.4);
  part.criar({ forma: F.aro, x: e.x, y: 0.6, z: e.z, tam: 0.6, cresce: 4, a: 0.7, vida: 0.26, cor: [1, 0.9, 0.85], add: 1, entra: 0 });
  const grande = (BICHOS[e.tipo]?.raio ?? 0.35) > 0.4 ? 1.4 : 1;
  // o corpo tomba antes de se desfazer: os retalhos e o algodão só saltam quando ele murcha
  const espera = c.bichos.morrer(e.b) ? 0.3 : 0;
  c.depois(espera, () => estourar(c, e, grande));
}
function estourar(c, e, grande) {
  const part = c.part;
  if (e.virou)
    part.varias(26 * grande, (i) => {
      const a = sorte(0, 6.283);
      const v = sorte(1.2, 5.5);
      return {
        forma: F.retalho,
        x: e.x,
        y: 0.7,
        z: e.z,
        vx: Math.cos(a) * v,
        vz: Math.sin(a) * v,
        vy: sorte(2.5, 7),
        g: 13,
        atrito: 0.7,
        tam: sorte(0.25, 0.55),
        rot: sorte(0, 6),
        giro: sorte(-9, 9),
        cor: PANOS[i % 4],
        vida: sorte(2, 3.4),
        chao: true,
        entra: 0
      };
    });
  part.varias(20 * grande, () => {
    const a = sorte(0, 6.283);
    const v = sorte(0.5, 4);
    return {
      forma: F.algodao,
      x: e.x,
      y: 0.7,
      z: e.z,
      vx: Math.cos(a) * v,
      vz: Math.sin(a) * v,
      vy: sorte(1.5, 5),
      g: 6,
      atrito: 1.8,
      tam: sorte(0.25, 0.6) * grande,
      rot: sorte(0, 6),
      giro: sorte(-4, 4),
      vida: sorte(1.2, 2.4),
      cor: ALGODAO,
      chao: true,
      entra: 0
    };
  });
  if (e.virou) c.fx.criar({ modo: ONDA, x: e.x, z: e.z, raio: 2.2 * grande, cor: 0xff5a78, vida: 0.4 });
}

// ---- o dash: o pé empurra o chão para trás, a cambalhota deixa um risco de poeira e a freada levanta mais um tanto
const PO = [0.95, 0.88, 0.77];
const PO_ESCURO = [0.74, 0.62, 0.5];
// um leque de poeira no chão, saindo de (x, z) para o ângulo `a`
function leque(c, x, z, a, n, { abre = 0.7, v = [1.5, 5], tam = [0.3, 0.65], vida = [0.3, 0.6], sobe = 1.2 }) {
  if (c.terreno?.naAgua(x, z)) return espirrar(c, x, z, n, 3);
  c.part.varias(n, () => {
    const vai = a + sorte(-abre, abre);
    const f = sorte(...v);
    return {
      forma: F.fumaca,
      x: x + sorte(-0.2, 0.2),
      y: sorte(0.02, 0.25),
      z: z + sorte(-0.15, 0.15),
      vx: Math.cos(vai) * f,
      vz: Math.sin(vai) * f,
      vy: sorte(0.1, sobe),
      atrito: 5,
      tam: sorte(...tam),
      cresce: 1.3,
      cor: Math.random() < 0.3 ? PO_ESCURO : PO,
      a: 0.9,
      vida: sorte(...vida),
      rot: sorte(0, 6),
      entra: 0,
    };
  });
}
function disparar(c, e) {
  const dx = Math.cos(e.a);
  const dz = Math.sin(e.a);
  const q = c.gente.gesto(e.j, 'dash', { dir: [dx, dz] });
  const rot = c.anguloNaTela(dx, 0, dz);
  const naAgua = !!c.terreno?.naAgua(e.x, e.z);
  const aceso = c.avesso(e.x, e.z) ? 0.4 : 1; // no escuro o anel não pode brilhar mais que quem corre
  // o arranque: dois jatos para trás, um de cada lado do pé, e o que estava no chão voa junto
  for (const lado of [-0.45, 0.45]) leque(c, e.x, e.z, e.a + Math.PI + lado, 7, { abre: 0.35 });
  if (!naAgua) lascas(c, e.x, e.z, 5, [0.42, 0.5, 0.24], 0.1, F.folha, 2.6);
  c.fx.criar({ modo: ONDA, x: e.x, z: e.z, raio: 1.5, cor: naAgua ? 0xd8f6ff : 0xfff0d2, vida: 0.26, a: 0.7 * aceso });
  // o rastro sai ao longo do caminho, onde o boneco estiver: riscos de vento e uma trilha baixa de poeira
  for (let i = 0; i < 9; i++)
    c.depois(i * 0.028, () => {
      const o = q ?? e;
      const lado = sorte(-0.5, 0.5);
      if (i < 7)
        c.part.criar({
          forma: F.risco,
          x: o.x - dx * 0.7 - dz * lado,
          y: sorte(0.2, 1.3),
          z: o.z - dz * 0.7 + dx * lado,
          vx: dx * 4,
          vz: dz * 4,
          tam: sorte(0.07, 0.13),
          alonga: sorte(12, 20),
          rot,
          vida: sorte(0.12, 0.22),
          cor: [1, 0.96, 0.86],
          add: 1,
          entra: 0,
        });
      leque(c, o.x - dx * 0.3, o.z - dz * 0.3, e.a + Math.PI, 1, { abre: 0.9, v: [0.3, 1.2], tam: [0.24, 0.42], vida: [0.25, 0.5], sobe: 0.6 });
    });
  // a freada: o pé crava e a poeira continua para a frente
  c.depois(POUSO, () => {
    if (!q || q.anim !== 'dash') return;
    for (const lado of [-0.75, 0.75])
      leque(c, q.x + dx * 0.45, q.z + dz * 0.45, e.a + lado, 4, { abre: 0.35, v: [3, 6.5], tam: [0.2, 0.42], vida: [0.22, 0.42], sobe: 0.7 });
    c.fx.criar({ modo: ONDA, x: q.x, z: q.z, raio: 0.95, cor: naAgua ? 0xd8f6ff : 0xfff0d2, vida: 0.2, a: 0.45 * aceso });
    if (e.j === c.eu) c.impacto({ treme: 0.05, dir: [dx, dz], tranco: 0.16 });
  });
  if (e.j !== c.eu) return;
  c.impacto({ treme: 0.05, dir: [dx, dz], tranco: 0.34, separa: 0.12 });
  c.vel.x = dx * 0.85;
  c.vel.z = dz * 0.85;
}
// correu até não poder mais: gotas de suor
function suar(c, e) {
  lascas(c, e.x, e.z, 7, [0.75, 0.92, 1], 1.5, F.gota, 1.7);
}

const ESTOURO = { poteFogo: [0xff9a2e, [1, 0.6, 0.2]], bombaEsporo: [0x5aa9e6, [0.42, 0.72, 0.95]], rede: [0xe2cfae, [0.86, 0.78, 0.62]], novelo: [0xff5a6a, [1, 0.4, 0.45]], brasa: [0xff8a2e, [1, 0.55, 0.2]], virote: [0xffc46a, [1, 0.77, 0.42]] };
const MAGIA_COR = { agulha: [0x25e6c0, [0.25, 1, 0.82]], novelo: [0xff5a6a, [1, 0.35, 0.42]], remendo: [0xffd36b, [1, 0.83, 0.42]], brasa: [0xff8a2e, [1, 0.55, 0.2]], geada: [0xbfe9ff, [0.7, 0.92, 1]], raio: [0xffe066, [1, 0.9, 0.45]] };

// da ponta da varinha: um estalo de luz no tiro comum, e um clarão maior no especial
function atirarVarinha(c, e) {
  const dir = [Math.cos(e.a), Math.sin(e.a)];
  const q = c.gente.gesto(e.j, 'golpe', { n: 1, golpeEstilo: e.seg ? 'varinha2' : 'varinha', esq: !!e.esq, dir });
  const [, hex, cor] = corDaArma(e.esq ? q?.esquerda : q?.mao);
  const [x, z] = [e.x + dir[0] * 0.7, e.z + dir[1] * 0.7];
  brilho(c, x, z, cor, e.forte ? 2.6 : 1.1, 0.9);
  fagulhas(c, x, z, e.forte ? 12 : 3, cor, 0.9);
  if (!e.forte) return;
  c.fx.criar({ modo: ONDA, x, z, raio: 1.3, cor: hex, vida: 0.28 });
  if (e.j === c.eu) c.impacto({ treme: 0.07, dir: [-dir[0], -dir[1]], tranco: 0.14 });
}
// a chuva de flechas sobe; a ciranda abre um aro onde o bumerangue vai girar
function atirarSegundo(c, e) {
  if (e.m === 'varinha') return atirarVarinha(c, e);
  const gira = e.m === 'bumerangue';
  const q = c.gente.gesto(e.j, 'golpe', { n: 1, golpeEstilo: gira ? 'bumerangue2' : 'arco2', dir: [Math.cos(e.a), Math.sin(e.a)] });
  const [, hex, cor] = corDaArma(q?.mao);
  if (gira) c.fx.criar({ modo: ONDA, x: e.x, z: e.z, raio: 2.2, cor: hex, vida: 0.34, segue: q });
  else {
    brilho(c, e.x, e.z, cor, 2, 1.2);
    for (let i = 0; i < 5; i++) c.part.criar({ forma: F.risco, x: e.x + sorte(-0.25, 0.25), y: 1.2, z: e.z, vy: sorte(13, 18), tam: 0.13, alonga: 11, rot: Math.PI / 2, vida: 0.34, cor: [1, 0.92, 0.7], add: 1, entra: 0 });
  }
  if (e.j === c.eu) c.impacto({ treme: 0.06, tranco: 0.1, dir: [Math.cos(e.a), Math.sin(e.a)] });
}

export const REACOES = {
  golpe: golpear,
  atirou(c, e) {
    if (e.seg) return atirarSegundo(c, e);
    if (e.m === 'varinha') return atirarVarinha(c, e);
    c.gente.gesto(e.j, 'golpe', { n: 1, golpeEstilo: e.m ?? 'arco', esq: !!e.esq, dir: [Math.cos(e.a), Math.sin(e.a)] });
    if (!e.forte) return;
    // a flecha que atravessa sai num clarão, com o vento atrás dela
    brilho(c, e.x, e.z, [1, 0.8, 0.45], 2);
    riscos(c, e.x, e.z, e.a, 14, { cor: [1, 0.85, 0.5], espalha: 0.06, v: 16, longe: 2.6, tam: 0.14, alonga: 16 });
    c.fx.criar({ modo: ONDA, x: e.x + Math.cos(e.a), z: e.z + Math.sin(e.a), raio: 1.5, cor: 0xffd98a, vida: 0.28 });
    if (e.j === c.eu) c.impacto({ treme: 0.1, dir: [-Math.cos(e.a), -Math.sin(e.a)], tranco: 0.2 });
  },
  apanhou(c, e) {
    c.gente.gesto(e.j, 'usar');
    fagulhas(c, e.x, e.z, 4, [1, 0.9, 0.62], 0.3);
  },
  // três ondas de som que abrem até onde ela se ouve
  tocou(c, e) {
    c.gente.gesto(e.j, 'magia', { dir: [0.3, 1] });
    for (const k of [0, 0.14, 0.28]) c.depois(k, () => c.fx.criar({ modo: ONDA, x: e.x, z: e.z, raio: e.r * (0.5 + k * 1.8), cor: 0xffd9c0, vida: 0.55 }));
    if (e.j === c.eu) c.impacto({ treme: 0.06 });
  },
  enredou(c, e) {
    const b = c.bichos.get(e.b);
    if (b) b.redeAte = c.t + e.s;
    lascas(c, e.x, e.z, 6, [0.86, 0.78, 0.62], 0.7, F.retalho, 2);
  },
  escapouRede(c, e) {
    lascas(c, e.x, e.z, 10, [0.86, 0.78, 0.62], 0.7, F.retalho, 3);
  },
  ganhouForca(c, e) {
    const q = c.gente.gesto(e.j, 'usar');
    if (q) q.forca = e.s;
    brilho(c, e.x, e.z, [1, 0.76, 0.26], 2.8);
    fagulhas(c, e.x, e.z, 18, [1, 0.8, 0.35], 0.4);
  },
  passouForca(c, e) {
    const q = c.gente.corpos.get(e.j);
    if (q) q.forca = 0;
    fumaca(c, e.x, e.z, 4, [0.95, 0.85, 0.6], 0.3, 0.3);
  },
  racha(c, e) {
    const hex = corDaArma(c.gente.corpos.get(e.j)?.mao)[1];
    for (const [k, r] of [[0, e.r * 0.7], [0.08, e.r]]) c.depois(k, () => c.fx.criar({ modo: ONDA, x: e.x, z: e.z, raio: r, cor: hex, vida: 0.4 }));
    // pedrinhas pulam em toda a volta, até onde a rachadura pega
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4 + sorte(-0.2, 0.2);
      lascas(c, e.x + Math.cos(a) * e.r * 0.75, e.z + Math.sin(a) * e.r * 0.75, 2, [0.5, 0.42, 0.4], 0.1, F.retalho, 2);
    }
  },
  sangrou(c, e) {
    lascas(c, e.x, e.z, 4, [0.85, 0.12, 0.2], 0.7, F.gota, 1.6);
    numero(c, e.n, e.x, e.z, false, [1, 0.4, 0.45]);
  },
  // a queimadura, em laranja
  chamuscou(c, e) {
    numero(c, e.n, e.x, e.z, false, [1, 0.6, 0.2]);
  },
  brilhou(c, e) {
    c.luzTemp({ x: e.x, z: e.z, h: 0.5, r: e.r * 1.9, cor: [0.45, 0.88, 1], i: 1.1 }, e.s);
    c.fx.criar({ modo: ONDA, x: e.x, z: e.z, raio: e.r, cor: 0x7df0ff, vida: 0.5 });
    fagulhas(c, e.x, e.z, 16, [0.55, 0.94, 1], 0.2);
  },
  rolou(c, e) {
    disparar(c, e);
  },
  // a guarda do Contra-ataque: um anel em volta dos pés enquanto ela dura
  guardou(c, e) {
    const q = c.gente.gesto(e.j, 'golpe', { n: 1, golpeEstilo: 'guarda2', dir: [Math.cos(e.a), Math.sin(e.a)] });
    c.fx.criar({ modo: MIRA, x: e.x, z: e.z, raio: 1.1, cor: 0xbff3ff, vida: e.s, some: 0.15, segue: q });
    brilho(c, e.x, e.z, [0.75, 0.95, 1], 1.8);
  },
  aparou(c, e) {
    const [x, z] = [e.x + Math.cos(e.a) * 0.7, e.z + Math.sin(e.a) * 0.7];
    c.part.criar({ forma: F.estrela, x, y: 0.8, z, tam: 2.4, cresce: 1.4, vida: 0.22, cor: [0.85, 0.97, 1], add: 1, entra: 0 });
    fagulhas(c, x, z, 12, [1, 0.9, 0.6], 0.8);
    if (e.j === c.eu) c.impacto({ treme: 0.12, pausa: 0.07, dir: [-Math.cos(e.a), -Math.sin(e.a)], tranco: 0.14 });
  },
  // o golpe que o escudo segurou
  escudou(c, e) {
    const [x, z] = [e.x + Math.cos(e.a) * 0.6, e.z + Math.sin(e.a) * 0.6];
    c.part.criar({ forma: F.estrela, x, y: 0.7, z, tam: 1.3, cresce: 1.2, vida: 0.18, cor: [1, 0.93, 0.7], add: 1, entra: 0 });
    fagulhas(c, x, z, 7, [1, 0.88, 0.55], 0.7);
    if (e.j === c.eu) c.impacto({ treme: 0.05, dir: [-Math.cos(e.a), -Math.sin(e.a)], tranco: 0.08 });
  },
  // cada leva da chuva de flechas batendo no chão
  choveu(c, e) {
    for (let i = 0; i < 7; i++) {
      const [r, d] = [sorte(0, 6.28), Math.sqrt(Math.random()) * e.r];
      const [x, z] = [e.x + Math.cos(r) * d, e.z + Math.sin(r) * d];
      c.part.criar({ forma: F.risco, x, y: 2.6, z, vy: -17, tam: 0.14, alonga: 8, rot: Math.PI / 2, vida: 0.15, cor: [1, 0.93, 0.72], add: 1, entra: 0 });
      c.depois(0.13, () => lascas(c, x, z, 1, [0.6, 0.5, 0.42], 0.1, F.retalho, 1.4));
    }
    c.fx.criar({ modo: ONDA, x: e.x, z: e.z, raio: e.r, cor: 0xffe9c0, vida: 0.24, a: 0.6 });
  },
  // a bola do mangual gira por cima da cabeça antes do primeiro golpe
  embalou(c, e) {
    const q = c.gente.gesto(e.j, 'golpe', { n: 1, golpeEstilo: 'mangual0', esq: !!e.esq, dir: [Math.cos(e.a), Math.sin(e.a)] });
    c.fx.criar({ modo: RASTRO, x: e.x, z: e.z, raio: 1.3, ang: e.a + 2, arco: 5.4, cor: 0xffd98a, vida: e.s, some: 0.5, segue: q });
  },
  // os acertos seguidos do bastão: mais fagulhas a cada um, e um aro quando a conta enche
  sequencia(c, e) {
    const q = corpoDe(c, e.j);
    if (!q) return;
    const cor = [1, 0.9 - e.n * 0.07, 0.35];
    fagulhas(c, q.x, q.z, 2 + e.n * 2, cor, 0.9);
    if (!e.cheia) return;
    brilho(c, q.x, q.z, cor, 2.4, 0.9);
    c.fx.criar({ modo: ONDA, x: q.x, z: q.z, raio: 1.3, cor: 0xffb84a, vida: 0.34, segue: q });
  },
  caiuEstrela(c, e) {
    const [, hex, cor] = corDaArma(c.gente.corpos.get(e.j)?.mao);
    for (const [k, r] of [[0, e.r * 0.6], [0.06, e.r]]) c.depois(k, () => c.fx.criar({ modo: ONDA, x: e.x, z: e.z, raio: r, cor: hex, vida: 0.4 }));
    c.part.criar({ forma: F.estrela, x: e.x, y: 0.6, z: e.z, tam: 3, cresce: 1.4, vida: 0.26, cor, add: 1, entra: 0 });
    brilho(c, e.x, e.z, cor, 3.6);
    fagulhas(c, e.x, e.z, 20, cor, 0.3);
    fumaca(c, e.x, e.z, 8, undefined, e.r * 0.6, 0);
    c.luzTemp({ x: e.x, z: e.z, h: 0.8, r: 5, cor, i: 1 }, 0.3);
    if (e.j === c.eu) c.impacto({ treme: 0.14, pausa: 0.05 });
  },
  // a corrente, elo por elo, da mão até quem ela pegou
  enlacou(c, e) {
    const [dx, dz] = [e.x2 - e.x, e.z2 - e.z];
    const d = Math.hypot(dx, dz) || 1;
    const rot = c.anguloNaTela(dx, 0, dz);
    const n = Math.max(3, Math.round(d / 0.28));
    for (let i = 1; i <= n; i++)
      c.part.criar({ forma: F.risco, x: e.x + (dx * i) / n, y: 0.8, z: e.z + (dz * i) / n, vx: (-dx / d) * 5, vz: (-dz / d) * 5, atrito: 3, tam: 0.13, alonga: 2.2, rot, vida: 0.34, cor: i % 2 ? [0.95, 0.9, 0.75] : [0.6, 0.6, 0.66], entra: 0 });
    c.fx.criar({ modo: ONDA, x: e.x2, z: e.z2, raio: 1, cor: 0xffe9c0, vida: 0.26 });
  },
  // a Sentença: um alvo no chão que anda com ele enquanto dura
  marcou(c, e) {
    const b = c.bichos.get(e.b) ?? c.viajantes.corpo(e.b) ?? null;
    c.fx.criar({ modo: MIRA, x: e.x, z: e.z, raio: 1, cor: 0xffc23a, vida: e.s, some: 0.1, segue: b, chave: e.b });
    c.part.criar({ forma: F.aro, x: e.x, y: 1, z: e.z, tam: 3, cresce: -0.8, vida: 0.3, cor: [1, 0.78, 0.3], add: 1 });
  },
  // a força do cetro: quem a ganhou solta fagulhas douradas enquanto ela dura
  abencoou(c, e) {
    for (const id of e.quem) {
      const q = c.viajantes.corpo(id) ?? corpoDe(c, id);
      if (!q) continue;
      q.forca = Math.max(q.forca ?? 0, e.s);
      brilho(c, q.x, q.z, [1, 0.82, 0.36], 2);
      fagulhas(c, q.x, q.z, 8, [1, 0.84, 0.4], 0.4);
    }
  },
  trocouEspecial(c, e) {
    const q = corpoDe(c, e.j);
    if (q) brilho(c, q.x, q.z, corDaArma(e.i)[2], 1.6);
  },
  // desviou na hora: um aro claro onde estava, e o corpo brilha
  esquivou(c, e) {
    const q = corpoDe(c, e.j);
    c.fx.criar({ modo: ONDA, x: e.x, z: e.z, raio: 1.9, cor: 0xbff3ff, vida: 0.36 });
    if (e.j !== c.eu) return;
    brilho(c, q?.x ?? e.x, q?.z ?? e.z, [0.75, 0.95, 1], 2.4);
    c.impacto({ treme: 0.04, separa: 0.35 });
  },
  revidou(c, e) {
    const [x, z] = [e.x + Math.cos(e.a) * 1.1, e.z + Math.sin(e.a) * 1.1];
    c.part.criar({ forma: F.estrela, x, y: 0.8, z, tam: 2.2, cresce: 1.4, vida: 0.22, cor: [1, 0.86, 0.4], add: 1, entra: 0 });
    c.fx.criar({ modo: ONDA, x, z, raio: 1.7, cor: 0xffd36b, vida: 0.3 });
  },
  exausto: suar,
  magia(c, e) {
    const [hex, cor] = MAGIA_COR[e.m] ?? MAGIA_COR.agulha;
    const q = c.gente.gesto(e.j, 'magia', { dir: [Math.cos(e.a ?? 0), Math.sin(e.a ?? 0)] });
    c.fx.criar({ modo: RODA, x: e.x, z: e.z, raio: 1.5, cor: hex, vida: 0.75, segue: q });
    c.luzTemp({ x: e.x, z: e.z, h: 0.5, r: 4.2, cor, i: 0.6 }, 0.7);
    if (e.j === c.eu) c.impacto({ treme: 0.09, separa: 0.3 });
  },
  carregou(c, e) {
    c.part.criar({ forma: F.aro, x: e.x, y: 0.6, z: e.z, tam: 3, cresce: -0.8, vida: 0.25, cor: [1, 0.8, 0.4], add: 1 });
  },
  // o efeito do encantamento: o tremor abre um anel no chão; os outros, um clarão na cor dele
  encantou(c, e) {
    const { cor } = ENCANTOS[e.e];
    brilho(c, e.x, e.z, cor, e.r ? e.r * 2 : 2.2);
    fagulhas(c, e.x, e.z, 12, cor);
    if (!e.r) return;
    c.fx.criar({ modo: ONDA, x: e.x, z: e.z, raio: e.r, cor: hexDe(cor), vida: 0.45 });
    fumaca(c, e.x, e.z, 10, undefined, e.r * 0.6, 0);
    if (e.j === c.eu) c.impacto({ treme: 0.16 });
  },
  imbuiu(c, e) {
    const { cor } = ENCANTOS[e.e];
    c.gente.gesto(e.j, 'usar');
    brilho(c, e.x, e.z, cor, 3.4);
    fagulhas(c, e.x, e.z, 26, cor, 0.9);
    c.fx.criar({ modo: ONDA, x: e.x, z: e.z, raio: 1.8, cor: hexDe(cor), vida: 0.5 });
  },
  subiuArma(c, e) {
    c.gente.gesto(e.j, 'usar');
    brilho(c, e.x, e.z, [1, 0.8, 0.4], 2.6);
    fagulhas(c, e.x, e.z, 18, [1, 0.8, 0.4], 0.9);
  },
  ganhouAtributo(c, e) {
    const { cor } = ATRIBUTOS[e.a];
    brilho(c, e.x, e.z, cor, 3.2);
    fagulhas(c, e.x, e.z, 22, cor, 0.9);
    c.fx.criar({ modo: ONDA, x: e.x, z: e.z, raio: 1.6, cor: hexDe(cor), vida: 0.45 });
  },
  consertouArma(c, e) {
    c.gente.gesto(e.j, 'usar');
    fagulhas(c, e.x, e.z, 12, [1, 0.8, 0.4], 0.9);
  },
  armaGasta(c, e) {
    lascas(c, e.x, e.z, 8, [0.75, 0.78, 0.82], 0.9);
  },
  // a pessoa brilha em azul quando já dá para subir de nível; subir abre também uma onda no chão
  podeSubir(c, e) {
    brilho(c, e.x, e.z, [0.4, 0.85, 1], 2.8);
    fagulhas(c, e.x, e.z, 22, [0.5, 0.9, 1], 0.5);
  },
  evoluiu(c, e) {
    brilho(c, e.x, e.z, [0.4, 0.85, 1], 3.6);
    fagulhas(c, e.x, e.z, 30, [0.75, 0.95, 1], 0.7);
    c.fx.criar({ modo: ONDA, x: e.x, z: e.z, raio: 2, cor: 0x5fd3f0, vida: 0.5 });
  },
  curou(c, e) {
    brilho(c, e.x, e.z, [0.5, 1, 0.7], 2.6);
    fagulhas(c, e.x, e.z, 18, [0.6, 1, 0.75], 0.3);
  },
  acertou(c, e) {
    acertar(c, e);
    c.viajantes.apanhou(e.b);
  },
  brandiu: REACOES_DE_VIAJANTE.brandiu,
  catou: REACOES_DE_VIAJANTE.catou,
  trabalhou: REACOES_DE_VIAJANTE.catou,
  forjou: REACOES_DE_VIAJANTE.catou,
  estourouFeitico: REACOES_DE_VIAJANTE.estourou,
  caiuViajante: REACOES_DE_VIAJANTE.caiu,
  ...REACOES_DE_VAMPIRO,
  ...REACOES_DE_ELEMENTO,
  ...REACOES_DE_PONTINHO,
  abateu: abater,
  interrompido(c, e) {
    const b = c.bichos.get(e.b);
    if (b) {
      b.tonto = 0.7;
      b.preparo = 0;
    }
    brilho(c, e.x, e.z, [1, 0.9, 0.5], 1.6);
    lascas(c, e.x, e.z, 8, [1, 0.88, 0.4], 0.9, F.estrela);
  },
  prepara() {},
  avisa(c, e) {
    if (e.v) return REACOES_DE_VIAJANTE.avisa(c, e);
    const b = c.bichos.get(e.b);
    if (!b?.b) return;
    b.preparoDe = e.em || 0.6;
    b.gesto = e.g ?? null;
    // o chão por onde ele vai correr
    if (e.faixa) {
      const [a, longe] = e.faixa;
      const raio = longe / 2 + 0.3;
      c.fx.criar({ modo: FAIXA, x: e.x + Math.cos(a) * (longe / 2), z: e.z + Math.sin(a) * (longe / 2), raio, larga: 0.75, ang: a, arco: Math.max(2, Math.round(longe * 0.9)), cor: 0xff3550, vida: e.em || 0.6, some: 0.12 });
      return;
    }
    // o que vai cair num lugar marcado: um círculo para cada
    if (e.marcas) {
      e.marcas.forEach(([x, z, raio], k) => c.fx.criar({ modo: AVISO, x, z, raio, arco: 6.29, cor: 0xff3550, vida: e.em + (e.cai ?? 0), some: 0.12, chave: `${e.b}_${k}` }));
      return;
    }
    const f = BICHOS[b.b.tipo]?.[BICHOS[b.b.tipo].diurno && !b.b.virou ? 'dia' : 'avesso'] ?? {};
    const area = f.golpe === 'area' && !e.r;
    const raio = area ? (f.alcance ?? 2.2) : f.golpe === 'cuspe' ? 1.6 : Math.min(3, (e.r ?? f.alcance ?? 1.6) + 0.5);
    c.fx.criar(
      {
        modo: AVISO,
        x: b.x,
        z: b.z,
        raio,
        ang: b.b.a ?? 0,
        arco: area ? 6.29 : 1.15,
        cor: 0xff3550,
        vida: e.em || 0.6,
        some: 0.12,
        chave: e.b
      }
    );
  },
  // o golem da natureza
  golemBateu(c, e) {
    const b = c.bichos.get(e.b);
    if (b) b.bote = b.boteDe = 0.34;
    const [x, z] = [e.x + Math.cos(e.a) * 1.3, e.z + Math.sin(e.a) * 1.3];
    fumaca(c, x, z, 8, [0.72, 0.7, 0.6], 0.6, 0);
    lascas(c, x, z, 6, [0.6, 0.6, 0.56], 0.3);
    c.fx.criar({ modo: ONDA, x, z, raio: 1.3, cor: 0xd8e6a0, vida: 0.3 });
  },
  golemAcordou(c, e) {
    const b = c.bichos.get(e.b);
    if (b) b.nasce = 0.45;
    fumaca(c, e.x, e.z, 14, [0.72, 0.7, 0.6], 0.8, 0);
    lascas(c, e.x, e.z, 14, [0.5, 0.68, 0.32], 1.2, F.folha, 3);
    brilho(c, e.x, e.z, [0.75, 1, 0.5], 3.4);
  },
  golemCaiu(c, e) {
    const espera = c.bichos.morrer(e.b) ? 0.3 : 0;
    c.impacto({ treme: 0.18 });
    c.depois(espera, () => {
      lascas(c, e.x, e.z, 26, [0.6, 0.6, 0.62], 0.9);
      lascas(c, e.x, e.z, 16, [0.5, 0.68, 0.32], 1.4, F.folha, 4);
      lascas(c, e.x, e.z, 8, ALGODAO, 0.8, F.algodao, 3);
      fumaca(c, e.x, e.z, 16, [0.72, 0.7, 0.66], 1, 0);
    });
  },
  golemBravo(c, e) {
    c.fx.criar({ modo: ONDA, x: e.x, z: e.z, raio: 2.4, cor: 0xff5a3c, vida: 0.5 });
  },
  consertou(c, e) {
    c.gente.gesto(e.j, 'usar');
    lascas(c, e.x, e.z, 6, [0.6, 0.6, 0.62], 0.9);
    lascas(c, e.x, e.z, 6, [0.5, 0.68, 0.32], 1.2, F.folha, 2);
    brilho(c, e.x, e.z, [0.7, 1, 0.55], 2.4);
  },
  mordeu(c, e) {
    const b = c.bichos.get(e.b);
    if (b) b.bote = b.boteDe = 0.25;
  },
  // um bicho pegou outro: só tufos de algodão e pelo, nada de sangue
  cacou(c, e) {
    const b = c.bichos.get(e.b);
    if (b) b.bote = b.boteDe = 0.3;
    lascas(c, e.x, e.z, 9, ALGODAO, 0.4, F.algodao, 2);
    fumaca(c, e.x, e.z, 5, undefined, 0.3, 0);
  },
  escapou(c, e) {
    fumaca(c, e.x, e.z, 7, undefined, 0.4, 0);
  },
  entocou(c, e) {
    fumaca(c, e.x, e.z, 5, [0.62, 0.48, 0.36], 0.25, 0);
  },
  // o cogumelinho larga o disfarce
  brotou(c, e) {
    const b = c.bichos.get(e.b);
    if (b) b.nasce = 0.45;
    fumaca(c, e.x, e.z, 7, [0.62, 0.48, 0.36], 0.35, 0);
  },
  fadaChamou(c, e) {
    fagulhas(c, e.x, e.z, 8, [1, 0.92, 0.6]);
  },
  fadaCurou(c, e) {
    fagulhas(c, e.x, e.z, 16, [0.6, 1, 0.7]);
  },
  fadaDeu(c, e) {
    fagulhas(c, e.x, e.z, 16, [1, 0.88, 0.45]);
  },
  fadaRiu(c, e) {
    fagulhas(c, e.x, e.z, 14, [0.85, 0.45, 1]);
  },
  comeuPresa(c, e) {
    lascas(c, e.x, e.z, 5, ALGODAO, 0.4, F.algodao, 1.4);
  },
  investiu(c, e) {
    const b = c.bichos.get(e.b);
    if (b) b.bote = b.boteDe = 0.7;
    fumaca(c, e.x, e.z, 6, undefined, 0.4, 0);
  },
  // o pulinho para o lado, ou para trás, antes do bote
  ladeou(c, e) {
    const b = c.bichos.get(e.b);
    if (b) b.passinho = b.passinhoDe = e.em;
    fumaca(c, e.x, e.z, 3, undefined, 0.25, 0);
  },
  // o dash curto: estica na corrida e freia levantando poeira
  disparou(c, e) {
    const b = c.bichos.get(e.b);
    if (b) b.corrida = b.corridaDe = e.em;
    fumaca(c, e.x, e.z, 5, undefined, 0.3, 0);
    c.depois(e.em * 0.75, () => b?.b && c.bichos.get(e.b) === b && fumaca(c, b.x, b.z, 4, undefined, 0.35, 0));
  },
  // caiu do pulo no lugar marcado
  pousou(c, e) {
    const b = c.bichos.get(e.b);
    if (b) Object.assign(b, { salto: 0, nasce: 0.4 });
    fumaca(c, e.x, e.z, 7, undefined, e.r * 0.8, 0.05);
    c.fx.criar({ modo: ONDA, x: e.x, z: e.z, raio: e.r * 1.25, cor: 0xffc9a0, vida: 0.32 });
  },
  girou(c, e) {
    const b = c.bichos.get(e.b);
    if (b) b.gira = b.giraDe = 0.42;
    c.fx.criar({ modo: RASTRO, x: e.x, z: e.z, raio: e.r, ang: b?.b?.a ?? 0, arco: 6.28, cor: 0xffd2b0, vida: 0.3, some: 0.4 });
    fumaca(c, e.x, e.z, 6, undefined, e.r * 0.7, 0);
  },
  cuspiu(c, e) {
    const b = c.bichos.get(e.b);
    if (b) b.bote = b.boteDe = 0.2;
    const seco = BICHOS[b?.b?.tipo]?.[b.b.virou ? 'avesso' : 'dia'].tiro;
    lascas(c, e.x, e.z, 5, seco ? [0.92, 0.94, 1] : [0.55, 0.9, 0.35], 0.7, seco ? F.algodao : F.gota, 2);
  },
  pancada(c, e) {
    const b = c.bichos.get(e.b);
    if (b) b.bote = b.boteDe = 0.35;
    fumaca(c, e.x, e.z, 18, undefined, 1.8, 0.05);
    c.fx.criar({ modo: ONDA, x: e.x, z: e.z, raio: 3, cor: 0xffc9a0, vida: 0.42 });
    c.impacto({ treme: 0.28 });
  },
  // o ogro no ar, e depois sem fôlego
  saltou(c, e) {
    const b = c.bichos.get(e.b);
    // quem é leve pula mais baixo que o ogro
    if (b) Object.assign(b, { salto: e.em, saltoDe: e.em, saltoAlto: e.em < 0.5 ? 92 : 150 });
    fumaca(c, e.x, e.z, 10, undefined, 0.8, 0);
  },
  cansou(c, e) {
    const b = c.bichos.get(e.b);
    if (b) b.tonto = e.em;
  },
  esporou(c, e) {
    const b = c.bichos.get(e.b);
    if (b) b.bote = b.boteDe = 0.3;
    fumaca(c, e.x, e.z, 14, [0.66, 0.42, 0.72], 1, 0.4);
  },
  uivou(c, e) {
    const b = c.bichos.get(e.b);
    if (b) b.uivo = 0.9;
    for (let i = 0; i < 3; i++) c.depois(
      i * 0.18,
      () => c.fx.criar({ modo: ONDA, x: e.x, z: e.z, raio: 4.5, cor: 0xb8a4ff, vida: 0.55, a: 0.6 })
    );
  },
  // na borda da luz, criando coragem: encolhe e treme
  encara(c, e) {
    const b = c.bichos.get(e.b);
    if (b) b.medo = e.em;
  },
  invadiu(c, e) {
    const b = c.bichos.get(e.b);
    if (b) Object.assign(b, { medo: 0, bote: 0.3, boteDe: 0.3 });
    fumaca(c, e.x, e.z, 8, [0.42, 0.3, 0.62], 0.4, 0.1);
  },
  recuou(c, e) {
    const b = c.bichos.get(e.b);
    if (b) b.medo = 0;
    fumaca(c, e.x, e.z, 4, [0.42, 0.3, 0.62], 0.3, 0.1);
  },
  // a luz queima quem é do avesso: brasas subindo do corpo
  queima(c, e) {
    const b = c.bichos.get(e.b);
    if (b) b.pisca = Math.max(b.pisca, 0.07);
    c.part.varias(5, () => ({
      forma: F.bola,
      x: e.x + sorte(-0.45, 0.45),
      y: sorte(0.3, 1.2),
      z: e.z + sorte(-0.2, 0.2),
      vy: sorte(1, 2.4),
      atrito: 0.8,
      voa: sorte(0.1, 6),
      tam: sorte(0.05, 0.12),
      vida: sorte(0.5, 1.1),
      cor: [1, sorte(0.45, 0.75), 0.25],
      add: 1,
    }));
    fumaca(c, e.x, e.z, 2, [0.3, 0.24, 0.36], 0.25, 0.8);
  },
  sumiu(c, e) {
    fumaca(c, e.x, e.z, 10, [0.42, 0.3, 0.62], 0.4);
  },
  apareceu(c, e) {
    const b = c.bichos.get(e.b);
    if (b) b.nasce = 0.45;
    fumaca(c, e.x, e.z, 10, [0.42, 0.3, 0.62], 0.4);
    brilho(c, e.x, e.z, [1, 0.25, 0.35], 2);
  },
  virou(c, e) {
    const b = c.bichos.get(e.b);
    if (b) b.virada = VIRADA;
    fumaca(c, e.x, e.z, 12, [0.42, 0.24, 0.62], 0.45);
    lascas(c, e.x, e.z, 10, [1, 0.16, 0.26]);
    brilho(c, e.x, e.z, [1, 0.2, 0.3], 2.2);
    c.fx.criar({ modo: ONDA, x: e.x, z: e.z, raio: 1.8, cor: 0xff3550, vida: 0.4, a: 0.7 });
  },
  desvirou(c, e) {
    const b = c.bichos.get(e.b);
    if (b) b.nasce = 0.45;
    fumaca(c, e.x, e.z, 10, [0.95, 0.9, 0.82], 0.45);
  },
  roubou(c, e) {
    fagulhas(c, e.x, e.z, 8, [1, 0.85, 0.4]);
  },
  largouAlheio(c, e) {
    fagulhas(c, e.x, e.z, 10, [1, 0.85, 0.4]);
  },
  // o papagaio dando o alarme
  gritou(c, e) {
    c.fx.criar({ modo: ONDA, x: e.x, z: e.z, raio: 5, cor: 0xffd36b, vida: 0.7, a: 0.6 });
  },
  bicou(c, e) {
    lascas(c, e.x, e.z, 4, [0.72, 0.5, 0.32], 0.9);
  },
  grasnou(c, e) {
    c.fx.criar({ modo: ONDA, x: e.x, z: e.z, raio: 3, cor: 0xd8d0ff, vida: 0.5, a: 0.5 });
  },
  ferido(c, e) {
    const acido = e.causa === 'acido';
    const q = corpoDe(c, e.j);
    if (acido) {
      if (Math.random() < 0.15) lascas(c, e.x, e.z, 2, [0.55, 0.9, 0.35], 0.3, F.gota, 1.5);
      return;
    }
    if (q && q.anim !== 'dash') c.gente.gesto(e.j, 'apanhar');
    if (e.j === c.eu) {
      c.dor = 1;
      const a = sorte(0, 6.283);
      c.impacto({ treme: 0.3, dir: [Math.cos(a), Math.sin(a)], tranco: 0.16, separa: 1, pausa: 0.09 });
    }
    c.part.criar({ forma: F.estrela, x: e.x, y: 0.9, z: e.z, tam: 1.3, vida: 0.18, cor: [1, 0.4, 0.45], add: 1, entra: 0 });
    lascas(c, e.x, e.z, 6, ALGODAO, 0.8, F.algodao, 2);
    if (e.n) numero(c, e.n, e.x, e.z, true, [1, 0.32, 0.36]);
  },
  morreu(c, e) {
    fumaca(c, e.x, e.z, 12, undefined, 0.4);
    lascas(c, e.x, e.z, 14, ALGODAO, 0.8, F.algodao, 3);
  },
  renasceu(c, e) {
    brilho(c, e.x, e.z, [1, 0.85, 0.55], 3);
    fumaca(c, e.x, e.z, 10, [0.95, 0.9, 0.82], 0.4);
  },
  cortou(c, e) {
    // a ferramenta que trabalhou aparece na mão, mesmo sem ter saído do campo dela
    const q = (e.v ? c.viajantes.gente : c.gente).gesto(e.v ?? e.j, 'golpe', { n: 1, golpeEstilo: 'machado', ferramenta: e.i ?? null, dir: [Math.cos(e.a), Math.sin(e.a)] });
    c.depois(q ? 0.18 : 0, () => {
      c.tremerArvore(e.ox, e.oz);
      if (e.mina) {
        lascas(c, e.x, e.z, 8, [0.62, 0.6, 0.66], 0.6);
        fagulhas(c, e.x, e.z, 5, [1, 0.85, 0.5], 0.4);
        return;
      }
      lascas(c, e.x, e.z, 7, [0.72, 0.5, 0.32], e.toco ? 0.4 : 0.8);
      if (e.toco) fumaca(c, e.x, e.z, 3, TERRA, 0.2, 0);
      else lascas(c, e.x, e.z, 4, [0.5, 0.68, 0.32], 2.6, F.folha, 2);
    });
  },
  tombou(c, e) {
    if (e.mina) {
      lascas(c, e.x, e.z, 24, [0.62, 0.6, 0.66], 0.7, undefined, 3);
      fumaca(c, e.x, e.z, 10, [0.75, 0.73, 0.78], 0.8, 0);
      c.impacto({ treme: 0.12 });
      return;
    }
    lascas(c, e.x, e.z, 26, [0.5, 0.68, 0.32], 2.4, F.folha, 4);
    lascas(c, e.x, e.z, 10, [0.72, 0.5, 0.32], 0.8);
    fumaca(c, e.x, e.z, 8, undefined, 0.8, 0);
    c.impacto({ treme: 0.1 });
  },
  // o toco sai com a terra da raiz
  arrancou(c, e) {
    if (e.muda) c.gente.gesto(e.j, 'usar');
    lascas(c, e.x, e.z, e.muda ? 5 : 16, TERRA, 0.3, undefined, e.muda ? 1 : 3);
    fumaca(c, e.x, e.z, e.muda ? 3 : 9, TERRA, 0.3, 0);
    if (!e.muda) c.impacto({ treme: 0.06 });
  },
  plantou(c, e) {
    c.gente.gesto(e.j, 'usar');
    lascas(c, e.x, e.z, 6, TERRA, 0.2);
    fumaca(c, e.x, e.z, 4, TERRA, 0.2, 0);
  },
  // o círculo é a área certa em que ele fere, e a cor e as ondas dizem a força. `arco` passa da volta inteira para não sobrar a emenda
  raioVem(c, { x, z, r, em, f = 0.5 }) {
    const cor = corDoRaio(f);
    // o para-raios segura: não há do que correr, então só a ponta faísca
    if (c.terreno && paraRaiosEm(c.terreno, x, z)) return fagulhas(c, x, z, Math.round(8 + 12 * f), cor, PONTA);
    c.fx.criar({ modo: AVISO, x, z, raio: r, arco: 7.2, cor: hexDe(cor), vida: em, some: 0.05 });
    fagulhas(c, x, z, Math.round(6 + 14 * f), cor, 0.1);
    if (f > 0.65) for (let s = 0.3; s < em; s += 0.5) c.depois(s, () => c.fx.criar({ modo: ONDA, x, z, raio: r, cor: hexDe(cor), vida: 0.45 }));
  },
  raio(c, { x, z, r, f = 0.5 }) {
    const cor = corDoRaio(f);
    if (c.terreno && paraRaiosEm(c.terreno, x, z)) {
      c.clima.cair(c, x, z, { r: 0, f }, PONTA); // sem galhos: nada dele chega ao chão
      fagulhas(c, x, z, Math.round(12 + 20 * f), [0.8, 0.9, 1], PONTA);
      brilho(c, x, z, cor, 3 + 4 * f, PONTA);
      return;
    }
    const pontas = c.clima.cair(c, x, z, { r, f });
    for (const [i, [px, pz]] of pontas.entries()) {
      fagulhas(c, px, pz, i ? 5 : Math.round(10 + 24 * f), [0.8, 0.9, 1], i ? 0.1 : 0.3);
      fumaca(c, px, pz, i ? 2 : Math.round(4 + 9 * f), [0.25, 0.23, 0.27], i ? 0.3 : 0.7, 0);
      brilho(c, px, pz, cor, i ? 1.6 : 2.5 + 3 * f);
    }
    c.fx.criar({ modo: ONDA, x, z, raio: r, cor: hexDe(cor), vida: 0.3 + 0.2 * f });
    const junto = Math.hypot(x - c.camera.alvo.x, chaoDe(z) - c.camera.alvo.z);
    c.impacto({ treme: (0.08 + 0.42 * f) * Math.max(0, 1 - junto / 30) });
  },
  pegou(c, e) {
    c.gente.gesto(e.j, 'usar');
    fagulhas(c, e.x, e.z, 7, [1, 0.93, 0.65], 0.4);
  },
  bateuPeca(c, e) {
    lascas(c, e.x, e.z, 6, [0.72, 0.5, 0.32], 0.7);
  },
  caiu(c, e) {
    fumaca(c, e.x, e.z, 16, undefined, 1, 0);
    lascas(c, e.x, e.z, 14, [0.72, 0.5, 0.32], 0.8);
    c.impacto({ treme: 0.14 });
  },
  construiu(c, e) {
    c.gente.gesto(e.j, 'usar');
    const d = PECAS[e.tipo];
    fumaca(c, e.x, e.z, 8 + (d?.w ?? 1) * 3, undefined, (d?.w ?? 1) * 0.5, 0);
    fagulhas(c, e.x, e.z, 8, [1, 0.9, 0.6]);
  },
  costurouPeca(c, e) {
    fagulhas(c, e.x, e.z, 7, [1, 0.62, 0.72], 0.7);
  },
  torreAtirou(c, e) {
    fagulhas(c, e.x + Math.cos(e.a) * 0.4, e.z + Math.sin(e.a) * 0.4, 4, [0.85, 0.95, 1], 1.6);
  },
  evoluiuPeca(c, e) {
    c.gente.gesto(e.j, 'usar');
    const w = PECAS[e.tipo]?.w ?? 1;
    fumaca(c, e.x, e.z, 8 + w * 3, undefined, w * 0.5, 0);
    brilho(c, e.x, e.z, [1, 0.85, 0.45], 1.6 + w);
    fagulhas(c, e.x, e.z, 22, [1, 0.9, 0.55]);
  },
  ponta(c, e) {
    brilho(c, e.x, e.z, [0.7, 0.95, 1], 2);
    fagulhas(c, e.x, e.z, 16, [0.75, 0.97, 1], 0.9);
  },
  cavou(c, e) {
    lascas(c, e.x, e.z + 0.5, 5, [0.62, 0.58, 0.7], 0.3);
  },
  selo(c, e) {
    brilho(c, e.x, e.z, [1, 0.27, 0.38], 4);
    lascas(c, e.x, e.z, 26, [0.95, 0.25, 0.35], 0.8);
    c.camera.tremer(0.4);
  },
  mudou(c, e) {
    const d = PECAS[e.tipo];
    fumaca(c, e.x, e.z, 6 + (d?.w ?? 1) * 3, undefined, (d?.w ?? 1) * 0.5, 0);
  },
  desmontou(c, e) {
    fumaca(c, e.x, e.z, 9, undefined, 0.7, 0);
    lascas(c, e.x, e.z, 10, [0.72, 0.5, 0.32]);
  },
  desfez(c, e) {
    fumaca(c, e.x, e.z, 3, [0.6, 0.85, 0.5], 0.2, 0.5);
    lascas(c, e.x, e.z, 3, [0.55, 0.9, 0.35], 0.7, F.gota, 2);
  },
  poca(c, e) {
    lascas(c, e.x, e.z, 8, [0.55, 0.9, 0.35], 0.2, F.gota, 2.5);
  },
  estourou(c, e) {
    const novelo = e.m === 'novelo';
    const [hex, cor] = ESTOURO[e.m] ?? [0x9fe25a, [0.55, 0.95, 0.4]];
    lascas(c, e.x, e.z, 16, cor, 0.6, novelo ? F.retalho : F.gota, 4);
    brilho(c, e.x, e.z, cor, (e.r ?? 1.2) * 2);
    fumaca(c, e.x, e.z, 8, cor, 0.6);
    c.fx.criar({ modo: ONDA, x: e.x, z: e.z, raio: e.r ?? 1.5, cor: hex, vida: 0.36 });
    if (e.m === 'brasa') {
      fagulhas(c, e.x, e.z, 16, [1, 0.72, 0.28], 0.5);
      c.luzTemp({ x: e.x, z: e.z, h: 0.6, r: 5, cor: [1, 0.62, 0.28], i: 1.1 }, 0.35);
    }
    // o fogo no chão clareia enquanto dura
    if (e.m === 'poteFogo' && !c.terreno?.naAgua(e.x, e.z)) c.luzTemp({ x: e.x, z: e.z, h: 0.5, r: 5, cor: [1, 0.62, 0.28], i: 1.1 }, 5);
    c.impacto({ treme: 0.1 });
  },
  armou(c, e) {
    fagulhas(c, e.x, e.z, 5, [1, 0.85, 0.6], 0.2);
  },
  portao(c, e) {
    fumaca(c, e.x, e.z, 3, undefined, 0.4, 0);
  },
  sino(c, e) {
    for (const [raio, vida] of [[2.4, 0.5], [4.5, 0.9]]) c.fx.criar({ modo: ONDA, x: e.x, z: e.z, raio, cor: 0xffd766, vida });
    brilho(c, e.x, e.z, [1, 0.84, 0.4], 3, 1);
  },
  ajustou(c, e) {
    brilho(c, e.x, e.z, [1, 0.3, 0.3], 1.4);
  },
  rearmou(c, e) {
    brilho(c, e.x, e.z, [1, 0.3, 0.3], 1.8);
  },
  queimouNo(c, e) {
    fagulhas(c, e.x, e.z, 14, [1, 0.5, 0.25], 0.3);
    fumaca(c, e.x, e.z, 5);
  },
  tochaAcabou(c, e) {
    fumaca(c, e.x, e.z, 3);
  },
  abasteceu(c, e) {
    fagulhas(c, e.x, e.z, 16, [1, 0.62, 0.25], 0.5);
    brilho(c, e.x, e.z, [1, 0.6, 0.25], 2.4);
  },
  noFogo(c, e) {
    c.gente.gesto(e.j, 'usar');
    fagulhas(c, e.x, e.z, 8, [1, 0.62, 0.25], 0.5);
  },
  assou(c, e) {
    fagulhas(c, e.x, e.z, 10, [1, 0.62, 0.25], 0.5);
  },
  // um gesto de quem fez; e um calor em volta de quem gostou
  atitude(c, e) {
    c.gente.gesto(e.j, e.qual === 'roubar' ? 'apanhar' : 'usar');
    if (['gosta', 'aceita', 'presente'].includes(e.r)) fagulhas(c, e.x, e.z, 8, [1, 0.55, 0.7], 1);
  },
  // comeu na mão: migalhas e um calor em volta; a cria chega num clarão rosado
  alimentou(c, e) {
    c.gente.gesto(e.j, 'usar');
    lascas(c, e.x, e.z, 5, [0.8, 0.85, 0.45], 0.8, F.bola, 1.3);
    fagulhas(c, e.x, e.z, 10, [1, 0.55, 0.7], 1);
  },
  nasceuFilhote(c, e) {
    brilho(c, e.x, e.z, [1, 0.6, 0.75], 2.6);
    fagulhas(c, e.x, e.z, 22, [1, 0.6, 0.75], 0.5);
  },
  comeu(c, e) {
    c.gente.gesto(e.j, 'usar');
    lascas(c, e.x, e.z, 4, [0.9, 0.75, 0.45], 1.1, F.bola, 1.5);
  },
  fabricou(c, e) {
    c.gente.gesto(e.j, 'usar');
    fagulhas(c, e.x, e.z, 10, [0.6, 0.95, 0.85], 1);
  },
  vestiu(c, e) {
    fumaca(c, e.x, e.z, 4, [0.95, 0.9, 0.82], 0.3, 0.3);
  },
  dormiu(c, e) {
    for (let i = 0; i < 3; i++) c.depois(
      i * 0.5,
      () => c.part.criar({ forma: F.zzz, x: e.x + 0.3, y: 1, z: e.z, vx: 0.25, vy: 0.6, tam: 0.35 + i * 0.08, vida: 1.6, semLuz: 1 })
    );
  },
  quebrou(c, e) {
    lascas(c, e.x, e.z, 8, [0.75, 0.78, 0.82], 0.9);
  },
  apagou(c, e) {
    fumaca(c, e.x, e.z, 6, [0.5, 0.46, 0.55], 0.2, 1);
  },
  trouxa(c, e) {
    fumaca(c, e.x, e.z, 6, [0.95, 0.9, 0.82], 0.3, 0);
    brilho(c, e.x, e.z, [1, 0.85, 0.55], 2);
  },
};
