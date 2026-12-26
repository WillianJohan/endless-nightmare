// Junta tudo o que aparece no mundo. Recebe a `vista` (o estado que a partida mostra) e desenha.
import * as T from '../../vendor/three/three.module.js';
import { CHUNK, DIA, GENTE } from '../../nucleo/dados/regras.js';
import { PECAS } from '../../nucleo/dados/itens.js';
import { BICHOS } from '../../nucleo/dados/bichos.js';
import { criarAtlas } from './arte/atlas.js';
import { Folhas, criarMaterial, MAX_LUZES } from './folhas.js';
import { criarMaterialChao, criarChao, alturaEm } from './chao.js';
import { desenharGente, desenharBicho } from './bonecos.js';
import { Particulas } from './particulas.js';

const VAZIO = { arbusto: 'arbustoVazio', moita: 'moitaVazia', frutinha: 'frutinhaVazia', arvore: 'toco', pinheiro: 'toco', salgueiro: 'toco' };
const VARIA = { arvore: 2, pinheiro: 1, salgueiro: 1, pedregulho: 2 };
const ENFEITES = { floresta: ['folhinha', 'samambaia', 'folhinha', 'florzinha'], pinheiral: ['samambaia', 'folhinha', 'samambaia'], campina: ['folhinha', 'florzinha', 'folhinha', 'capim0'], brejo: ['junco', 'samambaia', 'junco', 'folhinha'] };
const mistura = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const INCLINA = 0.84; // quanto a câmera olha para baixo, em radianos

export class Cena {
  constructor(tela) {
    this.r = new T.WebGLRenderer({ canvas: tela, antialias: true, powerPreference: 'high-performance' });
    this.r.outputColorSpace = T.LinearSRGBColorSpace; // as cores da arte já estão prontas para a tela
    this.r.setClearColor(0x17121a);
    this.nitidez = Math.min(devicePixelRatio || 1, 2);
    this.cena = new T.Scene();
    this.camera = new T.PerspectiveCamera(30, 1, 1, 90);
    this.dist = 21; this.distQuer = 21;
    this.olho = { x: 0, z: 0, y: 0 };
    this.origem = { x: 0, z: 0 };
    this.atlas = criarAtlas();
    const folha = new T.CanvasTexture(this.atlas.folha);
    folha.flipY = false; folha.generateMipmaps = true; folha.minFilter = T.LinearMipmapLinearFilter; folha.anisotropy = 4; folha.premultiplyAlpha = true;
    this.comuns = {
      uLuz: { value: Array.from({ length: MAX_LUZES }, () => new T.Vector4()) }, uLuzes: { value: 0 }, uNoite: { value: 0 }, uTempo: { value: 0 },
      uAmbiente: { value: new T.Vector3(1, 1, 1) }, uTreme: { value: new T.Vector3() }, uFoco: { value: new T.Vector2() }, uOrigem: { value: new T.Vector2() },
    };
    this.matEmPe = criarMaterial(folha, this.comuns);
    this.matDeitado = criarMaterial(folha, this.comuns, true);
    this.matChao = criarMaterialChao(this.comuns);
    this.vivos = new Folhas(this.matEmPe, this.atlas.S, 512);
    this.sombras = new Folhas(this.matDeitado, this.atlas.S, 256);
    this.sombras.malha.renderOrder = 2; this.vivos.malha.renderOrder = 3;
    this.cena.add(this.vivos.malha, this.sombras.malha);
    this.chunks = new Map();
    this.corpos = new Map(); // estado visual de cada gente e bicho
    this.particulas = new Particulas();
    this.t = 0; this.quadros = 0; this.ruim = 0;
    addEventListener('resize', () => this.medir());
    this.medir();
  }
  medir() {
    this.r.setPixelRatio(this.nitidez);
    this.r.setSize(innerWidth, innerHeight, false);
    this.camera.aspect = innerWidth / innerHeight;
    this.camera.updateProjectionMatrix();
  }
  zoom(k) { this.distQuer = Math.max(13, Math.min(27, this.distQuer * k)); }
  altura(x, z) { return alturaEm(this.terreno.gerador, x, z); }

  trocarMundo(terreno) {
    for (const k of [...this.chunks.keys()]) this.#descartar(k);
    this.terreno = terreno; this.corpos.clear(); this.particulas.limpar(); this.novo = true;
  }
  #descartar(k) {
    const c = this.chunks.get(k);
    this.cena.remove(c.chao, c.folhas.malha, c.sombras.malha);
    c.chao.geometry.dispose(); c.folhas.descartar(); c.sombras.descartar();
    this.chunks.delete(k);
  }

  // ---- o que fica parado
  #montarChunk(k, cx, cz) {
    const g = this.terreno.gerador;
    let c = this.chunks.get(k);
    if (!c) {
      c = { cx, cz, chao: criarChao(g, cx, cz, this.matChao), folhas: new Folhas(this.matEmPe, this.atlas.S, 160), sombras: new Folhas(this.matDeitado, this.atlas.S, 128) };
      c.sombras.malha.renderOrder = 1; c.folhas.malha.renderOrder = 3;
      this.cena.add(c.chao, c.folhas.malha, c.sombras.malha);
      this.chunks.set(k, c);
    }
    c.versao = this.terreno.versoes.get(k) ?? 0; c.ox = this.origem.x; c.oz = this.origem.z;
    c.chao.position.set(cx * CHUNK - this.origem.x, 0, cz * CHUNK - this.origem.z);
    const f = c.folhas; const so = c.sombras; f.limpar(); so.limpar();
    const por = (nome, x, z, op = {}, sombra = 0) => {
      const y = this.altura(x, z);
      f.por(nome, x - this.origem.x, y, z - this.origem.z, op);
      if (sombra) so.por('sombra', x - this.origem.x, y + 0.03, z - this.origem.z, { esc: sombra, ey: 0.62, alfa: 0.3 });
    };
    const coisas = this.terreno.chunks.get(k).coisas;
    const r = this.terreno.registros.get(k);
    for (let lz = 0; lz < CHUNK; lz++) {
      for (let lx = 0; lx < CHUNK; lx++) {
        const i = lz * CHUNK + lx; const wx = cx * CHUNK + lx; const wz = cz * CHUNK + lz;
        const q = g.sorte(wx, wz, 90);
        const tipo = coisas.get(i);
        if (!tipo) {
          if (q > 0.075 || this.terreno.celas.has(`${wx},${wz}`)) continue;
          const x = wx + g.sorte(wx, wz, 91); const z = wz + g.sorte(wx, wz, 92);
          if (g.margem(x, z) < 0.03) continue;
          const l = ENFEITES[g.bioma(x, z)];
          let e = l[Math.floor(q / 0.075 * l.length)];
          if (e === 'capim0') e = 'folhinha';
          por(e, x, z, { noite: q < 0.014 ? 'raizN' : `${e}N`, vira: g.sorte(wx, wz, 93) < 0.5, esc: 0.8 + g.sorte(wx, wz, 94) * 0.5, balanca: 3 });
          continue;
        }
        const volta = r?.tirados[i];
        if (volta === -1) continue;
        let nome = volta !== undefined ? VAZIO[tipo] : tipo + (VARIA[tipo] ? Math.floor(g.sorte(wx, wz, 95) * VARIA[tipo]) : '');
        if (!nome) continue;
        const alto = tipo === 'arvore' || tipo === 'pinheiro' || tipo === 'salgueiro';
        const cresce = nome === 'toco' ? 1 : alto ? 0.82 + g.sorte(wx, wz, 96) * 0.36 : 0.9 + g.sorte(wx, wz, 96) * 0.2;
        por(nome, wx + 0.5, wz + 0.5, { noite: `${nome}N`, vira: g.sorte(wx, wz, 97) < 0.5, esc: cresce, balanca: alto ? 1 : tipo === 'pedregulho' || nome === 'toco' || tipo === 'pedra' ? 0 : 2.5 }, nome === 'toco' ? 1.1 : alto ? 2.6 : tipo === 'pedregulho' ? 2.4 : tipo === 'frutinha' ? 1.7 : 0.8);
      }
    }
    for (const p of Object.values(r?.pecas ?? {})) {
      const d = PECAS[p.tipo];
      const nome = p.tipo === 'portao' && p.aberto ? 'portaoAberto' : p.tipo === 'armadilha' && p.pegou ? 'armadilhaCheia' : p.tipo;
      por(`c_${nome}`, p.x + d.w / 2, p.z + (d.h > 1 ? d.h - 0.25 : 0.72), { vira: !!p.v }, 0);
      so.por('sombra', p.x + d.w / 2 - this.origem.x, this.altura(p.x + d.w / 2, p.z + d.h / 2) + 0.04, p.z + d.h / 2 + 0.1 - this.origem.z, { esc: d.w * 1.35, ey: (d.h / d.w) * 0.85, alfa: 0.34 });
    }
    for (const s of Object.values(r?.soltos ?? {})) por(`i_${s.i}`, s.x, s.z, { esc: s.i === 'trouxa' ? 1.5 : 1 }, s.i === 'trouxa' ? 1.1 : 0.6);
    f.enviar(); so.enviar();
  }
  #chunksPerto(x, z) {
    const px = Math.floor(x / CHUNK); const pz = Math.floor(z / CHUNK);
    let feitos = 0;
    for (const [dx, dz] of [[0, 0], [0, -1], [1, 0], [-1, 0], [0, 1], [1, -1], [-1, -1], [1, 1], [-1, 1]]) {
      const k = `${px + dx},${pz + dz}`; const c = this.chunks.get(k);
      if (!this.terreno.chunks.has(k)) continue;
      if (c && c.versao === (this.terreno.versoes.get(k) ?? 0) && c.ox === this.origem.x && c.oz === this.origem.z) continue;
      if (!c && feitos >= 1 && !this.novo) continue; // malha nova custa caro: uma por quadro
      if (!c) feitos++;
      this.#montarChunk(k, px + dx, pz + dz);
    }
    for (const [k, c] of this.chunks) if (Math.max(Math.abs(c.cx - px), Math.abs(c.cz - pz)) > 1) this.#descartar(k);
    this.novo = false;
  }

  // ---- hora do dia
  #ceu(tempo) {
    const h = tempo % DIA.total; const ent = DIA.claro; const noite = DIA.claro + DIA.entardecer;
    const dia = [1.04, 1, 0.94]; const tarde = [0.86, 0.6, 0.55]; const escuro = [0.34, 0.33, 0.5];
    let cor; let n = 0;
    if (h < 12 && tempo > 12) { const k = h / 12; cor = mistura([0.8, 0.66, 0.66], dia, k); n = Math.max(0, 1 - h / 3); if (n) cor = mistura(cor, escuro, n); }
    else if (h < ent) cor = dia;
    else if (h < noite) { const k = (h - ent) / DIA.entardecer; cor = k < 0.5 ? mistura(dia, tarde, k * 2) : mistura(tarde, [0.42, 0.36, 0.5], (k - 0.5) * 2); }
    else { n = Math.min(1, (h - noite) / 4); cor = mistura([0.42, 0.36, 0.5], escuro, n); }
    this.comuns.uNoite.value = n; this.comuns.uAmbiente.value.set(...cor);
    this.noite = n;
  }
  #luzes(vista) {
    const l = [];
    for (const p of this.terreno.luzes.values()) {
      const d = Math.hypot(p.x - this.olho.x, p.z - this.olho.z);
      if (d < 34 && this.terreno.acesa(p, vista.tempo)) {
        const resta = this.terreno.resta(p, vista.tempo); const max = PECAS[p.tipo].luz.max;
        const fraco = max && resta < max * 0.2;
        l.push([p.x + 0.5, p.z + 0.5, PECAS[p.tipo].luz.raio + (fraco ? Math.sin(this.t * 13) * 0.12 : 0), 1, d, p, fraco]);
      }
    }
    for (const j of vista.jogadores) if (j.on && !j.morto && j.mao?.i === 'tocha') { const c = this.corpos.get(j.id) ?? j; l.push([c.x, c.z, GENTE.raioTocha, 0, 0]); }
    l.sort((a, b) => a[4] - b[4]);
    const n = Math.min(l.length, MAX_LUZES);
    for (let i = 0; i < n; i++) this.comuns.uLuz.value[i].set(l[i][0] - this.origem.x, l[i][1] - this.origem.z, l[i][2], l[i][3]);
    this.comuns.uLuzes.value = n;
    return l;
  }

  // posição mostrada de cada corpo: segue a verdadeira sem dar tranco
  #corpo(id, x, z, dt, eu) {
    let c = this.corpos.get(id);
    if (!c) { c = { x, z, fase: Math.random() * 6, mexe: 0, golpe: -1, dor: 0, prepara: 0 }; this.corpos.set(id, c); }
    c.visto = this.quadros;
    const d = Math.hypot(x - c.x, z - c.z);
    const k = eu || d > 5 ? 1 : 1 - Math.exp(-dt * 14);
    const mx = (x - c.x) * k; const mz = (z - c.z) * k;
    c.x += mx; c.z += mz;
    const vel = d > 5 ? 0 : Math.hypot(mx, mz) / Math.max(dt, 0.001);
    c.mexe += (Math.min(1, vel / 2.2) - c.mexe) * Math.min(1, dt * 12);
    c.fase += vel * dt * 3.1;
    c.dor = Math.max(0, c.dor - dt);
    if (c.golpe >= 0) { c.golpe += dt / (c.dura ?? 0.32); if (c.golpe >= 1) c.golpe = -1; }
    if (c.preparando) c.prepara = Math.min(1, c.prepara + dt / c.preparando); else c.prepara = 0;
    return c;
  }

  evento(e) { // o que aconteceu na partida e mexe com o desenho
    const c = this.corpos.get(e.b ?? e.j);
    const P = this.particulas; const y = this.terreno ? this.altura(e.x, e.z) : 0;
    const p = (nome, n, op) => P.soltar(nome, n, e.x, y + (op?.alto ?? 0.5), e.z, op);
    switch (e.t) {
      case 'golpe': case 'atirou': if (c) { c.golpe = 0; c.dura = 0.3; } if (e.t === 'golpe') P.corte(e.x, y, e.z, e.a); break;
      case 'cortou': if (c) { c.golpe = 0; c.dura = 0.36; } p('lasca', 5, { alto: 0.9 }); p('folha', 3, { alto: 3.2, forca: 0.6 }); this.treme = { x: e.ox + 0.5, z: e.oz + 0.5, t: 0.3 }; break;
      case 'tombou': p('folha', 26, { alto: 2.6, espalha: 1.4 }); p('lasca', 10, { alto: 0.8 }); break;
      case 'acertou': if (c) c.dor = 0.16; p('fumaca', 2, { esc: 0.5, alto: 0.6 }); break;
      case 'ferido': if (c && e.causa !== 'acido') c.dor = 0.18; else if (c && Math.random() < 0.2) c.dor = 0.1; if (e.j === this.eu && e.causa !== 'acido') this.tranco = 0.28; break;
      case 'abateu': case 'virou': case 'desvirou': p('fumaca', e.t === 'abateu' ? 9 : 7, { espalha: 0.5, esc: e.tipo === 'urso' ? 2 : 1 }); if (e.t === 'virou') p('faisca', 8, { cor: [1, 0.2, 0.25] }); break;
      case 'prepara': if (c) { c.preparando = 0.5; c.prepara = 0.01; } break;
      case 'mordeu': case 'cuspiu': case 'pancada': case 'investiu': case 'bateuPeca': {
        if (c) { c.preparando = 0; c.golpe = 0; c.dura = e.t === 'investiu' ? 0.9 : 0.3; }
        if (e.t === 'pancada') { p('fumaca', 16, { espalha: 2.2, alto: 0.1 }); this.tranco = 0.35; }
        if (e.t === 'bateuPeca') p('lasca', 6, { alto: 0.7 });
        break;
      }
      case 'desfez': p('gota', 3, { esc: 0.6, alto: 0.7 }); p('fumaca', 3, { esc: 0.5, alto: 0.7 }); break;
      case 'poca': p('gota', 6, { esc: 0.7, alto: 0.3 }); break;
      case 'estourou': p('gota', 14, { espalha: 0.8 }); p('fumaca', 8, { espalha: 0.8 }); break;
      case 'construiu': case 'desmontou': case 'caiu': p('fumaca', e.t === 'caiu' ? 14 : 8, { espalha: 1, alto: 0.2 }); if (e.t !== 'construiu') p('lasca', 12, { espalha: 0.6 }); break;
      case 'abasteceu': case 'assou': p('faisca', 10, { alto: 0.5 }); break;
      case 'morreu': case 'renasceu': p('fumaca', 12, { espalha: 0.4 }); break;
      default:
    }
  }

  atualizar(vista, dt, obra) {
    this.t += dt; this.quadros++;
    const eu = vista.eu; this.eu = eu.id;
    const v = this.vivos; const so = this.sombras; v.limpar(); so.limpar();
    // a câmera segue quem joga
    const alvo = { x: eu.x, z: eu.z };
    const salto = Math.hypot(alvo.x - this.olho.x, alvo.z - this.olho.z) > 12;
    const k = salto || this.novo ? 1 : 1 - Math.exp(-dt * 9);
    this.olho.x += (alvo.x - this.olho.x) * k; this.olho.z += (alvo.z - this.olho.z) * k;
    this.olho.y += (this.altura(alvo.x, alvo.z) - this.olho.y) * (salto ? 1 : 1 - Math.exp(-dt * 4));
    if (Math.max(Math.abs(this.olho.x - this.origem.x), Math.abs(this.olho.z - this.origem.z)) > 600) {
      this.origem = { x: Math.round(this.olho.x / 512) * 512, z: Math.round(this.olho.z / 512) * 512 };
    }
    const O = this.origem;
    this.dist += (this.distQuer - this.dist) * Math.min(1, dt * 8);
    this.tranco = Math.max(0, (this.tranco ?? 0) - dt);
    const sx = Math.sin(this.t * 71) * this.tranco * 0.5; const sz = Math.cos(this.t * 83) * this.tranco * 0.5;
    const fator = this.dist * (this.camera.aspect < 1 ? 1.25 : 1);
    this.camera.position.set(this.olho.x - O.x + sx, this.olho.y + 0.9 + Math.sin(INCLINA) * fator, this.olho.z - O.z + sz + Math.cos(INCLINA) * fator);
    this.camera.lookAt(this.olho.x - O.x + sx, this.olho.y + 0.9, this.olho.z - O.z + sz);
    this.camera.updateMatrixWorld();

    this.#chunksPerto(this.olho.x, this.olho.z);
    this.#ceu(vista.tempo);
    this.comuns.uTempo.value = this.t % 1000; this.comuns.uOrigem.value.set(O.x, O.z); this.comuns.uFoco.value.set(eu.x - O.x, eu.z - O.z);
    this.matChao.uniforms.uGrade.value = obra ? 1 : 0;
    if (this.treme) { this.treme.t -= dt; this.comuns.uTreme.value.set(this.treme.x - O.x, this.treme.z - O.z, Math.max(0, this.treme.t * 3)); if (this.treme.t <= 0) this.treme = null; }

    const sombra = (x, z, esc, y) => so.por('sombra', x - O.x, y + 0.05, z - O.z, { esc, ey: 0.55, alfa: 0.34 });
    for (const j of vista.jogadores) {
      if (!j.on || j.morto) continue;
      const c = this.#corpo(j.id, j.x, j.z, dt, j.id === eu.id);
      const y = this.altura(c.x, c.z);
      sombra(c.x, c.z, 1, y);
      desenharGente(v, { x: c.x - O.x, y, z: c.z - O.z, a: j.a, mexe: c.mexe, fase: c.fase, golpe: c.golpe, dor: c.dor, dorme: !!j.dorme, cor: j.cor, mao: j.mao?.i, corpo: j.corpo?.i, mochila: !!j.mochila, t: this.t });
    }
    for (const b of vista.bichos) {
      if (b.sumido || Math.abs(b.x - this.olho.x) > 34 || Math.abs(b.z - this.olho.z) > 30) continue;
      const c = this.#corpo(b.id, b.x, b.z, dt);
      const y = this.altura(c.x, c.z);
      if (!b.golpe) c.preparando = 0;
      sombra(c.x, c.z, BICHOS[b.tipo].raio * (b.virou ? 4.2 : 3.2), y);
      desenharBicho(v, { brilho: this.noite * 0.2, tipo: b.tipo, virou: b.virou, x: c.x - O.x, y, z: c.z - O.z, a: b.a, mexe: c.mexe, fase: c.fase, golpe: c.golpe, prepara: c.prepara, dor: c.dor, vira: b.vira ? Math.min(1, b.vira) : 0, t: this.t });
    }
    if (this.quadros % 120 === 0) for (const [id, c] of this.corpos) if (this.quadros - c.visto > 120) this.corpos.delete(id);
    for (const t of vista.tiros) {
      const c = this.#corpo(`t${t.id}`, t.x, t.z, dt); const y = this.altura(c.x, c.z);
      const nome = t.tipo === 'cuspe' ? 'gota' : t.tipo === 'flecha' ? 'i_flecha' : 'i_frasco';
      v.por(nome, c.x - O.x, y, c.z - O.z, { oy: 0.75, esc: t.tipo === 'cuspe' ? 1.3 : 1, brilho: t.tipo === 'cuspe' ? 1 : 0, rot: t.tipo === 'flecha' ? Math.atan2(-t.vz, t.vx) - Math.PI / 2 : this.t * 9 });
      sombra(c.x, c.z, 0.4, y);
    }
    for (const p of vista.pocas) so.por('gota', p.x - O.x, this.altura(p.x, p.z) + 0.07, p.z - O.z, { esc: 6.4, ey: 0.85, alfa: Math.min(0.85, p.t), brilho: 1 });

    for (const [x, z, , tipo, , p, fraco] of this.#luzes(vista)) {
      if (!tipo) { if (Math.random() < dt * 5) this.particulas.soltar('faisca', 1, x, this.altura(x, z) + 1.6, z, { sobe: 1.4, forca: 0.2 }); continue; }
      if (!PECAS[p.tipo].cozinha) continue;
      const y = this.altura(x, z); const q = Math.floor(this.t * 9 + Math.abs(p.x)) % 3;
      const esc = (p.tipo === 'fogueiraPedra' ? 1.25 : 1) * (fraco ? 0.55 + Math.sin(this.t * 14) * 0.08 : 1);
      v.por(`fogo${q}`, x - O.x, y, p.z + 0.72 - O.z, { oy: 0.12, esc, brilho: 1, camada: 1 });
      if (Math.random() < dt * 3) this.particulas.soltar('faisca', 1, x, y + 0.9, z, { sobe: 1.6, forca: 0.3 });
      if (Math.random() < dt * 0.8) this.particulas.soltar('fumaca', 1, x, y + 1.4, z, { sobe: 0.9, forca: 0.1, vida: 1.8, esc: 0.6 });
    }
    // ar: esporos à noite, folhas de dia
    if (Math.random() < dt * (this.noite > 0.3 ? 16 : 1.4)) {
      const x = this.olho.x + (Math.random() - 0.5) * 30; const z = this.olho.z + (Math.random() - 0.5) * 24;
      if (this.noite > 0.3) this.particulas.soltar('esporo', 1, x, this.altura(x, z) + Math.random() * 2, z, { sobe: 0.35, forca: 0.35, vida: 4, esc: 0.7, peso: 0 });
      else this.particulas.soltar('folha', 1, x, this.altura(x, z) + 3.5, z, { forca: 0.8, vida: 4, peso: 0.5 });
    }
    this.particulas.desenhar(v, O, dt, (x, z) => this.altura(x, z));

    if (obra) { // a peça que se vai construir
      const d = PECAS[obra.tipo];
      const x = obra.x + d.w / 2; const z = obra.z + (d.h > 1 ? d.h - 0.25 : 0.72);
      const cor = obra.cabe ? [0.6, 1.25, 0.6] : [1.4, 0.5, 0.45];
      v.por(`c_${obra.tipo}`, x - O.x, this.altura(x, z), z - O.z, { cor, brilho: 0.7, alfa: 0.8, vira: !!obra.v });
      if (d.cozinha) v.por('fogo0', x - O.x, this.altura(x, z), z - O.z, { oy: 0.12, cor, brilho: 1, camada: 1, alfa: 0.8 });
      for (let j = 0; j < d.h; j++) for (let i = 0; i < d.w; i++) so.por('sombra', obra.x + i + 0.5 - O.x, this.altura(obra.x + i + 0.5, obra.z + j + 0.5) + 0.08, obra.z + j + 0.5 - O.z, { alfa: 0.5 });
    }
    v.enviar(); so.enviar();
    this.r.render(this.cena, this.camera);
  }
  // de um ponto do mundo para a tela, em pixels
  naTela(x, z, alto = 0) {
    this.vet ??= new T.Vector3();
    this.vet.set(x - this.origem.x, this.altura(x, z), z - this.origem.z);
    const fundo = -this.vet.clone().applyMatrix4(this.camera.matrixWorldInverse).z;
    this.vet.project(this.camera);
    const y = this.vet.y + (alto * this.camera.projectionMatrix.elements[5]) / fundo;
    return { x: (this.vet.x + 1) * innerWidth / 2, y: (1 - y) * innerHeight / 2 };
  }
  // do cursor para o chão
  noChao(px, py) {
    this.raio ??= new T.Raycaster(); this.v2 ??= new T.Vector2();
    this.v2.set((px / innerWidth) * 2 - 1, 1 - (py / innerHeight) * 2);
    this.raio.setFromCamera(this.v2, this.camera);
    const { origin: o, direction: d } = this.raio.ray;
    const k = (this.olho.y - o.y) / d.y;
    return { x: o.x + d.x * k + this.origem.x, z: o.z + d.z * k + this.origem.z };
  }
  // cai a nitidez se o aparelho não acompanha, e volta aos poucos
  ajustar(fps) {
    if (fps < 42 && this.nitidez > 0.75) { if (++this.ruim >= 2) { this.nitidez = Math.max(0.75, this.nitidez * 0.8); this.ruim = 0; this.medir(); } } else this.ruim = 0;
  }
}
