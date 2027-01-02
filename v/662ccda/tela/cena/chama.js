// A chama: um retângulo só, pintado no sombreador. Um ruído que sobe corrói a silhueta e solta línguas, e o calor é cortado em
// faixas chapadas (vinho, vermelho, laranja, amarelo e o miolo), que é o que dá cara de desenho em vez de fumaça.
export const GLSL_CHAMA = /* glsl */ `
// uma língua: gota de base larga e ponta fina; positivo dentro
float lingua(float x, float y, float meio, float larga, float alta){
  float v = y/alta;
  return larga*smoothstep(-0.2,0.24,v)*pow(max(1.0-v,0.0),0.85) - abs(x-meio) - max(v-1.0,0.0)*0.5;
}
// une duas línguas sem deixar vinco entre elas
float une(float a, float b){ float h = max(0.14-abs(a-b),0.0)/0.14; return max(a,b) + h*h*0.035; }
// u: 0 a 1 no retângulo, com y para cima; semente: uma por fogo; forca: 0 (apagando) a 1. Devolve a cor já multiplicada por a
vec4 chama(vec2 u, float semente, float forca, float t){
  float x = (u.x-0.5)*2.0; float y = u.y; float s = semente*0.137;
  // a chama inteira serpenteia, mais na ponta
  x += (sin(y*5.0 - t*5.3 + semente)*0.13 + sin(y*9.0 - t*8.1 + semente*2.0)*0.05)*y;
  float a = texture2D(uRuido, vec2(x*0.21 + s, y*0.2 - t*0.27)).r - 0.5;
  float b = texture2D(uRuido, vec2(x*0.37 - s, y*0.33 - t*0.47)).g - 0.5;
  float n = clamp(a*1.1 + b*0.9, -0.3, 0.3);
  // três línguas que crescem e encolhem cada uma no seu tempo
  float campo = lingua(x, y, 0.02, 0.45, (0.84 + 0.09*sin(t*5.1+semente) + 0.06*sin(t*8.7))*(0.45+0.55*forca));
  campo = une(campo, lingua(x, y, -0.31 + 0.13*y, 0.27, (0.49 + 0.14*sin(t*6.3+semente+2.0))*(0.45+0.55*forca)));
  campo = une(campo, lingua(x, y, 0.33 - 0.13*y, 0.25, (0.43 + 0.15*sin(t*7.2+semente+4.0))*(0.45+0.55*forca)));
  campo += n*(0.12 + 0.75*y) - (1.0-forca)*0.1;
  campo -= smoothstep(0.78,0.98,abs(x)) + smoothstep(0.7,1.0,y)*0.5 + (1.0-smoothstep(0.0,0.1,y))*(0.02+x*x*0.9);
  // o miolo tem ruído próprio: abre buracos vermelhos dentro do amarelo
  float m = texture2D(uRuido, vec2(x*0.3 + s*2.0, y*0.24 - t*0.38)).g - 0.5;
  float calor = campo - y*0.32 + clamp(m, -0.22, 0.22)*0.8 + 0.09;
  float f = max(fwidth(campo), 0.004); float g = max(fwidth(calor), 0.004);
  vec3 c = vec3(0.42,0.03,0.09);
  c = mix(c, vec3(0.93,0.13,0.07), smoothstep(0.03-f, 0.03+f, campo));
  float dentro = smoothstep(0.055-f, 0.055+f, campo);
  c = mix(c, vec3(1.0,0.41,0.06), dentro*smoothstep(0.1-g, 0.1+g, calor));
  c = mix(c, vec3(1.0,0.76,0.13), dentro*smoothstep(0.2-g, 0.2+g, calor));
  c = mix(c, vec3(1.0,0.96,0.6), dentro*smoothstep(0.335-g, 0.335+g, calor));
  return vec4(c, 1.0)*smoothstep(-f, f, campo);
}
// o que a chama manda para o brilho: vermelho em volta e quente no meio, para o halo não sair branco
vec4 chamaBrilho(vec4 c){ return vec4(c.rgb*vec3(1.7,0.62,0.55)*(0.6+0.4*c.g), c.a); }
`;
