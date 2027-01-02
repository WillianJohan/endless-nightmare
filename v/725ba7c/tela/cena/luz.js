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
  uAr: { value: new T.Vector4(0, 0, 0, 0) }, // chuva, neve, neblina e areia no ar (cena/clima.js)
  uPo: { value: new T.Vector3(0.86, 0.68, 0.42) }, // a cor da areia
  uRaio: { value: 0 },
  uLuar: { value: 0 }, // a noite clareada da abertura (cena.luar)
  uSopro: { value: 1 }, // quanto o vento balança as plantas; 1 é o de sempre
  uNublado: { value: 0 },
  uR: { value: new T.Vector3(1, 0, 0) },
  uUp: { value: new T.Vector3(0, 1, 0) },
  uRuido: { value: null },
  uRes: { value: new T.Vector2(1280, 720) },
  uSoGlow: { value: 0 },
  uEu: { value: new T.Vector2(-999, -999) }, // quem joga: no breu ainda se vê o chão em volta dos pés
  uJog: { value: new T.Vector4(-999, -999, 100, 0) },
};

export const GLSL = /* glsl */ `
uniform float uT; uniform int uN; uniform vec4 uL[${MAX_LUZ}]; uniform vec3 uLC[${MAX_LUZ}];
uniform int uNF; uniform vec4 uForte[${MAX_FORTES}]; uniform vec3 uCeu;
uniform vec4 uVira; uniform float uAntes; uniform sampler2D uRuido; uniform vec2 uEu; uniform float uRaio; uniform float uLuar;
float ondula(float a){ return 1.0 + 0.035*sin(a*3.0+1.0) + 0.03*sin(a*5.0); }
// distância à borda da luz segura (negativa dentro) e o centro do disco que manda ali
float distSegura(vec2 p, out vec4 disco){
  float d = 999.0; disco = vec4(0.0);
  for(int i=0;i<${MAX_FORTES};i++){ if(i>=uNF) break; float q = distance(p, uForte[i].xy) - uForte[i].z; if(q<d){ d=q; disco=uForte[i]; } }
  return d;
}
float distSegura(vec2 p){ vec4 c; return distSegura(p, c); }
float distVira(vec2 p){ vec2 d=p-uVira.xy; return length(d) - uVira.z*ondula(atan(d.y,d.x)+2.0); }
// fora da virada o círculo cobre tudo: nem se faz a conta dele, que é cara e se repete em cada ponto da tela
float escuroSemLuz(vec2 p){ if(uVira.z > 900.0) return uVira.w; return distVira(p) < 0.0 ? uVira.w : uAntes; }
float avesso(vec2 p){ return escuroSemLuz(p) * step(0.0, distSegura(p)); }
vec3 somaLuz(vec3 p){
  vec3 s=vec3(0.0);
  for(int i=0;i<${MAX_LUZ};i++){ if(i>=uN) break; vec3 d=uL[i].xyz-p; d.y*=0.55; float f=max(0.0,1.0-length(d)/uL[i].w); 
    // luz quente esfria com a distância: amarela junto do fogo, vermelha e depois quase roxa na beira
    float quente = clamp((uLC[i].r-uLC[i].b)*1.3, 0.0, 1.0);
    s += uLC[i]*f*f*mix(vec3(1.0), mix(vec3(1.0,0.34,1.7), vec3(1.08,1.02,0.95), smoothstep(0.15,0.85,f)), quente); }
  return s;
}
float nuvem(vec2 p){ return smoothstep(0.47, 0.64, texture2D(uRuido, p*(11.0/512.0) + uT*vec2(0.0085,0.0045)).r); }
// x = há avesso em volta; y = quanto se está perto da beira da luz forte; z = quanto se está perto de quem joga
vec3 ilha(vec2 p){ vec2 d = p-uEu; return vec3(escuroSemLuz(p), clamp(1.0+distSegura(p)/2.7,0.0,1.0), exp(-dot(d,d)*0.16)); }
// a cor da chama tinge, mas não apaga a cor das coisas
vec3 clareia(vec3 luz){ return mix(luz, vec3(dot(luz, vec3(0.45,0.4,0.15))), 0.16); }
// muita luz junta satura sem virar branco nem perder a cor
vec3 brando(vec3 l){ float m = max(l.r, max(l.g, l.b)); return l/(1.0+m*0.62); }
vec3 iluminar(vec3 alb, vec3 luz, float noite, vec3 il, float a){
  // noite sem luz é quase breu: um fio de luar, um pouco mais em volta de quem joga, e o resto é o que as luzes alcançam
  if(noite>0.5) return alb*(vec3(0.085,0.085,0.15) + vec3(0.13,0.13,0.2)*il.z + clareia(luz)*1.7 + vec3(0.5,0.56,0.8)*uRaio + vec3(0.26,0.29,0.5)*uLuar) + luz*0.03*a;
  vec3 c = alb*vec3(0.99,0.99,0.98)*(uCeu + uRaio*0.55) + alb*luz*0.17 + luz*0.018*a;
  // ilha de luz no meio do avesso: quem clareia é o fogo, e longe dele escurece
  if(il.x>0.5) c = alb*(vec3(0.2,0.19,0.38) + brando(clareia(luz)*1.5)) + brando(luz)*0.035*a;
  return c;
}
`;

// Sem acabamento (qualidades leve e baixa) a cor final sai daqui, em cada desenho: a mesma conta de pos.js, sem o que depende da
// imagem pronta. `a` é a cobertura, porque a cor já vem multiplicada por ela
export const GLSL_DIRETO = /* glsl */ `
#ifdef DIRETO
vec3 acabar(vec3 c, float a, float noite, vec2 tela){
  c = max(mix(vec3(dot(c, vec3(0.3,0.59,0.11))), c, 1.14), 0.0)*1.13;
  float mx = max(c.r, max(c.g, c.b));
  if(mx > 0.8) c *= mix(1.0, (0.8 + 0.2*(1.0-exp((0.8-mx)*4.0)))/mx, 0.7);
  if(noite > 0.5) c *= mix(vec3(0.88,0.8,1.3), vec3(1.05,1.0,0.93), smoothstep(0.04,0.5, dot(c, vec3(0.3,0.59,0.11))));
  c = min(c, 1.0);
  c = mix(c, c*c*(3.0-2.0*c), 0.2);
  float v = smoothstep(0.62, 1.42, length((tela*2.0-1.0)*vec2(1.0,0.82)));
  return mix(c, (noite > 0.5 ? vec3(0.02,0.008,0.055) : vec3(0.07,0.06,0.16))*a, v*(noite > 0.5 ? 0.74 : 0.36));
}
#endif
`;
