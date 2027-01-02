// A pancada de perto: quem está ao alcance, o passo à frente e o que cada acerto leva da arma. O combo (./combate.js) e as
// habilidades (./habilidades.js) batem por aqui.
import { GENTE } from './dados/regras.js';
import { COISAS } from './dados/biomas.js';
import { AVANCO_VEL, NO_AR, ROLAR } from './dados/combate.js';
import { poderDe } from './armas.js';
import { emPaz, ferirCom, feriveis, gastar, juntoDe, raioDoAlvo } from './golpes.js';
import { armaDaVez, doLado, vezDe } from './maos.js';
import { aoPegar } from './dons.js';
import { cortar, selada, serveNa } from './corte.js';

const volta = (a) => Math.atan2(Math.sin(a), Math.cos(a));

// ---- o passo do golpe e do rolamento
export function darImpulso(m, j, dist, dura, prende = dura) {
  // não soma: vale o maior entre o que ainda resta e o novo, senão golpear o ar junta folga para um salto
  if (dist >= (m.tempo < j.extraAte ? j.extra : 0)) {
    j.extra = dist;
    j.extraAte = m.tempo + dura + ROLAR.sobra;
  }
  j.freio = Math.max(j.freio, prende);
}

export function alvos(m, x, z, a, alcance, arco) {
  const achados = [];
  for (const b of feriveis(m)) {
    if (b.sumido || b.morreu) continue;
    const dx = b.x - x;
    const dz = b.z - z;
    const d = Math.hypot(dx, dz);
    if (d > alcance + raioDoAlvo(b)) continue;
    if (Math.abs(volta(Math.atan2(dz, dx) - a)) > arco && d > 0.7) continue;
    if (!m.terreno.ve({ x, z }, b, m.tempo)) continue;
    achados.push({ b, d });
  }
  return achados.sort((p, q) => p.d - q.d);
}
// todos os que estão numa faixa reta à frente, de `x, z` até `longe`
export function naFaixa(m, x, z, a, longe, largura) {
  const [cx, cz] = [Math.cos(a), Math.sin(a)];
  return feriveis(m).filter((b) => {
    if (b.sumido || b.morreu) return false;
    const r = raioDoAlvo(b);
    const frente = (b.x - x) * cx + (b.z - z) * cz;
    const lado = Math.abs((b.z - z) * cx - (b.x - x) * cz);
    return frente > -r && frente < longe + r && lado < largura + r && m.terreno.ve({ x, z }, b, m.tempo);
  });
}

// de onde o tiro sai: um pouco à frente, sem passar para dentro do que for alto
function saida(m, j, a) {
  const x = j.x + Math.cos(a) * 0.4;
  const z = j.z + Math.sin(a) * 0.4;
  const k = m.terreno.linhaLivre(j.x, j.z, x, z, m.tempo);
  return { x: j.x + (x - j.x) * k, z: j.z + (z - j.z) * k };
}

// põe um tiro no ar; `mais` é o que ele leva (ver `voar`, em ./golpes.js)
export function lancar(m, j, a, tipo, vel, mais) {
  m.tiros.push({ id: m.prox++, tipo, ...saida(m, j, a), vx: Math.cos(a) * vel, vz: Math.sin(a) * vel, arma: armaDaVez(j)?.i ?? null, j: j.id, ...doLado(j), ...mais });
}

// `d` e `v` contam à tela o passo que ela deve dar, na direção `dir`
// `seg`: é o do segundo especial (./segundos.js), que tem gesto e efeito próprios
export function contarGolpe(m, j, dir, { d, v, n, seg }) {
  m.evento('golpe', j.x, j.z, { j: j.id, a: j.a, n, arma: armaDaVez(j)?.i ?? null, ...doLado(j), d: Math.round(d * 100) / 100, v, dir, ...(seg && { seg: 1 }) });
}
// o acerto de perto, com o jeito da arma; empurra para longe de `de` (sem ele, de quem bateu)
export function acertar(m, j, b, dano, { de = j, ...golpe }) {
  ferirCom(m, b, dano, j, armaDaVez(j)?.i, { ...golpe, a: Math.atan2(b.z - de.z, b.x - de.x) });
}

// o golpe de perto, com a arma da mão que bate (`comMao`, em ./maos.js): avança um passo (sem atravessar quem está na frente), vira para o mais perto e acerta todos do arco
// `poupa`: o que se espalha passa por quem está em paz
export function bater(m, j, a, { dano, alcance, arco, empurra, avanco, nivel, n, atordoa, sangra, parte, seg, linha, poupa }) {
  const poder = poderDe(armaDaVez(j));
  const arma = armaDaVez(j)?.i; // ela pode quebrar neste golpe
  const frente = alvos(m, j.x, j.z, a, alcance + avanco, Math.min(arco, 0.8))[0];
  const passo = frente ? Math.max(0, Math.min(avanco, frente.d - juntoDe(frente.b))) : avanco * NO_AR;
  const fim = { x: j.x, z: j.z };
  if (passo) m.terreno.mover(fim, Math.cos(a) * passo, Math.sin(a) * passo, GENTE.raio, m.tempo, 'nada');
  const andou = Math.hypot(fim.x - j.x, fim.z - j.z);
  const achados = new Map(alvos(m, j.x, j.z, a, alcance, arco).map((o) => [o.b, o]));
  for (const o of alvos(m, fim.x, fim.z, a, alcance, arco)) if (!achados.has(o.b)) achados.set(o.b, o);
  if (poupa) for (const b of [...achados.keys()]) if (emPaz(b)) achados.delete(b);
  const primeiro = [...achados.values()].sort((p, q) => p.d - q.d)[0];
  j.a = primeiro ? Math.atan2(primeiro.b.z - j.z, primeiro.b.x - j.x) : a;
  if (andou > 1e-3) darImpulso(m, j, andou, andou / AVANCO_VEL);
  contarGolpe(m, j, a, { d: andou, v: AVANCO_VEL, n, seg });
  for (const { b } of achados.values()) acertar(m, j, b, dano, { nivel, empurra, atordoa, sangra, parte, linha, enche: true, ...poder });
  if (achados.size) {
    gastar(m, j);
    aoPegar(m, j, arma);
  }
  else baterNaCoisa(m, j, a, alcance, arco);
  return { pegou: [...achados.keys()], fim };
}
// o golpe que não pegou em bicho e pega numa árvore vale uma batida de E; sem a ferramenta, só o som surdo
function baterNaCoisa(m, j, a, alcance, arco) {
  let melhor = null;
  let menor = Infinity;
  const bx = Math.floor(j.x);
  const bz = Math.floor(j.z);
  for (let z = bz - 3; z <= bz + 3; z++) {
    for (let x = bx - 3; x <= bx + 3; x++) {
      const o = m.terreno.coisaEm(x, z, m.tempo);
      if (!o || o.tirado) continue;
      const d = COISAS[o.tipo];
      // só o que se corta ou minera e o que é duro; o que se cata não é alvo de golpe
      if (!d.corta && !d.solido) continue;
      const centro = { x: x + 0.5, z: z + 0.5 };
      const longe = Math.hypot(centro.x - j.x, centro.z - j.z);
      if (longe > Math.min(GENTE.alcanceMao, alcance + m.terreno.raioEm(o)) || longe >= menor) continue;
      if (Math.abs(volta(Math.atan2(centro.z - j.z, centro.x - j.x) - a)) > arco && longe > 0.7) continue;
      if (!m.terreno.ve(j, centro, m.tempo)) continue;
      menor = longe;
      melhor = { o, d };
    }
  }
  if (!melhor) return;
  const { o, d } = melhor;
  if (serveNa(armaDaVez(j), d) && !selada(m, j, o)) cortar(m, j, o, d, vezDe(j));
  else m.evento('surdo', o.x + 0.5, o.z + 0.5, { j: j.id });
}
