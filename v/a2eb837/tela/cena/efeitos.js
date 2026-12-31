// Desenhos deitados no chão: rastro do golpe, roda da magia, aviso de bote, faixa por onde o bicho vai correr, onda de impacto e o anel do que está na mira.
import * as T from '../../vendor/three/three.module.js';
import { uni } from './luz.js';
import { ALTO, andarDe, chaoDe } from './andares.js';

export const RASTRO = 0;
export const RODA = 1;
export const AVISO = 2;
export const ONDA = 3;
export const MIRA = 4;
export const FAIXA = 5;
export const AREA = 6;

const FS = /* glsl */ `
uniform float uT; uniform float uSoGlow; uniform int uModo; uniform float uP; uniform float uArco; uniform vec3 uCor; uniform float uA;
varying vec2 vQ;
void main(){
  float r = length(vQ); if(r>1.0 && uModo!=5) discard;
  float ang = atan(vQ.y, vQ.x);
  vec4 c = vec4(0.0);
  if(uModo==0){
    // crescente desenhada: a cabeça corre pelo arco e o rabo afina
    float s = (ang*sign(uArco) + abs(uArco)*0.5)/abs(uArco);
    float cabeca = uP*1.5; float cauda = cabeca-0.95;
    if(s<0.0||s>1.0||s>cabeca||s<cauda) discard;
    float k = clamp((s-cauda)/(cabeca-cauda),0.0,1.0);
    float larg = 0.34*pow(k,0.8)*sin(3.14159*clamp(s*0.92+0.04,0.0,1.0));
    float fora = 0.97; float dentro = fora-larg;
    if(r>fora || r<dentro-0.03) discard;
    float q = (r-dentro)/max(larg,0.001);
    vec3 cor = mix(uCor, vec3(1.0,0.98,0.9), smoothstep(0.35,0.75,q));
    float linha = step(fora-0.028, r) + step(r, dentro+0.012);
    cor = mix(cor, vec3(0.08,0.05,0.11), min(1.0,linha));
    c = vec4(cor, smoothstep(0.0,0.25,k));
  } else if(uModo==1){
    // roda de costura: aro duplo, pontos cruzados e um botão no meio
    float gira = ang + uT*1.8;
    float aro = step(abs(r-0.9),0.035) + step(abs(r-0.62),0.022);
    float ponto = step(abs(r-0.76),0.09)*step(abs(fract(gira*14.0/6.2832 + (r-0.76)*3.0)-0.5),0.09)
      + step(abs(r-0.76),0.09)*step(abs(fract(gira*14.0/6.2832 - (r-0.76)*3.0)-0.5),0.09);
    float miolo = step(abs(r-0.24),0.03) + step(r,0.2)*step(min(abs(vQ.x-vQ.y),abs(vQ.x+vQ.y)),0.025);
    float tri = step(abs(r - 0.5/ max(0.4,cos(mod(ang-uT*1.2,2.0944)-1.047))),0.018);
    float m = min(1.0, aro+ponto+miolo+tri) * step(fract((ang+3.1416)/6.2832), uP*1.6);
    float brilho = (1.0-r)*0.22;
    c = vec4(mix(uCor, vec3(1.0), m*0.08), max(m, brilho));
  } else if(uModo==2){
    // aviso do bote: faixa em leque que enche
    if(abs(ang)>uArco*0.5) discard;
    float beira = step(0.93,r) + step(uArco*0.5-0.06/max(r,0.2), abs(ang));
    float cheio = step(r, uP);
    c = vec4(uCor, max(min(1.0,beira)*0.9, 0.16+cheio*0.28));
  } else if(uModo==5){
    // a faixa do dash: enche do bicho para a frente, com setas que dizem o lado. uArco é quantas setas cabem
    float beira = max(step(0.86, abs(vQ.y)), step(0.975, abs(vQ.x)));
    float ao = (vQ.x+1.0)*0.5;
    float cheio = step(ao, uP);
    float seta = step(0.72, fract(ao*uArco + abs(vQ.y)*0.35 - uT*1.6))*step(abs(vQ.y), 0.62);
    c = vec4(uCor, max(beira*0.8, 0.14+cheio*0.24+seta*0.3));
  } else if(uModo==3){
    float d = abs(r - (0.2+0.78*uP));
    float esp = 0.09*(1.0-uP);
    if(d>esp) discard;
    c = vec4(uCor, 1.0-uP);
  } else if(uModo==6){
    // até onde a construção age: a área pintada e a costura na beira. uArco é o raio em blocos: o ponto tem sempre o mesmo tamanho
    // e, com a câmera longe, a linha nunca fica mais fina que uns pixels. O fio escuro em volta a separa de qualquer chão
    float px = fwidth(r);
    float larga = max(0.16/uArco, 3.0*px);
    float fio = max(0.05/uArco, 1.3*px);
    float ponto = step(0.4, fract(ang*floor(uArco*6.2832/max(0.9, 14.0*px*uArco))/6.2832));
    float linha = step(1.0-larga-fio, r)*step(r, 1.0-fio)*ponto;
    float escuro = step(1.0-larga-fio*2.0, r)*ponto*(1.0-linha);
    c = vec4(mix(mix(uCor, vec3(1.0,0.98,0.9), linha*0.35), vec3(0.08,0.05,0.11), escuro), max(max(linha, escuro*0.75), 0.22));
  } else {
    // anel pontilhado que gira em volta do que se vai usar
    float aro = step(abs(r-0.9),0.06)*step(0.38, abs(fract((ang+uT*0.9)*8.0/6.2832)-0.5)*-1.0+0.62);
    c = vec4(uCor, max(aro*0.95, smoothstep(0.55,0.9,r)*0.14*step(r,0.9)));
  }
  float a = c.a*uA;
  gl_FragColor = vec4(c.rgb*a, (uModo==2||uModo==5||uModo==6) ? a*(1.0-uSoGlow) : a*(uModo==0?1.0:0.6));
  if(uSoGlow>0.5) gl_FragColor *= uModo==0 ? 0.55 : 0.3;
}`;
const VS = 'varying vec2 vQ; void main(){ vQ = position.xy*2.0; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }';

export class Efeitos {
  constructor(cena) {
    const geo = new T.PlaneGeometry(1, 1);
    this.livres = [];
    this.vivos = [];
    for (let i = 0; i < 32; i++) {
      const m = new T.ShaderMaterial({
        uniforms: {
          uT: uni.uT,
          uSoGlow: uni.uSoGlow,
          uModo: { value: 0 },
          uP: { value: 0 },
          uArco: { value: 1 },
          uCor: { value: new T.Color() },
          uA: { value: 1 }
        },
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
      const mesh = new T.Mesh(geo, m);
      mesh.visible = false;
      mesh.frustumCulled = false;
      cena.add(mesh);
      this.livres.push(mesh);
    }
  }
  criar({ modo, x, z, raio = 1, ang = 0, arco = 3, cor = 0xffffff, vida = 0.3, a = 1, segue = null, some = 0.3, chave = null, larga = raio }) {
    const mesh = this.livres.pop();
    if (!mesh) return null;
    const u = mesh.material.uniforms;
    u.uModo.value = modo;
    u.uArco.value = arco;
    u.uCor.value.set(cor);
    u.uP.value = 0;
    u.uA.value = a;
    mesh.scale.set(raio * 2, larga * 2, 1);
    mesh.rotation.set(-Math.PI / 2, 0, -ang);
    mesh.visible = true;
    // rastro e onda passam por cima dos bonecos; roda, aviso e mira ficam no chão, por baixo
    mesh.renderOrder = modo === RASTRO || modo === ONDA ? 5 : 1;
    const e = { mesh, t: 0, vida, a, segue, some, x, z, y: modo === RASTRO ? 0.55 : 0.02, fim: false, chave };
    this.vivos.push(e);
    return e;
  }
  limpar() {
    for (const e of this.vivos) e.fim = true;
  }
  passo(dt, origem) {
    let n = 0;
    for (const e of this.vivos) {
      e.t += dt;
      const q = e.t / e.vida;
      if (q >= 1 || e.fim) {
        e.mesh.visible = false;
        this.livres.push(e.mesh);
        continue;
      }
      const u = e.mesh.material.uniforms;
      u.uP.value = q;
      u.uA.value = e.a * Math.min(1, (1 - q) / e.some);
      const x = e.segue ? e.segue.x : e.x;
      const z = e.segue ? e.segue.z : e.z;
      const andar = andarDe(z);
      if (andar && e.mesh.renderOrder === 1) e.mesh.renderOrder = 3; // o piso de cima é desenhado com os recortes
      e.mesh.position.set(x - origem.x, e.y + (andar * ALTO) / uni.uUp.value.y, chaoDe(z) - origem.z);
      this.vivos[n++] = e;
    }
    this.vivos.length = n;
  }
}
