// O chão: uma malha por chunk, pintada a partir das coordenadas do mundo (por isso não há emenda). As cores dos biomas, a
// margem e a trilha vão nos vértices; manchas, pedriscos, água, espuma e a costura do avesso saem no sombreador.
import * as T from '../../vendor/three/three.module.js';
import { CHUNK } from '../../nucleo/dados/regras.js';
import { uni, GLSL, GLSL_DIRETO } from './luz.js';
import { limita } from './matriz.js';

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
  caverna: ['#5b5570', '#4a4468'],
  vazio: ['#0b0910', '#08070d'],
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
attribute vec3 aDia; attribute vec3 aAv; attribute vec2 aInfo; attribute vec4 aVia;
varying vec3 vP; varying vec3 vDia; varying vec3 vAv; varying vec2 vInfo; varying vec4 vVia;
void main(){
  vVia = aVia;
  vec4 w = modelMatrix*vec4(position,1.0); vP = w.xyz; vDia = aDia; vAv = aAv; vInfo = aInfo;
  gl_Position = projectionMatrix*viewMatrix*w;
}`;

const FS = /* glsl */ `
uniform sampler2D uRiscos; uniform sampler2D uSombra; uniform sampler2D uReflexo; uniform vec2 uRes; uniform float uSoGlow;
uniform float uGrade; uniform vec2 uFoco; uniform vec2 uDireita; uniform float uPelado; uniform float uComSombra; uniform float uComReflexo;
varying vec3 vP; varying vec3 vDia; varying vec3 vAv; varying vec2 vInfo; varying vec4 vVia;
${GLSL}
${GLSL_DIRETO}
float acaso(float k){ return fract(sin(k*12.9898)*43758.5453); }
// O tablado da ponte: tábuas atravessadas, cada uma com seu tom, comprimento e folga. rgb e quanto cobre
vec4 tablado(float lado, float anda, float torto, float n){
  float k = floor(anda/0.46); float f = fract(anda/0.46); float s = acaso(k); float s2 = acaso(k+57.0);
  float ponta = 1.66 + (s-0.5)*0.24 + torto*0.05; float al = abs(lado);
  float dentro = 1.0-smoothstep(ponta-0.02, ponta+0.02, al);
  vec3 c = s2<0.34 ? vec3(0.62,0.43,0.28) : s2<0.7 ? vec3(0.68,0.49,0.32) : vec3(0.56,0.38,0.26);
  // veio da madeira, luz na quina de cima e nanquim na emenda e nas pontas
  float veio = texture2D(uRuido, vec2(lado*0.035+s, anda*0.42)).g;
  c *= 1.0 - 0.13*smoothstep(0.55,0.58,veio);
  c *= 1.0 + 0.13*(1.0-smoothstep(0.2,0.24,f));
  float tinta = max(1.0-smoothstep(0.05,0.09, min(f,1.0-f)+torto*0.03), smoothstep(ponta-0.09, ponta-0.06, al));
  // pregos e, por cima, a corda que segura as tábuas
  vec2 pr = vec2((al-1.12)/0.05, (f-0.5)*0.46/0.05); tinta = max(tinta, 1.0-smoothstep(0.8,1.2,length(pr)));
  c = mix(c, vec3(0.13,0.08,0.1), tinta);
  float corda = abs(al-1.36);
  c = mix(c, vec3(0.13,0.08,0.1), 1.0-smoothstep(0.085,0.105,corda));
  c = mix(c, vec3(0.89,0.8,0.62)*(0.86+0.14*step(0.5,fract(anda/0.2+lado*2.0))), 1.0-smoothstep(0.05,0.07,corda));
  if(n>0.5) c = c*vec3(0.62,0.5,0.86);
  return vec4(c, dentro);
}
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
  float pelado = uPelado>0.5 ? (texture2D(uRuido, p*(9.0/512.0)+0.61).g + (r2-0.5)*0.22 - 0.655)*7.0 + 0.5 : 0.0;
  float q = max(vInfo.y + (r1-0.5)*0.5 + (liso-0.5)*0.12, mix(0.0, pelado, uPelado));
  float terra = smoothstep(0.49,0.515,q);
  vec3 tc = n>0.5 ? mix(vec3(0.29,0.15,0.28), vec3(0.36,0.19,0.33), smoothstep(0.52,0.54,r2))
    : mix(vec3(0.53,0.37,0.27), vec3(0.6,0.43,0.31), smoothstep(0.52,0.54,r2));
  alb *= 1.0 - 0.24*smoothstep(0.43,0.49,q)*(1.0-terra);
  // a beira cortada fica mais escura, como degrau baixo de terra
  tc *= 1.0 - 0.17*(1.0-smoothstep(0.56,0.6,q));
  // dois sulcos de roda, que somem aqui e ali, e o capim que sobrou no meio
  float solta = smoothstep(0.35,0.75,vVia.z); float serra = (liso-0.5)*0.5 + (r1-0.5)*0.35;
  float sulco = (1.0-smoothstep(0.17,0.2, abs(abs(vVia.x+serra*0.5)-0.68)+serra*0.22))*solta*smoothstep(0.36,0.4,r2+(liso-0.5)*0.2);
  tc *= 1.0 - 0.15*sulco;
  // no chão claro (neve, areia) a trilha só rebaixa a cor
  tc = mix(tc, base*vec3(0.84,0.79,0.76), smoothstep(0.5,0.72,dot(vDia, vec3(0.34))+(liso-0.5)*0.22+(r2-0.5)*0.12));
  float tufo = (1.0-smoothstep(0.2,0.23, abs(vVia.x+serra*0.5)+abs(liso-0.5)*0.9+(0.52-r1)*1.1))*solta;
  tc = mix(tc, base*vec3(0.93,0.95,0.92), tufo);
  alb = mix(alb, tc, terra);

  // grão, riscos de capim e pedriscos
  vec4 rs = texture2D(uRiscos, p/8.0);
  alb *= 1.0 + (fino-0.5)*0.09;
  alb *= 1.0 - rs.r*(0.3-0.18*terra);
  alb = mix(alb, n>0.5 ? vec3(0.4,0.36,0.6) : vec3(0.68,0.64,0.55), rs.g*(0.12+0.3*terra*(1.0-tufo)));

  // margem: uma faixa estreita de areia molhada, medida em blocos para ter a mesma largura em lago raso e fundo
  float beira = vInfo.x + (liso-0.5)*0.5;
  float barro = 1.0 - smoothstep(0.62,0.7, beira);
  float agua = 1.0 - smoothstep(-0.015,0.015, beira);
  barro = max(barro, agua);
  alb = mix(alb, (n>0.5 ? vec3(0.42,0.23,0.37) : vec3(0.79,0.71,0.51))*(0.93+fino*0.12), barro);
  alb *= 1.0 - 0.2*barro*(1.0-smoothstep(0.24,0.3, beira));
  // água: cor cheia em dois tons, uma linha de espuma na beira e poucos riscos de luz que andam devagar
  if(agua>0.0){
    float d = max(-beira, 0.0);
    float onda = texture2D(uRuido, p*(19.0/512.0) + vec2(uT*0.006, -uT*0.004)).r - 0.5;
    float fundo = smoothstep(1.5, 1.62, d + onda*1.6);
    vec3 a = n>0.5 ? mix(vec3(0.33,0.1,0.28), vec3(0.2,0.06,0.2), fundo) : mix(vec3(0.17,0.47,0.53), vec3(0.1,0.35,0.44), fundo);
    if(uComReflexo>0.5){
      vec2 torce = vec2(sin(p.y*5.0+uT*1.7)+sin(p.x*3.0-uT*2.3+p.y*2.0), cos(p.x*4.0+uT*1.4)+sin(p.y*7.0-uT*1.1))*0.00075;
      vec4 rf = texture2D(uReflexo, gl_FragCoord.xy/uRes + torce*vec2(9.0,14.0));
      a = mix(a, rf.rgb/max(rf.a,0.001)*vec3(0.62,0.82,0.95), rf.a*0.36);
    }
    // riscos de luz: cada um mora num ponto do mundo e gira em volta do próprio meio, para ficar deitado na tela em qualquer giro.
    // Alcança menos de meia casa, então bastam as quatro casas mais perto
#ifndef DIRETO
    vec2 cel = (p + uT*vec2(0.05,0.02))/2.3; vec2 casa = floor(cel-0.5); float risco = 0.0;
    for(int i=0;i<4;i++){
      vec2 k = casa + vec2(mod(float(i),2.0), floor(float(i)*0.5));
      float sorte = fract(sin(dot(k, vec2(12.99,78.23)))*43758.5); if(sorte<0.49) continue;
      vec2 v = (cel - k - fract(vec2(sorte*57.31, sorte*131.7)))*2.3;
      vec2 f = vec2(dot(v, uDireita), dot(v, vec2(-uDireita.y, uDireita.x))); f.y += sin(f.x*2.2+uT*1.1+sorte*6.0)*0.055;
      float vive = smoothstep(0.1,0.6, sin(uT*0.7+sorte*40.0));
      risco = max(risco, (1.0-smoothstep(0.035,0.063, abs(f.y)+max(abs(f.x)-0.68*vive,0.0)*0.152))*step(0.02,vive));
    }
    risco *= step(0.9,d);
    a = mix(a, n>0.5 ? vec3(0.55,0.2,0.36) : vec3(0.42,0.7,0.72), risco*0.75);
#endif
    // a espuma respira: chega e recua
    float vai = 0.2 + 0.07*sin(uT*1.3+(p.x+p.y)*0.6);
    float espuma = 1.0-smoothstep(vai, vai+0.05, d);
    float anel = (1.0-smoothstep(0.035,0.07, abs(d-0.62-0.1*sin(uT*0.9+p.x*0.5))))*step(0.5, liso+onda*0.5);
    a = mix(a, n>0.5 ? vec3(0.8,0.44,0.6) : vec3(0.8,0.92,0.88), clamp(espuma*0.85+anel*0.4,0.0,1.0));
    alb = mix(alb, a, agua);
  }

  // ponte: onde a estrada atravessa a água
  // (a tábua entra inteira ou não entra: vale o que há no meio dela)
  vec2 gs = vec2(dFdx(vVia.y), dFdy(vVia.y)); vec2 gw = vec2(dFdx(vVia.w), dFdy(vVia.w)); vec2 gz = vec2(dFdx(vVia.z), dFdy(vVia.z));
  float ateMeio = (0.5-fract(vVia.y/0.46))*0.46/max(dot(gs,gs),1e-9);
  float naAgua = step(vVia.w+dot(gw,gs)*ateMeio, 0.0)*step(0.5, vVia.z+dot(gz,gs)*ateMeio);
  if(naAgua>0.0){
    alb *= 1.0 - 0.38*naAgua*(1.0-smoothstep(1.86,1.94,abs(vVia.x)));
    vec4 tab = tablado(vVia.x, vVia.y, (liso-0.5)*2.0, n);
    alb = mix(alb, tab.rgb*(0.96+fino*0.08), tab.a*naAgua);
  }

  float nv = nuvem(p);
  alb *= 1.0 - nv*(n>0.5 ? 0.36 : 0.16);

  vec2 sh = vec2(0.0);
  if(uComSombra>0.5){
    vec2 sc = gl_FragCoord.xy/uRes; vec2 px = 2.2/uRes;
#ifdef DIRETO
    sh = (texture2D(uSombra, sc+px*0.5).rg + texture2D(uSombra, sc-px*0.5).rg)*0.5;
#else
    sh = (texture2D(uSombra, sc+px).rg + texture2D(uSombra, sc+vec2(-px.x,px.y)).rg
      + texture2D(uSombra, sc+vec2(px.x,-px.y)).rg + texture2D(uSombra, sc-px).rg)*0.25;
#endif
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
#ifdef DIRETO
  c = acabar(c, 1.0, semLuz, gl_FragCoord.xy/uRes);
#endif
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
      uDireita: { value: new T.Vector2(1, 0) }, // para onde fica a direita da tela, no chão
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

// Quantos blocos até a beira da água em cada canto do pedaço; dentro da água é negativo. A `margem` do gerador só serve pelo
// sinal: em lago raso ela quase não muda, e trilha que cruza a água dá um salto.
const LONGE = 3.5;
function* distanciaDaBeira(terreno, x0, z0) {
  const F = 5; // folga: a beira de fora do pedaço também conta, e vizinhos dão o mesmo número na emenda
  const M = N + F * 2;
  const mar = new Float32Array(M * M);
  for (let z = 0; z < M; z++) {
    for (let x = 0; x < M; x++) mar[z * M + x] = terreno.margem(x0 + x - F, z0 + z - F);
    if (z % 4 === 3) yield;
  }
  const pontos = [];
  const corta = (a, b) => limita(a / (a - b), 0.3, 0.7);
  for (let z = 0; z < M; z++)
    for (let x = 0; x < M; x++) {
      const m = mar[z * M + x];
      if (x + 1 < M && m < 0 !== mar[z * M + x + 1] < 0) pontos.push(x + corta(m, mar[z * M + x + 1]), z);
      if (z + 1 < M && m < 0 !== mar[(z + 1) * M + x] < 0) pontos.push(x, z + corta(m, mar[(z + 1) * M + x]));
    }
  const bruta = new Float32Array(M * M);
  for (let z = F - 1; z <= F + N; z++) {
    if (pontos.length && z % 4 === 3) yield;
    for (let x = F - 1; x <= F + N; x++) {
      let d = LONGE * LONGE;
      for (let k = 0; k < pontos.length; k += 2) d = Math.min(d, (pontos[k] - x) ** 2 + (pontos[k + 1] - z) ** 2);
      bruta[z * M + x] = Math.sqrt(d) * (mar[z * M + x] < 0 ? -1 : 1);
    }
  }
  // alisa: sem isto a beira sai em degraus
  const sai = new Float32Array(N * N);
  for (let z = 0; z < N; z++)
    for (let x = 0; x < N; x++) {
      let soma = 0;
      for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) soma += bruta[(z + F + b) * M + x + F + a] * (2 - Math.abs(a)) * (2 - Math.abs(b));
      sai[z * N + x] = soma / 16;
    }
  return sai;
}

export function malhaChao(terreno, cx, cz, material) {
  const obra = fazerChao(terreno, cx, cz, material);
  for (;;) {
    const { done, value } = obra.next();
    if (done) return value;
  }
}
// a mesma malha, aos poucos: para de tempos em tempos, e quem chama decide quando continua
export function* fazerChao(terreno, cx, cz, material) {
  const x0 = cx * CHUNK;
  const z0 = cz * CHUNK;
  const pos = new Float32Array(N * N * 3);
  const dia = new Float32Array(N * N * 3);
  const av = new Float32Array(N * N * 3);
  const info = new Float32Array(N * N * 2);
  const via = new Float32Array(N * N * 4); // lado, quanto andou, sozinha, blocos até a ponte
  // alturas numa grade com uma volta a mais, para o sombreado de relevo não emendar
  const alt = new Float32Array((N + 2) * (N + 2));
  for (let z = -1; z <= N; z++) for (let x = -1; x <= N; x++) alt[(z + 1) * (N + 2) + x + 1] = terreno.altura(x0 + x, z0 + z);
  yield;
  const beira = yield* distanciaDaBeira(terreno, x0, z0);
  const h = (x, z) => alt[(z + 1) * (N + 2) + x + 1];
  for (let z = 0, i = 0; z < N; z++) {
    if (z % 3 === 2) yield;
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
      info[i * 2] = beira[i];
      info[i * 2 + 1] = terreno.trilha?.(wx, wz) ?? 0;
      const v = terreno.via?.(wx, wz);
      via.set(v ? [v.lado, v.anda, v.so, v.ponte] : [9, 0, 0, 9], i * 4);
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
  geo.setAttribute('aVia', new T.BufferAttribute(via, 4));
  geo.setIndex(new T.BufferAttribute(indices, 1));
  const m = new T.Mesh(geo, material);
  m.frustumCulled = false;
  m.renderOrder = 0;
  m.userData.agua = info.some((v, i) => i % 2 === 0 && v < 0);
  return m;
}
