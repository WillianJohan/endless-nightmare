// Desenha milhares de recortes de uma vez: cada instância é um pedaço da folha de arte em pé no mundo (ou deitado, para sombra e poça).
import * as T from '../../vendor/three/three.module.js';

export const MAX_LUZES = 24;
export const ESTICA = 1.42; // compensa a câmera inclinada, para o desenho não achatar

// luz e avesso são iguais no chão e nos recortes
export const LUZES_GLSL = /* glsl */`
  uniform vec4 uLuz[${MAX_LUZES}];   // x, z, raio, tipo (1 forte, 0 tocha)
  uniform int uLuzes;
  uniform float uNoite;
  uniform float uTempo;
  uniform vec3 uAmbiente;
  // devolve a cor da luz; em 'virado' vai quanto o ponto está do avesso
  vec3 iluminar(vec2 p, out float virado) {
    float soma = 0.0; float forte = 0.0;
    for (int i = 0; i < ${MAX_LUZES}; i++) {
      if (i >= uLuzes) break;
      float d = distance(p, uLuz[i].xy); float r = uLuz[i].z;
      float pisca = 1.0 + 0.03 * sin(uTempo * 9.0 + uLuz[i].x * 3.0);
      soma += pow(max(0.0, 1.0 - d / (r * 1.35)), 0.8) * pisca;
      forte = max(forte, uLuz[i].w * (1.0 - smoothstep(r - 0.25, r + 0.25, d)));
    }
    virado = uNoite * (1.0 - forte);
    return uAmbiente + vec3(1.0, 0.72, 0.42) * min(soma, 1.1) * 0.95 * max(uNoite, 0.15);
  }`;

const VERT = /* glsl */`
  attribute vec3 iPos; attribute vec4 iTam; attribute vec4 iUv; attribute vec4 iUvN; attribute vec4 iExt; attribute vec2 iOff; attribute vec4 iCor;
  uniform float uEstica; uniform vec3 uTreme; uniform vec2 uFoco; uniform float uDeitado;
  varying vec2 vUv; varying vec2 vUvN; varying vec3 vLuz; varying float vVirado; varying vec4 vCor; varying vec3 vExt; varying vec2 vGrao;
  ${LUZES_GLSL}
  void main() {
    vec2 c = position.xy; // 0..1, y para baixo
    float lado = iExt.y < 0.0 ? -1.0 : 1.0;
    float balanca = abs(iExt.y) - 1.0;
    vec2 l = vec2((c.x - iTam.z) * iTam.x * lado, (iTam.w - c.y) * iTam.y);
    float s = sin(iExt.x); float k = cos(iExt.x);
    l = vec2(l.x * k - l.y * s, l.x * s + l.y * k) + iOff;
    float alto = max(0.0, l.y);
    l.x += balanca * sin(uTempo * 1.4 + iPos.x * 0.7 + iPos.z) * alto * alto * 0.012;
    if (distance(iPos.xz, uTreme.xy) < 0.3) l.x += sin(uTempo * 55.0) * uTreme.z * alto * 0.05;
    vUv = iUv.xy + c * iUv.zw; vUvN = iUvN.xy + c * iUvN.zw;
    vLuz = iluminar(iPos.xz + vec2(0.0, 0.05), vVirado);
    vCor = iCor; vExt = vec3(iExt.zw, 1.0); vGrao = c * iTam.xy;
    vec2 f = iPos.xz - uFoco; // o que é alto e tapa quem joga fica transparente
    if (uDeitado < 0.5 && iTam.y > 2.2 && f.y > 0.15 && f.y < iTam.y * 1.15 && abs(f.x) < iTam.x * 0.42) vExt.z = 0.38;
    if (uDeitado > 0.5) { gl_Position = projectionMatrix * viewMatrix * vec4(iPos + vec3(l.x, 0.0, -l.y), 1.0); return; }
    // o recorte fica de frente para a câmera, sem tombar nas beiradas; a profundidade é a de um plano em pé
    vec4 pe = projectionMatrix * viewMatrix * vec4(iPos, 1.0);
    vec4 fundo = projectionMatrix * viewMatrix * vec4(iPos + vec3(0.0, l.y * uEstica, 0.0), 1.0);
    gl_Position = vec4(pe.x + projectionMatrix[0][0] * l.x, pe.y + projectionMatrix[1][1] * l.y, fundo.z / fundo.w * pe.w, pe.w);
  }`;
const FRAG = /* glsl */`
  uniform sampler2D uFolha; uniform float uDeitado;
  varying vec2 vUv; varying vec2 vUvN; varying vec3 vLuz; varying float vVirado; varying vec4 vCor; varying vec3 vExt; varying vec2 vGrao;
  float grao(vec2 p) { p = floor(p * 14.0); return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
  void main() {
    vec4 a = texture2D(uFolha, vUv); vec4 b = texture2D(uFolha, vUvN);
    vec4 t = grao(vGrao) < vVirado * 1.02 - 0.01 ? b : a;
    float alfa = t.a;
    if (uDeitado < 0.5) alfa = clamp((alfa - 0.5) / max(fwidth(alfa), 0.0001) + 0.5, 0.0, 1.0);
    alfa *= vExt.z * vCor.a;
    if (alfa < 0.02) discard;
    vec3 c = t.rgb / max(t.a, 0.001);
    float mx = max(c.r, max(c.g, c.b)); float mn = min(c.r, min(c.g, c.b));
    float acende = max(vExt.y, smoothstep(0.72, 0.9, mx) * smoothstep(0.55, 0.75, (mx - mn) / max(mx, 0.01)) * vVirado);
    c *= mix(vLuz, vec3(1.0), acende);
    c = mix(c, vec3(1.0, 0.93, 0.86), vExt.x) * vCor.rgb;
    gl_FragColor = vec4(c, alfa);
    #include <colorspace_fragment>
  }`;

const ATRIBUTOS = { iPos: 3, iTam: 4, iUv: 4, iUvN: 4, iExt: 4, iOff: 2, iCor: 4 };

export function criarMaterial(textura, comuns, deitado = false) {
  const m = new T.ShaderMaterial({
    vertexShader: VERT, fragmentShader: FRAG, side: T.DoubleSide,
    uniforms: { ...comuns, uFolha: { value: textura }, uEstica: { value: ESTICA }, uDeitado: { value: deitado ? 1 : 0 } },
    depthWrite: !deitado, depthTest: !deitado,
    // sombra se mistura com o chão, mas entra na fila dos opacos, antes dos recortes em pé
    blending: deitado ? T.CustomBlending : T.NormalBlending, blendSrc: T.SrcAlphaFactor, blendDst: T.OneMinusSrcAlphaFactor,
  });
  m.alphaToCoverage = !deitado;
  return m;
}

export class Folhas {
  constructor(material, S, capacidade = 256) {
    this.S = S; this.n = 0; this.material = material;
    this.malha = new T.Mesh(new T.BufferGeometry(), material);
    this.malha.frustumCulled = false;
    this.#reservar(capacidade);
  }
  #reservar(cap) {
    const g = new T.InstancedBufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(new Float32Array([0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0]), 3));
    g.setIndex([0, 2, 1, 0, 3, 2]);
    const antes = this.dados;
    this.dados = {};
    for (const [nome, k] of Object.entries(ATRIBUTOS)) {
      const v = new Float32Array(cap * k);
      if (antes) v.set(antes[nome]);
      this.dados[nome] = v;
      g.setAttribute(nome, new T.InstancedBufferAttribute(v, k).setUsage(T.DynamicDrawUsage));
    }
    this.malha.geometry.dispose();
    this.malha.geometry = g; this.cap = cap;
  }
  limpar() { this.n = 0; }
  // x, y, z é o pé; ox, oy deslocam no plano do recorte; camada põe na frente (positivo) ou atrás
  por(nome, x, y, z, { noite = nome, esc = 1, ey = 1, rot = 0, vira = false, balanca = 0, branco = 0, brilho = 0, ox = 0, oy = 0, camada = 0, cor = null, alfa = 1 } = {}) {
    const s = this.S[nome]; const sn = this.S[noite] ?? s;
    if (!s) throw new Error(`desenho que não existe: ${nome}`);
    if (this.n === this.cap) this.#reservar(this.cap * 2);
    const i = this.n++; const d = this.dados;
    d.iPos.set([x, y, z + camada * 0.012], i * 3);
    d.iTam.set([s.larg * esc, s.alto * esc * ey, s.px, s.py], i * 4);
    d.iUv.set(s.uv, i * 4); d.iUvN.set(sn.uv, i * 4);
    d.iExt.set([rot, (1 + balanca) * (vira ? -1 : 1), branco, brilho], i * 4);
    d.iOff.set([ox, oy], i * 2);
    d.iCor.set(cor ? [cor[0], cor[1], cor[2], alfa] : [1, 1, 1, alfa], i * 4);
  }
  enviar() {
    const g = this.malha.geometry;
    g.instanceCount = this.n;
    this.malha.visible = this.n > 0;
    for (const [nome, k] of Object.entries(ATRIBUTOS)) {
      const a = g.attributes[nome];
      a.clearUpdateRanges(); a.addUpdateRange(0, this.n * k); a.needsUpdate = true;
    }
  }
  descartar() { this.malha.geometry.dispose(); }
}
