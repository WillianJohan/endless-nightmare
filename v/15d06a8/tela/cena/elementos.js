// O fogo, o gelo e o raio na tela: o que se vê de cada acontecimento e, a cada quadro, o que cada estado põe no corpo de quem o tem.
// Os estados vêm em `estados` (bicho, viajante e golem), iguais para quem criou o mundo e para quem visita. Só partículas e recortes: é leve.
import { EMITE } from './lotes.js';
import { F } from './particulas.js';
import { ONDA } from './efeitos.js';

const sorte = (a, b) => a + Math.random() * (b - a);
const FOGO = [1, 0.55, 0.18];
const GELO = [0.7, 0.92, 1];
const RAIO = [1, 0.92, 0.45];
const ROXO = [0.72, 0.62, 1];

const clarao = (c, x, z, cor, tam, y = 0.7) => c.part.criar({ forma: F.halo, x, y, z, tam, cresce: 0.4, a: 0.55, vida: 0.24, cor, add: 1, entra: 0 });
function saltar(c, x, z, n, cor, { forma = F.bola, v = 2, sobe = [0.8, 3], g = 0, tam = [0.07, 0.15], vida = [0.35, 0.8], add = 1, y = 0.6 } = {}) {
  c.part.varias(n, () => ({
    forma, x: x + sorte(-0.3, 0.3), y: y + sorte(-0.2, 0.3), z: z + sorte(-0.2, 0.2), vx: sorte(-v, v), vz: sorte(-v, v) * 0.7, vy: sorte(...sobe),
    g, atrito: 1.5, tam: sorte(...tam), rot: sorte(0, 6), giro: sorte(-6, 6), vida: sorte(...vida), cor, add, entra: 0,
  }));
}
const onda = (c, x, z, raio, cor, vida = 0.35) => c.fx.criar({ modo: ONDA, x, z, raio, cor, vida });

// Como se vê cada tipo de Raio: `grosso` e `torto` são do risco, `fios`, quantos correm juntos, `dura`, quanto demora a sumir
const TIPOS_DE_RAIO = {
  concentrado: { grosso: 1.5, torto: 0.16, fios: 1, dura: 1.1, halo: ROXO, cor: RAIO, clarao: 2.2, faiscas: 7, luz: 1.2 },
  espalhado: { grosso: 0.65, torto: 0.55, fios: 2, dura: 1, halo: [0.35, 0.6, 1], cor: [0.72, 0.9, 1], clarao: 1.5, faiscas: 5, luz: 0.9 },
  forte: { grosso: 2.6, torto: 0.42, fios: 2, dura: 1.7, halo: [1, 0.72, 0.25], cor: [1, 1, 0.92], clarao: 3.6, faiscas: 12, luz: 2.2 },
};
// o risco quebrado de um ponto a outro, em pedaços curtos que se apagam logo
function riscar(c, [x0, z0], [x1, z1], jeito) {
  const { R, Up } = c.camera;
  const d = Math.hypot(x1 - x0, z1 - z0);
  if (d < 0.05) return;
  const n = Math.max(2, Math.min(9, Math.ceil(d / 0.8)));
  const [lx, lz] = [-(z1 - z0) / d, (x1 - x0) / d];
  let antes = [x0, z0];
  for (let i = 1; i <= n; i++) {
    const torto = i < n ? sorte(-jeito.torto, jeito.torto) : 0;
    const ate = [x0 + ((x1 - x0) * i) / n + lx * torto, z0 + ((z1 - z0) * i) / n + lz * torto];
    const [dx, dz] = [ate[0] - antes[0], ate[1] - antes[1]];
    const longo = Math.hypot(dx * R.x + dz * R.z, dx * Up.x + dz * Up.z) * 1.15;
    const meio = { x: (antes[0] + ate[0]) / 2, y: 0.8, z: (antes[1] + ate[1]) / 2, rot: c.anguloNaTela(dx, 0, dz), entra: 0, add: 1, forma: F.risco };
    const [fora, dentro] = [0.34 * jeito.grosso, 0.15 * jeito.grosso];
    c.part.criar({ ...meio, tam: fora, alonga: longo / fora, vida: 0.2 * jeito.dura, cor: jeito.halo, a: 0.7 });
    c.part.criar({ ...meio, tam: dentro, alonga: longo / dentro, vida: 0.28 * jeito.dura, cor: jeito.cor });
    antes = ate;
  }
}

export const REACOES_DE_ELEMENTO = {
  geou(c, e) {
    onda(c, e.x, e.z, e.r, 0xbfe9ff, 0.45);
    c.depois(0.08, () => onda(c, e.x, e.z, e.r * 0.75, 0xffffff, 0.35));
    // os cristais correm para fora, rente ao chão, até onde a onda pega
    c.part.varias(22, () => {
      const a = sorte(0, 6.283);
      const v = e.r * sorte(2.2, 3.4);
      return { forma: Math.random() < 0.5 ? F.estrela : F.fumaca, x: e.x, y: sorte(0.1, 0.5), z: e.z, vx: Math.cos(a) * v, vz: Math.sin(a) * v, vy: sorte(0, 0.8), atrito: 3, tam: sorte(0.2, 0.42), rot: sorte(0, 6), cor: GELO, a: 0.8, add: 1, vida: sorte(0.4, 0.7), entra: 0 };
    });
  },
  relampejou(c, e) {
    const jeito = TIPOS_DE_RAIO[e.tipo] ?? TIPOS_DE_RAIO.concentrado;
    const forte = e.tipo === 'forte';
    for (let k = 1; k < e.pontos.length; k++) {
      const [x, z] = e.pontos[k];
      c.depois((k - 1) * 0.05, () => {
        for (let fio = 0; fio < jeito.fios; fio++) riscar(c, e.pontos[k - 1], e.pontos[k], jeito);
        clarao(c, x, z, jeito.cor, jeito.clarao, 0.8);
        if (forte) onda(c, x, z, 1.5, 0xffe9a0, 0.35);
        saltar(c, x, z, jeito.faiscas, jeito.cor, { forma: F.estrela, v: 3, vida: [0.2, 0.45] });
      });
    }
    const [x, z] = e.pontos[1];
    c.luzTemp({ x, z, h: 0.8, r: forte ? 9 : 6, cor: [0.9, 0.88, 1], i: jeito.luz }, 0.2 * jeito.dura);
    if (forte && e.j === c.eu) c.impacto({ treme: 0.2 });
  },
  pegouFogo(c, e) {
    clarao(c, e.x, e.z, FOGO, 2);
    saltar(c, e.x, e.z, 10, FOGO, { sobe: [1.5, 3.5] });
  },
  gelou(c, e) {
    saltar(c, e.x, e.z, 7, GELO, { forma: F.estrela, v: 1.2 });
  },
  congelou(c, e) {
    clarao(c, e.x, e.z, GELO, 2.8);
    onda(c, e.x, e.z, 1.2, 0xbfe9ff, 0.3);
    saltar(c, e.x, e.z, 12, GELO, { forma: F.estrela, v: 1.5, tam: [0.12, 0.25] });
  },
  descongelou(c, e) {
    saltar(c, e.x, e.z, 7, [0.75, 0.92, 1], { forma: F.gota, v: 1.3, g: 9, add: 0, sobe: [1, 2.4] });
  },
  estilhacou(c, e) {
    clarao(c, e.x, e.z, [0.9, 0.98, 1], e.r * 2);
    onda(c, e.x, e.z, e.r, 0xe6f8ff, 0.36);
    c.part.varias(24, () => {
      const a = sorte(0, 6.283);
      const v = sorte(2.5, 6.5);
      return { forma: F.retalho, x: e.x, y: sorte(0.4, 1.1), z: e.z, vx: Math.cos(a) * v, vz: Math.sin(a) * v * 0.8, vy: sorte(1.5, 4.5), g: 11, atrito: 0.8, tam: sorte(0.14, 0.3), rot: sorte(0, 6), giro: sorte(-12, 12), cor: Math.random() < 0.4 ? [1, 1, 1] : GELO, vida: sorte(0.5, 1), chao: true, entra: 0 };
    });
    c.impacto({ treme: 0.16 });
  },
  eletrizou(c, e) {
    saltar(c, e.x, e.z, 5, RAIO, { forma: F.estrela, v: 2, vida: [0.2, 0.4] });
  },
  // fogo com gelo: os dois se apagam, e sobe o vapor
  vaporou(c, e) {
    c.part.varias(14, () => ({ forma: F.fumaca, x: e.x + sorte(-0.4, 0.4), y: sorte(0.3, 1), z: e.z + sorte(-0.3, 0.3), vx: sorte(-0.7, 0.7), vz: sorte(-0.5, 0.5), vy: sorte(1.2, 2.6), atrito: 1.2, tam: sorte(0.4, 0.75), cresce: 1, cor: [0.95, 0.97, 1], a: 0.75, vida: sorte(0.6, 1.1), rot: sorte(0, 6) }));
  },
};

// o tom que o corpo do bicho ganha, somado à cor dele
export const tomDoEstado = (estados, t) =>
  !estados ? null
    : estados.includes('congelado') ? [0.55, 0.85, 1, 0.55]
      : estados.includes('queimando') ? [1, 0.42, 0.1, 0.16 + 0.1 * Math.sin(t * 17)]
        : estados.includes('gelado') ? [0.45, 0.75, 1, 0.28]
          : null;

// `alto` é onde acaba a cabeça, em blocos, e `raio`, a meia largura de quem está no chão em x, z
export function desenharEstados(pintor, estados, x, z, { alto, raio }) {
  if (!estados) return;
  const { part, t, camera: { R } } = pintor.J;
  const perto = () => ({ x: x + sorte(-raio, raio), z: z + 0.05, entra: 0, add: 1 });
  if (estados.includes('congelado')) pintor.sprite('gelo_preso', x, z, { esc: 0.45 + raio * 1.3, extra: 0.02, sombra: 0 });
  if (estados.includes('queimando')) {
    part.desenhar(F.halo, x, alto * 0.5, z, 1.5 + raio, 1.5 + raio, 0, FOGO, 0.28 + 0.08 * Math.sin(t * 15), 1);
    if (Math.random() < 0.4) part.criar({ ...perto(), forma: F.bola, y: sorte(0.1, alto * 0.8), vy: sorte(1, 2), tam: sorte(0.12, 0.26), cresce: -0.35, vida: 0.45, cor: Math.random() < 0.4 ? [1, 0.82, 0.35] : FOGO });
  }
  if (estados.includes('gelado') && Math.random() < 0.12) part.criar({ ...perto(), forma: F.estrela, y: alto, vy: -0.7, tam: 0.16, giro: 2, vida: 0.9, cor: GELO });
  if (estados.includes('eletrizado') && Math.random() < 0.16) part.criar({ ...perto(), forma: F.risco, y: sorte(0.2, alto), tam: 0.09, alonga: sorte(4, 7), rot: sorte(0, 3.1), vida: 0.1, cor: Math.random() < 0.5 ? RAIO : ROXO });
  // um ícone para cada estado, lado a lado, acima da cabeça
  const y = alto + 0.28 + 0.03 * Math.sin(t * 4);
  estados.forEach((e, i) => {
    const o = (i - (estados.length - 1) / 2) * 0.5;
    pintor.sprite(`estado.${e}`, x + R.x * o, z + R.z * o, { y, esc: 0.85, extra: 0.03, flags: EMITE, av: 0 });
  });
}
