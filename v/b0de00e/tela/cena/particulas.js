// Partículas: brasas, fumaça, folhas, poeira, fagulhas, retalho, algodão, números, vaga-lumes e halos de luz.
// Vivem em coordenadas do mundo; a origem da cena é descontada na hora de desenhar.
import * as T from '../../vendor/three/three.module.js';
import { cv, T as VOLTA, K, oval, forma, risco } from './arte/traco.js';
import { uni, GLSL } from './luz.js';
import { Lote } from './lotes.js';
import { ALTO, andarDe } from './andares.js';
import { ANDAR } from '../../nucleo/andares.js';

const CEL = 128;
const COLS = 8;
const LINS = 4;
export const F = {
  halo: 0,
  bola: 1,
  folha: 2,
  algodao: 3,
  retalho: 4,
  risco: 5,
  fumaca: 6,
  alerta: 7,
  num: 8,
  aro: 18,
  estrela: 19,
  gota: 20,
  zzz: 21
};

function pintar(c) {
  const g = c.getContext('2d');
  g.clearRect(0, 0, c.width, c.height);
  const em = (i, fn) => {
    g.save();
    g.translate((i % COLS) * CEL + 64, Math.floor(i / COLS) * CEL + 64);
    fn();
    g.restore();
  };
  const grad = (r, paradas) => {
    const q = g.createRadialGradient(0, 0, 0, 0, 0, r);
    for (const [p, a] of paradas) q.addColorStop(p, `rgba(255,255,255,${a})`);
    g.fillStyle = q;
    g.fillRect(-r, -r, r * 2, r * 2);
  };
  em(F.halo, () => grad(62, [[0, 1], [0.25, 0.55], [0.55, 0.18], [1, 0]]));
  em(F.bola, () => grad(50, [[0, 1], [0.62, 1], [0.8, 0.45], [1, 0]]));
  em(F.folha, () => {
    g.beginPath();
    g.moveTo(-50, 0);
    g.bezierCurveTo(-20, -36, 30, -30, 52, 0);
    g.bezierCurveTo(28, 30, -20, 36, -50, 0);
    g.fillStyle = '#fff';
    g.fill();
    g.lineWidth = 9;
    g.strokeStyle = K;
    g.stroke();
    risco(g, [[-40, 0], [0, 5], [36, 0]], 4, K);
  });
  em(F.algodao, () => {
    const l = [[-22, 8, 26], [8, -16, 30], [28, 10, 24], [-4, 18, 26], [-24, -14, 20]];
    for (const [x, y, r] of l) oval(g, x, y, r + 5, r + 5, K);
    for (const [x, y, r] of l) oval(g, x, y, r, r, '#fff');
    for (const [x, y, r] of l) oval(g, x + 5, y + 7, r * 0.55, r * 0.5, '#d9d0d8');
  });
  em(F.retalho, () => {
    forma(g, [[-46, -30, 1], [-6, -40, 1], [44, -24, 1], [36, 34, 1], [-4, 26, 1], [-40, 38, 1]], '#fff');
    g.lineWidth = 9;
    g.strokeStyle = K;
    g.stroke();
    for (const [x, y] of [[-24, -20], [2, -24], [24, -10], [-22, 20], [16, 18]]) risco(g, [[x - 7, y - 5], [x + 7, y + 5]], 4, K);
  });
  em(F.risco, () => forma(g, [[-62, 0, 1], [0, -10], [62, 0, 1], [0, 10]], '#fff'));
  em(F.fumaca, () => grad(60, [[0, 0.7], [0.55, 0.45], [1, 0]]));
  em(F.alerta, () => {
    const l = [[-13, -52, 1], [13, -52, 1], [7, 14, 1], [-7, 14, 1]];
    forma(g, l, '#ff4562');
    g.lineWidth = 11;
    g.strokeStyle = K;
    g.stroke();
    forma(g, l, '#ff4562');
    oval(g, 0, 40, 17, 17, K);
    oval(g, 0, 40, 12, 12, '#ff4562');
  });
  const letra = (s, tam) => {
    g.font = `${tam}px Londrina, sans-serif`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.lineJoin = 'round';
    g.strokeStyle = K;
    g.lineWidth = 18;
    g.strokeText(s, 0, 4);
    g.fillStyle = '#fff';
    g.fillText(s, 0, 4);
  };
  for (let n = 0; n < 10; n++) em(F.num + n, () => letra(String(n), 108));
  em(F.zzz, () => letra('z', 100));
  em(F.aro, () => {
    g.beginPath();
    g.arc(0, 0, 52, 0, VOLTA);
    g.lineWidth = 9;
    g.strokeStyle = '#fff';
    g.stroke();
  });
  em(F.estrela, () =>
    forma(g, [[0, -62, 1], [9, -11, 1], [62, 0, 1], [9, 11, 1], [0, 62, 1], [-9, 11, 1], [-62, 0, 1], [-9, -11, 1]], '#fff'));
  em(F.gota, () => {
    forma(g, [[0, -46, 1], [26, 6], [22, 30], [0, 44], [-22, 30], [-26, 6]], '#fff');
    g.lineWidth = 9;
    g.strokeStyle = K;
    g.stroke();
  });
}

const CAMPOS = [['aPos', 3], ['aTam', 3], ['aCor', 4], ['aUv', 4], ['aM', 2]];
const VS = /* glsl */ `
attribute vec3 aPos; attribute vec3 aTam; attribute vec4 aCor; attribute vec4 aUv; attribute vec2 aM;
uniform vec3 uR; uniform vec3 uUp; varying vec2 vUv; varying vec4 vCor; varying float vAdd;
${GLSL}
void main(){
  vec2 q = (position.xy - 0.5)*aTam.xy; float c = cos(aTam.z), s = sin(aTam.z);
  q = vec2(q.x*c - q.y*s, q.x*s + q.y*c);
  vec3 w = vec3(aPos.x, 0.0, aPos.z) + uUp*(aPos.y + q.y) + uR*q.x;
  vUv = aUv.xy + vec2(position.x, 1.0-position.y)*aUv.zw; vAdd = aM.x; vCor = aCor;
  if(aM.x<0.5 && aM.y<0.5){
    float n = avesso(aPos.xz);
    vCor.rgb *= (n>0.5 ? vec3(0.13,0.12,0.2) : escuroSemLuz(aPos.xz)>0.5 ? vec3(0.4) : vec3(1.0)) + somaLuz(aPos)*0.7;
  }
  gl_Position = projectionMatrix*viewMatrix*vec4(w,1.0);
}`;
const FS = /* glsl */ `
uniform sampler2D uTex; uniform float uSoGlow; varying vec2 vUv; varying vec4 vCor; varying float vAdd;
void main(){
  vec4 t = texture2D(uTex, vUv);
  if(t.a<0.004) discard;
  vec4 c = vec4(t.rgb*vCor.rgb, t.a)*vCor.a;
  if(uSoGlow>0.5){ gl_FragColor = vec4(c.rgb*vAdd, c.a*(1.0-vAdd)); return; }
  gl_FragColor = vec4(c.rgb, c.a*(1.0-vAdd));
}`;

export class Particulas {
  constructor() {
    this.tela = cv(CEL * COLS, CEL * LINS);
    pintar(this.tela);
    this.textura = new T.CanvasTexture(this.tela);
    this.textura.flipY = false;
    this.textura.premultiplyAlpha = true;
    const mat = new T.ShaderMaterial({
      uniforms: { ...uni, uTex: { value: this.textura } },
      vertexShader: VS,
      fragmentShader: FS,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      side: T.DoubleSide,
      blending: T.CustomBlending,
      blendSrc: T.OneFactor,
      blendDst: T.OneMinusSrcAlphaFactor,
    });
    this.lote = new Lote(3200, mat, CAMPOS, false);
    this.lote.mesh.renderOrder = 4;
    this.vivas = [];
    this.v = new Float32Array(16);
    this.cor = [1, 1, 1];
    this.origem = { x: 0, z: 0 };
    this.quanto = 1; // a qualidade corta parte do enfeite
    // os números usam a letra do jogo, que pode chegar depois
    document.fonts.load('108px Londrina').then(() => {
      pintar(this.tela);
      this.textura.needsUpdate = true;
    }, () => {});
  }
  limpar() {
    this.vivas.length = 0;
  }
  criar(p) {
    if (this.vivas.length > 1800) this.vivas.shift();
    this.vivas.push(
      {
        x: 0,
        y: 0,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        g: 0,
        atrito: 0,
        vida: 1,
        t: 0,
        tam: 0.2,
        cresce: 0,
        rot: 0,
        giro: 0,
        cor: [1, 1, 1],
        a: 1,
        add: 0,
        forma: F.bola,
        alonga: 1,
        chao: false,
        semLuz: 0,
        entra: 0.08,
        ...p
      }
    );
  }
  // n partículas de enfeite, menos nas qualidades baixas
  varias(n, fn) {
    n = Math.round(n * this.quanto);
    for (let i = 0; i < n; i++) this.criar(fn(i));
  }
  passo(dt) {
    let n = 0;
    for (const p of this.vivas) {
      p.t += dt;
      if (p.t >= p.vida) continue;
      p.vy -= p.g * dt;
      const k = Math.exp(-p.atrito * dt);
      p.vx *= k;
      p.vz *= k;
      if (p.atrito) p.vy *= k;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      p.rot += p.giro * dt;
      if (p.chao && p.y < 0.06 && p.vy < 0) {
        p.y = 0.06;
        p.vy *= -0.3;
        p.vx *= 0.5;
        p.vz *= 0.5;
        p.giro *= 0.4;
        if (p.vy < 0.5) p.vy = 0;
      }
      if (p.voa) {
        p.x += Math.sin(p.t * 1.9 + p.voa) * 0.35 * dt;
        p.z += Math.cos(p.t * 1.3 + p.voa * 2) * 0.35 * dt;
        p.y += Math.sin(p.t * 2.7 + p.voa * 3) * 0.22 * dt;
      }
      this.vivas[n++] = p;
    }
    this.vivas.length = n;
  }
  // um quadro solto, sem simulação (halo de luz, brilho parado)
  desenhar(forma, x, y, z, w, h, rot, cor, a, add = 1, semLuz = 0) {
    const n = andarDe(z);
    if (n) {
      a *= 1 - (this.andares?.some(x, z) ?? 0);
      y += n * ALTO;
      z -= n * ANDAR;
    }
    if (add > 0 && a > 0.01) this.acende = true;
    const v = this.v;
    v[0] = x - this.origem.x;
    v[1] = y;
    v[2] = z - this.origem.z;
    v[3] = w;
    v[4] = h;
    v[5] = rot;
    v[6] = cor[0];
    v[7] = cor[1];
    v[8] = cor[2];
    v[9] = a;
    v[10] = (forma % COLS) / COLS;
    v[11] = Math.floor(forma / COLS) / LINS;
    v[12] = 1 / COLS;
    v[13] = 1 / LINS;
    v[14] = add;
    v[15] = semLuz;
    this.lote.add(0, v);
  }
  enfileirar() {
    for (const p of this.vivas) {
      const q = p.t / p.vida;
      const some = Math.min(1, p.t / (p.entra || 0.001)) * Math.min(1, (1 - q) * 3);
      const tam = p.tam * (1 + p.cresce * q);
      let cor = p.cor;
      if (p.esfria) {
        // a fagulha nasce amarela e morre vermelha
        cor = this.cor;
        for (let i = 0; i < 3; i++) cor[i] = p.cor[i] + (p.esfria[i] - p.cor[i]) * q;
      }
      const pisca = p.pisca ? 0.55 + 0.45 * Math.sin(p.t * p.pisca) : 1;
      this.desenhar(p.forma, p.x, p.y, p.z, tam * p.alonga, tam, p.rot, cor, p.a * some * pisca, p.add, p.semLuz);
    }
  }
}
