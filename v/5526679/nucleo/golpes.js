// Golpes de gente e de bicho, tiros que voam e poças de ácido.
import { GENTE, PASSO } from './dados/regras.js';
import { ITENS } from './dados/itens.js';
import { BICHOS } from './dados/bichos.js';
import { novo, tirar } from './bolsa.js';

export const fichaDe = (b) => BICHOS[b.tipo][b.virou ? 'avesso' : 'dia'];

export function ferirBicho(m, b, dano, j) {
  if (b.vida <= 0) return;
  b.vida -= dano;
  b.dor = 0.25;
  b.alvo = j?.id ?? b.alvo; b.bravo = 12;
  m.evento('acertou', b.x, b.z, { b: b.id, n: Math.round(dano) });
  if (b.vida > 0) return;
  const larga = b.virou ? fichaDe(b).larga : BICHOS[b.tipo].larga;
  for (const [i, n] of Object.entries(larga)) for (let k = 0; k < n; k++) m.largar(novo(i), b.x, b.z, 0.6);
  m.evento('abateu', b.x, b.z, { b: b.id, tipo: b.tipo, virou: b.virou });
  b.morreu = true;
}

function gastar(m, j) {
  if (!j.mao?.u || ITENS[j.mao.i].dura) return;
  j.mao.u -= 1;
  if (j.mao.u <= 0) { j.mao = null; m.evento('quebrou', j.x, j.z, { j: j.id }); }
  j.v++;
}
export { gastar };

export function atacar(m, j, ang) {
  const arma = j.mao && ITENS[j.mao.i].mao;
  j.a = ang;
  if (arma?.tiro) {
    if (arma.tiro === 'flecha') {
      if (!tirar(j.bolsa, 'flecha', 1)) { m.evento('semFlecha', j.x, j.z, { j: j.id }); j.recarga = 0.5; return true; }
    } else {
      j.mao.n -= 1;
      if (!j.mao.n) j.mao = null;
    }
    j.v++;
    j.recarga = arma.ritmo;
    const vel = arma.tiro === 'flecha' ? 16 : 10;
    m.tiros.push({ id: m.prox++, tipo: arma.tiro, x: j.x + Math.cos(ang) * 0.4, z: j.z + Math.sin(ang) * 0.4, vx: Math.cos(ang) * vel, vz: Math.sin(ang) * vel, resta: arma.longe, dano: arma.dano, area: arma.area, j: j.id });
    m.evento('atirou', j.x, j.z, { j: j.id, a: ang });
    return true;
  }
  j.recarga = GENTE.ritmo;
  m.evento('golpe', j.x, j.z, { j: j.id, a: ang });
  const alcance = arma?.alcance ?? GENTE.alcanceGolpe;
  let melhor = null; let perto = Infinity;
  for (const b of m.bichos.values()) {
    if (b.sumido || b.morreu) continue;
    const dx = b.x - j.x; const dz = b.z - j.z;
    const d = Math.hypot(dx, dz);
    if (d > alcance + BICHOS[b.tipo].raio || d >= perto) continue;
    const abre = Math.abs(Math.atan2(Math.sin(Math.atan2(dz, dx) - ang), Math.cos(Math.atan2(dz, dx) - ang)));
    if (abre > 1.15 && d > 0.7) continue;
    melhor = b; perto = d;
  }
  if (melhor) {
    ferirBicho(m, melhor, arma?.dano ?? GENTE.danoMao, j);
    gastar(m, j);
  }
  return true;
}

export function voar(m) {
  for (const t of m.tiros) {
    const passo = Math.hypot(t.vx, t.vz) * PASSO;
    t.x += t.vx * PASSO; t.z += t.vz * PASSO; t.resta -= passo;
    if (t.tipo === 'cuspe') {
      if (m.terreno.luzForte(t.x, t.z, m.tempo)) { t.fim = true; m.evento('desfez', t.x, t.z); continue; }
      const alvo = m.vivos.find((j) => Math.hypot(j.x - t.x, j.z - t.z) < 0.5 && !m.abrigado(j));
      if (alvo) m.ferir(alvo, t.dano, 'bicho');
      if (alvo || t.resta <= 0) {
        t.fim = true;
        m.pocas.push({ id: m.prox++, x: t.x, z: t.z, r: 0.9, t: 3 });
        m.evento('poca', t.x, t.z);
      }
      continue;
    }
    let bateu = null;
    for (const b of m.bichos.values()) {
      if (!b.sumido && !b.morreu && Math.hypot(b.x - t.x, b.z - t.z) < BICHOS[b.tipo].raio + 0.3) { bateu = b; break; }
    }
    const j = m.jogadores[t.j];
    if (t.tipo === 'flecha') {
      if (bateu) {
        ferirBicho(m, bateu, t.dano, j);
        if (j?.mao?.i === 'arco') gastar(m, j);
        if (m.sorte() < 0.5) m.largar(novo('flecha'), t.x, t.z, 0.2);
        t.fim = true;
      } else if (t.resta <= 0) { m.largar(novo('flecha'), t.x, t.z, 0); t.fim = true; }
    } else if (bateu || t.resta <= 0) {
      t.fim = true;
      m.evento('estourou', t.x, t.z, { r: t.area });
      for (const b of [...m.bichos.values()]) if (!b.sumido && !b.morreu && Math.hypot(b.x - t.x, b.z - t.z) < t.area + BICHOS[b.tipo].raio) ferirBicho(m, b, t.dano, j);
    }
  }
  if (m.tiros.some((t) => t.fim)) m.tiros = m.tiros.filter((t) => !t.fim);
}

export function corroer(m) {
  if (!m.pocas.length) return;
  for (const p of m.pocas) {
    p.t -= PASSO;
    for (const j of m.vivos) {
      if (Math.hypot(j.x - p.x, j.z - p.z) < p.r && !m.abrigado(j)) m.ferir(j, 4 * PASSO, 'acido');
    }
  }
  m.pocas = m.pocas.filter((p) => p.t > 0);
}
