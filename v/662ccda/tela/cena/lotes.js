// Lotes de recortes instanciados, desenhados de trás para a frente, e o lote das sombras deitadas no chão.
import * as T from '../../vendor/three/three.module.js';
import { uni, GLSL, GLSL_DIRETO, MAX_LUZ } from './luz.js';
import { GLSL_CHAMA } from './chama.js';

function geometria(cap, campos) {
  const g = new T.InstancedBufferGeometry();
  const N = 4;
  const pos = [];
  const idx = [];
  for (let i = 0; i <= N; i++) pos.push(0, i / N, 0, 1, i / N, 0);
  for (let i = 0; i < N; i++) {
    const a = i * 2;
    idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
  }
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  const passo = campos.reduce((s, c) => s + c[1], 0);
  const dados = new Float32Array(cap * passo);
  const buffer = new T.InstancedInterleavedBuffer(dados, passo);
  buffer.setUsage(T.DynamicDrawUsage);
  let o = 0;
  for (const [nome, n] of campos) {
    g.setAttribute(nome, new T.InterleavedBufferAttribute(buffer, n, o));
    o += n;
  }
  return { g, dados, buffer, passo };
}

export class Lote {
  constructor(cap, material, campos, ordena) {
    Object.assign(this, geometria(cap, campos));
    this.cap = cap;
    this.n = 0;
    this.ordena = ordena;
    this.tmp = ordena ? new Float32Array(cap * this.passo) : this.dados;
    this.chave = new Float64Array(cap);
    this.ordem = [];
    this.mesh = new T.Mesh(this.g, material);
    this.mesh.frustumCulled = false;
  }
  limpar() {
    this.n = 0;
  }
  add(chave, valores) {
    if (this.n >= this.cap) return;
    this.tmp.set(valores, this.n * this.passo);
    this.chave[this.n] = chave;
    this.n++;
  }
  // o que entrou a partir de `de`, para voltar igual em outro quadro
  copiar(de) {
    return { n: this.n - de, dados: this.tmp.slice(de * this.passo, this.n * this.passo), chaves: this.chave.slice(de, this.n) };
  }
  repor({ n, dados, chaves }) {
    if (this.n + n > this.cap) return;
    this.tmp.set(dados, this.n * this.passo);
    this.chave.set(chaves, this.n);
    this.n += n;
  }
  enviar() {
    if (this.ordena) {
      // parte da ordem do quadro passado, que é quase a de agora: ordenar o que já está em ordem é de graça
      let o = this.ordem;
      if (o.length > this.n) o = this.ordem = o.filter((i) => i < this.n);
      for (let i = o.length; i < this.n; i++) o.push(i);
      o.sort((a, b) => this.chave[a] - this.chave[b] || a - b);
      for (let i = 0; i < this.n; i++) {
        const de = o[i] * this.passo;
        const para = i * this.passo;
        for (let k = 0; k < this.passo; k++) this.dados[para + k] = this.tmp[de + k];
      }
    }
    this.g.instanceCount = this.n;
    this.buffer.clearUpdateRanges();
    this.buffer.addUpdateRange(0, Math.max(1, this.n * this.passo));
    this.buffer.needsUpdate = true;
  }
}

export const CAMPOS_SPRITE = [['aPos', 4], ['aU', 2], ['aV', 2], ['aO', 2], ['aUv', 4], ['aTint', 4], ['aAdd', 4], ['aF', 4]];
export const CAMPOS_SOMBRA = [['aPos', 3], ['aS', 2], ['aD', 2], ['aU', 2], ['aV', 2], ['aO', 2], ['aUv', 4], ['aC', 3]];
// bits de aF.w
export const OCULTA = 1; // pode tampar o jogador, e aí fica transparente: quanto, vai em aPos.w (tampa.js)
export const EMITE = 2; // aceso: não recebe luz e entra no brilho
export const DEITADO = 4; // pintado no chão, gira com o mundo
export const MOLHADO = 8; // com o pé debaixo da água: abaixo da linha dela o desenho fica apagado

export const CHAMA = 16; // não é desenho do atlas: a chama pintada no sombreador; aTint leva semente e força

// Em cima do próprio boneco o cenário que já está transparente quase some de todo: várias copas e um tronco somados ainda o
// apagavam. Distâncias em partes do raio da abertura, com o lado mais apertado que a altura
export const NO_CORPO = { sobra: 0.15, lado: 1.5, de: 0.34, ate: 0.48 };
const liso = (a, b, v) => {
  const k = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return k * k * (3 - 2 * k);
};
// quanto resta do cenário transparente a (dx, dy) pixels do meio do boneco, com a abertura de raio `raio`: a conta do sombreador
export const sobraNoCorpo = (dx, dy, raio) =>
  NO_CORPO.sobra + (1 - NO_CORPO.sobra) * liso(raio * NO_CORPO.de, raio * NO_CORPO.ate, Math.hypot(dx * NO_CORPO.lado, dy));
const n = (v) => v.toFixed(3);

const VS = /* glsl */ `
attribute vec4 aPos; attribute vec2 aU; attribute vec2 aV; attribute vec2 aO; attribute vec4 aUv;
attribute vec4 aTint; attribute vec4 aAdd; attribute vec4 aF;
uniform float uFlip; uniform float uSopro; uniform vec4 uJog; uniform vec2 uRes; uniform vec3 uR; uniform vec3 uUp;
varying vec2 vUv; varying vec3 vWp; varying vec4 vTint; varying vec4 vAdd; varying vec2 vF; varying vec2 vDirUv;
varying vec3 vRim; varying float vNuvem; varying float vOculta; varying vec3 vIlha; varying float vAgua;
${GLSL}
void main(){
  vec2 q = position.xy;
  vec2 local = aO + aU*q.x + aV*q.y;
  float f = aF.w; float fogo = step(15.5, f); f -= 16.0*fogo; float molhado = step(7.5, f); f -= 8.0*molhado; float chato = step(3.5, f); f -= 4.0*chato; float emite = step(1.5, f);
  float h = max(local.y, 0.0);
  float vento = sin(uT*1.7+aPos.x*1.3+aPos.z*0.9)*0.055 + sin(uT*3.3+aPos.x*2.7+aPos.z*3.1)*0.022
    + sin(uT*0.63+aPos.x*0.21)*0.04;
  vento = vento*uSopro + (uSopro-1.0)*0.045;
  local.x += aF.y*vento*h*h*0.62 + aF.z*h*0.55;
  local.y -= abs(aF.z)*h*0.16;
  vAgua = molhado>0.5 ? (aPos.y + local.y)*uUp.y : 9.0;
  if(uFlip<0.0) local.y = -local.y*0.9 - 0.12 - 2.0*aPos.y*(molhado>0.5 ? 1.0 : uUp.y);
  vec3 mundo;
  if(chato>0.5){ mundo = aPos.xyz + vec3(local.x, 0.0, -local.y*1.25); vWp = mundo; }
  else { mundo = aPos.xyz + uR*local.x + uUp*local.y; vWp = aPos.xyz + uR*local.x + vec3(0.0, abs(local.y), 0.0); }
  gl_Position = projectionMatrix*viewMatrix*vec4(mundo,1.0);
  vUv = aUv.xy + q*aUv.zw;
  vTint = aTint; vAdd = aAdd;
  vF = vec2(aF.x, emite + 2.0*fogo);
  // luz de borda: direção, na tela, das luzes em volta
  vec3 meio = aPos.xyz + vec3(0.0,0.7,0.0); vec2 dir = vec2(0.0); vec3 cor = vec3(0.0);
  for(int i=0;i<${MAX_LUZ};i++){
    if(i>=uN) break;
    vec3 d = uL[i].xyz-meio; float g = max(0.0, 1.0-length(d)/(uL[i].w*1.1)); g*=g;
    vec2 s = vec2(dot(d,uR), dot(d,uUp)); dir += s/max(length(s),0.3)*g; cor += uLC[i]*g;
  }
  if(aF.x<0.5 && escuroSemLuz(aPos.xz)<0.5){ dir += vec2(0.55,0.83)*0.45; cor += vec3(1.0,0.84,0.5)*0.34; }
  if(aF.x>0.5){ dir += vec2(-0.6,0.8)*0.14; cor += vec3(0.3,0.36,0.9)*0.2; }
  vec2 dn = dir/max(length(dir),0.001);
  vDirUv = vec2(dot(dn,aU)/max(dot(aU,aU),0.001), dot(dn,aV)/max(dot(aV,aV),0.001))*0.075*aUv.zw;
  vRim = cor*min(1.0, length(dir)*2.2)*(1.0-chato);
  vNuvem = nuvem(aPos.xz);
  vIlha = ilha(vWp.xz);
  vOculta = aPos.w;
}`;

const FS = /* glsl */ `
uniform sampler2D uDia; uniform sampler2D uNoite; uniform float uSoGlow; uniform vec4 uJog;
varying vec2 vUv; varying vec3 vWp; varying vec4 vTint; varying vec4 vAdd; varying vec2 vF; varying vec2 vDirUv;
varying vec3 vRim; varying float vNuvem; varying float vOculta; varying vec3 vIlha; varying float vAgua;
${GLSL}
${GLSL_CHAMA}
#ifdef DIRETO
uniform vec2 uRes;
#endif
${GLSL_DIRETO}
void main(){
  if(vF.y>1.5){
    vec4 f = chama(vUv, vTint.r, vTint.g, uT);
    if(f.a < 0.004) discard;
    gl_FragColor = uSoGlow>0.5 ? chamaBrilho(f)*vTint.a : f*vTint.a;
    return;
  }
  bool noite = vF.x>0.5;
  vec4 t = noite ? texture2D(uNoite, vUv) : texture2D(uDia, vUv);
  if(t.a < 0.004) discard;
  float alfa = vTint.a;
  // debaixo da linha da água sobra só um vulto, da cor dela
  float linha = vAgua + 0.025*sin(vWp.x*8.0 + uT*2.6);
  float dentro = 1.0 - smoothstep(-0.02, 0.02, linha);
  alfa *= mix(1.0, 0.3*smoothstep(-0.75, -0.05, linha), dentro);
  if(vOculta>0.0){
    // o objeto inteiro clareia por igual, e continua dando para ver o que é; o pé fica mais à vista que o alto
    float resta = mix(0.6, 0.36, smoothstep(0.35, 0.95, vWp.y));
    float corpo = length((gl_FragCoord.xy - uJog.xy)*vec2(${n(NO_CORPO.lado)}, 1.0));
    resta *= mix(${n(NO_CORPO.sobra)}, 1.0, smoothstep(uJog.z*${n(NO_CORPO.de)}, uJog.z*${n(NO_CORPO.ate)}, corpo));
    // o contorno da mira é uma figura chapada por trás do desenho: some junto, senão aparece através dele
    if(vAdd.a>0.99) resta = 0.0;
    alfa *= mix(1.0, resta, vOculta);
  }
  // no avesso, o que a arte pinta de amarelo vivo (olhos, vidros) ou de azul de cristal é aceso por si
  float acesa = !noite || vF.y>0.5 ? 0.0 : max(smoothstep(0.27,0.42,t.g-t.b)*smoothstep(0.6,0.85,t.r), smoothstep(0.3,0.45,t.b-t.r)*smoothstep(0.75,0.85,t.b));
  // e o vermelho de brasa dos bichos do avesso (BRASA, em arte/bichos/comum.js): olho, goela e costura acesos
  float brasa = noite && vF.y<0.5 ? smoothstep(0.44,0.54,t.r-max(t.g,t.b))*smoothstep(0.86,0.95,t.r) : 0.0;
  // é neon: pulsa devagar, cada bicho no seu passo, e espalha mais clarão em volta que o resto do que acende
  brasa *= 0.86 + 0.14*sin(uT*3.1 + vWp.x*0.6 + vWp.z*0.9);
  acesa = max(acesa, brasa);
  if(uSoGlow>0.5){ gl_FragColor = vF.y>0.5 ? t*alfa : vec4(t.rgb*acesa*(1.0+7.0*brasa),t.a)*alfa; return; }
  vec3 alb = t.rgb*vTint.rgb;
  vec3 c;
  if(vF.y>0.5){ c = alb*1.04; }
  else {
    // de pé, a figura junto da chama não estoura
    vec3 l = somaLuz(vWp)*(vIlha.x>0.5 ? 0.85 : 0.55);
    if(vIlha.x>0.5) l /= max(1.0, max(l.r, l.g)/0.62);
    // e a cor dela continua sendo a dela: a luz do fogo tinge menos o recorte que o chão
    l = mix(l, vec3(dot(l, vec3(0.5,0.42,0.12))), 0.42);
    c = iluminar(alb, l, vF.x, vIlha, t.a);
    c *= 1.0 - vNuvem*(noite?0.27:0.12);
    float viz = noite ? texture2D(uNoite, vUv+vDirUv).a : texture2D(uDia, vUv+vDirUv).a;
    float borda = t.a*(1.0-viz);
    c += vRim*borda*(noite?0.6:0.38);
  }
  c = mix(c, alb*(1.25+0.35*brasa), acesa);
  c = mix(c, vAdd.rgb*t.a, vAdd.a);
  c = mix(c, (noite ? vec3(0.2,0.08,0.2) : vec3(0.12,0.38,0.46))*t.a, dentro*0.7);
  // o fio claro onde a água encosta
  c = mix(c, (noite ? vec3(0.75,0.55,0.8) : vec3(0.85,0.95,0.93))*t.a, (smoothstep(-0.005,0.012,linha) - smoothstep(0.035,0.06,linha))*0.75);
#ifdef DIRETO
  c = acabar(c, t.a, vIlha.x, gl_FragCoord.xy/uRes);
#endif
  gl_FragColor = vec4(c, t.a)*alfa;
}`;

const SOBRE = {
  transparent: true,
  depthTest: false,
  depthWrite: false,
  side: T.DoubleSide,
  blending: T.CustomBlending,
  blendSrc: T.OneFactor,
  blendDst: T.OneMinusSrcAlphaFactor,
};
export const materialSprite = (dia, noite) =>
  new T.ShaderMaterial({
    uniforms: { ...uni, uDia: { value: dia }, uNoite: { value: noite }, uFlip: { value: 1 } },
    vertexShader: VS,
    fragmentShader: FS,
    ...SOBRE,
  });

export const materialSombra = (dia, noite) =>
  new T.ShaderMaterial({
    uniforms: { uDia: { value: dia }, uNoite: { value: noite } },
    vertexShader: /* glsl */ `
      attribute vec3 aPos; attribute vec2 aS; attribute vec2 aD; attribute vec2 aU; attribute vec2 aV; attribute vec2 aO;
      attribute vec4 aUv; attribute vec3 aC; varying vec2 vUv; varying vec3 vC; varying float vH;
      void main(){
        vec2 l = aO + aU*position.x + aV*position.y;
        vec3 w = vec3(aPos.x + aS.x*l.x + aD.x*l.y, 0.0, aPos.z + aS.y*l.x + aD.y*l.y);
        vUv = aUv.xy + position.xy*aUv.zw; vC = aC; vH = max(l.y,0.0);
        gl_Position = projectionMatrix*viewMatrix*vec4(w,1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D uDia; uniform sampler2D uNoite; varying vec2 vUv; varying vec3 vC; varying float vH;
      void main(){
        float a = (vC.x>0.5 ? texture2D(uNoite, vUv) : texture2D(uDia, vUv)).a * (1.0 - clamp(vH*0.16,0.0,0.6));
        gl_FragColor = vec4(a*vC.y, a*vC.z, 0.0, 1.0);
      }`,
    ...SOBRE,
    blendEquation: T.MaxEquation,
    blendDst: T.OneFactor,
  });
