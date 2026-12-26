// Quem mora em cada chunk, a virada da noite e o que cada bicho decide a cada passo.
import { PASSO, VOLTA, NOITE_DO_URSO, PROCURA_PECA, CHUNK, diaDe, ehNoite } from './dados/regras.js';
import { BICHOS } from './dados/bichos.js';
import { PECAS } from './dados/itens.js';
import { distPeca } from './terreno.js';
import { fichaDe } from './golpes.js';

const LONGE_DE_GENTE = 26; // reposição só nasce fora da vista

// ---- entrar e sair da memória
export function morar(m, c) {
  const r = m.terreno.registro(c.chave);
  for (const vaga of m.terreno.gerador.moradores(c.cx, c.cz)) {
    const s = r.bichos[vaga.id];
    if (s?.volta) { (c.esperam ??= []).push(vaga); continue; }
    nascer(m, c, vaga, s);
  }
}
function nascer(m, c, vaga, s) {
  const b = { id: vaga.id, area: vaga.area, tipo: vaga.tipo, casa: c.chave, cx: vaga.x, cz: vaga.z, x: s?.x ?? vaga.x, z: s?.z ?? vaga.z, a: 0, virou: false, vida: 0, faz: 'para', t: m.sorte() * 3, espera: 0 };
  b.vida = BICHOS[b.tipo].dia.vida * (s?.v ?? 1);
  m.bichos.set(b.id, b);
  if (ehNoite(m.tempo) && !m.terreno.luzForte(b.x, b.z, m.tempo)) virar(m, b);
  return b;
}
export function guardarMoradores(m, c, fica = false) {
  const r = m.terreno.registro(c.chave);
  for (const b of [...m.bichos.values()]) {
    if (b.casa !== c.chave) continue;
    const v = Math.round((b.vida / fichaDe(b).vida) * 100) / 100;
    // só guarda quem saiu do estado inicial
    if (v < 1 || Math.hypot(b.x - b.cx, b.z - b.cz) > 0.5) {
      r.bichos[b.id] = { x: Math.round(b.x * 10) / 10, z: Math.round(b.z * 10) / 10, v };
      m.terreno.sujos.add(c.chave);
    }
    if (!fica) m.bichos.delete(b.id);
  }
}

// ---- a virada
function virar(m, b) {
  if (b.tipo === 'urso') {
    const outro = [...m.bichos.values()].some((o) => o !== b && o.tipo === 'urso' && o.area === b.area && o.virou);
    if (diaDe(m.tempo) < NOITE_DO_URSO || outro) { b.sumido = true; return; }
  }
  const parte = b.vida / fichaDe(b).vida;
  b.virou = true; b.faz = 'para'; b.t = 0.6; b.vira = 0; b.alvo = null; b.bravo = 0;
  b.vida = BICHOS[b.tipo].avesso.vida * parte;
  m.evento('virou', b.x, b.z, { b: b.id, tipo: b.tipo });
}
function desvirar(m, b) {
  b.sumido = false;
  if (!b.virou) return;
  const parte = b.vida / fichaDe(b).vida;
  b.virou = false; b.faz = 'para'; b.t = 1; b.alvo = null; b.bravo = 0; b.golpe = null;
  b.vida = BICHOS[b.tipo].dia.vida * parte;
  m.evento('desvirou', b.x, b.z, { b: b.id });
}

export function morrer(m, b) {
  m.bichos.delete(b.id);
  m.terreno.registro(b.casa).bichos[b.id] = { volta: m.tempo + VOLTA.bicho };
  m.terreno.sujos.add(b.casa);
  const c = m.terreno.chunks.get(b.casa);
  const vaga = c && m.terreno.gerador.moradores(c.cx, c.cz).find((v) => v.id === b.id);
  if (vaga) (c.esperam ??= []).push(vaga);
}

// ---- cada passo
export function pensar(m) {
  const noite = ehNoite(m.tempo);
  const gente = m.vivos;
  for (const b of [...m.bichos.values()]) {
    if (b.morreu) { morrer(m, b); continue; }
    if (!noite) { if (b.virou || b.sumido) desvirar(m, b); }
    else if (!b.virou && !b.sumido) {
      if (m.terreno.luzForte(b.x, b.z, m.tempo)) b.vira = 0;
      else if ((b.vira = (b.vira ?? 0) + PASSO) >= 2) virar(m, b);
    }
    if (b.sumido) continue;
    b.dor = Math.max(0, (b.dor ?? 0) - PASSO);
    b.espera = Math.max(0, b.espera - PASSO);
    b.bravo = Math.max(0, (b.bravo ?? 0) - PASSO);
    // longe de todo mundo não gasta conta
    if (!gente.some((j) => Math.abs(j.x - b.x) < CHUNK * 1.6 && Math.abs(j.z - b.z) < CHUNK * 1.6)) continue;
    if (b.virou) mutante(m, b, gente); else bicho(m, b, gente);
  }
  if (m.passos % 40 === 0) repor(m);
}
function repor(m) {
  for (const c of m.terreno.chunks.values()) {
    if (!c.esperam?.length) continue;
    const r = m.terreno.registro(c.chave);
    c.esperam = c.esperam.filter((vaga) => {
      const s = r.bichos[vaga.id];
      if (s?.volta > m.tempo) return true;
      if (m.presentes.some((j) => Math.hypot(j.x - vaga.x, j.z - vaga.z) < LONGE_DE_GENTE)) return true;
      if (m.terreno.solido(vaga.x, vaga.z, 0.4, m.tempo)) return true;
      delete r.bichos[vaga.id];
      m.terreno.sujos.add(c.chave);
      nascer(m, c, vaga);
      return false;
    });
  }
}

const maisPerto = (b, gente, ate) => {
  let alvo = null; let d = ate;
  for (const j of gente) {
    const q = Math.hypot(j.x - b.x, j.z - b.z);
    if (q < d) { d = q; alvo = j; }
  }
  return alvo;
};

// anda no rumo; bicho do avesso para na borda da luz
function andar(m, b, ang, vel, podeLuz = false) {
  const ax = b.x; const az = b.z;
  const foi = m.terreno.mover(b, Math.cos(ang) * vel * PASSO, Math.sin(ang) * vel * PASSO, BICHOS[b.tipo].raio, m.tempo);
  if (b.virou && !podeLuz && m.terreno.luzForte(b.x, b.z, m.tempo, 0.35)) { b.x = ax; b.z = az; b.a = ang; return false; }
  b.a = ang; b.anda = 0.15;
  return foi && Math.hypot(b.x - ax, b.z - az) > vel * PASSO * 0.3;
}
// vai na direção e, se travar, contorna por um lado durante um tempo
function rumar(m, b, x, z, vel) {
  const reto = Math.atan2(z - b.z, x - b.x);
  if (b.desvia > 0) b.desvia -= PASSO;
  const foi = andar(m, b, reto + (b.desvia > 0 ? b.lado * 1.3 : 0), vel);
  if (!foi) {
    b.preso = (b.preso ?? 0) + PASSO;
    if (!(b.desvia > 0)) { b.lado = m.sorte() < 0.5 ? 1 : -1; b.desvia = 0.7; } else b.lado = -b.lado;
  } else b.preso = Math.max(0, (b.preso ?? 0) - PASSO * 0.5);
  return foi;
}
function passear(m, b, vel) {
  b.t -= PASSO;
  if (b.faz === 'vai') {
    if (Math.hypot(b.tx - b.x, b.tz - b.z) < 0.4 || b.t < 0 || !andar(m, b, Math.atan2(b.tz - b.z, b.tx - b.x), vel * 0.35)) { b.faz = 'para'; b.t = 1.5 + m.sorte() * 4; }
  } else if (b.t < 0) {
    const ang = m.sorte() * Math.PI * 2; const d = 1 + m.sorte() * 6;
    b.tx = b.cx + Math.cos(ang) * d; b.tz = b.cz + Math.sin(ang) * d;
    b.faz = 'vai'; b.t = 8;
  }
}

function bicho(m, b, gente) {
  const f = BICHOS[b.tipo].dia;
  // armadilha pega bicho pequeno que passa por cima
  if (BICHOS[b.tipo].cai) {
    const p = m.terreno.celas.get(`${Math.floor(b.x)},${Math.floor(b.z)}`);
    if (p?.tipo === 'armadilha' && !p.pegou) {
      p.pegou = { ...BICHOS[b.tipo].larga };
      m.terreno.pecaMudou(p);
      m.evento('armou', b.x, b.z);
      b.morreu = true;
      return;
    }
  }
  if (f.foge) {
    const perto = maisPerto(b, gente, b.faz === 'foge' ? f.desiste : f.ve) ?? (b.bravo > 9 ? m.jogadores[b.alvo] : null);
    if (perto) {
      b.faz = 'foge'; b.t = 0;
      const longe = Math.atan2(b.z - perto.z, b.x - perto.x);
      if (b.desvia > 0) b.desvia -= PASSO;
      if (!andar(m, b, longe + (b.desvia > 0 ? b.lado * 1.4 : 0), f.vel)) { b.lado = m.sorte() < 0.5 ? 1 : -1; b.desvia = 0.5; }
      return;
    }
    if (b.faz === 'foge') { b.faz = 'para'; b.t = 1; }
    passear(m, b, f.vel);
    return;
  }
  // javali só revida; urso também não gosta de gente perto
  let alvo = b.bravo > 0 ? gente.find((j) => j.id === b.alvo) : null;
  alvo ??= f.ve ? maisPerto(b, gente, f.ve) : null;
  if (alvo && Math.hypot(alvo.x - b.x, alvo.z - b.z) > f.desiste) { alvo = null; b.bravo = 0; }
  if (alvo && f.ve) { b.alvo = alvo.id; b.bravo = Math.max(b.bravo, 2); }
  if (b.golpe) return golpear(m, b, f, gente);
  if (!alvo) return passear(m, b, f.vel);
  brigar(m, b, f, alvo);
}

function brigar(m, b, f, alvo) {
  const d = Math.hypot(alvo.x - b.x, alvo.z - b.z);
  if (d <= f.alcance * (f.golpe === 'area' ? 0.75 : 1) && !b.espera) {
    b.golpe = { t: f.prepara, a: Math.atan2(alvo.z - b.z, alvo.x - b.x), x: alvo.x, z: alvo.z };
    b.a = b.golpe.a;
    m.evento('prepara', b.x, b.z, { b: b.id });
    return;
  }
  const quer = f.golpe === 'cuspe' ? 4.5 : f.golpe === 'investida' ? 4 : f.alcance * 0.7;
  if (d > quer) rumar(m, b, alvo.x, alvo.z, f.vel);
  else if (f.golpe === 'cuspe' && d < 2.5) andar(m, b, Math.atan2(b.z - alvo.z, b.x - alvo.x), f.vel);
}

function golpear(m, b, f, gente) {
  const g = b.golpe;
  g.t -= PASSO;
  if (g.corre) { // investida: em linha reta até bater, acabar ou chegar na luz
    const foi = andar(m, b, g.a, f.velGolpe);
    g.corre -= f.velGolpe * PASSO;
    for (const j of gente) {
      if (!g.bateu && Math.hypot(j.x - b.x, j.z - b.z) < 0.9 && !m.abrigado(j)) { g.bateu = true; m.ferir(j, f.dano, 'bicho'); }
    }
    if (!foi || g.corre <= 0) { b.golpe = null; b.espera = f.ritmo - f.prepara; }
    return;
  }
  if (g.t > 0) return;
  if (g.peca) {
    const p = m.terreno.peca(g.peca);
    b.golpe = null; b.espera = f.ritmo - f.prepara;
    if (p && !m.terreno.protegida(p, m.tempo)) baterNaPeca(m, p, f.quebra);
    return;
  }
  if (f.golpe === 'investida') { g.corre = f.alcance; m.evento('investiu', b.x, b.z, { b: b.id }); return; }
  b.golpe = null; b.espera = f.ritmo - f.prepara;
  if (f.golpe === 'cuspe') {
    const d = Math.min(f.alcance, Math.hypot(g.x - b.x, g.z - b.z));
    m.tiros.push({ id: m.prox++, tipo: 'cuspe', x: b.x, z: b.z, vx: Math.cos(g.a) * 8, vz: Math.sin(g.a) * 8, resta: Math.max(1, d), dano: f.dano });
    m.evento('cuspiu', b.x, b.z, { b: b.id });
    return;
  }
  m.evento(f.golpe === 'area' ? 'pancada' : 'mordeu', b.x, b.z, { b: b.id });
  for (const j of gente) {
    const d = Math.hypot(j.x - b.x, j.z - b.z);
    if (d > f.alcance + 0.35) continue;
    if (b.virou && m.abrigado(j)) continue;
    if (f.golpe !== 'area') {
      const da = Math.atan2(j.z - b.z, j.x - b.x) - g.a;
      if (Math.cos(da) < 0.2 && d > 0.6) continue;
    }
    m.ferir(j, f.dano, 'bicho');
    if (f.golpe !== 'area') break;
  }
}
export function baterNaPeca(m, p, dano) {
  p.vida -= dano;
  m.evento('bateuPeca', p.x + 0.5, p.z + 0.5, { p: p.id });
  if (p.vida <= 0) {
    m.evento('caiu', p.x + PECAS[p.tipo].w / 2, p.z + PECAS[p.tipo].h / 2, { tipo: p.tipo });
    m.derrubar(p);
  } else m.terreno.pecaMudou(p);
}

function mutante(m, b, gente) {
  const f = BICHOS[b.tipo].avesso;
  // pego pela luz: larga tudo e corre para fora
  const luz = m.terreno.luzForte(b.x, b.z, m.tempo);
  if (luz) {
    b.golpe = null;
    andar(m, b, Math.atan2(b.z - luz.z - 0.5, b.x - luz.x - 0.5) + ((b.preso ?? 0) > 0.5 ? b.lado ?? 1 : 0), f.vel * 1.3, true);
    return;
  }
  if (b.golpe) return golpear(m, b, f, gente);
  const fora = gente.filter((j) => !m.abrigado(j));
  let alvo = b.bravo > 0 ? fora.find((j) => j.id === b.alvo) : null;
  alvo ??= maisPerto(b, fora, b.alvo ? f.desiste : f.ve);
  if (alvo) {
    b.alvo = alvo.id;
    if ((b.preso ?? 0) > 1) { // cercado: quebra o que está na frente
      const p = pecaNoEscuro(m, b, 1.6);
      if (p) { mirarPeca(m, b, f, p); return; }
    }
    return brigar(m, b, f, alvo);
  }
  b.alvo = null;
  // ninguém no escuro: procura construção apagada
  if (!b.peca || m.passos % 20 === 0) b.peca = pecaNoEscuro(m, b, PROCURA_PECA)?.id ?? null;
  const p = b.peca && m.terreno.peca(b.peca);
  if (p && !m.terreno.protegida(p, m.tempo)) {
    if (distPeca(p, b.x, b.z) < BICHOS[b.tipo].raio + 0.6) mirarPeca(m, b, f, p);
    else rumar(m, b, p.x + PECAS[p.tipo].w / 2, p.z + PECAS[p.tipo].h / 2, f.vel * 0.7);
    return;
  }
  // gente na luz: fica rondando a borda
  const naLuz = maisPerto(b, gente, f.ve);
  if (naLuz) {
    const d = Math.hypot(naLuz.x - b.x, naLuz.z - b.z);
    const volta = Math.atan2(naLuz.z - b.z, naLuz.x - b.x);
    b.lado ??= m.sorte() < 0.5 ? 1 : -1;
    if (!andar(m, b, volta + (d > 9 ? 0.3 : 1.45) * b.lado, f.vel * 0.45)) { b.preso = (b.preso ?? 0) + PASSO; if (b.preso > 0.6) { b.lado = -b.lado; b.preso = 0; } }
    return;
  }
  passear(m, b, f.vel);
}
function mirarPeca(m, b, f, p) {
  if (b.espera) return;
  b.golpe = { t: f.prepara, peca: p.id, a: Math.atan2(p.z + 0.5 - b.z, p.x + 0.5 - b.x) };
  b.a = b.golpe.a;
  m.evento('prepara', b.x, b.z, { b: b.id });
}
function pecaNoEscuro(m, b, ate) {
  let melhor = null; let d = ate;
  const c = m.terreno;
  const vistos = new Set();
  const x0 = Math.floor((b.x - ate) / CHUNK) - 0; const x1 = Math.floor((b.x + ate) / CHUNK);
  const z0 = Math.floor((b.z - ate) / CHUNK); const z1 = Math.floor((b.z + ate) / CHUNK);
  for (let z = z0; z <= z1; z++) {
    for (let x = x0; x <= x1; x++) {
      for (const p of Object.values(c.registros.get(`${x},${z}`)?.pecas ?? {})) {
        if (vistos.has(p.id)) continue;
        vistos.add(p.id);
        const q = distPeca(p, b.x, b.z);
        if (q < d && !c.protegida(p, m.tempo)) { d = q; melhor = p; }
      }
    }
  }
  return melhor;
}
