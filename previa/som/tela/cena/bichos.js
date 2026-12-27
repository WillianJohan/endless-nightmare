// Os bichos: posição mostrada, o gesto do momento e a pose por peças, a partir da ficha de cada um.
import { BICHOS } from '../../nucleo/dados/bichos.js';
import { fichaBicho } from './arte/bichos/registro.js';
import { junta, mover, girar, esticar, emTorno, limita } from './matriz.js';
import { F } from './particulas.js';
import { NADA, BRANCO, MOLHADO } from './pintor.js';

export class Bichos {
  constructor() {
    this.corpos = new Map();
  }
  limpar() {
    this.corpos.clear();
  }
  get(id) {
    return this.corpos.get(id);
  }
  passo(vista, dt, camera, t) {
    for (const b of vista.bichos) {
      let c = this.corpos.get(b.id);
      if (!c) {
        c = {
          x: b.x,
          z: b.z,
          fase: (b.x * 3 + b.z) % 6,
          vel: 0,
          lado: 1,
          pisca: 0,
          kx: 0,
          kz: 0,
          ox: 0,
          oz: 0,
          preparo: 0,
          bote: 0,
          tonto: 0,
          uivo: 0,
          medo: 0,
          nasce: 0,
          semente: (b.x * 1.7 + b.z) % 7
        };
        this.corpos.set(b.id, c);
      }
      c.visto = true;
      const d = Math.hypot(b.x - c.x, b.z - c.z);
      const k = d > 5 ? 1 : 1 - Math.exp(-dt * 14);
      const dx = (b.x - c.x) * k;
      const dz = (b.z - c.z) * k;
      c.x += dx;
      c.z += dz;
      const vel = d > 5 ? 0 : Math.hypot(dx, dz) / Math.max(dt, 0.001);
      c.vel += (vel - c.vel) * Math.min(1, dt * 10);
      if (c.vel > 0.15) c.fase += dt * (4 + Math.min(10, c.vel * 3));
      c.dir = [Math.cos(b.a ?? 0), Math.sin(b.a ?? 0)];
      const lado = c.dir[0] * camera.R.x + c.dir[1] * camera.R.z;
      if (lado > 0.2) c.lado = 1;
      else if (lado < -0.2) c.lado = -1;
      // o empurrão do golpe é só na figura: recua e volta
      c.ox += c.kx * dt;
      c.oz += c.kz * dt;
      const e = Math.exp(-dt * 9);
      c.kx *= e;
      c.kz *= e;
      c.ox *= Math.exp(-dt * 6);
      c.oz *= Math.exp(-dt * 6);
      for (const n of ['pisca', 'bote', 'tonto', 'uivo', 'medo', 'nasce']) c[n] = Math.max(0, c[n] - dt);
      c.preparo = b.golpe ? c.preparo + dt : 0;
      c.b = b;
      c.t = t;
    }
    for (const [id, c] of this.corpos) {
      if (!c.visto) this.corpos.delete(id);
      else c.visto = false;
    }
  }
  pose(c, ficha) {
    const t = c.t + c.semente;
    const s = Math.sin(c.fase);
    let sx = 1;
    let sy = 1;
    let y = 0;
    let rot = 0;
    let treme = 0;
    let boca = 0.7 + 0.15 * Math.sin(t * 4);
    let voa = 0;
    const anda = c.vel > 0.25;
    if (ficha.anda === 'nado') {
      y = 3 * Math.sin(t * 2);
      rot = 0.05 * Math.sin(anda ? c.fase : t * 1.6);
    } else if (ficha.anda === 'voo') {
      voa = 44 + Math.sin(t * 3) * 8;
      rot = 0.05 * Math.sin(t * 2);
    } else if (anda) {
      if (ficha.anda === 'pulo') {
        y = Math.abs(s) * 18;
        sy = 1 + 0.1 * Math.abs(s) - 0.07;
        sx = 2 - sy;
        rot = 0.06 * Math.cos(c.fase);
      } else {
        y = Math.abs(s) * 5;
        sy = 1 + 0.035 * Math.abs(s) - 0.02;
        sx = 2 - sy;
        rot = 0.025 * Math.cos(c.fase);
      }
    } else {
      sy = 1 + 0.02 * Math.sin(t * 3);
      sx = 2 - sy;
    }
    if (c.preparo > 0) {
      const k = limita(c.preparo / 0.5);
      sx = 1 + 0.24 * k;
      sy = 1 - 0.22 * k;
      rot = -0.13 * k;
      treme = 3.5 * k;
      boca = 0.3 + 1.1 * k;
      y = 0;
    } else if (c.medo > 0) {
      sx = 1.1;
      sy = 0.88;
      rot = -0.1 + 0.04 * Math.sin(t * 5);
      treme = 1.8;
      boca = 0.9;
      y = 0;
    } else if (c.bote > 0) {
      sx = 0.84;
      sy = 1.18;
      rot = 0.28;
      y = 28 * Math.sin(Math.PI * limita(c.bote / 0.3));
      boca = 1.35;
    }
    if (c.tonto > 0) {
      const k = limita(c.tonto / 0.6);
      rot = -0.3 * k + Math.sin(t * 14) * 0.06 * k;
      sy = 1 - 0.1 * k;
      boca = 1.1;
    }
    if (c.uivo > 0) {
      rot = -0.3 * Math.sin(Math.PI * limita(c.uivo / 0.9));
      boca = 1.3;
    }
    if (c.pisca > 0) {
      const k = limita(c.pisca / 0.16);
      sx *= 1 - 0.18 * k;
      sy *= 1 + 0.14 * k;
      rot -= 0.28 * k;
    }
    if (c.nasce > 0) {
      const k = c.nasce / 0.45;
      sy *= 1 - 0.5 * k * Math.cos(k * 8);
      sx *= 1 + 0.4 * k * Math.cos(k * 8);
    }
    const raiz = junta(mover(treme ? Math.sin(t * 80) * treme : 0, -y - voa), girar(rot), esticar(sx, sy));
    const balanco = 0.09 * Math.sin(c.fase * 2 - 1) + (c.preparo ? -0.25 * limita(c.preparo / 0.5) : 0.04 * Math.sin(t * 2.3));
    const olho = (t * 0.6) % 2.7 < 0.1 && !c.preparo ? 0.12 : 1;
    let n = 0;
    const silhueta = [];
    const cheio = [];
    for (const p of ficha.pecas) {
      let m = raiz;
      const [px, py] = p.pivo ?? [0, 0];
      const par = p.fase ?? n;
      switch (p.papel) {
        case 'perna': {
          const f = c.fase + (par % 2) * Math.PI;
          if (anda && ficha.anda === 'passo') m = junta(raiz, mover(Math.cos(f) * 5, -Math.max(0, Math.sin(f)) * 9));
          else if (anda) m = junta(raiz, mover(0, -Math.max(0, Math.sin(f)) * 8));
          n++;
          break;
        }
        case 'orelha':
          m = junta(raiz, emTorno(px, py, balanco * (n++ % 2 ? -1 : 1)));
          break;
        case 'rabo':
          m = junta(raiz, emTorno(px, py, 0.18 * Math.sin(t * (anda ? 9 : 3.2))));
          break;
        case 'cabeca':
          m = junta(raiz, emTorno(px, py, anda ? 0.05 * Math.sin(c.fase * 2) : 0.04 * Math.sin(t * 1.7)));
          break;
        case 'boca':
          m = junta(raiz, mover(px, py), esticar(1, boca), mover(-px, -py));
          break;
        case 'olhos':
          m = junta(raiz, mover(px, py), esticar(1, olho), mover(-px, -py));
          break;
        case 'asa':
          m = junta(raiz, emTorno(px, py, Math.sin(t * 13 + par * 0.4) * 0.5));
          break;
        default:
      }
      const peca = { nome: p.nome, m, inteira: p.solta };
      if (!p.solta) silhueta.push(peca);
      cheio.push(peca);
    }
    return { silhueta, cheio };
  }
  desenhar(pintor, mira) {
    const J = pintor.J;
    for (const c of this.corpos.values()) {
      const b = c.b;
      if (b.sumido || !pintor.visivel(c.x, c.z)) continue;
      const ficha = fichaBicho(b.tipo, !!b.virou);
      const av = b.virou ? 1 : J.avesso(c.x, c.z);
      let add = NADA;
      if (c.pisca > 0) add = [1, 0.95, 0.88, Math.min(0.8, c.pisca * 6)];
      else if (c.preparo) add = [1, 0.18, 0.28, 0.2 + 0.35 * (0.5 + 0.5 * Math.sin(c.preparo * 30))];
      // prestes a virar: o bicho falha, piscando para o avesso
      const virando = !b.virou && b.vira > 0.3 && Math.sin(J.t * (12 + b.vira * 14)) > 0.4;
      const x = c.x + c.ox;
      const z = c.z + c.oz;
      // de susto ou no bote, quem nada sobe à tona
      const fundo = ficha.afunda * (c.preparo || c.bote > 0 ? 0.55 : 1);
      pintor.figura(
        this.pose(c, virando ? fichaBicho(b.tipo, true) : ficha),
        x,
        -fundo,
        z,
        c.lado,
        virando ? 1 : av,
        { add, tint: BRANCO, mira: mira === b.id, ...(fundo && { sombra: 0, flags: MOLHADO }) }
      );
      const raio = BICHOS[b.tipo]?.raio ?? 0.35;
      if (fundo) pintor.anel(x, z, raio * 2.6, c.vel);
      else pintor.contato(x, z, raio * (b.virou ? 3.8 : 3.2), ficha.anda === 'voo' ? 0.45 : 0.95);
      if (c.preparo) {
        const k = Math.min(1, c.preparo * 9);
        J.part.desenhar(
          F.alerta,
          x,
          (ficha.alto / 64) - fundo + 0.7 + 0.1 * Math.sin(c.preparo * 22),
          z,
          0.7 * k,
          0.7 * (2 - k),
          0,
          [1, 1, 1],
          1,
          0,
          1
        );
      }
      if (c.tonto > 0) for (let i = 0; i < 3; i++) J.part.desenhar(
        F.estrela,
        x + Math.cos(J.t * 7 + i * 2.1) * 0.45,
        ficha.alto / 64 + 0.3,
        z + Math.sin(J.t * 7 + i * 2.1) * 0.2,
        0.3,
        0.3,
        J.t * 5,
        [1, 0.9, 0.45],
        1,
        1
      );
    }
  }
}
