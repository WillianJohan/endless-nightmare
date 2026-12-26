// O chão: uma malha por chunk, pintada a partir das coordenadas do mundo (por isso não há emenda). As cores dos biomas, a
// margem e a trilha vão nos vértices; manchas, pedriscos, água, espuma e a costura do avesso saem no sombreador.
import * as T from '../../vendor/three/three.module.js';
import { CHUNK } from '../../nucleo/dados/regras.js';
import { uni, GLSL } from './luz.js';

// cor do chão de cada bioma, de dia e do avesso. Bioma novo: uma linha aqui; o que faltar usa a floresta
export const CORES_BIOMA = {
  floresta: ['#7c8c4e', '#2b2752'],
  campina: ['#a6a553', '#3a2c58'],
  pinheiral: ['#647c58', '#202c4e'],
  brejo: ['#637354', '#1d3448'],
  outonal: ['#a67c46', '#432949'],
  rochedo: ['#8c8a80', '#34334f'],
  nevado: ['#cdd5dd', '#5d5d8c'],
  cogumelal: ['#776a8c', '#3b2262'],
  cinzas: ['#706a67', '#2c2430'],
  costa: ['#c7b07e', '#48375c'],
};
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const RGB = Object.fromEntries(Object.entries(CORES_BIOMA).map(([k, v]) => [k, v.map(rgb)]));
const NOMES_G1 = ['floresta', 'pinheiral', 'campina', 'brejo'];

export function pesosEm(terreno, x, z) {
  if (terreno.mistura) return terreno.mistura(x, z);
  const p = terreno.pesos(x, z);
  return Object.fromEntries(NOMES_G1.map((n, i) => [n, p[i]]));
}

// pedriscos (verde) e riscos de capim (vermelho), num pano que se repete a cada 8 blocos
function riscos() {
  const L = 512;
  const c = Object.assign(document.createElement('canvas'), { width: L, height: L });
  const g = c.getContext('2d', { willReadFrequently: true });
  g.fillStyle = '#000';
  g.fillRect(0, 0, L, L);
  g.lineCap = 'round';
  g.globalCompositeOperation = 'lighter';
  let s = 41;
  const r = (a = 0, b = 1) => a + ((s = (s * 48271) % 2147483647) / 2147483647) * (b - a);
  const volta = (x, y, fn) => {
    for (const dx of [-L, 0, L])
      for (const dy of [-L, 0, L]) {
        g.save();
        g.translate(x + dx, y + dy);
        fn();
        g.restore();
      }
  };
  for (let i = 0; i < 75; i++) {
    const x = r(0, L);
    const y = r(0, L);
    const h = r(8, 14);
    const k = r(-4, 4);
    volta(x, y, () => {
      g.strokeStyle = '#f00';
      g.lineWidth = 2.6;
      for (const d of i % 3 ? [0] : [0, 6]) {
        g.beginPath();
        g.moveTo(d, 0);
        g.lineTo(d + k + d * 0.3, -h + d * 0.6);
        g.stroke();
      }
    });
  }
  for (let i = 0; i < 46; i++) {
    const x = r(0, L);
    const y = r(0, L);
    const a = r(2.4, 5);
    volta(x, y, () => {
      g.fillStyle = '#0f0';
      g.beginPath();
      g.ellipse(0, 0, a, a * 0.66, 0, 0, 7);
      g.fill();
    });
  }
  const t = new T.CanvasTexture(c);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.anisotropy = 4;
  return t;
}

// duas camadas de ruído liso (R, G) e um grão (B), 256x256, repetindo
export function ruido() {
  const n = 256;
  const d = new Uint8Array(n * n * 4);
  let s = 17;
  const r = () => (s = (s * 48271) % 2147483647) / 2147483647;
  const camada = (q) => {
    const v = Array.from({ length: q * q }, r);
    return (x, y) => {
      const fx = (x / n) * q;
      const fy = (y / n) * q;
      const ix = Math.floor(fx);
      const iy = Math.floor(fy);
      const sx = (fx - ix) ** 2 * (3 - 2 * (fx - ix));
      const sy = (fy - iy) ** 2 * (3 - 2 * (fy - iy));
      const p = (a, b) => v[(b % q) * q + (a % q)];
      return (p(ix, iy) * (1 - sx) + p(ix + 1, iy) * sx) * (1 - sy) + (p(ix, iy + 1) * (1 - sx) + p(ix + 1, iy + 1) * sx) * sy;
    };
  };
  const a = [4, 9, 19, 41].map(camada);
  const b = [5, 11, 23, 47].map(camada);
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const i = (y * n + x) * 4;
      const soma = (f) => f[0](x, y) * 0.5 + f[1](x, y) * 0.27 + f[2](x, y) * 0.15 + f[3](x, y) * 0.08;
      d[i] = soma(a) * 255;
      d[i + 1] = soma(b) * 255;
      d[i + 2] = r() * 255;
      d[i + 3] = 255;
    }
  const t = new T.DataTexture(d, n, n);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.magFilter = T.LinearFilter;
  t.minFilter = T.LinearFilter;
  t.needsUpdate = true;
  return t;
}

const VS = /* glsl */ `
attribute vec3 aDia; attribute vec3 aAv; attribute vec2 aInfo;
varying vec3 vP; varying vec3 vDia; varying vec3 vAv; varying vec2 vInfo;
void main(){
  vec4 w = modelMatrix*vec4(position,1.0); vP = w.xyz; vDia = aDia; vAv = aAv; vInfo = aInfo;
  gl_Position = projectionMatrix*viewMatrix*w;
}`;

const FS = /* glsl */ `
uniform sampler2D uRiscos; uniform sampler2D uSombra; uniform sampler2D uReflexo; uniform vec2 uRes; uniform float uSoGlow;
uniform float uGrade; uniform vec2 uFoco; uniform float uPelado; uniform float uComSombra; uniform float uComReflexo;
varying vec3 vP; varying vec3 vDia; varying vec3 vAv; varying vec2 vInfo;
${GLSL}
vec4 costura(float d, float s){
  float ad = abs(d);
  float ponto = step(abs(fract(s/0.56)-0.5), 0.085);
  float linha = 1.0-smoothstep(0.055,0.078,ad);
  float borda = 1.0-smoothstep(0.11,0.14,ad);
  float pt = ponto*(1.0-smoothstep(0.2,0.23,ad)); float ptb = step(abs(fract(s/0.56)-0.5),0.13)*(1.0-smoothstep(0.24,0.27,ad));
  vec3 c = vec3(0.08,0.05,0.11);
  c = mix(c, vec3(1.0,0.27,0.38), linha);
  c = mix(c, vec3(1.0,0.91,0.82), pt);
  return vec4(c, max(max(borda,ptb),linha));
}
void main(){
  vec2 p = vP.xz; vec4 disco;
  float semLuz = escuroSemLuz(p); float fora = distSegura(p, disco); float n = semLuz*step(0.0,fora);

  // costura: na frente que se espalha e na beira da luz segura
  vec4 linha = vec4(0.0); float aura = 0.0;
  if(uVira.z<58.0 && abs(uVira.w-uAntes)>0.5){
    float dv = fora<0.0 ? 9.0 : distVira(p);
    linha = costura(dv, atan(p.y-uVira.y, p.x-uVira.x)*uVira.z); aura = exp(-abs(dv)*3.2);
  }
  if(semLuz>0.5 && uNF>0){
    vec4 l2 = costura(fora, atan(p.y-disco.y, p.x-disco.x)*disco.z);
    // fogo no fim: a costura pisca (sem sumir de todo, que ela ainda protege)
    float pisca = disco.w>0.5 ? mix(0.18, 1.0, step(0.0, sin(uT*9.0))) : 1.0;
    l2.a *= pisca;
    if(l2.a>linha.a) linha = l2;
    aura = max(aura, exp(-abs(fora)*4.0)*pisca);
  }
  if(uSoGlow>0.5){ gl_FragColor = vec4(vec3(1.0,0.2,0.24)*(linha.a*step(0.5,linha.r)*0.16), 1.0); return; }

  float fino = texture2D(uRuido, p*(117.0/512.0)).b;
  float r1 = texture2D(uRuido, p*(23.0/512.0)).r;
  float r2 = texture2D(uRuido, p*(41.0/512.0) + 0.37).g;
  float liso = texture2D(uRuido, p*(131.0/512.0)).r;
  vec3 base = mix(vDia, vAv, n);
  vec3 alb = mix(base, base*vec3(1.13,1.12,1.0)+0.012, smoothstep(0.545,0.56, r1+(liso-0.5)*0.09));
  alb = mix(alb, base*vec3(0.85,0.88,0.9), smoothstep(0.575,0.59, r2+(liso-0.5)*0.09));
  alb = mix(alb, base*vec3(1.2,1.16,0.98)+0.02, smoothstep(0.64,0.655, texture2D(uRuido, p*(67.0/512.0)+0.19).g));

  // terra: a trilha do gerador e, aqui e ali, um pedaço pelado
  float pelado = (texture2D(uRuido, p*(9.0/512.0)+0.61).g + (r2-0.5)*0.22 - 0.655)*7.0 + 0.5;
  float q = max(vInfo.y + (r1-0.5)*0.5 + (liso-0.5)*0.12, mix(0.0, pelado, uPelado));
  float terra = smoothstep(0.49,0.515,q);
  vec3 tc = n>0.5 ? mix(vec3(0.29,0.15,0.28), vec3(0.36,0.19,0.33), smoothstep(0.52,0.54,r2))
    : mix(vec3(0.49,0.31,0.27), vec3(0.58,0.38,0.3), smoothstep(0.52,0.54,r2));
  alb *= 1.0 - 0.24*smoothstep(0.43,0.49,q)*(1.0-terra);
  // no chão claro (neve, areia) a trilha só rebaixa a cor
  tc = mix(tc, base*vec3(0.84,0.79,0.76), smoothstep(0.58,0.72,dot(vDia, vec3(0.34))));
  alb = mix(alb, tc, terra);

  // grão, riscos de capim e pedriscos
  vec4 rs = texture2D(uRiscos, p/8.0);
  alb *= 1.0 + (fino-0.5)*0.09;
  alb *= 1.0 - rs.r*(0.3-0.18*terra);
  alb = mix(alb, n>0.5 ? vec3(0.4,0.36,0.6) : vec3(0.68,0.64,0.55), rs.g*(0.12+0.66*terra));

  // margem e água
  float m = vInfo.x + (liso-0.5)*0.022;
  float barro = 1.0 - smoothstep(0.03,0.038, m);
  alb = mix(alb, (n>0.5 ? vec3(0.42,0.23,0.37) : vec3(0.79,0.71,0.51))*(0.93+fino*0.12), barro);
  alb *= 1.0 - 0.45*barro*(1.0-smoothstep(0.004,0.008, m));
  float agua = 1.0 - smoothstep(-0.0015,0.0015, m);
  if(agua>0.0){
    float fundo = clamp(-m*7.0, 0.0, 1.0);
    vec2 torce = vec2(sin(p.y*5.0+uT*1.7)+sin(p.x*3.0-uT*2.3+p.y*2.0), cos(p.x*4.0+uT*1.4)+sin(p.y*7.0-uT*1.1))*0.00075;
    vec3 a = n>0.5 ? mix(vec3(0.35,0.11,0.3), vec3(0.2,0.06,0.2), smoothstep(0.3,0.34,fundo))
      : mix(vec3(0.19,0.455,0.5), vec3(0.11,0.29,0.36), smoothstep(0.3,0.34,fundo));
    if(uComReflexo>0.5){
      vec4 rf = texture2D(uReflexo, gl_FragCoord.xy/uRes + torce*vec2(9.0,14.0));
      a = mix(a, rf.rgb/max(rf.a,0.001)*vec3(0.62,0.82,0.95), rf.a*0.42);
    }
    float o = texture2D(uRuido, p*vec2(61.0/512.0,215.0/512.0) + vec2(uT*0.021, uT*0.008)).r;
    float o2 = texture2D(uRuido, p*vec2(83.0/512.0,281.0/512.0) - vec2(uT*0.017, uT*0.012)).g;
    a += smoothstep(0.56,0.6,o)*smoothstep(0.52,0.58,o2)*(n>0.5 ? vec3(0.5,0.14,0.22) : vec3(0.3,0.42,0.38));
    float faixa = 1.0-smoothstep(0.012, 0.018+0.004*sin(uT*1.6+p.x*2.0), -m);
    float anel = smoothstep(0.86,0.97, sin(-m*360.0 - uT*2.4 + r1*9.0))*(1.0-smoothstep(0.02,0.06,-m));
    a = mix(a, n>0.5 ? vec3(0.86,0.5,0.66) : vec3(0.88,0.96,0.9), clamp(faixa*0.75+anel*0.35,0.0,1.0));
    alb = mix(alb, a, agua);
  }

  float nv = nuvem(p);
  alb *= 1.0 - nv*(n>0.5 ? 0.36 : 0.16);

  vec2 sh = vec2(0.0);
  if(uComSombra>0.5){
    vec2 sc = gl_FragCoord.xy/uRes; vec2 px = 2.2/uRes;
    sh = (texture2D(uSombra, sc+px).rg + texture2D(uSombra, sc+vec2(-px.x,px.y)).rg
      + texture2D(uSombra, sc+vec2(px.x,-px.y)).rg + texture2D(uSombra, sc-px).rg)*0.25;
  }
  vec3 luz = somaLuz(vec3(p.x,0.0,p.y)) * (1.0 - 0.72*sh.g);
  vec3 c = iluminar(alb, luz, n, ilha(p), 1.0);
  c = mix(c, c*(n>0.5 ? vec3(0.36,0.3,0.58) : vec3(0.42,0.5,0.76)), clamp(sh.r*(n>0.5?0.95:0.8)+sh.g*0.25,0.0,1.0));
  c += vec3(1.0,0.2,0.26)*aura*0.1;
  // a costura é linha de pano: recebe a luz do fogo em vez de brilhar
  c = mix(c, linha.rgb*(semLuz>0.5 ? vec3(0.52,0.44,0.44)+clareia(luz)*0.5 : vec3(1.0)), linha.a);
  if(uGrade>0.0){
    vec2 g = abs(fract(p)-0.5);
    c = mix(c, vec3(1.0,0.95,0.85), smoothstep(0.465,0.49,max(g.x,g.y))*0.32*(1.0-smoothstep(3.0,6.0,distance(p,uFoco))));
  }
  gl_FragColor = vec4(c,1.0);
}`;

export function materialChao() {
  return new T.ShaderMaterial({
    uniforms: {
      ...uni,
      uRiscos: { value: riscos() },
      uSombra: { value: null },
      uReflexo: { value: null },
      uGrade: { value: 0 },
      uPelado: { value: 1 }, // pedaços de terra de enfeite, só no mundo sem trilhas
      uFoco: { value: new T.Vector2() },
      uComSombra: { value: 1 },
      uComReflexo: { value: 1 },
    },
    vertexShader: VS,
    fragmentShader: FS,
    depthTest: false,
    depthWrite: false,
    side: T.DoubleSide,
  });
}

const N = CHUNK + 1;
let indices = null;
export function malhaChao(terreno, cx, cz, material) {
  const x0 = cx * CHUNK;
  const z0 = cz * CHUNK;
  const pos = new Float32Array(N * N * 3);
  const dia = new Float32Array(N * N * 3);
  const av = new Float32Array(N * N * 3);
  const info = new Float32Array(N * N * 2);
  // alturas numa grade com uma volta a mais, para o sombreado de relevo não emendar
  const alt = new Float32Array((N + 2) * (N + 2));
  for (let z = -1; z <= N; z++) for (let x = -1; x <= N; x++) alt[(z + 1) * (N + 2) + x + 1] = terreno.altura(x0 + x, z0 + z);
  const h = (x, z) => alt[(z + 1) * (N + 2) + x + 1];
  for (let z = 0, i = 0; z < N; z++) {
    for (let x = 0; x < N; x++, i++) {
      const wx = x0 + x;
      const wz = z0 + z;
      pos.set([x, 0, z], i * 3);
      const p = pesosEm(terreno, wx, wz);
      let soma = 0;
      const d = [0, 0, 0];
      const a = [0, 0, 0];
      for (const nome in p) {
        const k = p[nome] ** 3;
        if (k < 1e-4) continue;
        const [cd, ca] = RGB[nome] ?? RGB.floresta;
        soma += k;
        for (let j = 0; j < 3; j++) {
          d[j] += cd[j] * k;
          a[j] += ca[j] * k;
        }
      }
      // morro claro de um lado, escuro do outro
      const relevo = 1 + Math.max(-0.14, Math.min(0.14, (h(x + 1, z) - h(x - 1, z) + h(x, z + 1) - h(x, z - 1)) * -0.55));
      for (let j = 0; j < 3; j++) {
        dia[i * 3 + j] = (d[j] / (soma || 1)) * relevo;
        av[i * 3 + j] = (a[j] / (soma || 1)) * relevo;
      }
      info[i * 2] = terreno.margem(wx, wz);
      info[i * 2 + 1] = terreno.trilha?.(wx, wz) ?? 0;
    }
  }
  if (!indices) {
    indices = new Uint16Array(CHUNK * CHUNK * 6);
    for (let z = 0, i = 0; z < CHUNK; z++)
      for (let x = 0; x < CHUNK; x++, i += 6) {
        const a = z * N + x;
        indices.set([a, a + N, a + 1, a + 1, a + N, a + N + 1], i);
      }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.BufferAttribute(pos, 3));
  geo.setAttribute('aDia', new T.BufferAttribute(dia, 3));
  geo.setAttribute('aAv', new T.BufferAttribute(av, 3));
  geo.setAttribute('aInfo', new T.BufferAttribute(info, 2));
  geo.setIndex(new T.BufferAttribute(indices, 1));
  const m = new T.Mesh(geo, material);
  m.frustumCulled = false;
  m.renderOrder = 0;
  m.userData.agua = info.some((v, i) => i % 2 === 0 && v < 0);
  return m;
}
