// Chuva e neve: gotas e flocos de verdade, cada um caindo num ponto do mundo. Giram, andam e aproximam junto com o chão; o que é
// pintado na tela, e não no mundo, escorrega quando a câmera gira.
import * as T from '../../vendor/three/three.module.js';
import { uni, GLSL } from './luz.js';
import { chaoDe } from './andares.js';

const LADO = 64; // o quadrado que se repete em volta da câmera; divide 512, então nada pula quando a origem da cena muda
const GOTAS = 4096;
const FLOCOS = 7000;

const VS = /* glsl */ `
attribute vec4 aSorte; uniform vec2 uOlho; uniform float uPiso; uniform sampler2D uTetos; uniform vec4 uAr; uniform float uSoGlow; uniform vec3 uR; uniform vec3 uUp;
varying vec2 vQ; varying vec4 vCor;
${GLSL}
const float LADO = ${LADO.toFixed(1)};
const vec2 VENTO = vec2(0.94, 0.34); // o mesmo da areia, preso ao mundo
void main(){
  vQ = position.xy*2.0; vCor = vec4(0.0);
  gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
  float perto = step(0.5, fract(aSorte.w*7.31)); // metade maior e mais viva
#ifdef NEVE
  float alto = 6.0; float vel = mix(0.9, 2.6, aSorte.w); float quanto = 0.25 + 0.75*uAr.y; float forca = min(1.0, uAr.y*3.0);
  float torto = 0.35 + 1.7*uAr.y*uAr.y;
#else
  float alto = 5.0; float vel = mix(6.6, 7.8, perto); float quanto = 0.12 + 0.88*uAr.x; float forca = min(1.0, uAr.x*2.0);
  float torto = 0.2;
#endif
  if(uSoGlow>0.5 || forca<0.01 || fract(aSorte.w*13.7)>quanto) return;
  float queda = uT*vel/alto + aSorte.z; float volta = floor(queda); float q = fract(queda);
  // a cada queda, outro lugar; o ponto onde cai não se mexe
  vec2 chao = fract(aSorte.xy + mod(volta, 97.0)*vec2(0.618034, 0.754878))*LADO;
  chao = uOlho + mod(chao - uOlho + LADO*0.5, LADO) - LADO*0.5;
  if(texture2D(uTetos, chao/LADO).r>0.2) return; // debaixo de telhado não chove
  float y = alto*(1.0-q);
  vec3 vento = vec3(VENTO.x, 0.0, VENTO.y)*torto;
  vec3 p = vec3(chao.x, 0.0, chao.y) + uUp*y - vento*y;
  // quem está dentro vê a casa sem telhado: a gota que cairia na frente do cômodo, vista daqui, também some
  vec3 frente = cross(uUp, uR);
  for(int i=0;i<3;i++){
    float h = uPiso + float(i)*0.9;
    vec3 atras = p + uUp*0.25; atras += frente*((atras.y - h)/max(0.2, -frente.y));
    if(texture2D(uTetos, atras.xz/LADO).r>0.7) return;
  }
  float a = smoothstep(0.0, 0.15, q)*(1.0-smoothstep(0.93, 1.0, q));
  float noite = escuroSemLuz(chao);
  vec3 aceso = noite>0.5 ? somaLuz(vec3(chao.x, 0.0, chao.y)) : vec3(0.0);
#ifdef NEVE
  p += uR*sin(uT*0.9 + aSorte.z*6.28)*0.18;
  float raio = mix(0.05, 0.14, aSorte.w*aSorte.w)*1.25;
  p += (uR*vQ.x + uUp*vQ.y)*raio;
  vec3 ceu = noite>0.5 ? (vec3(0.07,0.075,0.12) + aceso*0.3 + uRaio*vec3(0.4,0.45,0.6))*2.6 : uCeu + uRaio*0.4;
  a *= forca*0.9;
  vCor = vec4(vec3(0.97,0.98,1.0)*ceu*a, a);
#else
  // o risco acompanha o caminho da gota, visto da câmera
  vec2 rumo = normalize(vec2(-dot(vento, uR), 1.0 - dot(vento, uUp)));
  vec2 s = vec2(rumo.y, -rumo.x)*vQ.x*mix(0.03, 0.046, perto) + rumo*(vQ.y+1.0)*mix(0.42, 0.62, perto);
  p += uR*s.x + uUp*s.y;
  vec3 cor = noite>0.5 ? vec3(0.13,0.15,0.22) + aceso*0.2 + uRaio*0.3 : vec3(0.3,0.34,0.38);
  vCor = vec4(cor*mix(0.55, 1.0, perto)*forca*a, 0.0); // só soma luz
#endif
  gl_Position = projectionMatrix*viewMatrix*vec4(p, 1.0);
}`;
const FS = /* glsl */ `
varying vec2 vQ; varying vec4 vCor;
void main(){
#ifdef NEVE
  float a = 1.0-smoothstep(0.6, 1.0, length(vQ));
#else
  float a = (1.0-smoothstep(0.4, 1.0, abs(vQ.x)))*smoothstep(1.0, 0.55, abs(vQ.y));
#endif
  gl_FragColor = vCor*a;
}`;

function criar(quantas, neve, uOlho, uTetos, uPiso) {
  const g = new T.InstancedBufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0], 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  g.setAttribute('aSorte', new T.InstancedBufferAttribute(Float32Array.from({ length: quantas * 4 }, Math.random), 4));
  g.instanceCount = quantas;
  const mat = new T.ShaderMaterial({
    uniforms: { ...uni, uOlho, uTetos, uPiso },
    defines: neve ? { NEVE: 1 } : {},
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
  const m = new T.Mesh(g, mat);
  m.frustumCulled = false;
  m.renderOrder = 5;
  m.visible = false;
  return m;
}

export class Queda {
  constructor(cena) {
    this.olho = { value: new T.Vector2() };
    this.piso = { value: 0 }; // a altura do piso de quem joga
    // um ponto por bloco do quadrado que se repete: meio aceso onde há telhado, aceso no cômodo de quem joga
    const mapa = new T.DataTexture(new Uint8Array(LADO * LADO), LADO, LADO, T.RedFormat);
    mapa.wrapS = mapa.wrapT = T.RepeatWrapping;
    mapa.needsUpdate = true;
    this.tetos = { value: mapa };
    this.visto = null;
    this.chuva = criar(GOTAS, false, this.olho, this.tetos, this.piso);
    this.neve = criar(FLOCOS, true, this.olho, this.tetos, this.piso);
    cena.add(this.chuva, this.neve);
  }
  #cobrir(alvo, terreno, dentro) {
    const [ax, az] = [Math.floor(alvo.x), Math.floor(alvo.z)];
    const chave = `${terreno.obras}|${ax >> 3},${az >> 3}`;
    if (this.visto === chave && this.dentro === dentro) return;
    this.visto = chave;
    this.dentro = dentro;
    // o cômodo pode estar num andar de cima
    const aqui = new Set([...dentro].map((k) => k.split(',').map(Number)).map(([x, z]) => `${x},${chaoDe(z)}`));
    const dados = this.tetos.value.image.data.fill(0);
    const volta = (v) => ((v % LADO) + LADO) % LADO;
    const m = LADO / 2 - 4;
    if (terreno.tetos?.size || terreno.pisos?.size)
      for (let z = az - m; z < az + m; z++) for (let x = ax - m; x < ax + m; x++) if (terreno.coberto(x, z)) dados[volta(z) * LADO + volta(x)] = aqui.has(`${x},${z}`) ? 255 : 128;
    this.tetos.value.needsUpdate = true;
  }
  // `parte`: quanto da chuva e da neve este aparelho mostra
  quanto(parte) {
    this.chuva.geometry.instanceCount = Math.round(GOTAS * parte);
    this.neve.geometry.instanceCount = Math.round(FLOCOS * parte);
  }
  passo(alvo, origem, terreno, dentro, piso) {
    this.piso.value = piso;
    this.olho.value.set(alvo.x - origem.x, alvo.z - origem.z);
    const { x, y } = uni.uAr.value;
    this.chuva.visible = x > 0.01;
    this.neve.visible = y > 0.01;
    if (x > 0.01 || y > 0.01) this.#cobrir(alvo, terreno, dentro);
  }
}
