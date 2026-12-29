// O atlas cresce sob demanda: cada desenho é assado na primeira vez que aparece (ou antes, aos poucos, pela fila de aquecer)
// e mandado só o seu pedaço para a textura. Há uma página de dia e uma do avesso. Cheia, sai a fileira de desenhos que há mais tempo
// não aparece; só se tudo estiver em uso a página é esvaziada e recomeça.
import * as T from '../../../vendor/three/three.module.js';
import { cv, K, setNoite, semente, T as VOLTA } from './traco.js';
import { C } from './cores.js';
import { DESENHOS } from './registro.js';
import './desenhos/indice.js';

export const PX = 64; // pixels de desenho por bloco
const TELA = 760;
const PARADO = 240; // quadros sem aparecer até um desenho poder dar o lugar
const SOBRA = 3; // pontos vazios entre um desenho e outro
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
    this.naFila = new Set();
    this.total = 0;
    this.vez = 0; // conta os quadros, para saber o que está sem uso
    this.recicladas = 0;
    this.versao = 0; // sobe quando os retângulos já entregues deixam de valer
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
    return { textura: t, mapa: new Map(), y: 2, filas: [] };
  }
  ligar(renderer) {
    this.r = renderer;
    for (const p of this.paginas) renderer.initTexture(p.textura);
  }
  // outra nitidez: as páginas novas nascem vazias, e cada desenho é refeito quando aparecer
  trocar({ ka, lado }) {
    if (ka === this.ka && lado === this.lado) return false;
    for (const p of this.paginas) p.textura.dispose();
    Object.assign(this, { ka, lado });
    this.versao++;
    this.paginas = [0, 1].map(() => this.#pagina());
    if (this.r) this.ligar(this.r);
    return true;
  }
  // o contexto da placa caiu: a textura voltou vazia
  esvaziar() {
    this.versao++;
    for (const p of this.paginas) this.#limpar(p);
  }
  #limpar(p) {
    p.y = 2;
    p.filas = [];
    p.mapa.clear();
  }
  // um lugar de w por h: a fila de altura mais parecida em que ele cabe; só abre outra se em todas sobrar muito
  #lugar(p, w, h) {
    const L = this.lado;
    let boa = null;
    for (const f of p.filas) if (f.alto >= h && f.x + w + SOBRA <= L && (!boa || f.alto < boa.alto)) boa = f;
    const cabeOutra = p.y + h + SOBRA <= L;
    if (!boa || (cabeOutra && boa.alto > h * 1.25 + 6)) {
      if (!cabeOutra && !boa) boa = this.#reciclar(p, h);
      if (!cabeOutra && !boa) return null;
      if (cabeOutra) {
        boa = { x: 2, y: p.y, alto: h, nomes: [] };
        p.filas.push(boa);
        p.y += h + SOBRA;
      }
    }
    const s = { x: boa.x, y: boa.y, fila: boa };
    boa.x += w + SOBRA;
    return s;
  }
  // esvazia a fileira que está há mais tempo sem aparecer. As da casa ficam: quem guarda parede pronta não pergunta por elas
  #reciclar(p, h) {
    let velha = null;
    for (const f of p.filas) {
      if (f.alto < h || f.nomes.some((n) => /^(casa|muro)\./.test(n))) continue;
      f.uso = f.nomes.reduce((u, n) => Math.max(u, p.mapa.get(n)?.uso ?? 0), 0);
      if (this.vez - f.uso > PARADO && (!velha || f.uso < velha.uso)) velha = f;
    }
    if (!velha) return null;
    for (const n of velha.nomes) p.mapa.delete(n);
    velha.nomes = [];
    velha.x = 2;
    this.recicladas++;
    return velha;
  }
  // quanto da página já está tomado, de 0 a 1
  cheia(noite = 0) {
    return this.paginas[noite].y / this.lado;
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
    // a sobra vazia vai junto para a folha: numa página que recomeçou, ela apaga o que havia ali
    const sai = cv(w + SOBRA, h + SOBRA);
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
  // `calma`: é só adiantamento; sem lugar, desiste em vez de esvaziar a página
  pega(nome, noite = 0, calma = false) {
    const p = this.paginas[noite];
    let s = p.mapa.get(nome);
    if (s !== undefined) {
      if (s) s.uso = this.vez;
      return s;
    }
    const o = DESENHOS.get(nome);
    if (!o) {
      p.mapa.set(nome, null);
      return null;
    }
    const a = this.assar(o, !!noite);
    const L = this.lado;
    let onde = this.#lugar(p, a.w, a.h);
    if (!onde && calma) return null;
    if (!onde) {
      this.vazias++;
      this.versao++;
      this.#limpar(p);
      onde = this.#lugar(p, a.w, a.h);
    }
    s = {
      u: onde.x / L,
      v: onde.y / L,
      du: a.w / L,
      dv: a.h / L,
      w: a.w / this.ka, // em pixels de desenho
      h: a.h / this.ka,
      ax: a.ax / this.ka,
      ay: a.ay / this.ka,
      e: o.e,
      uso: this.vez,
    };
    onde.fila.nomes.push(nome);
    if (this.r) {
      this.origem ??= new T.Texture();
      this.origem.image = a.img;
      this.ponto ??= new T.Vector2();
      this.r.copyTextureToTexture(this.origem, p.textura, null, this.ponto.set(onde.x, onde.y));
    }
    p.mapa.set(nome, s);
    return s;
  }
  // põe na fila o que convém ter pronto
  pedir(nomes, noite = 0) {
    for (const n of nomes) {
      const k = `${n}|${noite}`;
      if (this.paginas[noite].mapa.has(n) || this.naFila.has(k)) continue;
      this.naFila.add(k);
      this.fila.push([n, noite]);
    }
    this.total = Math.max(this.total, this.fila.length);
  }
  // assa por até `ms` milissegundos; devolve quanto da fila já foi (0 a 1)
  aquecer(ms) {
    this.vez++;
    const fim = performance.now() + ms;
    while (this.fila.length && performance.now() < fim) {
      const [n, noite] = this.fila.shift();
      this.naFila.delete(`${n}|${noite}`);
      this.pega(n, noite, true);
    }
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
