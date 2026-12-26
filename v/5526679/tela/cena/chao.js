// O chão de cada chunk: uma malha com relevo leve, pintada pelo peso dos biomas, com a água no mesmo desenho.
import * as T from '../../vendor/three/three.module.js';
import { CHUNK } from '../../nucleo/dados/regras.js';
import { sorteio } from './arte/pincel.js';
import { LUZES_GLSL } from './folhas.js';

const suave = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
export const alturaEm = (g, x, z, m = g.margem(x, z)) => { const s = suave(0, 0.12, m); return g.altura(x, z) * s - 0.22 * (1 - s); };

// R: riscos de capim; G: veias do avesso; B: manchas. A folha se repete sem emenda.
function pintarChao() {
  const L = 512; const r = sorteio('chao');
  const camada = (fn) => {
    const c = Object.assign(document.createElement('canvas'), { width: L, height: L });
    const x = c.getContext('2d', { willReadFrequently: true });
    x.fillStyle = '#808080'; x.fillRect(0, 0, L, L); x.lineCap = 'round';
    fn(x, (desenha) => { for (const dx of [-L, 0, L]) for (const dy of [-L, 0, L]) { x.save(); x.translate(dx, dy); desenha(); x.restore(); } });
    return x.getImageData(0, 0, L, L).data;
  };
  const capim = camada((x, volta) => {
    for (let i = 0; i < 520; i++) {
      const px = r() * L; const py = r() * L; const h = 6 + r() * 13; const k = (r() - 0.5) * 9; const claro = r() < 0.5; const g = 1 + r() * 1.8;
      volta(() => { x.strokeStyle = claro ? 'rgba(215,215,215,.5)' : 'rgba(20,20,20,.5)'; x.lineWidth = g; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px, py - h * 0.6, px + k, py - h); x.stroke(); });
    }
  });
  const veias = camada((x, volta) => {
    x.fillStyle = '#000'; x.fillRect(0, 0, L, L);
    for (let i = 0; i < 13; i++) {
      const pts = [[r() * L, r() * L]]; let a = r() * 7;
      for (let k = 0; k < 16; k++) { a += (r() - 0.5) * 1.5; const p = pts.at(-1); pts.push([p[0] + Math.cos(a) * 17, p[1] + Math.sin(a) * 17]); }
      volta(() => { x.strokeStyle = 'rgba(255,255,255,.85)'; for (let k = 1; k < pts.length; k++) { x.lineWidth = 6.5 * (1 - k / pts.length) + 1; x.beginPath(); x.moveTo(...pts[k - 1]); x.lineTo(...pts[k]); x.stroke(); } });
    }
  });
  const manchas = camada((x, volta) => {
    for (let i = 0; i < 70; i++) {
      const px = r() * L; const py = r() * L; const q = 24 + r() * 60; const claro = r() < 0.5;
      volta(() => { const g = x.createRadialGradient(px, py, 0, px, py, q); g.addColorStop(0, claro ? 'rgba(255,255,255,.3)' : 'rgba(0,0,0,.3)'); g.addColorStop(1, 'rgba(128,128,128,0)'); x.fillStyle = g; x.fillRect(px - q, py - q, q * 2, q * 2); });
    }
  });
  const dados = new Uint8Array(L * L * 4);
  for (let i = 0; i < L * L; i++) { dados[i * 4] = capim[i * 4]; dados[i * 4 + 1] = veias[i * 4]; dados[i * 4 + 2] = manchas[i * 4]; dados[i * 4 + 3] = 255; }
  const t = new T.DataTexture(dados, L, L);
  t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true;
  return t;
}

export function criarMaterialChao(comuns) {
  return new T.ShaderMaterial({
    uniforms: { ...comuns, uChao: { value: pintarChao() }, uGrade: { value: 0 } },
    vertexShader: /* glsl */`
      attribute vec4 pesos; attribute float margem; uniform vec2 uOrigem;
      varying vec4 vPesos; varying float vMargem; varying vec2 vP; varying vec2 vReal;
      void main() { vPesos = pesos; vMargem = margem; vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xz; vReal = mod(uOrigem, 512.0) + w.xz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: /* glsl */`
      uniform sampler2D uChao; uniform float uGrade; uniform vec2 uFoco;
      varying vec4 vPesos; varying float vMargem; varying vec2 vP; varying vec2 vReal;
      ${LUZES_GLSL}
      void main() {
        vec3 t = texture2D(uChao, vReal / 8.0).rgb;
        float grande = texture2D(uChao, vReal / 64.0).b;
        vec4 p = pow(max(vPesos + (t.b - 0.5) * 0.5 * step(0.02, vPesos), 0.0), vec4(5.0)); p /= p.x + p.y + p.z + p.w; // bordas mordidas entre biomas
        vec3 dia = vec3(0.47, 0.54, 0.27) * p.x + vec3(0.44, 0.42, 0.29) * p.y + vec3(0.73, 0.65, 0.34) * p.z + vec3(0.38, 0.43, 0.31) * p.w;
        vec3 av = vec3(0.24, 0.22, 0.36) * p.x + vec3(0.21, 0.2, 0.34) * p.y + vec3(0.31, 0.26, 0.38) * p.z + vec3(0.18, 0.23, 0.33) * p.w;
        float traco = (t.r - 0.5) * 0.62 + (t.b - 0.5) * 0.45 + (grande - 0.5) * 0.7;
        dia *= 1.0 + traco; av *= 1.0 + traco;
        float pulso = 0.65 + 0.35 * sin(uTempo * 1.8 + vReal.x * 0.4 + vReal.y * 0.3);
        vec2 giro = vec2(vReal.x * 0.8 - vReal.y * 0.6, vReal.x * 0.6 + vReal.y * 0.8);
        float veia = max(smoothstep(0.3, 0.75, texture2D(uChao, vReal / 13.0).g) * smoothstep(0.46, 0.56, texture2D(uChao, vReal / 97.0).b), smoothstep(0.35, 0.8, texture2D(uChao, giro / 17.0).g) * smoothstep(0.5, 0.42, texture2D(uChao, giro / 71.0).b));
        av = mix(av, vec3(0.62, 0.08, 0.17) * (0.7 + pulso * 0.7), veia * 0.85);
        // margem e água
        float barro = 1.0 - smoothstep(0.012, 0.034, vMargem + (t.b - 0.5) * 0.014);
        dia = mix(dia, vec3(0.5, 0.4, 0.27) * (1.0 + traco * 0.6), barro); av = mix(av, vec3(0.2, 0.13, 0.22) * (1.0 + traco * 0.6), barro);
        float molhado = 1.0 - smoothstep(-0.0015, 0.0015, vMargem);
        float fundo = clamp(-vMargem * 9.0, 0.0, 1.0);
        float onda = texture2D(uChao, vReal / 13.0 + vec2(uTempo * 0.012, sin(uTempo * 0.35) * 0.02)).b;
        float crista = smoothstep(0.035, 0.0, abs(fract(onda * 5.0 + uTempo * 0.05) - 0.5) - 0.012) * 0.5;
        float espuma = smoothstep(0.0025, 0.0, abs(-vMargem - 0.009 - 0.004 * sin(uTempo * 1.1 + vReal.x)));
        vec3 aguaDia = mix(vec3(0.33, 0.58, 0.6), vec3(0.16, 0.35, 0.46), fundo) + crista * 0.13 + espuma * 0.35;
        vec3 aguaAv = mix(vec3(0.24, 0.06, 0.16), vec3(0.08, 0.03, 0.1), fundo) + vec3(0.5, 0.08, 0.16) * (crista * 0.35 + espuma * 0.5);
        dia = mix(dia, aguaDia, molhado); av = mix(av, aguaAv, molhado);
        float tinta = smoothstep(0.003, 0.0012, abs(vMargem));
        float virado; vec3 luz = iluminar(vP, virado);
        virado = smoothstep(0.35, 0.65, virado + (t.b - 0.5) * 0.5 * step(0.01, virado) * step(virado, 0.99));
        vec3 c = mix(dia, av, virado) * (1.0 - tinta * 0.75);
        c = c * luz + av * veia * virado * (1.0 - molhado) * pulso * 0.5;
        // a borda da luz forte aparece no chão
        float dentro = -99.0;
        for (int i = 0; i < 24; i++) { if (i >= uLuzes) break; if (uLuz[i].w > 0.5) dentro = max(dentro, uLuz[i].z - distance(vP, uLuz[i].xy)); }
        c += vec3(0.9, 0.45, 0.16) * uNoite * 0.35 * smoothstep(0.09, 0.0, abs(dentro));
        if (uGrade > 0.0) { vec2 g = abs(fract(vReal) - 0.5); c = mix(c, vec3(1.0), smoothstep(0.47, 0.49, max(g.x, g.y)) * 0.3 * uGrade * (1.0 - smoothstep(4.0, 7.0, distance(vP, uFoco)))); }
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
  });
}

export function criarChao(g, cx, cz, material) {
  const N = CHUNK + 1; const x0 = cx * CHUNK; const z0 = cz * CHUNK;
  const pos = new Float32Array(N * N * 3); const pesos = new Float32Array(N * N * 4); const margem = new Float32Array(N * N);
  for (let z = 0, i = 0; z < N; z++) {
    for (let x = 0; x < N; x++, i++) {
      const p = g.pesos(x0 + x, z0 + z); const m = g.margem(x0 + x, z0 + z, p);
      pos.set([x, alturaEm(g, x0 + x, z0 + z, m), z], i * 3); pesos.set(p, i * 4); margem[i] = m;
    }
  }
  const idx = new Uint16Array(CHUNK * CHUNK * 6);
  for (let z = 0, i = 0; z < CHUNK; z++) for (let x = 0; x < CHUNK; x++) { const a = z * N + x; idx.set([a, a + N, a + 1, a + 1, a + N, a + N + 1], i); i += 6; }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('pesos', new T.BufferAttribute(pesos, 4)); geo.setAttribute('margem', new T.BufferAttribute(margem, 1));
  geo.setIndex(new T.BufferAttribute(idx, 1));
  const m = new T.Mesh(geo, material);
  m.frustumCulled = false;
  return m;
}
