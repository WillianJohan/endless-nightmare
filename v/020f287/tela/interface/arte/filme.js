// O filme da abertura: `criarFilme(canvas, skin).desenhar(t)` pinta o instante t, em segundos. Tudo sai de t, sem estado, então dá para
// ir a qualquer ponto. As cenas batem com scripts/audio/musica_abertura.py (compasso de 2,5 s; a virada em 25 e o fogo em 40) e com
// as legendas de nucleo/dados/historia.js. O palco tem 1280x720.
import { K, comContorno, dentro, forma, novaTela, oval, risco } from './traco.js';
import { desenharBoneco } from './boneco.js';
import { BICHOS_ARTE } from '../../cena/arte/bichos/registro.js';
import { chama, pedras } from './icones/comum.js';

const W = 1280;
const H = 720;
const LINHA = '#d8355a';
const CHAO = 640;
const TEMPO = 2.5 / 3; // uma batida da música
export const CENAS = [0, 7.5, 17.5, 27.5, 35]; // o começo de cada uma
export const FIM = 47.5;
export const VIRADA = 25;
export const FOGO = 40;

// ---- o tempo
const zero1 = (v) => Math.max(0, Math.min(1, v));
const vai = (t, a, b) => zero1((t - a) / (b - a));
const suave = (p) => p * p * (3 - 2 * p);
const passa = (p) => 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2; // vai um pouco além e volta
const mola = (p) => (p <= 0 ? 0 : p >= 1 ? 1 : 1 + 2 ** (-9 * p) * Math.sin((p * 9 - 0.75) * 2.1));
const entre = (a, b, p) => a + (b - a) * p;
// pontos [t, valor] ligados com suavidade
function trilha(t, l) {
  if (t <= l[0][0]) return l[0][1];
  for (let i = 1; i < l.length; i++) if (t < l[i][0]) return entre(l[i - 1][1], l[i][1], suave(vai(t, l[i - 1][0], l[i][0])));
  return l.at(-1)[1];
}
const pulo = (t, dura = TEMPO) => Math.abs(Math.sin((t / dura) * Math.PI));
const acaso = (n) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const piscando = (t, n) => (t + acaso(n) * 3) % 3.1 < 0.13;

// ---- formas dos irmãos: o mesmo molde, um de cada lado do pano. Pé em (0, 0), uns 270 de altura, olhando para a direita
const VESTIDO = [[-34, -120, 1], [-52, -60], [-70, -4], [0, 6], [70, -4], [54, -60], [34, -120, 1]];
const ROSTO = [[-62, -170], [-54, -216], [-14, -238], [34, -228], [62, -190], [56, -140], [20, -114], [-28, -118], [-56, -138]];
const SOMBRA = [[-80, -240], [-50, -210], [-44, -150], [0, -104], [-80, -100]];
const raios = (fn) => {
  for (let i = 0; i < 13; i++) fn((i / 13) * Math.PI * 2, i % 2);
};
const boca = (g, l) => forma(g, l, '#1a0714');
const LUME = {
  manga: ['#b87a2a', '#d2942f'],
  mao: '#f7e3bd',
  cabelo: (g) => raios((a, i) => oval(g, Math.cos(a) * 66, Math.sin(a) * 62, 25, 20, i ? '#f0a63a' : '#e58a2c', a)),
  vestido(g) {
    dentro(g, VESTIDO, '#f2c14e', () => {
      forma(g, [[-90, -130], [-30, -126], [-34, -40], [-10, 10], [-90, 10]], '#d2942f');
      forma(g, [[-90, -26], [0, -14], [90, -26], [90, 20], [-90, 20]], '#fff2cf');
    });
    for (let x = -56; x < 56; x += 18) risco(g, [[x, -30 + 10 * Math.cos(x / 40)], [x + 10, -30 + 10 * Math.cos((x + 10) / 40)]], 4, '#b5393c');
  },
  rosto(g, cara) {
    dentro(g, ROSTO, '#f7e3bd', () => forma(g, SOMBRA, '#dcb988'));
    for (const x of [-6, 38]) {
      if (cara === 'dorme' || cara === 'pisca') risco(g, [[x - 14, -176], [x, -166], [x + 14, -176]], 5);
      else {
        const k = cara === 'susto' ? 1.25 : 1;
        oval(g, x, -178, 14 * k, 16 * k, K);
        oval(g, x, -178, 9.5 * k, 11.5 * k, '#c8772c');
        oval(g, x - 3, -181, 2.6, 2.8, K);
        oval(g, x + 4, -175, 2.6, 2.8, K);
      }
      if (cara === 'brava') risco(g, x < 0 ? [[-24, -204], [8, -194]] : [[26, -194], [56, -204]], 6);
    }
    oval(g, -24, -152, 9, 6, '#e79a86');
    oval(g, 52, -152, 7, 6, '#e79a86');
    if (cara === 'dorme' || cara === 'susto') oval(g, 18, -142, cara === 'susto' ? 9 : 6, cara === 'susto' ? 11 : 7, '#1a0714');
    else if (cara === 'brava') risco(g, [[4, -140], [18, -146], [34, -139]], 5);
    else if (cara === 'ri') boca(g, [[-2, -152, 1], [18, -148], [40, -152, 1], [30, -132], [10, -132]]);
    else risco(g, [[2, -150], [17, -139], [34, -150]], 4.6);
  },
};
const AVESSO = {
  manga: ['#2b2050', '#33255f'],
  mao: '#8a68c4',
  cabelo: (g) =>
    raios((a0, i) => {
      const a = a0 + 0.12;
      const p = (r, d) => [Math.cos(a + d) * r, Math.sin(a + d) * r * 0.94];
      forma(g, [[...p(50, -0.26), 1], [...p(i ? 104 : 88, 0.06), 1], [...p(50, 0.26), 1]], i ? '#d6304c' : '#96243f');
    }),
  vestido(g) {
    dentro(g, VESTIDO, '#4b3788', () => {
      forma(g, [[-90, -130], [-30, -126], [-34, -40], [-10, 10], [-90, 10]], '#33255f');
      forma(g, [[-90, -26], [0, -14], [90, -26], [90, 20], [-90, 20]], '#241b45');
    });
    // a costura dele é do lado de fora
    risco(g, [[4, -116], [-4, -70], [6, -8]], 4, LINHA);
    for (const y of [-100, -80, -60, -40, -20]) risco(g, [[-12, y + 3], [14, y - 3]], 4, LINHA);
  },
  rosto(g, cara) {
    dentro(g, ROSTO, '#8a68c4', () => forma(g, SOMBRA, '#644a9c'));
    // um olho só: o outro botão ele deu
    risco(g, [[-20, -190], [6, -166]], 5);
    risco(g, [[6, -190], [-20, -166]], 5);
    if (cara === 'pisca') risco(g, [[22, -178], [38, -170], [54, -178]], 5);
    else {
      const k = cara === 'susto' ? 1.2 : 1;
      oval(g, 38, -178, 18 * k, 18 * k, K);
      oval(g, 38, -178, 14 * k, 14 * k, '#ffcf3d');
      oval(g, 40, -177, 4, 11 * k, K);
      if (cara === 'malandro') forma(g, [[16, -200, 1], [60, -200, 1], [60, -182, 1], [16, -178, 1]], '#644a9c');
    }
    risco(g, cara === 'susto' ? [[20, -214], [38, -218], [56, -212]] : [[18, -206], [40, -200], [58, -208]], 5);
    if (cara === 'malandro') return risco(g, [[-6, -146], [16, -136], [46, -152]], 5);
    if (cara === 'susto') return oval(g, 18, -140, 11, 13, '#1a0714');
    boca(g, [[-14, -154, 1], [18, -146], [52, -156, 1], [38, -128], [14, -124], [-4, -134]]);
    for (const x of [-3, 11, 25, 38]) forma(g, [[x - 6, -152, 1], [x + 1, -138, 1], [x + 7, -152, 1]], '#fff3d6');
  },
};
const agulha = (g) => {
  dentro(g, [[0, 0, 1], [-9, -135], [-11, -405], [0, -450], [11, -405], [9, -135]], '#dfe6e8', () => forma(g, [[2, 10], [2, -460], [30, -460], [30, 10]], '#9aa9b3'));
  oval(g, 0, -405, 4, 15, K);
};
const botaoSol = (g) => {
  oval(g, 0, 0, 66, 66, '#fff2cf');
  oval(g, 0, 0, 52, 52, '#f2a93c');
  for (const x of [-14, 14]) for (const y of [-14, 14]) oval(g, x, y, 7, 7, '#9a5a22');
};
const olhoLua = (g) => {
  oval(g, 0, 0, 66, 60, '#b5862a');
  oval(g, 0, 0, 56, 52, '#ffcf3d');
  oval(g, 0, 0, 13, 44, K);
};
const TUFO = [(g) => [-14, 0, 14].forEach((d) => risco(g, [[d * 0.4, 0], [d, -22], [d * 1.7, -44]], 7, '#566a38')), (g) => [-16, 0, 16].forEach((d) => forma(g, [[d * 0.5 - 6, 0, 1], [d * 1.5, -52 + Math.abs(d), 1], [d * 0.5 + 6, 0, 1]], '#8c2447'))];
const FLOR = [
  (g) => {
    risco(g, [[0, 0], [3, -26], [0, -46]], 5, '#566a38');
    for (let i = 0; i < 5; i++) oval(g, Math.cos(i * 1.257) * 11, -50 + Math.sin(i * 1.257) * 11, 8, 8, '#d9584a');
    oval(g, 0, -50, 6, 6, '#fff2cf');
  },
  (g) => {
    risco(g, [[0, 0], [-6, -30], [4, -56]], 6, '#120b28');
    oval(g, 4, -62, 12, 9, K);
    oval(g, 4, -62, 9, 6.5, '#ffcf3d');
    oval(g, 4, -62, 2.4, 6, K);
  },
];
const ARVORE = (g) => {
  risco(g, [[0, 0], [-12, -90], [10, -190]], 18, '#120b28');
  risco(g, [[-8, -100], [50, -150], [46, -200]], 9, '#120b28');
  risco(g, [[-6, -130], [-50, -170]], 8, '#120b28');
};
const MATO = [70, 190, 420, 505, 640, 830, 985, 1090, 1210].map((x, i) => ({ x, y: 575 + acaso(i) * 100, flor: i % 3 === 1, i }));

export function criarFilme(canvas, skin, { calmo = false } = {}) {
  const q = canvas.width / W;
  const g = canvas.getContext('2d');
  const guardados = new Map();
  const guarda = (chave, fazer) => {
    if (!guardados.has(chave)) guardados.set(chave, fazer());
    return guardados.get(chave);
  };
  // desenho pronto num quadro de `lado`, com o pé (ou o meio) na origem. esp: grossura do contorno
  function peca(chave, fn, { lado = 420, oy = 0.82, esp = 5.5 } = {}) {
    return guarda(chave, () => {
      const l = Math.ceil(lado * q);
      if (esp) return { c: comContorno(l, l, l / 2, l * oy, q, esp * q, fn), x: -lado / 2, y: -lado * oy, lado };
      const c = novaTela(l, l);
      const z = c.getContext('2d');
      z.translate(l / 2, l * oy);
      z.scale(q, q);
      fn(z);
      return { c, x: -lado / 2, y: -lado * oy, lado };
    });
  }
  const por = (p) => g.drawImage(p.c, p.x, p.y, p.lado, p.lado);
  const com = (x, y, fn, { r = 0, sx = 1, sy = sx, a = 1 } = {}) => {
    if (!sx || !sy || a <= 0) return;
    g.save();
    g.translate(x, y);
    if (r) g.rotate(r);
    g.scale(sx, sy);
    if (a < 1) g.globalAlpha *= a;
    fn();
    g.restore();
  };
  const fundo = (chave, fn) => {
    const c = guarda(chave, () => {
      const f = novaTela(Math.ceil((W + 80) * q), Math.ceil((H + 80) * q));
      const z = f.getContext('2d');
      z.scale(q, q);
      z.translate(40, 40);
      fn(z);
      return f;
    });
    g.drawImage(c, -40, -40, W + 80, H + 80);
  };
  const cor = (z, c1, c2) => {
    const d = z.createLinearGradient(0, 0, 0, H);
    d.addColorStop(0, c1);
    d.addColorStop(1, c2);
    z.fillStyle = d;
    z.fillRect(-40, -40, W + 80, H + 80);
  };
  function halo(x, y, r, c, a = 1) {
    if (r <= 1) return;
    const d = g.createRadialGradient(x, y, 0, x, y, r);
    d.addColorStop(0, c);
    d.addColorStop(1, 'transparent');
    g.save();
    g.globalAlpha *= a;
    g.fillStyle = d;
    g.fillRect(x - r, y - r, r * 2, r * 2);
    g.restore();
  }
  // linha comprida, em traço vivo (o `risco` é caro para o que muda a cada quadro)
  function fio(l, w = 6, c = LINHA, traco = null, anda = 0) {
    g.save();
    g.lineCap = g.lineJoin = 'round';
    g.lineWidth = w;
    g.strokeStyle = c;
    if (traco) {
      g.setLineDash(traco);
      g.lineDashOffset = anda;
    }
    g.beginPath();
    g.moveTo(...l[0]);
    for (let i = 1; i < l.length - 1; i++) g.quadraticCurveTo(...l[i], (l[i][0] + l[i + 1][0]) / 2, (l[i][1] + l[i + 1][1]) / 2);
    g.lineTo(...l.at(-1));
    g.stroke();
    g.restore();
  }
  const sombra = (x, y, l, a = 0.3) => {
    g.save();
    g.globalAlpha *= a;
    oval(g, x, y, l, l * 0.16, K);
    g.restore();
  };

  // ---- atores
  function braco(D, de, ate, m) {
    const meio = [(de[0] + ate[0]) / 2, (de[1] + ate[1]) / 2 + 14];
    fio([de, meio, ate], 27, K);
    fio([de, meio, ate], 17, D.manga[m]);
    oval(g, ...ate, 17, 17, K);
    oval(g, ...ate, 12, 12, D.mao);
  }
  // maos: onde estão as duas, no corpo; segura: o que a mão da frente leva; alto: quanto saiu do chão
  function irmao(quem, t, x, { y = CHAO, e = 1.25, vira = false, r = 0, alto = 0, amassa = 0, cara, cabeca = 0, maos = [[-58, -64], [60, -72]], segura } = {}) {
    const D = quem === 'lume' ? LUME : AVESSO;
    const fome = 1 + Math.sin(t * 3.4 + (quem === 'lume' ? 0 : 1)) * 0.012; // respira
    sombra(x, y + 4, 80 * e * (1 - alto / 500));
    const s = fome * (1 - amassa);
    com(x, y - alto, () => {
      com(0, -176, () => por(peca(`${quem}.cabelo`, D.cabelo, { lado: 280, oy: 0.5 })), { r: (quem === 'lume' ? t * 0.35 : Math.sin(t * 9) * 0.03) + cabeca });
      braco(D, [-30, -106], maos[0], 0);
      por(peca(`${quem}.vestido`, D.vestido, { lado: 200, oy: 0.85 }));
      if (segura) com(...maos[1], segura);
      braco(D, [30, -106], maos[1], 1);
      const c = cara ?? 'normal';
      const agora = ['normal', 'ri'].includes(c) && piscando(t, D.mao.length + (quem === 'lume' ? 1 : 2)) ? 'pisca' : c;
      com(0, -118, () => g.translate(0, 118) || por(peca(`${quem}.${agora}`, (z) => D.rosto(z, agora), { lado: 300, oy: 0.9 })), { r: cabeca });
    }, { r, sx: (vira ? -e : e) * (1 + amassa * 0.6), sy: e * s });
  }
  function boneco(t, x, { y = CHAO + 12, e = 1.15, vira = false, r = 0, alto = 0, amassa = 0, noite = false, pisca, sorri = true } = {}) {
    const fecha = pisca ?? (sorri && piscando(t, 5));
    sombra(x, y + 2, 58 * e * (1 - alto / 400));
    com(x, y - alto, () => {
      por(peca(`boneco.${fecha}`, (z) => desenharBoneco(z, skin, { pisca: fecha }), { lado: 360, oy: 0.88 }));
      if (noite && !fecha) {
        oval(g, 47, -112, 19, 25, K);
        oval(g, 47, -112, 15, 21, '#ffcf3d');
        oval(g, 49, -111, 4, 16, K);
      }
    }, { r, sx: (vira ? -e : e) * (1 + amassa * 0.5), sy: e * (1 - amassa) });
  }
  // bicho em recortes: todos os contornos atrás, os miolos na frente
  function bicho(chave, x, y, { e = 1, vira = false, r = 0, alto = 0, amassa = 0, passo = 0, orelha = 0, a = 1 } = {}) {
    sombra(x, y + 2, 55 * e * (1 - alto / 400), 0.3 * a);
    com(x, y - alto, () => {
      const l = BICHOS_ARTE.get(chave).pecas;
      const giro = (p) => (p.papel === 'perna' ? Math.sin(passo + (p.fase ?? 0) * Math.PI) * 0.7 : p.papel === 'braco' ? Math.sin(passo + (p.fase ?? 0) * Math.PI) * 0.4 : p.papel === 'orelha' ? orelha : 0);
      for (const linha of [true, false])
        for (const p of l) {
          if (linha && p.solta) continue;
          const [px, py] = p.pivo ?? [0, 0];
          com(px, py, () => {
            g.translate(-px, -py);
            por(peca(`${p.nome}${linha}`, p.fn, { lado: 440, oy: 0.8, esp: linha ? 6 : 0 }));
          }, { r: chave.endsWith('N') ? 0 : giro(p) });
        }
    }, { r, a, sx: (vira ? -e : e) * (1 + amassa * 0.5), sy: e * (1 - amassa) });
  }
  const poeAgulha = (k = 1) => {
    g.scale(k, k);
    por(peca('agulha', agulha, { lado: 520, oy: 0.94, esp: 6 / k }));
  };

  // ---- cenários
  const pano = (t) => {
    fundo('pano', (z) => {
      cor(z, '#ecd6a8', '#d3b27a');
      z.globalAlpha = 0.16;
      z.strokeStyle = '#8a5a34';
      z.lineWidth = 2;
      z.beginPath();
      for (let x = -H - 40; x < W + 80; x += 22) {
        z.moveTo(x, -40);
        z.lineTo(x + H + 80, H + 40);
        z.moveTo(x + H + 80, -40);
        z.lineTo(x, H + 40);
      }
      z.stroke();
    });
    // dobras que passam, como um lençol no vento
    g.save();
    for (let i = 0; i < 5; i++) {
      const x = ((t * 70 + i * 330) % 1650) - 180;
      const d = g.createLinearGradient(x, 0, x + 190, 40);
      d.addColorStop(0, '#fff6e200');
      d.addColorStop(0.45, '#fff6e255');
      d.addColorStop(0.6, '#8a5a3430');
      d.addColorStop(1, '#8a5a3400');
      g.fillStyle = d;
      g.fillRect(x - 60, -40, 320, H + 80);
    }
    g.restore();
  };
  // cresce(x): 0 a 1, quanto do mato em x já brotou
  function mato(t, noite, cresce) {
    for (const m of MATO) {
      const p = cresce(m.x);
      if (p <= 0) continue;
      const k = noite ? 1 : 0;
      com(m.x, m.y, () => por(peca(`mato${m.flor}${k}`, (m.flor ? FLOR : TUFO)[k], { lado: 170, oy: 0.86, esp: m.flor ? 4 : 0 })), {
        r: Math.sin(t * (noite ? 5 : 2) + m.i) * 0.09, sx: 1, sy: mola(p) || 0.001,
      });
    }
  }
  function dia(t, { cresce = () => 1, sol = [1010, 130], giraSol = 1 } = {}) {
    fundo('diaCeu', (z) => cor(z, '#f4cf8c', '#fbeac2'));
    // nuvens de retalho
    for (const [x, y, k] of [[180, 120, 1], [620, 84, 0.7], [1240, 210, 0.9]])
      com(((x + t * 14 * k) % 1500) - 110, y, () => por(peca('nuvem', (z) => forma(z, [[-80, 8], [-62, -22], [-24, -40], [22, -34], [62, -18], [82, 10], [0, 20]], '#fff6e2'), { lado: 200, oy: 0.55, esp: 0 })), { sx: k, a: 0.85 });
    fio([[sol[0], -30], [sol[0], sol[1] - 40]], 4, '#9a5a22');
    com(...sol, () => por(peca('sol', botaoSol, { lado: 170, oy: 0.5, esp: 0 })), { r: Math.sin(t * 1.4) * 0.12, sx: giraSol, sy: 1 });
    fundo('diaMorro', (z) => forma(z, [[-60, 440], [240, 360], [560, 430], [900, 350], [1340, 430], [1340, 800], [-60, 800]], '#9cab5a'));
    fundo('diaChao', (z) => forma(z, [[-60, 540], [300, 480], [700, 530], [1340, 480], [1340, 800], [-60, 800]], '#7c8c4e'));
    mato(t, false, cresce);
  }
  function noite(t, { cresce = () => 1 } = {}) {
    fundo('noiteCeu', (z) => cor(z, '#1c1440', '#432c74'));
    com(1010, 130, () => por(peca('lua', olhoLua, { lado: 170, oy: 0.5, esp: 0 })), { sx: 1, sy: t % 2.7 < 0.14 ? 0.08 : 1 });
    fundo('noiteMorro', (z) => forma(z, [[-60, 440], [240, 380], [560, 430], [900, 370], [1340, 430], [1340, 800], [-60, 800]], '#33245c'));
    for (const [x, y, k] of [[110, 520, 1], [330, 480, 0.7], [960, 490, 0.8], [1170, 540, 1.1]])
      com(x, y, () => por(peca('arvore', ARVORE, { lado: 260, oy: 0.86, esp: 0 })), { r: Math.sin(t * 1.7 + x) * 0.05, sx: k });
    fundo('noiteChao', (z) => forma(z, [[-60, 540], [300, 490], [700, 530], [1340, 490], [1340, 800], [-60, 800]], '#231944'));
    for (const l of [[[60, 640], [220, 610], [330, 660]], [[520, 690], [690, 640], [860, 690]], [[930, 610], [1080, 640], [1230, 600]]]) fio(l, 6, '#8c2447', [14, 14], -t * 20);
    mato(t, true, cresce);
  }
  // a emenda entre dois mundos em x, ondulando; `lado` é o que fica recortado
  const onda = (x, t, k = 16) => Array.from({ length: 13 }, (_, i) => [x + Math.sin(i * 1.3 + t * 7) * k, -30 + i * 65]);
  function recorta(x, t, lado, fn, k) {
    g.save();
    g.beginPath();
    const l = onda(x, t, k);
    g.moveTo(lado < 0 ? -60 : W + 60, -60);
    for (const p of l) g.lineTo(...p);
    g.lineTo(lado < 0 ? -60 : W + 60, H + 60);
    g.closePath();
    g.clip();
    fn();
    g.restore();
  }
  function emenda(x, t, k) {
    const l = onda(x, t, k);
    fio(l, 15, K);
    for (let i = 0; i < 24; i++) {
      const y = 12 + i * 30;
      const p = Math.sin(((y + 30) / 65) * 1.3 + t * 7) * (k ?? 16);
      fio([[x + p - 24, y - 5], [x + p + 24, y + 5]], 7);
    }
  }
  function estouro(t, em, x, y, n = 18, forca = 1) {
    const p = vai(t, em, em + 1.3);
    if (p <= 0 || p >= 1) return;
    for (let i = 0; i < n; i++) {
      const a = acaso(i + em) * Math.PI * 2;
      const v = (160 + acaso(i * 3 + em) * 260) * forca;
      const c = ['#d8355a', '#f2a93c', '#fff2cf', '#8a68c4'][i % 4];
      com(x + Math.cos(a) * v * p, y + Math.sin(a) * v * p - 150 * p + 420 * p * p, () => {
        oval(g, 0, 0, 13, 13, K);
        oval(g, 0, 0, 9.5, 9.5, c);
        oval(g, -3, 0, 2, 2, K);
        oval(g, 3, 0, 2, 2, K);
      }, { r: p * 9, sx: 1 - p * p });
    }
  }
  const zzz = (t, x, y, a = 1) => {
    for (let i = 0; i < 3; i++) {
      const p = (t * 0.45 + i / 3) % 1;
      com(x + Math.sin(p * 7) * 16 + p * 60, y - p * 130, () => {
        fio([[-10, -10], [-9, -10], [10, -10]], 6, K);
        fio([[10, -10], [0, 0], [-10, 10]], 6, K);
        fio([[-10, 10], [0, 10], [10, 10]], 6, K);
      }, { sx: 0.6 + p, r: 0.2, a: a * Math.sin(p * Math.PI) });
    }
  };

  // ---- 1: 0 a 7,5. A agulha cai no meio do pano; os dois querem
  function cena1(t) {
    pano(t);
    const cai = vai(t, 1.05, 1.667);
    const treme = t > 1.667 ? Math.exp(-(t - 1.667) * 2.6) * Math.sin((t - 1.667) * 34) * 0.16 : 0;
    // cabo de guerra: um puxão por batida
    const briga = vai(t, 5, 5.3) * (1 - vai(t, 6.9, 7));
    const puxa = Math.sin(((t - 5) / TEMPO) * Math.PI) * briga;
    const solta = vai(t, 6.95, 7.5);
    const ax = 640 + puxa * 46 - passa(solta) * 200 * (solta > 0 ? 1 : 0);
    const ay = entre(-120, CHAO, cai * cai) - Math.sin(solta * Math.PI) * 120;
    const tomba = treme + puxa * 0.13 - solta * 0.5;
    const lumeX = trilha(t, [[2.3, -140], [2.95, 330], [4.6, 330], [5, 470]]) + puxa * 40 - solta * 60;
    const avX = trilha(t, [[3.1, 1420], [3.75, 950], [4.6, 950], [5, 810]]) + puxa * 40 + suave(solta) * 170;
    const anda = (a, b) => (t > a && t < b ? pulo(t, 0.22) * 26 : 0);
    const pega = vai(t, 4.75, 5);
    const olha = vai(t, 3.9, 4.2) * (1 - pega);
    fio([[ax - Math.sin(-tomba) * 405, ay - 405], [760 + Math.sin(t * 2) * 30, 130], [930, 250 + Math.sin(t * 2.6) * 30], [1100, 110], [1330, 200]], 6);
    irmao('lume', t, lumeX, {
      alto: anda(2.3, 2.95) + Math.sin(solta * Math.PI) * 60, r: puxa * 0.1 - briga * 0.08, amassa: t > 2.95 ? Math.exp(-(t - 2.95) * 6) * Math.cos((t - 2.95) * 22) * 0.14 : 0,
      cara: solta > 0 ? 'ri' : briga > 0.3 ? 'brava' : 'normal', cabeca: olha * -0.12, maos: [[-58, -64], [entre(60, 118, pega), entre(-72, -150, pega)]],
    });
    irmao('avesso', t, avX, {
      vira: true, alto: anda(3.1, 3.75) + Math.sin(solta * Math.PI) * 40, r: -puxa * 0.1 - briga * 0.08 - suave(solta) * -1.35, amassa: t > 3.75 ? Math.exp(-(t - 3.75) * 6) * Math.cos((t - 3.75) * 22) * 0.14 : 0,
      cara: solta > 0 ? 'susto' : 'ri', cabeca: olha * -0.12, maos: [[-58, -64], [entre(60, 118, pega), entre(-72, -150, pega)]],
    });
    sombra(ax, CHAO + 4, 60 * cai);
    if (cai > 0) com(ax, ay, () => poeAgulha(), { r: tomba });
    // o pano racha onde ela bate
    if (t > 1.667) for (let i = 0; i < 7; i++) {
      const a = -Math.PI * (i / 6);
      const p = vai(t, 1.667, 1.95);
      if (p < 1) fio([[640 + Math.cos(a) * 40, CHAO + Math.sin(a) * 20], [640 + Math.cos(a) * (40 + 110 * p), CHAO + Math.sin(a) * (20 + 70 * p)]], 8 * (1 - p), K);
    }
  }

  // ---- 2: 7,5 a 17,5. Ela corre costurando, e o dia nasce atrás dela
  const frente2 = (t) => trilha(t, [[7.5, 60], [12.3, 1360]]);
  function cena2(t) {
    pano(t);
    const f = frente2(t);
    const quando = (x) => 7.5 + 4.8 * vai(x, 60, 1360); // perto o bastante da curva da corrida
    const brota = (x) => (f > x ? vai(t, quando(x), quando(x) + 0.8) : 0);
    const desce = mola(vai(t, 10.6, 12.2));
    recorta(f, t, -1, () => dia(t, { cresce: brota, sol: [1010, entre(-120, 130, desce)] }));
    if (f < W + 40) emenda(f, t);
    // ela volta e costura você, de baixo para cima; depois passa por trás dos dois
    const cost = vai(t, 13, 14.9);
    const ela = () => {
      const volta = t > 12.35;
      const lx = volta ? trilha(t, [[12.35, 1400], [12.95, 985], [15, 985], [16, 420]]) : f - 70;
      const correndo = !volta || t < 12.95 || (t > 15.1 && t < 16);
      const ponto = Math.sin(t * 15) * 18;
      const alt = 300 * cost;
      irmao('lume', t, lx, {
        vira: volta && t < 16, alto: correndo ? pulo(t, 0.27) * 34 : pulo(t) * 6, r: correndo ? 0.08 * (volta ? -1 : 1) : 0, cara: t > 14.9 || t < 9 ? 'ri' : 'normal',
        maos: !volta ? [[-70, -90 + ponto], [92, -118 + ponto]] : t > 12.9 && t < 15 ? [[-58, -64], [92, entre(-24, -170, cost) + ponto * 0.5]] : [[-70, -120 - pulo(t) * 40], [70, -120 - pulo(t) * 40]],
        segura: t < 15 ? () => { g.rotate(-Math.PI / 2); g.translate(0, 74); poeAgulha(0.36); } : null,
      });
      if (cost > 0 && cost < 1) fio([[lx - 150, CHAO - 30 - alt * 0.7], [880, CHAO - 90 - alt * 0.5], [840, CHAO - alt * 1.1]], 5);
    };
    if (t > 15) ela();
    // o coelho sai do chão já pulando
    const c = vai(t, 9.6, 10.3);
    if (c > 0) coelhinho(t, c);
    if (t > 12.5) {
      const x = 760;
      if (cost < 1) {
        const p = suave(vai(t, 12.5, 12.9));
        const alto = 300 * cost;
        com(x, CHAO + 12, () => {
          const molde = peca('molde', (z) => {
            desenharBoneco(z, skin);
            z.globalCompositeOperation = 'source-in';
            z.fillStyle = '#fff2cf';
            z.fillRect(-300, -400, 600, 500);
          }, { lado: 360, oy: 0.88 });
          por(molde);
          g.save();
          g.beginPath();
          g.rect(-200, -alto, 400, alto + 40);
          g.clip();
          por(peca('boneco.true', (z) => desenharBoneco(z, skin, { pisca: true }), { lado: 360, oy: 0.88 }));
          g.restore();
          if (cost > 0) fio(Array.from({ length: 9 }, (_, i) => [-78 + i * 20, -alto + (i % 2 ? 7 : -7)]), 6);
        }, { sx: 1.15 * p, sy: 1.15 * p });
      } else {
        const s = t - 15;
        boneco(t, x, { alto: s < 0.75 ? Math.sin(vai(s, 0, 0.75) * Math.PI) * 130 : pulo(t) * 16 * (1 - vai(t, 16.5, 17)), amassa: s > 0.7 ? Math.exp(-(s - 0.7) * 6) * Math.cos((s - 0.7) * 20) * 0.22 : 0, r: s < 0.75 ? 0 : Math.sin(t * 7.5) * 0.07, pisca: s < 0.12 });
      }
    }
    if (t <= 15) ela();
    estouro(t, 15, 760, 520, 26);
    estouro(t, 9.7, 400, 600, 10, 0.6);
  }
  function coelhinho(t, c = 1) {
    const n = Math.floor(t / TEMPO);
    const p = pulo(t);
    bicho('coelho', trilha(t, [[14.9, 400 + Math.sin(n * 2.4) * 10], [16.6, 610]]), 655, { e: 1.15 * mola(c), alto: p * 40, amassa: (1 - p) * 0.12, orelha: -p * 0.35, vira: t < 14.9 && n % 4 === 3 });
  }

  // ---- 3: 17,5 a 27,5. Ela dorme; ele chega de mansinho e puxa o pano por cima de tudo
  const dobra = (t) => trilha(t, [[22.5, 1330], [22.85, 1235], [23.3, 1250], [23.65, 1130], [24.1, 1150], [25, -140]]);
  function cena3(t) {
    const F = dobra(t);
    const escurece = vai(t, 17.5, 22);
    const dormindo = vai(t, 18, 18.8);
    const sacode = t > VIRADA ? Math.exp(-(t - VIRADA) * 5) * (calmo ? 0 : 26) : 0;
    g.save();
    g.translate(Math.sin(t * 71) * sacode, Math.cos(t * 83) * sacode);
    const personagens = (naNoite) => {
      if (!naNoite) {
        irmao('lume', t, 420, { cara: t < 18 ? 'normal' : 'dorme', amassa: dormindo * 0.1 + Math.sin(t * 2.2) * 0.02 * dormindo, r: dormindo * -0.06, cabeca: dormindo * 0.16, maos: [[-58, -64], entreP([60, -72], [30, -62], dormindo)], alto: 0 });
        zzz(t, 500, 380, dormindo);
        boneco(t, 760, { r: Math.sin(t * 2) * 0.03, vira: t > 21 && t < 22.4 });
        bicho('coelho', 610, 655, { e: 1.15, amassa: 0.06 + Math.sin(t * 2.6) * 0.03, orelha: t > 21 ? 0.25 : 0, vira: t < 21 });
      } else {
        // ela segue dormindo, agora debaixo do pano
        forma(g, [[310, 668], [340, 612], [410, 580 - Math.sin(t * 2.2) * 6], [490, 606], [530, 668]], '#3a2a68');
        fio([[330, 640], [400, 606], [505, 632]], 5, '#8c2447', [12, 12]);
        zzz(t, 470, 560);
        const vira = vai(t, 25.2, 26);
        boneco(t, 760, { noite: true, alto: Math.sin(vai(t, 25, 25.45) * Math.PI) * 60, vira: t > 25.6, sorri: false, r: t > 25.9 ? Math.sin(t * 40) * 0.03 : 0 });
        const cresce = mola(vai(t, 25.95, 26.8));
        if (vira < 1) bicho('coelho', 960 + Math.sin(t * 75) * 9 * vira, 655, { e: 1.15 * (1 + vira * 0.25), amassa: Math.sin(t * 50) * 0.14 * vira, vira: true });
        else bicho('coelhoN', 960, 662, { e: entre(0.8, 1.55, cresce), vira: true, amassa: Math.sin(t * 24) * 0.05, r: Math.sin(t * 13) * 0.05 });
      }
    };
    if (t < VIRADA) {
      dia(t);
      personagens(false);
      g.fillStyle = `rgba(74, 40, 96, ${0.42 * escurece})`;
      g.fillRect(-50, -50, W + 100, H + 100);
    }
    const doOutro = () => {
      noite(t, { cresce: (x) => vai(F, x + 60, x - 240) });
      personagens(true);
    };
    if (t >= VIRADA) doOutro();
    else if (F < W + 30) recorta(F, t, 1, doOutro, 10);
    // o avesso do pano, dobrado por cima do dia
    if (F < W + 30 && F > -260) {
      const largo = 40 + vai(F, 1330, 700) * 190;
      const e = onda(F, t, 10);
      const d = e.map(([x, y], i) => [x - largo * (0.75 + 0.25 * Math.sin(i * 0.9 + t * 9)), y]);
      g.save();
      g.beginPath();
      g.moveTo(...e[0]);
      for (const p of [...e, ...d.reverse()]) g.lineTo(...p);
      g.closePath();
      const c = g.createLinearGradient(F - largo, 0, F, 0);
      c.addColorStop(0, '#8f6a3c');
      c.addColorStop(0.35, '#d9bb85');
      c.addColorStop(1, '#a87f4a');
      g.fillStyle = c;
      g.fill();
      g.lineWidth = 9;
      g.strokeStyle = K;
      g.stroke();
      g.restore();
      fio(e.map(([x, y]) => [x - 18, y]), 7, LINHA, [16, 14]);
    }
    // ele: espia, entra na ponta dos pés, agarra a barra e corre com ela
    if (t > 19.9) {
      const chegada = trilha(t, [[19.9, 1420], [20.4, 1235], [21.1, 1235], [21.4, 1290], [22.4, 1130], [22.6, 1130]]);
      const x = t < 22.6 ? chegada : t < 24.1 ? F + 40 : Math.max(F + 40, 330 + 260 * vai(t, 24.7, 25));
      const correndo = t > 24.1 && t < VIRADA;
      const passinho = t > 21.4 && t < 22.4;
      const puxao = t > 22.6 && t < 24.1 ? Math.abs(Math.sin((t - 22.6) * 4)) : 0;
      const fim = t > VIRADA;
      irmao('avesso', t, fim ? entre(590, 560, vai(t, 25, 25.3)) : x, {
        vira: !fim, y: CHAO + 6, r: fim ? -0.16 * (1 - vai(t, 25, 25.4)) : t < 21.1 ? -0.14 : correndo ? -0.2 : puxao * 0.16, alto: correndo ? pulo(t, 0.17) * 34 : passinho ? pulo(t, 0.21) * 24 : fim ? pulo(t, 0.16) * 14 : 0,
        cara: t < 22.5 ? 'malandro' : 'ri', amassa: passinho ? 0.07 : fim ? Math.sin(t * 34) * 0.04 : 0, cabeca: fim ? Math.sin(t * 17) * 0.08 : 0,
        maos: fim ? [[-74, -130], [78, -134]] : t > 22.4 ? [[-20, -80], [70, -112]] : [[20, -96], [52, -100 + Math.sin(t * 20) * 5]],
      });
    }
    g.restore();
    const clarao = t > VIRADA ? Math.exp(-(t - VIRADA) * 6) : 0;
    if (clarao > 0.02) {
      g.fillStyle = `rgba(255, 60, 110, ${clarao * (calmo ? 0.25 : 0.75)})`;
      g.fillRect(-60, -60, W + 120, H + 120);
    }
  }
  const entreP = (a, b, p) => [entre(a[0], b[0], p), entre(a[1], b[1], p)];

  // ---- 4: 27,5 a 35. Meio compasso para cada um, e você no meio
  const vez = (t) => Math.floor((t - 27.5) / 1.25);
  const ALVO = [1000, 270, 1030, 240, 1000, 640];
  function frente4(t) {
    const k = Math.max(0, Math.min(5, vez(t)));
    const antes = k ? ALVO[k - 1] : 240;
    return entre(antes, ALVO[k], mola(vai(t, 27.5 + k * 1.25, 28.4 + k * 1.25)));
  }
  function cena4(t) {
    const F = frente4(t);
    const k = Math.max(0, Math.min(5, vez(t)));
    const bate = Math.exp(-((t - 27.5) % 1.25) * 7) * (t < 34.9 && !calmo ? 1 : 0);
    const parou = vai(t, 33.95, 34.2);
    const x = F + (parou ? Math.sin(t * 60) * 3 * (1 - vai(t, 34.3, 34.5)) : 0);
    g.save();
    g.translate(640, 420);
    g.scale(1 + bate * 0.035, 1 + bate * 0.035);
    g.translate(-640 + Math.sin(t * 77) * bate * 9, -420);
    const meio = (deNoite) => {
      const susto = Math.exp(-((t - 27.5) % 1.25) * 5);
      boneco(t, 640, { noite: deNoite, r: parou ? 0 : (k % 2 ? 1 : -1) * 0.1 * (1 - susto), alto: parou ? 0 : susto * 26, vira: !parou && k % 2 === 0, sorri: false, pisca: t > 34.35 && t < 34.5 ? true : undefined });
      const cx = 850;
      if (deNoite) bicho('coelhoN', cx, 668, { e: 1.05, vira: true, amassa: Math.sin(t * 26) * 0.06 });
      else bicho('coelho', cx, 660, { e: 1.1, vira: true, alto: pulo(t, TEMPO / 2) * 30, orelha: -0.2 });
    };
    // o dia inteiro por baixo e a noite recortada por cima: um recorte só, sem fresta
    dia(t);
    meio(false);
    recorta(x, t, 1, () => {
      noite(t);
      meio(true);
    });
    emenda(x, t);
    const forcaL = k % 2 === 0;
    const esforco = Math.sin(t * 30) * 5;
    const longe = 175 + parou * 95;
    irmao('lume', t, Math.max(120, x - longe), { y: CHAO + 20, r: forcaL ? 0.2 : -0.14, cara: parou ? 'normal' : forcaL ? 'brava' : 'susto', alto: parou ? 0 : pulo(t, 0.2) * 16, cabeca: parou * -0.1, maos: [[20, -90 + esforco], [118, -118 - esforco]], segura: () => { g.rotate(-1.5 * (1 - parou)); g.translate(0, 70); poeAgulha(0.34); } });
    irmao('avesso', t, Math.min(1170, x + longe), { y: CHAO + 20, vira: true, r: forcaL ? -0.14 : 0.2, cara: parou ? 'malandro' : forcaL ? 'susto' : 'ri', alto: parou ? 0 : pulo(t + 0.1, 0.2) * 16, cabeca: parou * -0.1, maos: [[20, -90 - esforco], [118, -118 + esforco]] });
    for (let i = 0; i < 6; i++) if (t < 34) estouro(t, 27.5 + i * 1.25, i ? ALVO[i - 1] : 240, 420, 9, 0.8);
    g.restore();
  }

  // ---- 5: 35 a 47,5. Só você no escuro. Aí o fogo pega
  const OLHOS = [[190, 330, 1.3, 35.4], [1080, 280, 1.1, 36.1], [420, 190, 0.8, 36.7], [900, 170, 0.9, 37.2], [90, 480, 1.6, 37.7], [1200, 460, 1.8, 38.2], [660, 110, 0.7, 38.6], [280, 540, 1.5, 39], [1010, 520, 1.6, 39.3]];
  function cena5(t) {
    const aceso = t >= FOGO;
    const luz = mola(vai(t, FOGO, FOGO + 0.9)) * (aceso ? 1 : 0);
    const treme = 1 + Math.sin(t * 17) * 0.03 + Math.sin(t * 29) * 0.02;
    fundo('breu', (z) => {
      cor(z, '#0b071b', '#171034');
      forma(z, [[-60, 520], [300, 470], [700, 505], [1340, 470], [1340, 800], [-60, 800]], '#110b28');
    });
    if (luz > 0) {
      halo(700, 560, 640 * luz * treme, '#ff9a2e88');
      oval(g, 640, 620, 430 * luz, 100 * luz, '#5a4a3a');
      oval(g, 640, 620, 350 * luz, 78 * luz, '#83693f');
    } else halo(560, 560, 210, '#6a5aa855');
    for (const [x, y, k, em] of OLHOS) {
      const abre = vai(t, em, em + 0.18);
      if (!abre) continue;
      const perto = vai(t, em, FOGO);
      const foge = vai(t, FOGO + 0.08 + acaso(x) * 0.25, FOGO + 0.8 + acaso(x) * 0.3);
      if (foge >= 1) continue;
      const px = entre(x, entre(x, 640, 0.13), perto) + (x - 640) * foge * 0.9;
      const py = entre(y, entre(y, 520, 0.1), perto) - foge * 40;
      const e = k * (1 + perto * 0.45) * (aceso ? 1.25 : 1) * (1 - foge * 0.6);
      const fecha = (t + em * 3) % 2.3 < 0.12 ? 0.1 : 1;
      for (const d of [-1, 1])
        com(px + d * 19 * e, py, () => {
          forma(g, [[-13, 0], [0, -11], [13, 0], [0, 10]], aceso ? '#fff2b0' : '#ffcf3d');
          oval(g, 0, 0, aceso ? 1.8 : 3, 8, K);
        }, { r: d * 0.18, sx: e, sy: e * abre * fecha, a: 1 - foge });
    }
    // a costura corre em volta da luz
    const volta = suave(vai(t, 40.25, 42.2));
    if (volta > 0) {
      const l = Array.from({ length: Math.ceil(volta * 60) + 1 }, (_, i) => {
        const a = Math.PI * 0.5 + Math.min(i / 60, volta) * Math.PI * 2;
        return [640 + Math.cos(a) * 430, 620 + Math.sin(a) * 100];
      });
      if (l.length > 2) fio(l, 9, LINHA, [22, 16]);
      if (volta < 1) com(...l.at(-1), () => poeAgulha(0.3), { r: 2.2 });
    }
    // a fogueira: primeiro só as pedras e as faíscas
    com(780, 640, () => por(peca('pedras', (z) => pedras(z, [[-44, 0, 13], [-24, 8, 14], [0, 11, 14], [25, 8, 14], [45, 0, 13]]), { lado: 170, oy: 0.6 })), { sx: 1.5, a: aceso ? 1 : 0.55 });
    for (const em of [38.35, 39.15, 39.6]) estrelinhas(t, em);
    if (aceso) {
      const f = Math.floor(t * 11) % 4;
      const nasce = mola(vai(t, FOGO, FOGO + 0.6));
      com(780, 640, () => por(peca(`fogo${f}`, (z) => { z.scale(1 + [0, 0.06, -0.04, 0.03][f], 1 + [0, -0.07, 0.08, 0.03][f]); z.transform(1, 0, [0, 0.07, -0.05, -0.09][f], 1, 0, 0); chama(z, 0, 0, 1.5); }, { lado: 220, oy: 0.85, esp: 4 })), { sx: 1.7 * nasce * treme, sy: 1.7 * nasce * (2 - treme) });
      halo(780, 560, 260 * luz * treme, '#ffd98a55');
      for (let i = 0; i < 14; i++) {
        const p = (t * 0.5 + acaso(i)) % 1;
        oval(g, 780 + Math.sin(p * 8 + i) * 34 + (acaso(i * 7) - 0.5) * 60, 560 - p * 330, 3.4 * (1 - p), 3.4 * (1 - p), '#ffb347');
      }
    }
    // o coelho volta ao que era e vem se aquecer
    const vem = vai(t, 41.3, 42.9);
    if (vem > 0) bicho('coelho', entre(1330, 960, vem), 655, { e: 1.15, vira: true, alto: vem < 1 ? pulo(t, 0.3) * 46 : 0, orelha: vem < 1 ? -0.25 : Math.sin(t * 2) * 0.05, amassa: vem < 1 ? 0 : 0.05 });
    // e o duende, claro
    const roubou = t > 45;
    const dx = trilha(t, [[43.3, -90], [44.85, 395], [45.05, 395], [46.4, -180]]);
    const susto = vai(t, 45.35, 45.5);
    if (!roubou) fruta(452, 650);
    boneco(t, 580, {
      alto: aceso ? Math.sin(vai(t, FOGO, FOGO + 0.5) * Math.PI) * 50 + Math.sin(vai(t, 45.35, 45.7) * Math.PI) * 60 : 0, noite: !aceso, vira: susto > 0 || (!aceso && Math.floor(t * 1.6) % 2 === 0), sorri: aceso,
      r: aceso ? Math.sin(t * 3.7) * 0.05 : Math.sin(t * 46) * 0.025, amassa: aceso ? 0 : 0.07,
    });
    if (t > 43.3 && t < 46.4) {
      bicho('duende', dx, 662, { e: 1.35, vira: roubou, passo: t * (roubou ? 26 : 11), alto: pulo(t, roubou ? 0.12 : 0.28) * (roubou ? 16 : 7) });
      if (roubou) fruta(dx - 20, 650 - 125);
    }
    if (susto > 0 && t < 46.6)
      com(610, 330, () => {
        fio([[0, 0], [-1, 20], [-2, 44]], 22, K);
        fio([[0, 0], [-1, 20], [-2, 44]], 13);
        oval(g, -3, 70, 11, 11, K);
        oval(g, -3, 70, 7, 7, LINHA);
      }, { sx: passa(susto), r: 0.12 });
  }
  function fruta(x, y) {
    oval(g, x, y, 21, 20, K);
    oval(g, x, y, 16, 15, '#d8453a');
    oval(g, x - 5, y - 5, 5, 4, '#f59a7c');
    fio([[x, y - 14], [x + 2, y - 22], [x + 6, y - 28]], 5, '#566a38');
  }
  function estrelinhas(t, em) {
    const p = vai(t, em, em + 0.35);
    if (p <= 0 || p >= 1) return;
    halo(780, 610, 150, '#ffd98aaa', 1 - p);
    for (let i = 0; i < 9; i++) {
      const a = -Math.PI * acaso(i + em);
      const d = 20 + p * 100;
      fio([[780 + Math.cos(a) * d, 615 + Math.sin(a) * d], [780 + Math.cos(a) * (d + 6), 615 + Math.sin(a) * (d + 6)], [780 + Math.cos(a) * (d + 14), 615 + Math.sin(a) * (d + 14)]], 5 * (1 - p), '#ffcf3d');
    }
  }

  // ---- a câmera: [t, x, y, aproxima]
  const CAMERA = [
    [0, 640, 360, 1.25], [1.6, 640, 380, 1.12], [2.4, 640, 360, 1], [4.6, 640, 370, 1.03], [5, 640, 420, 1.14], [6.9, 640, 420, 1.2], [7.5, 640, 360, 1],
    [12.4, 640, 360, 1], [13, 800, 440, 1.32], [14.9, 790, 450, 1.38], [15.3, 700, 380, 1.08], [17.5, 640, 360, 1],
    [18, 600, 380, 1.05], [19.8, 540, 410, 1.2], [20.3, 900, 390, 1.22], [22.4, 880, 390, 1.2], [23, 800, 370, 1.06], [24.4, 640, 360, 1],
    [25.7, 640, 360, 1], [26.3, 860, 470, 1.42], [27.4, 890, 490, 1.55], [27.5, 640, 360, 1],
    [33.9, 640, 360, 1], [34.4, 640, 470, 1.45], [34.99, 640, 480, 1.5], [35, 560, 480, 1.7], [39.9, 620, 440, 1.32], [40.4, 660, 400, 1.06], [43, 640, 380, 1.03], [45, 560, 420, 1.14], [47.5, 660, 420, 1.1],
  ];
  function camera(t) {
    for (let i = 1; i < CAMERA.length; i++)
      if (t < CAMERA[i][0]) {
        const [a, b] = [CAMERA[i - 1], CAMERA[i]];
        const p = suave(vai(t, a[0], b[0]));
        return [1, 2, 3].map((k) => entre(a[k], b[k], p));
      }
    return CAMERA.at(-1).slice(1);
  }
  // escurece fora de um círculo: abre e fecha as cenas
  function iris(x, y, r) {
    if (r > 900) return;
    g.save();
    g.strokeStyle = '#120a18';
    g.lineWidth = 1600;
    g.beginPath();
    g.arc(x, y, Math.max(0, r) + 800, 0, Math.PI * 2);
    g.stroke();
    if (r > 4) {
      g.lineWidth = 7;
      g.strokeStyle = LINHA;
      g.setLineDash([20, 15]);
      g.beginPath();
      g.arc(x, y, r + 12, 0, Math.PI * 2);
      g.stroke();
    }
    g.restore();
  }

  return {
    // antes do primeiro toque: os dois espiam a agulha, cada um do seu lado
    capa(t) {
      g.setTransform(q, 0, 0, q, 0, 0);
      pano(t);
      const espia = (n) => suave(vai(Math.sin(t * 0.9 + n), -0.5, 0.3));
      fio([[640, 60], [780 + Math.sin(t * 2) * 20, 130], [950, 60 + Math.sin(t * 2.6) * 20], [1330, 150]], 6);
      irmao('lume', t, entre(60, 250, espia(0)), { e: 1.5, y: 690, r: 0.08, alto: pulo(t) * 8 });
      irmao('avesso', t, entre(1220, 1030, espia(2.4)), { e: 1.5, y: 690, vira: true, r: -0.08, alto: pulo(t + 0.4) * 8, cara: 'malandro' });
      com(640, 330, () => poeAgulha(0.6), { r: Math.sin(t * 1.3) * 0.1 });
    },
    desenhar(t) {
      g.setTransform(q, 0, 0, q, 0, 0);
      const [cx, cy, z] = camera(t);
      const k = Math.max(1, z);
      // a beirada do palco nunca aparece
      const px = Math.max(W / 2 / k, Math.min(W - W / 2 / k, cx));
      const py = Math.max(H / 2 / k, Math.min(H - H / 2 / k, cy));
      g.save();
      g.translate(W / 2, H / 2);
      g.scale(k, k);
      g.translate(-px, -py);
      [cena1, cena2, cena3, cena4, cena5][CENAS.findLastIndex((x) => t >= x)](t);
      g.restore();
      if (t < 1.2) iris(640, 400, 900 * suave(vai(t, 0.05, 1.15)) + 2);
      if (t > 34.6 && t < 35.6) iris(640, t < 35 ? 430 : 400, t < 35 ? 900 * (1 - suave(vai(t, 34.6, 35))) : 900 * suave(vai(t, 35.05, 35.6)));
      if (t > 46.6) iris(740, 440, 900 * (1 - suave(vai(t, 46.6, 47.4))));
    },
    // pinta um instante de cada cena para os recortes caros já estarem prontos; um por chamada, até devolver false
    aquecer: (() => {
      const l = [4, 6, 9, 11, 14, 16, 19, 20.5, 23, 24.5, 26.5, 28, 29.5, 34.4, 38.5, 40.1, 40.2, 40.3, 40.4, 44, 45.6];
      return function () {
        const t = l.shift();
        if (t === undefined) return false;
        this.desenhar(t);
        return true;
      };
    })(),
  };
}
