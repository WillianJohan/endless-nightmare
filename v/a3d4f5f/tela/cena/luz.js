// Luzes, região do avesso e o GLSL que chão, recortes, partículas e o acabamento compartilham. Tudo aqui está em coordenadas
// locais (mundo menos a origem da cena); a origem é múltipla de 512, então o ruído não emenda quando ela muda.
import * as T from '../../vendor/three/three.module.js';
import { MAX_FORTES } from './borda.js';

export const MAX_LUZ = 16;
export const uni = {
  uT: { value: 0 },
  uN: { value: 0 },
  uL: { value: Array.from({ length: MAX_LUZ }, () => new T.Vector4(0, 0, 0, 0.001)) },
  uLC: { value: Array.from({ length: MAX_LUZ }, () => new T.Vector3()) },
  uNF: { value: 0 },
  uForte: { value: Array.from({ length: MAX_FORTES }, () => new T.Vector4(0, 0, 0, 0)) }, // x, z, raio e se está no fim
  uVira: { value: new T.Vector4(0, 0, 999, 0) }, // centro, raio e o estado novo (1 = avesso)
  uAntes: { value: 0 },
  uCeu: { value: new T.Vector3(1, 1, 1) }, // a cor da hora: entardecer e amanhecer
  uR: { value: new T.Vector3(1, 0, 0) },
  uUp: { value: new T.Vector3(0, 1, 0) },
  uRuido: { value: null },
  uRes: { value: new T.Vector2(1280, 720) },
  uSoGlow: { value: 0 },
  uJog: { value: new T.Vector4(-999, -999, 100, 0) },
};

export const GLSL = /* glsl */ `
uniform float uT; uniform int uN; uniform vec4 uL[${MAX_LUZ}]; uniform vec3 uLC[${MAX_LUZ}];
uniform int uNF; uniform vec4 uForte[${MAX_FORTES}]; uniform vec3 uCeu;
uniform vec4 uVira; uniform float uAntes; uniform sampler2D uRuido;
float ondula(float a){ return 1.0 + 0.035*sin(a*3.0+1.0) + 0.03*sin(a*5.0); }
// distância à borda da luz segura (negativa dentro) e o centro do disco que manda ali
float distSegura(vec2 p, out vec4 disco){
  float d = 999.0; disco = vec4(0.0);
  for(int i=0;i<${MAX_FORTES};i++){ if(i>=uNF) break; float q = distance(p, uForte[i].xy) - uForte[i].z; if(q<d){ d=q; disco=uForte[i]; } }
  return d;
}
float distSegura(vec2 p){ vec4 c; return distSegura(p, c); }
float distVira(vec2 p){ vec2 d=p-uVira.xy; return length(d) - uVira.z*ondula(atan(d.y,d.x)+2.0); }
float escuroSemLuz(vec2 p){ return distVira(p) < 0.0 ? uVira.w : uAntes; }
float avesso(vec2 p){ return escuroSemLuz(p) * step(0.0, distSegura(p)); }
vec3 somaLuz(vec3 p){
  vec3 s=vec3(0.0);
  for(int i=0;i<${MAX_LUZ};i++){ if(i>=uN) break; vec3 d=uL[i].xyz-p; d.y*=0.55; float f=max(0.0,1.0-length(d)/uL[i].w); s+=uLC[i]*f*f; }
  return s;
}
float nuvem(vec2 p){ return smoothstep(0.47, 0.64, texture2D(uRuido, p*(11.0/512.0) + uT*vec2(0.0085,0.0045)).r); }
// x = há avesso em volta; y = quanto se está perto da beira da luz forte
vec2 ilha(vec2 p){ return vec2(escuroSemLuz(p), clamp(1.0+distSegura(p)/2.7,0.0,1.0)); }
vec3 iluminar(vec3 alb, vec3 luz, float noite, vec2 il, float a){
  if(noite>0.5) return alb*vec3(0.85,0.81,0.97) + alb*luz*0.95 + luz*0.07*a;
  vec3 c = alb*vec3(0.99,0.99,0.98)*uCeu + alb*luz*0.17 + luz*0.018*a;
  // ilha de luz no meio do avesso: morna perto do fogo, escurecendo para a beira
  if(il.x>0.5){ float t=il.y; c = alb*vec3(0.99,0.99,0.98) + alb*luz*0.17; c*=mix(vec3(1.02,0.93,0.82), vec3(0.8,0.57,0.55), t*t); }
  return c;
}
`;
