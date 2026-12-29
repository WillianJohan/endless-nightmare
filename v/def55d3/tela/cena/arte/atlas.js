// O atlas cresce sob demanda: cada desenho é assado na primeira vez que aparece (ou antes, aos poucos, pela fila de aquecer)
// e mandado só o seu pedaço para a textura. Há uma página de dia e uma do avesso; cheia, a página é esvaziada e recomeça.
import * as T from '../../../vendor/three/three.module.js';
import { cv, K, setNoite, semente, T as VOLTA } from './traco.js';
import { C } from './cores.js';
import { DESENHOS } from './registro.js';
import './desenhos/indice.js';

export const PX = 64; // pixels de desenho por bloco
const TELA = 760;
const OX = 380;
const OY = 600;

export class Atlas {
  // ka: pixels do atlas por pixel do desenho; lado: tamanho de cada página
  constructor({ ka = 1.25, lado = 4096 } = {}) {
    this.ka = ka;
    this.lado = lado;
    this.paginas = [0, 1].map(() => this.#pagina());
    this.r = null;
    this.fila = [];
    this.total = 0;
    this.vazias = 0; // quantas vezes uma página encheu e recomeçou
    this.fotos = new Map();
  }
  #pagina() {
    // a página nasce vazia direto na placa; só os pedaços sobem, sem um canvas do mesmo tamanho na memória
    const t = new T.DataTexture(null, this.lado, this.lado);
    t.source.dataReady = false;
    t.flipY = false;
    t.premultiplyAlpha = true;
    t.generateMipmaps = false;
    t.minFilter = T.LinearFilter;
    t.magFilter = T.LinearFilter;
    t.needsUpdate = true;
    return { textura: t, mapa: new Map(), x: 2, y: 2, alto: 0 };
  }
  ligar(renderer) {
    this.r = renderer;
    for (const p of this.paginas) renderer.initTexture(p.textura);
  }
  // o contexto da placa caiu: a textura voltou vazia
  esvaziar() {
    for (const p of this.paginas) Object.assign(p, { x: 2, y: 2, alto: 0 }).mapa.clear();
  }
  // o desenho pronto num canvas próprio, com o contorno
  assar(o, noite, ka = this.ka) {
    this.mini ??= cv(190, 190);
    const lado = Math.ceil(TELA * ka);
    const q = lado / 190;
    const pintar = (g, k, dx, dy) => {
      g.setTransform(k, 0, 0, k, dx, dy);
      g.scale(o.e, o.e);
      setNoite(noite);
      semente(o.semente);
      g.save();
      o.fn(g);
      g.restore();
    };
    // primeiro em miniatura, para saber o tamanho; depois direto numa tela do tamanho certo
    const m = this.mini.getContext('2d', { willReadFrequently: true });
    m.setTransform(1, 0, 0, 1, 0, 0);
    m.clearRect(0, 0, 190, 190);
    m.save();
    pintar(m, ka / q, (OX * ka) / q, (OY * ka) / q);
    m.restore();
    const cor = o.cor ?? (o.linha ? C().linha : K);
    const d = m.getImageData(0, 0, 190, 190).data;
    let x0 = 190;
    let y0 = 190;
    let x1 = -1;
    let y1 = -1;
    for (let y = 0; y < 190; y++)
      for (let x = 0; x < 190; x++)
        if (d[(y * 190 + x) * 4 + 3] > 2) {
          if (x < x0) x0 = x;
          if (x > x1) x1 = x;
          if (y < y0) y0 = y;
          if (y > y1) y1 = y;
        }
    if (x1 < 0) {
      x0 = x1 = 95;
      y0 = y1 = 150;
    }
    const r = o.contorno * ka * 0.75;
    const bx = Math.max(0, Math.floor(x0 * q - r - 3));
    const by = Math.max(0, Math.floor(y0 * q - r - 3));
    const w = Math.min(lado, Math.ceil((x1 + 1) * q + r + 3)) - bx;
    const h = Math.min(lado, Math.ceil((y1 + 1) * q + r + 3)) - by;
    const cru = cv(w, h);
    pintar(cru.getContext('2d'), ka, OX * ka - bx, OY * ka - by);
    setNoite(false);
    const sai = cv(w, h);
    const s = sai.getContext('2d');
    if (o.contorno) {
      // contorno mais grosso embaixo e à direita, como no esboço
      const sil = cv(w, h);
      const z = sil.getContext('2d');
      z.drawImage(cru, 0, 0);
      z.globalCompositeOperation = 'source-in';
      z.fillStyle = cor;
      z.fillRect(0, 0, w, h);
      const raio = (o.contorno / 2) * ka;
      for (let i = 0; i < 16; i++) {
        const t = (i / 16) * VOLTA;
        const k = raio * (0.82 + 0.3 * Math.sin(t) + 0.16 * Math.cos(t));
        s.drawImage(sil, Math.cos(t) * k, Math.sin(t) * k);
      }
    }
    s.drawImage(cru, 0, 0);
    return { img: sai, w, h, ax: OX * ka - bx, ay: OY * ka - by };
  }
  // o retângulo do desenho na página de dia (0) ou do avesso (1), ou null se não existe
  pega(nome, noite = 0) {
    const p = this.paginas[noite];
    let s = p.mapa.get(nome);
    if (s !== undefined) return s;
    const o = DESENHOS.get(nome);
    if (!o) {
      p.mapa.set(nome, null);
      return null;
    }
    const a = this.assar(o, !!noite);
    const L = this.lado;
    if (p.x + a.w + 2 > L) {
      p.x = 2;
      p.y += p.alto + 3;
      p.alto = 0;
    }
    if (p.y + a.h + 2 > L) {
      this.vazias++;
      Object.assign(p, { x: 2, y: 2, alto: 0 }).mapa.clear();
    }
    s = {
      u: p.x / L,
      v: p.y / L,
      du: a.w / L,
      dv: a.h / L,
      w: a.w / this.ka, // em pixels de desenho
      h: a.h / this.ka,
      ax: a.ax / this.ka,
      ay: a.ay / this.ka,
      e: o.e,
    };
    if (this.r) {
      this.origem ??= new T.Texture();
      this.origem.image = a.img;
      this.ponto ??= new T.Vector2();
      this.r.copyTextureToTexture(this.origem, p.textura, null, this.ponto.set(p.x, p.y));
    }
    p.x += a.w + 3;
    p.alto = Math.max(p.alto, a.h);
    p.mapa.set(nome, s);
    return s;
  }
  // põe na fila o que convém ter pronto
  pedir(nomes, noite = 0) {
    for (const n of nomes) if (!this.paginas[noite].mapa.has(n)) this.fila.push([n, noite]);
    this.total = Math.max(this.total, this.fila.length);
  }
  // assa por até `ms` milissegundos; devolve quanto da fila já foi (0 a 1)
  aquecer(ms) {
    const fim = performance.now() + ms;
    while (this.fila.length && performance.now() < fim) this.pega(...this.fila.shift());
    if (!this.fila.length) this.total = 0;
    return this.total ? 1 - this.fila.length / this.total : 1;
  }
  // imagem de um desenho para a interface
  foto(nome, lado = 96) {
    const k = `${nome}|${lado}`;
    let f = this.fotos.get(k);
    if (f) return f;
    const o = DESENHOS.get(nome) ?? DESENHOS.get('i_embrulho');
    const a = this.assar(o, false, 1);
    const tela = cv(lado, lado);
    const q = Math.min(lado / a.w, lado / a.h);
    tela.getContext('2d').drawImage(a.img, (lado - a.w * q) / 2, (lado - a.h * q) / 2, a.w * q, a.h * q);
    f = tela.toDataURL();
    this.fotos.set(k, f);
    return f;
  }
}
// recorta um desenho como imagem para a interface
export const recorte = (atlas, nome, lado = 96) => atlas.foto(nome, lado);
