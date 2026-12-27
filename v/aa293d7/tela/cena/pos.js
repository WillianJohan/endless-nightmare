// Acabamento: brilho em volta do que é aceso, feixes de sol, neblina baixa, borda escura, dor e clarão do impacto, traço
// mais nítido, cor mais viva, e o borrão do dash e a separação de cores da pancada (só na beira da tela).
import * as T from '../../vendor/three/three.module.js';
import { uni, GLSL } from './luz.js';

const VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
// o brilho desce a metade do tamanho quatro vezes e volta somando: um halo largo e liso, sem degrau, por menos que borrar cada tamanho
const DESCE = `uniform sampler2D uTex; uniform vec2 uP; varying vec2 vUv;
void main(){
  vec3 s = texture2D(uTex, vUv).rgb*4.0;
  s += texture2D(uTex, vUv+uP).rgb + texture2D(uTex, vUv-uP).rgb + texture2D(uTex, vUv+vec2(uP.x,-uP.y)).rgb + texture2D(uTex, vUv-vec2(uP.x,-uP.y)).rgb;
  gl_FragColor = vec4(s/8.0, 1.0);
}`;
const SOBE = `uniform sampler2D uTex; uniform vec2 uP; uniform float uK; uniform float uFica; varying vec2 vUv;
void main(){
  vec3 s = texture2D(uTex, vUv+vec2(uP.x*2.0,0.0)).rgb + texture2D(uTex, vUv-vec2(uP.x*2.0,0.0)).rgb
    + texture2D(uTex, vUv+vec2(0.0,uP.y*2.0)).rgb + texture2D(uTex, vUv-vec2(0.0,uP.y*2.0)).rgb;
  s += (texture2D(uTex, vUv+uP).rgb + texture2D(uTex, vUv-uP).rgb + texture2D(uTex, vUv+vec2(uP.x,-uP.y)).rgb + texture2D(uTex, vUv-vec2(uP.x,-uP.y)).rgb)*2.0;
  gl_FragColor = vec4(s/12.0*uK, uFica);
}`;
// O que há no ar (chuva, neve, neblina e areia), para pôr por cima da imagem: rgb já multiplicado, e em `a` quanto passa do que está
// atrás. O acabamento usa, e a qualidade baixa, que não tem acabamento, põe direto na tela: todo aparelho mostra o mesmo tempo.
const NO_AR = /* glsl */ `
float acaso(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
// chuva: riscos finos e tortos, presos ao mundo, em duas distâncias
float pingando(vec2 s, float d, float vel){
  s = vec2(s.x + s.y*0.2, s.y)*vec2(d*2.6, d*0.34);
  float col = floor(s.x); s.y += uT*vel + acaso(vec2(col, d))*9.0;
  float sai = step(acaso(vec2(col, floor(s.y))), 0.36*uAr.x + 0.05);
  float y = fract(s.y);
  return sai*(1.0-smoothstep(0.03,0.09,abs(fract(s.x)-0.5)))*smoothstep(0.0,0.12,y)*(1.0-smoothstep(0.3,0.42,y));
}
float floco(vec2 s, float d, float vel){
  s = s*d + vec2(uT*vel*(0.35+1.7*uAr.y*uAr.y) + sin(uT*0.9+s.y*d)*0.25, uT*vel);
  vec2 c = floor(s); vec2 f = fract(s)-0.5 - (vec2(acaso(c), acaso(c+7.7))-0.5)*0.6;
  return step(acaso(c+3.1), 0.25+0.5*uAr.y)*(1.0-smoothstep(0.07,0.12,length(f)));
}
vec4 noAr(vec3 p, vec2 t){
  vec3 c = vec3(0.0); float passa = 1.0;
  // em volta de quem joga o ar é sempre mais limpo
  float noite = escuroSemLuz(p.xz);
  float longe = 0.28 + 0.72*smoothstep(1.5, 8.5, distance(p.xz, uEu));
  vec3 aceso = noite>0.5 ? somaLuz(p) : vec3(0.0);
  vec3 ceu = noite>0.5 ? vec3(0.07,0.075,0.12) + aceso*0.3 + uRaio*vec3(0.4,0.45,0.6) : uCeu + uRaio*0.4;
  if(uAr.z > 0.01){
    float a = texture2D(uRuido, p.xz*(13.0/512.0) + uT*vec2(0.010,0.003)).r;
    float b = texture2D(uRuido, p.xz*(29.0/512.0) - uT*vec2(0.013,0.006)).g;
    float m = 0.5 + 0.75*smoothstep(0.3, 0.7, a*0.6+b*0.4);
    float k = clamp(uAr.z*m*longe*0.78, 0.0, 0.9);
    c = mix(c, vec3(0.84,0.87,0.9)*ceu, k); passa *= 1.0-k;
  }
  if(uAr.w > 0.01){
    vec2 v = vec2(dot(p.xz, vec2(0.94,0.34)), dot(p.xz, vec2(-0.34,0.94)));
    float a = texture2D(uRuido, v*vec2(9.0,38.0)/512.0 - vec2(uT*0.16, uT*0.01)).r;
    float b = texture2D(uRuido, v*vec2(21.0,120.0)/512.0 - vec2(uT*0.4, 0.0)).g;
    float m = 0.42 + 0.5*smoothstep(0.35,0.65,a) + 0.4*smoothstep(0.52,0.62,b);
    float k = clamp(uAr.w*m*longe*0.8, 0.0, 0.9);
    c = mix(c, uPo*ceu*(0.9+0.25*b), k); passa *= 1.0-k;
  }
  vec2 s = uChao + t*vec2(uMeia.x, uMeia.x*uPasso.x/uPasso.y);
  if(uAr.x > 0.01) c += (noite>0.5 ? vec3(0.13,0.15,0.22) + aceso*0.2 + uRaio*0.3 : vec3(0.3,0.34,0.38))*(pingando(s, 1.5, 3.4)*0.55 + pingando(s+3.7, 0.95, 2.5))*min(1.0, uAr.x*2.0);
  if(uAr.y > 0.01){
    float k = min(1.0, floco(s,1.5,1.3)*0.7 + floco(s+5.3,1.0,1.7) + floco(s+9.1,0.62,2.3))*min(1.0,uAr.y*3.0)*0.9;
    c = mix(c, vec3(0.97,0.98,1.0)*ceu*(noite>0.5?2.6:1.0), k); passa *= 1.0-k;
  }
  return vec4(c, passa);
}`;
const SO_AR = /* glsl */ `
uniform vec3 uCentro; uniform vec3 uEixoR; uniform vec3 uEixoF; uniform vec2 uMeia; uniform vec2 uPasso; uniform vec4 uAr; uniform vec3 uPo; uniform vec2 uChao; varying vec2 vUv;
${GLSL}
${NO_AR}
void main(){
  vec2 t = vUv*2.0-1.0;
  vec4 ar = noAr(uCentro + uEixoR*t.x*uMeia.x + uEixoF*t.y*uMeia.y, t);
  gl_FragColor = vec4(ar.rgb, 1.0-ar.a);
}`;
const FINAL = /* glsl */ `
uniform sampler2D uCena; uniform sampler2D uHalo; uniform vec3 uCentro; uniform vec3 uEixoR; uniform vec3 uEixoF;
uniform vec2 uMeia; uniform float uClarao; uniform float uDor; uniform float uNoiteTela; uniform float uBrilho; uniform float uSepara; uniform vec2 uVel; uniform vec2 uPasso; uniform vec2 uCor; uniform vec4 uAr; uniform vec3 uPo; uniform float uNublado; uniform vec2 uChao; varying vec2 vUv;
${GLSL}
// realce de contorno que não passa do mais claro nem do mais escuro em volta: define o traço sem criar halo
vec3 nitida(vec2 p){
  vec3 c = texture2D(uCena, p).rgb;
  vec3 a = texture2D(uCena, p+vec2(uPasso.x,0.0)).rgb; vec3 b = texture2D(uCena, p-vec2(uPasso.x,0.0)).rgb;
  vec3 d = texture2D(uCena, p+vec2(0.0,uPasso.y)).rgb; vec3 e = texture2D(uCena, p-vec2(0.0,uPasso.y)).rgb;
  return clamp(c + (c - (a+b+d+e)*0.25)*0.9, min(c,min(min(a,b),min(d,e))), max(c,max(max(a,b),max(d,e))));
}
${NO_AR}
void main(){
  vec2 t = vUv*2.0-1.0;
  vec3 c = nitida(vUv);
  float beira = smoothstep(0.3, 1.25, length(t));
  if(dot(uVel,uVel) > 1e-6){
    vec3 s = c;
    for(int i=1;i<6;i++) s += texture2D(uCena, vUv - uVel*beira*float(i)*0.2).rgb;
    c = s/6.0;
  }
  if(uSepara > 0.0002){
    vec2 o = t*beira*uSepara;
    c.r = texture2D(uCena, vUv+o).r; c.b = texture2D(uCena, vUv-o).b;
  }
  vec3 p = uCentro + uEixoR*t.x*uMeia.x + uEixoF*t.y*uMeia.y;
  float n = avesso(p.xz);
  if(uBrilho>0.5){
    vec3 g = texture2D(uHalo, vUv).rgb*(escuroSemLuz(p.xz)>0.5 ? 1.05 : 0.42);
    // acende o escuro em volta e quase não mexe no que já é claro: a chama não perde o desenho
    float forte = max(c.r, max(c.g, c.b));
    // o que é azulado (pedra na contraluz, contorno) segura a cor: clarão vermelho sobre coisa fria não a deixa rosa
    float fria = smoothstep(0.05, 0.25, (c.b-c.r)/max(forte, 0.02));
    c += g*(1.0 - smoothstep(0.3, 0.95, forte))*(1.0 - 0.78*fria);
  }
  // feixes inclinados vindos do alto à direita: sol de dia, um fio de lua no avesso
  float s = dot(vUv*vec2(1.78,1.0), vec2(0.82,-0.57)) + dot(uCentro.xz, vec2(6.0/512.0, 3.0/512.0));
  float f = smoothstep(0.56,0.84, texture2D(uRuido, vec2(s*0.55 + uT*0.006, 0.21)).r)*0.6
    + smoothstep(0.55,0.8, texture2D(uRuido, vec2(s*1.3 - uT*0.011, 0.63)).g)*0.4;
  float cai = smoothstep(0.0, 1.05, vUv.y*0.75 + vUv.x*0.35);
  if(n>0.5){
    c += vec3(0.34,0.26,0.72)*f*cai*0.16*(1.0-uNublado);
    // neblina baixa, presa ao chão do mundo
    float a = texture2D(uRuido, p.xz*(17.0/512.0) + uT*vec2(0.012,0.003)).r;
    float b = texture2D(uRuido, p.xz*(40.0/512.0) - uT*vec2(0.017,0.007)).g;
    float m = smoothstep(0.45, 0.68, a*0.65+b*0.35);
    float longe = smoothstep(-0.55, 0.9, t.y);
    c = mix(c, vec3(0.04,0.035,0.08) + somaLuz(p)*0.3, m*(0.14+0.2*longe));
  } else {
    float sol = escuroSemLuz(p.xz)>0.5 ? 0.0 : 1.0;
    float som = nuvem(p.xz);
    c += vec3(1.0,0.86,0.52)*f*cai*0.17*sol*(1.0-som*0.6)*(1.0-c*0.45)*uCeu*(1.0-uNublado);
    c = mix(c, c*vec3(1.035,1.0,0.95), smoothstep(0.2,1.3,vUv.x*0.6+vUv.y*0.8)*sol);
  }
  // o tempo que faz
  if(dot(uAr, vec4(1.0)) > 0.01){
    vec4 ar = noAr(p, t);
    c = c*ar.a + ar.rgb;
  }
  // cor: mais viva e com mais contraste, sem estourar o claro
  c = max(mix(vec3(dot(c, vec3(0.3,0.59,0.11))), c, uCor.x), 0.0);
  c *= uCor.y;
  // o que passa do branco amacia em vez de estourar
  // pelo canal mais forte, para o laranja continuar laranja
  float mx = max(c.r, max(c.g, c.b));
  if(mx > 0.8) c = mix(mix(c, 0.8+0.2*(1.0-exp((0.8-c)*5.0)), step(0.8, c)), c*(0.8 + 0.2*(1.0-exp((0.8-mx)*4.0)))/mx, 0.4);
  // de noite a sombra puxa para o azul e o claro para o quente
  if(escuroSemLuz(p.xz)>0.5) c *= mix(vec3(0.88,0.8,1.3), vec3(1.05,1.0,0.93), smoothstep(0.04,0.5, dot(c, vec3(0.3,0.59,0.11))));
  vec3 cc = min(c, 1.0);
  c = mix(c, cc*cc*(3.0-2.0*cc), 0.2);
  float v = smoothstep(0.62, 1.42, length(t*vec2(1.0,0.82)));
  c = mix(c, uNoiteTela>0.5 ? vec3(0.02,0.008,0.055) : vec3(0.07,0.06,0.16), v*(uNoiteTela>0.5?0.74:0.36));
  c = mix(c, vec3(0.9,0.1,0.2), uDor*smoothstep(0.4,1.3,length(t))*0.75);
  c += vec3(1.0,0.93,0.82)*uClarao;
  // grão mínimo: sem ele o degradê escuro mostra faixas
  c += (texture2D(uRuido, gl_FragCoord.xy/256.0).b-0.5)/200.0;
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
    // com meia precisão a luz passa de 1 e o brilho soma de verdade; aparelho sem isso fica nos 8 bits
    const type = renderer.extensions.has('EXT_color_buffer_float') || renderer.extensions.has('EXT_color_buffer_half_float') ? T.HalfFloatType : T.UnsignedByteType;
    const rt = () => new T.WebGLRenderTarget(4, 4, { depthBuffer: false, type });
    this.principal = rt();
    this.glow = rt();
    this.desce = [rt(), rt(), rt(), rt()]; // 1/8, 1/16, 1/32 e 1/64 da tela
    this.halo = rt();
    const mat = (fs, u) => new T.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: fs, depthTest: false, depthWrite: false });
    this.descer = mat(DESCE, { uTex: { value: null }, uP: { value: new T.Vector2() } });
    this.subir = mat(SOBE, { uTex: { value: null }, uP: { value: new T.Vector2() }, uK: { value: 1 }, uFica: { value: 1 } });
    Object.assign(this.subir, { transparent: true, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.SrcAlphaFactor });
    this.final = mat(FINAL, {
      ...uni,
      uCena: { value: this.principal.texture },
      uHalo: { value: this.halo.texture },
      uCentro: { value: new T.Vector3() },
      uEixoR: { value: new T.Vector3() },
      uEixoF: { value: new T.Vector3() },
      uMeia: { value: new T.Vector2() },
      uClarao: { value: 0 },
      uDor: { value: 0 },
      uNoiteTela: { value: 0 },
      uBrilho: { value: 1 },
      uSepara: { value: 0 },
      uVel: { value: new T.Vector2() },
      uPasso: { value: new T.Vector2() },
      uChao: { value: new T.Vector2() }, // o meio da tela, em blocos, nos eixos da tela: prende a chuva ao mundo
      uCor: { value: new T.Vector2(1.14, 1.13) }, // saturação e brilho
    });
    this.soAr = mat(SO_AR, this.final.uniforms);
    Object.assign(this.soAr, { transparent: true, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor });
  }
  // `tela` é o tamanho de verdade, que sem acabamento é maior que o dos alvos
  medir(w, h, tela = [w, h]) {
    this.final.uniforms.uPasso.value.set(1 / tela[0], 1 / tela[1]);
    this.principal.setSize(w, h);
    for (const [rt, f] of [[this.glow, 4], [this.halo, 4], ...this.desce.map((d, i) => [d, 8 << i])]) rt.setSize(Math.ceil(w / f), Math.ceil(h / f));
  }
  passada(mat, alvo) {
    this.tri.material = mat;
    this.r.setRenderTarget(alvo);
    this.r.render(this.cena, this.cam);
  }
  // `k`: quanto do tamanho menor soma no maior; `fica`: quanto do maior continua. O de perto fica pouco: clarão largo, traço limpo
  #levar(mat, de, para, k = 1, fica = 1) {
    const u = mat.uniforms;
    u.uTex.value = de.texture;
    u.uP.value.set(0.5 / de.width, 0.5 / de.height);
    if (u.uK) {
      u.uK.value = k;
      u.uFica.value = fica;
    }
    this.passada(mat, para);
  }
  #brilhar() {
    const d = this.desce;
    let de = this.glow;
    for (const para of d) {
      this.#levar(this.descer, de, para);
      de = para;
    }
    for (let i = d.length - 1; i > 0; i--) this.#levar(this.subir, d[i], d[i - 1], 1.3, i === 1 ? 0.22 : 0.8);
    this.r.setRenderTarget(this.halo);
    this.r.clear();
    this.#levar(this.subir, d[0], this.halo);
  }
  // onde a câmera está, para quem desenha preso ao mundo
  #enquadrar(camera, origem) {
    const u = this.final.uniforms;
    u.uCentro.value.set(camera.alvo.x - origem.x, 0, camera.alvo.z - origem.z);
    u.uEixoR.value.copy(camera.R);
    u.uEixoF.value.copy(camera.F);
    const { alvo, R, F, seno } = camera;
    const [cx, cz] = [alvo.x - origem.x, alvo.z - origem.z];
    u.uChao.value.set(cx * R.x + cz * R.z, (cx * F.x + cz * F.z) * seno);
    u.uMeia.value.set(camera.meiaL, camera.meiaA / camera.seno); // em blocos do chão
  }
  // sem acabamento: só o tempo que faz, por cima do que já está na tela
  tempo(camera, origem) {
    const { x, y, z, w } = uni.uAr.value;
    if (x + y + z + w <= 0.01) return;
    this.#enquadrar(camera, origem);
    this.passada(this.soAr, null);
  }
  compor(camera, origem, brilho) {
    if (brilho) this.#brilhar();
    const u = this.final.uniforms;
    u.uBrilho.value = brilho ? 1 : 0;
    this.#enquadrar(camera, origem);
    this.passada(this.final, null);
  }
}
