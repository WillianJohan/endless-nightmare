// Desenha tudo uma vez, ao abrir, e arruma numa folha só.
import { criarPincel } from './pincel.js';
import { NATUREZA } from './natureza.js';
import { GENTE_PARTES } from './gente.js';
import { BICHOS_PARTES } from './bichos.js';
import { ICONES } from './itens.js';
import { PECAS_ARTE, FOGO } from './pecas.js';

export const LADO = 2048;
const FOLGA = 5;

function lista() {
  const l = [];
  const por = (nome, w, h, alto, px, py, fn) => l.push({ nome, w, h, alto, px, py, fn });
  for (const [k, [w, h, alto, fn]] of Object.entries(NATUREZA)) {
    por(k, w, h, alto, 0.5, 1, (p) => fn(p, false));
    por(`${k}N`, w, h, alto, 0.5, 1, (p) => fn(p, true));
  }
  for (const [k, [w, h, alto, px, py, fn]] of Object.entries(GENTE_PARTES)) por(k, w, h, alto, px, py, fn);
  for (const [b, partes] of Object.entries(BICHOS_PARTES)) for (const [k, [w, h, alto, px, py, fn]] of Object.entries(partes)) por(`${b}_${k}`, w, h, alto, px, py, fn);
  for (const [k, fn] of Object.entries(ICONES)) por(`i_${k}`, 96, 96, 0.62, 0.5, 0.94, fn);
  for (const [k, [w, h, alto, fn]] of Object.entries(PECAS_ARTE)) por(`c_${k}`, w, h, alto, 0.5, 0.98, (p) => fn(p));
  FOGO.forEach(([w, h, alto, fn], k) => por(`fogo${k}`, w, h, alto, 0.5, 0.96, fn));
  // manchas usadas por efeitos
  por('sombra', 64, 64, 1, 0.5, 0.5, ({ ctx }) => { const g = ctx.createRadialGradient(32, 32, 4, 32, 32, 31); g.addColorStop(0, '#000'); g.addColorStop(0.75, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, 64, 64); });
  por('fumaca', 64, 64, 0.5, 0.5, 0.5, (p) => p.bola(32, 32, 24, 22, '#d9d2c6', { linha: 3 }));
  por('faisca', 24, 24, 0.12, 0.5, 0.5, (p) => p.ponto(12, 12, 8, '#ffb43a').ponto(12, 12, 4, '#fff0b0'));
  por('esporo', 24, 24, 0.12, 0.5, 0.5, (p) => p.ponto(12, 12, 7, '#d6cfe6'));
  por('gota', 40, 40, 0.34, 0.5, 0.5, (p) => p.bola(20, 20, 14, 13, '#a8ec2e', { linha: 3, luz: 0.5 }));
  por('folha', 32, 24, 0.2, 0.5, 0.5, (p) => p.forma([[3, 12], [14, 3], [29, 11], [15, 20]], '#7f9148', { linha: 2.4, torto: 1 }));
  por('lasca', 32, 20, 0.2, 0.5, 0.5, (p) => p.forma([[3, 10], [22, 3], [29, 10], [8, 17]], '#a07448', { linha: 2.4, torto: 1, reta: true }));
  por('corte', 150, 150, 1.7, 0.5, 0.5, ({ ctx }) => { ctx.fillStyle = '#fff4dc'; ctx.beginPath(); ctx.arc(75, 75, 70, -1.1, 1.1); ctx.arc(52, 75, 66, 0.95, -0.95, true); ctx.fill(); });
  return l;
}

export function criarAtlas(novaTela = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h })) {
  const folha = novaTela(LADO, LADO);
  const ctx = folha.getContext('2d', { willReadFrequently: true });
  const S = {};
  const l = lista().sort((a, b) => b.h - a.h);
  let x = 0; let y = 0; let alta = 0;
  for (const d of l) {
    const w = d.w + FOLGA * 2; const h = d.h + FOLGA * 2;
    if (x + w > LADO) { x = 0; y += alta; alta = 0; }
    alta = Math.max(alta, h);
    if (y + h > LADO) throw new Error(`folha de arte cheia em ${d.nome}`);
    ctx.save();
    ctx.beginPath(); ctx.rect(x + 1, y + 1, w - 2, h - 2); ctx.clip();
    ctx.translate(x + FOLGA, y + FOLGA);
    d.fn(criarPincel(ctx, d.nome.replace(/N$/, '')));
    ctx.restore();
    const k = d.alto / d.h; // blocos por pixel
    S[d.nome] = {
      nome: d.nome, x, y, w, h,
      uv: [x / LADO, y / LADO, w / LADO, h / LADO],
      larg: w * k, alto: h * k,
      px: (d.px * d.w + FOLGA) / w, py: (d.py * d.h + FOLGA) / h,
    };
    x += w;
  }
  return { folha, S, usado: (y + alta) / LADO };
}
// recorta um desenho como imagem para a interface
export function recorte(atlas, nome, lado = 96) {
  const s = atlas.S[nome];
  const c = document.createElement('canvas');
  c.width = c.height = lado;
  const k = Math.min(lado / s.w, lado / s.h);
  c.getContext('2d').drawImage(atlas.folha, s.x, s.y, s.w, s.h, (lado - s.w * k) / 2, (lado - s.h * k) / 2, s.w * k, s.h * k);
  return c.toDataURL();
}
