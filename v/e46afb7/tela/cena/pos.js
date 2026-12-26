// Acabamento: brilho em volta do que é aceso, feixes de sol, neblina baixa, borda escura, dor e clarão do impacto.
import * as T from '../../vendor/three/three.module.js';
import { uni, GLSL } from './luz.js';
import { PITCH } from './camera.js';

const VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const BORRAR = `uniform sampler2D uTex; uniform vec2 uDir; varying vec2 vUv;
void main(){
  vec3 s = texture2D(uTex, vUv).rgb*0.227;
  s += (texture2D(uTex, vUv+uDir*1.385).rgb + texture2D(uTex, vUv-uDir*1.385).rgb)*0.316;
  s += (texture2D(uTex, vUv+uDir*3.231).rgb + texture2D(uTex, vUv-uDir*3.231).rgb)*0.070;
  gl_FragColor = vec4(s,1.0);
}`;
const FINAL = /* glsl */ `
uniform sampler2D uCena; uniform sampler2D uG1; uniform sampler2D uG2; uniform vec3 uCentro; uniform vec3 uEixoR; uniform vec3 uEixoF;
uniform vec2 uMeia; uniform float uClarao; uniform float uDor; uniform float uNoiteTela; uniform float uBrilho; varying vec2 vUv;
${GLSL}
void main(){
  vec3 c = texture2D(uCena, vUv).rgb;
  vec2 t = vUv*2.0-1.0;
  vec3 p = uCentro + uEixoR*t.x*uMeia.x + uEixoF*t.y*uMeia.y/${Math.sin(PITCH).toFixed(5)};
  float n = avesso(p.xz);
  if(uBrilho>0.5){
    vec3 g = texture2D(uG1, vUv).rgb*0.55 + texture2D(uG2, vUv).rgb*0.9;
    c += g*(n>0.5 ? 0.8 : 0.34);
  }
  if(n>0.5){
    // neblina baixa, presa ao chão do mundo
    float a = texture2D(uRuido, p.xz*(17.0/512.0) + uT*vec2(0.012,0.003)).r;
    float b = texture2D(uRuido, p.xz*(40.0/512.0) - uT*vec2(0.017,0.007)).g;
    float m = smoothstep(0.45, 0.68, a*0.65+b*0.35);
    float longe = smoothstep(-0.55, 0.9, t.y);
    c = mix(c, vec3(0.45,0.37,0.76) + somaLuz(p)*0.2, m*(0.11+0.22*longe));
  } else {
    // feixes inclinados de sol, vindos do alto à direita
    float s = dot(vUv*vec2(1.78,1.0), vec2(0.82,-0.57)) + dot(uCentro.xz, vec2(6.0/512.0, 3.0/512.0));
    float f = smoothstep(0.56,0.84, texture2D(uRuido, vec2(s*0.55 + uT*0.006, 0.21)).r)*0.6
      + smoothstep(0.55,0.8, texture2D(uRuido, vec2(s*1.3 - uT*0.011, 0.63)).g)*0.4;
    float cai = smoothstep(0.0, 1.05, vUv.y*0.75 + vUv.x*0.35);
    float sol = escuroSemLuz(p.xz)>0.5 ? 0.0 : 1.0;
    float som = nuvem(p.xz);
    c += vec3(1.0,0.86,0.52)*f*cai*0.17*sol*(1.0-som*0.6)*(1.0-c*0.45)*uCeu;
    c = mix(c, c*vec3(1.035,1.0,0.95), smoothstep(0.2,1.3,vUv.x*0.6+vUv.y*0.8)*sol);
  }
  float v = smoothstep(0.62, 1.42, length(t*vec2(1.0,0.82)));
  c = mix(c, uNoiteTela>0.5 ? vec3(0.02,0.008,0.055) : vec3(0.07,0.06,0.16), v*(uNoiteTela>0.5?0.78:0.5));
  c = mix(c, vec3(0.9,0.1,0.2), uDor*smoothstep(0.4,1.3,length(t))*0.75);
  c += vec3(1.0,0.93,0.82)*uClarao;
  gl_FragColor = vec4(c,1.0);
}`;

export class Pos {
  constructor(renderer) {
    this.r = renderer;
    this.cam = new T.Camera();
    this.cena = new T.Scene();
    this.tri = new T.Mesh(new T.PlaneGeometry(2, 2));
    this.tri.frustumCulled = false;
    this.cena.add(this.tri);
    const rt = () => new T.WebGLRenderTarget(4, 4, { depthBuffer: false });
    this.principal = rt();
    this.glow = rt();
    this.a = rt();
    this.b = rt();
    this.c = rt();
    const mat = (fs, u) => new T.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: fs, depthTest: false, depthWrite: false });
    this.borrar = mat(BORRAR, { uTex: { value: null }, uDir: { value: new T.Vector2() } });
    this.final = mat(FINAL, {
      ...uni,
      uCena: { value: this.principal.texture },
      uG1: { value: this.a.texture },
      uG2: { value: this.c.texture },
      uCentro: { value: new T.Vector3() },
      uEixoR: { value: new T.Vector3() },
      uEixoF: { value: new T.Vector3() },
      uMeia: { value: new T.Vector2() },
      uClarao: { value: 0 },
      uDor: { value: 0 },
      uNoiteTela: { value: 0 },
      uBrilho: { value: 1 },
    });
  }
  medir(w, h) {
    this.principal.setSize(w, h);
    for (const [rt, f] of [[this.glow, 4], [this.a, 4], [this.b, 8], [this.c, 8]]) rt.setSize(Math.ceil(w / f), Math.ceil(h / f));
  }
  passada(mat, alvo) {
    this.tri.material = mat;
    this.r.setRenderTarget(alvo);
    this.r.render(this.cena, this.cam);
  }
  blur(de, meio, para, raio) {
    const u = this.borrar.uniforms;
    u.uTex.value = de.texture;
    u.uDir.value.set(raio / meio.width, 0);
    this.passada(this.borrar, meio);
    u.uTex.value = meio.texture;
    u.uDir.value.set(0, raio / meio.height);
    this.passada(this.borrar, para);
  }
  compor(camera, origem, brilho) {
    if (brilho) {
      this.blur(this.glow, this.b, this.a, 1.2);
      this.blur(this.a, this.b, this.c, 2.2);
    }
    const u = this.final.uniforms;
    u.uBrilho.value = brilho ? 1 : 0;
    u.uCentro.value.set(camera.alvo.x - origem.x, 0, camera.alvo.z - origem.z);
    u.uEixoR.value.copy(camera.R);
    u.uEixoF.value.copy(camera.F);
    u.uMeia.value.set(camera.meiaL, camera.meiaA);
    this.passada(this.final, null);
  }
}
