// O tempo que faz, na imagem: quanto há de cada coisa no ar agora (vai para queda.js e pos.js, por luz.js), os pingos no
// chão, o clarão do raio e os redemoinhos. O que acontece e quando vem de nucleo/clima.js.
import { climaEm, raio, redemoinhos } from '../../nucleo/clima.js';
import { uni } from './luz.js';
import { F } from './particulas.js';

const sorte = (a, b) => a + Math.random() * (b - a);
//            chuva neve nevoa areia vento
const NO_AR = {
  neblina: [0, 0, 1, 0, 0.6],
  chuva: [0.6, 0, 0.12, 0, 1.4],
  temporal: [1, 0, 0.3, 0, 2.6],
  neve: [0, 0.55, 0.15, 0, 1],
  nevasca: [0, 1, 0.55, 0, 2.6],
  areia: [0, 0, 0, 1, 2.8],
  redemoinho: [0, 0, 0, 0.16, 1.8],
};
const AREIA = [0.86, 0.68, 0.42];
const CINZA = [0.5, 0.47, 0.47];

export class Clima {
  constructor() {
    this.ar = [0, 0, 0, 0, 1];
    this.agora = null; // o que faz onde se está
    this.ultimoRaio = null;
    this.clarao = 0;
    this.riscos = []; // os raios que acabaram de cair: { x, y, z, t, dobras }
  }
  // o raio que cai num lugar (evento `raio`): clarão no céu e o risco até o chão
  // `y`: a altura em que ele para (a ponta do para-raios)
  cair(x, z, y = 0) {
    this.clarao = 1;
    const dobras = Array.from({ length: 9 }, (_, i) => (i ? [sorte(-0.8, 0.8), sorte(-0.4, 0.4)] : [0, 0]));
    this.riscos.push({ x, y, z, t: 0, dobras });
  }
  #riscar(c, dt) {
    const alto = 1.5; // de uma dobra à outra; o de cima sai da tela
    for (const r of this.riscos) {
      r.t += dt;
      const a = Math.max(0, 1 - r.t / 0.38) * (r.t > 0.09 && r.t < 0.14 ? 0.3 : 1);
      for (let i = 1; i < r.dobras.length; i++) {
        const [de, ate] = [r.dobras[i - 1], r.dobras[i]];
        const [vx, vz] = [ate[0] - de[0], ate[1] - de[1]];
        const rot = c.anguloNaTela(vx, alto, vz);
        const larg = Math.hypot(vx, alto, vz);
        const [x, y, z] = [r.x + (de[0] + ate[0]) / 2, r.y + (i - 0.5) * alto, r.z + (de[1] + ate[1]) / 2];
        c.part.desenhar(F.halo, x, y, z, larg * 1.7, 1.5, rot, [0.55, 0.72, 1], 0.7 * a, 1, 1);
        c.part.desenhar(F.bola, x, y, z, larg * 1.6, 0.2, rot, [1, 1, 1], a, 1, 1);
      }
    }
    this.riscos = this.riscos.filter((r) => r.t < 0.38);
  }
  passo(c, terreno, tempo, eu, dt, ja) {
    this.agora = terreno.sorte ? climaEm(terreno, tempo, eu.x, eu.z) : null;
    const quer = this.agora ? NO_AR[this.agora.tipo] : null;
    const f = this.agora?.forca ?? 0;
    const k = ja ? 1 : 1 - Math.exp(-dt * 0.8);
    const { ar } = this;
    for (let i = 0; i < 4; i++) ar[i] += ((quer ? quer[i] * f : 0) - ar[i]) * k;
    ar[4] += ((quer ? 1 + (quer[4] - 1) * f : 1) - ar[4]) * k;
    uni.uAr.value.set(ar[0], ar[1], ar[2], ar[3]);
    uni.uSopro.value = ar[4];
    const po = this.agora?.bioma === 'cinzas' ? CINZA : AREIA;
    uni.uPo.value.set(...po);
    // nublado: menos sol e a cor mais fria
    const n = Math.min(1, ar[0] * 0.9 + ar[1] * 0.5 + ar[2] * 0.6);
    uni.uCeu.value.x *= 1 - 0.34 * n - 0.06 * ar[3];
    uni.uCeu.value.y *= 1 - 0.26 * n - 0.14 * ar[3];
    uni.uCeu.value.z *= 1 - 0.14 * n - 0.34 * ar[3];
    uni.uNublado.value = Math.min(1, n + ar[3]);
    this.#raio(c, terreno, tempo, dt);
    this.#riscar(c, dt);
    if (dt > 0) this.#pingos(c, dt);
    this.#redemoinhos(c, terreno, tempo, eu, dt);
  }
  #raio(c, terreno, tempo, dt) {
    this.clarao *= Math.exp(-dt * 7);
    this.trovao = null;
    const r = terreno.sorte ? raio(terreno, tempo) : null;
    if (r && r.id !== this.ultimoRaio && this.ar[0] > 0.3) {
      this.ultimoRaio = r.id;
      if (r.ha < 1) {
        const perto = terreno.sorte(r.id, 3, 713);
        this.clarao = 0.5 + perto * 0.5;
        c.depois(0.13, () => (this.clarao = Math.max(this.clarao, 0.45 + perto * 0.4)));
        this.trovao = perto; // quem toca o som é a tela
        if (perto > 0.6) c.depois(0.5, () => c.camera.tremer(0.12 * perto * c.efeitos));
      }
    }
    // quem baixa os efeitos de tela não leva o clarão na cara
    uni.uRaio.value = this.clarao * (0.25 + 0.75 * c.efeitos);
  }
  #pingos(c, dt) {
    const [chuva] = this.ar;
    if (chuva < 0.05) return;
    const cam = c.camera.alvo;
    for (let i = c.ambiente.vezes('pingo', 95 * chuva * c.part.quanto, dt); i > 0; i--) {
      const [x, z] = [cam.x + sorte(-14, 14), cam.z + sorte(-10, 10)];
      if (!c.terreno.coberto?.(x, z)) c.part.criar({
        forma: F.aro,
        x,
        y: 0.04,
        z,
        tam: sorte(0.09, 0.16),
        cresce: 2.4,
        alonga: 1.7,
        vida: sorte(0.2, 0.34),
        cor: [0.75, 0.86, 0.95],
        a: 0.5,
      });
    }
  }
  #redemoinhos(c, terreno, tempo, eu, dt) {
    if (!this.agora || !terreno.sorte) return;
    const t = c.t;
    for (const r of redemoinhos(terreno, tempo, eu.x, eu.z)) {
      const cor = r.bioma === 'cinzas' ? CINZA : AREIA;
      const claro = cor.map((q) => Math.min(1, q * 1.18));
      for (let i = 0; i < 26; i++) {
        const h = i / 25;
        const raio = (0.25 + h * h * 1.5) * r.forca;
        const a = -t * (7.5 - h * 3) + i * 2.1;
        const torto = Math.sin(t * 1.3 + h * 3) * 0.35 * h;
        const tam = (0.55 + h * 0.95) * r.forca;
        c.part.desenhar(F.fumaca, r.x + torto + Math.cos(a) * raio, 0.15 + h * 3.6, r.z + Math.sin(a) * raio * 0.6, tam * 1.25, tam * 0.8, a * 0.3, i % 3 ? cor : claro, (0.62 - h * 0.3) * r.forca, 0);
      }
      for (let i = c.ambiente.vezes(`gira${r.id}`, 9 * c.part.quanto, dt); i > 0; i--) {
        const a = Math.random() * 6.283;
        const q = sorte(0.6, 2.4);
        c.part.criar({ forma: Math.random() < 0.25 ? F.folha : F.bola, x: r.x + Math.cos(a) * q, y: 0.1, z: r.z + Math.sin(a) * q, vx: -Math.sin(a) * 4, vz: Math.cos(a) * 4, vy: sorte(0.6, 2.4),
          tam: sorte(0.08, 0.18), giro: 6, vida: sorte(0.4, 0.8), cor: claro, a: 0.9 });
      }
    }
  }
}
