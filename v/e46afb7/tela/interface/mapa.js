// O mapa dos lugares já visitados. O que foi visto fica guardado neste aparelho, por mundo.
import { el } from './base.js';
import { retratoBoneco } from './arte/boneco.js';
import { iconeDe } from './arte/icones.js';

const CELA = 8; // blocos por quadradinho visto
const VE = 18; // até onde se enxerga em volta, em blocos
const CORES = { floresta: '#5f8058', pinheiral: '#3f6a62', campina: '#94a05a', brejo: '#5e7a6a' };
const AGUA = '#2f7480';

export class Mapa {
  constructor() {
    this.tela = el('canvas.cartografia', { width: 880, height: 430, 'data-teste': 'mapa' });
    this.raiz = el('.moldura', {}, this.tela);
    this.vistos = new Set();
    this.onde = null;
    this.nome = null;
    this.escala = 4; // pixels do desenho por bloco
    this.desvio = [0, 0];
    this.tela.addEventListener('wheel', (e) => this.zoom(e.deltaY > 0 ? 0.8 : 1.25), { passive: true });
    let de = null;
    this.tela.addEventListener('pointerdown', (e) => {
      de = [e.clientX, e.clientY];
      this.tela.setPointerCapture(e.pointerId);
    });
    this.tela.addEventListener('pointermove', (e) => {
      if (!de) return;
      this.arrastar(de[0] - e.clientX, de[1] - e.clientY);
      de = [e.clientX, e.clientY];
    });
    this.tela.addEventListener('pointerup', () => {
      de = null;
    });
  }
  // nome identifica o mundo neste aparelho; null não guarda (mundo de teste)
  trocarMundo(nome) {
    this.nome = nome && `en-mapa-${nome}`;
    this.vistos = new Set();
    this.onde = null;
    this.desvio = [0, 0];
    try {
      if (this.nome) this.vistos = new Set(JSON.parse(localStorage.getItem(this.nome) ?? '[]'));
    } catch {
      /* sem acesso: vale só nesta visita */
    }
  }
  marcar(x, z) {
    const onde = `${Math.floor(x / 4)},${Math.floor(z / 4)}`;
    if (onde === this.onde) return;
    this.onde = onde;
    let novo = false;
    for (let cz = Math.floor((z - VE) / CELA); cz <= Math.floor((z + VE) / CELA); cz++)
      for (let cx = Math.floor((x - VE) / CELA); cx <= Math.floor((x + VE) / CELA); cx++) {
        const k = `${cx},${cz}`;
        if (this.vistos.has(k) || Math.hypot((cx + 0.5) * CELA - x, (cz + 0.5) * CELA - z) > VE + 3) continue;
        this.vistos.add(k);
        novo = true;
      }
    if (!novo || !this.nome) return;
    try {
      localStorage.setItem(this.nome, JSON.stringify([...this.vistos].slice(-12000)));
    } catch {
      /* sem espaço: o mapa só não é lembrado */
    }
  }
  viu(x, z) {
    return this.vistos.has(`${Math.floor(x / CELA)},${Math.floor(z / CELA)}`);
  }
  zoom(k) {
    this.escala = Math.max(1.5, Math.min(9, this.escala * k));
    this.visto = null;
  }
  arrastar(dx, dy) {
    this.desvio[0] += dx / this.escala;
    this.desvio[1] += dy / this.escala;
    this.visto = null;
  }
  desenhar(v) {
    const { eu, terreno } = v;
    const onde = `${Math.floor(eu.x)},${Math.floor(eu.z)}`;
    const chave = `${onde}|${this.vistos.size}|${this.escala}|${this.desvio}|${eu.trouxas.length}|${eu.cama?.id}`;
    const amigos = v.jogadores.filter((j) => j.id !== eu.id && j.on && !j.morto);
    const junto = chave + amigos.map((j) => `${Math.floor(j.x)},${Math.floor(j.z)}`).join();
    if (this.visto === junto) return;
    this.visto = junto;
    const g = this.tela.getContext('2d');
    const { width: w, height: h } = this.tela;
    const e = this.escala;
    const px = (x) => w / 2 + (x - eu.x - this.desvio[0]) * e;
    const pz = (z) => h / 2 + (z - eu.z - this.desvio[1]) * e;
    g.fillStyle = '#d9bb85';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#c4a06c';
    g.lineWidth = 2;
    for (let x = -h; x < w; x += 16) {
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x + h, h);
      g.stroke();
    }
    const meio = CELA / 2;
    for (const k of this.vistos) {
      const [cx, cz] = k.split(',').map(Number);
      const x = cx * CELA;
      const z = cz * CELA;
      if (px(x + CELA) < 0 || px(x) > w || pz(z + CELA) < 0 || pz(z) > h) continue;
      for (const [dx, dz] of [[0, 0], [meio, 0], [0, meio], [meio, meio]]) {
        const mx = x + dx + meio / 2;
        const mz = z + dz + meio / 2;
        g.fillStyle = terreno.margem(mx, mz) < 0 ? AGUA : (CORES[terreno.bioma(mx, mz)] ?? CORES.campina);
        g.fillRect(Math.floor(px(x + dx)), Math.floor(pz(z + dz)), Math.ceil(meio * e) + 1, Math.ceil(meio * e) + 1);
      }
    }
    const marca = (x, z, src, lado, nome) => {
      let img = IMAGENS.get(src);
      if (!img) {
        img = Object.assign(new Image(), { src, onload: () => (this.visto = null) });
        IMAGENS.set(src, img);
      }
      // fora do papel, a marca encosta na beirada: dá a direção
      const a = Math.max(24, Math.min(w - 24, px(x)));
      const b = Math.max(24, Math.min(h - 24, pz(z)));
      if (img.complete) g.drawImage(img, a - lado / 2, b - lado / 2, lado, lado);
      if (!nome) return;
      g.font = '20px Londrina';
      g.textAlign = 'center';
      g.lineWidth = 5;
      g.strokeStyle = '#17101c';
      g.strokeText(nome, a, b + lado / 2 + 14);
      g.fillStyle = '#fff6e2';
      g.fillText(nome, a, b + lado / 2 + 14);
    };
    // lugares descobertos, quando o terreno souber contá-los
    for (const l of terreno.lugaresPerto?.(eu.x, eu.z, 600) ?? [])
      if (this.viu(l.x, l.z)) marca(l.x, l.z, iconeDe('mapa'), 40, l.nome);
    if (eu.cama) marca(eu.cama.x, eu.cama.z, iconeDe('cama'), 46, 'Cama');
    for (const t of eu.trouxas) marca(t.x, t.z, iconeDe('trouxa'), 42, 'Trouxa');
    for (const j of amigos) marca(j.x, j.z, retratoBoneco(j.skin, 64, true), 50, j.nome);
    marca(eu.x, eu.z, retratoBoneco(eu.skin, 64, true), 56, 'Você');
  }
}
const IMAGENS = new Map();
