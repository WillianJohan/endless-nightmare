// Bicho que caça bicho: achar a presa, correr atrás, comer, levar para o ninho, e a presa que se esconde na toca. Quem come quem
// está em dados/cadeia.js; a fome e o humor, em animo.js.
import { marcarAutor } from './derrotas.js';
import { CHUNK, PASSO, ehNoite, faseDe } from './dados/regras.js';
import { BICHOS } from './dados/bichos.js';
import { CADEIA, CACA, FOME, GRITO, HUMOR } from './dados/cadeia.js';
import { novo } from './bolsa.js';
import { soltarLeva } from './roubos.js';
import { andar, passear, rumar } from './andar.js';
import { GALHO, acharGalho } from './galho.js';
import { alimentar, comFome, fomeDe, mudarHumor } from './animo.js';

const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const aqui = (b) => !!b && !b.sumido && !b.morreu;
const presente = (b) => aqui(b) && !b.virou;
// a presa que virou só interessa a quem caça no escuro
const serve = (o, c) => aqui(o) && (!o.virou || !!c.noturno);

// ---- a grade: quem é presa de alguém, por região, refeita de tempos em tempos. Assim ninguém se compara com todo mundo
const CELA = 16;
const REFAZ = 10; // passos
const PRESAS = new Set(Object.values(CADEIA).flatMap((c) => Object.keys(c.come ?? {})));
const grades = new WeakMap();
function gradeDe(m) {
  let g = grades.get(m);
  if (g && m.passos - g.em < REFAZ && m.passos >= g.em) return g.celas;
  g = { em: m.passos, celas: new Map() };
  for (const b of m.bichos.values()) {
    if (!PRESAS.has(b.tipo) || !aqui(b)) continue;
    const k = `${Math.floor(b.x / CELA)},${Math.floor(b.z / CELA)}`;
    if (!g.celas.has(k)) g.celas.set(k, []);
    g.celas.get(k).push(b);
  }
  grades.set(m, g);
  return g.celas;
}
function acharPresa(m, b, c) {
  const celas = gradeDe(m);
  let melhor = null;
  let d = c.faro;
  const x1 = Math.floor((b.x + c.faro) / CELA);
  const z1 = Math.floor((b.z + c.faro) / CELA);
  for (let z = Math.floor((b.z - c.faro) / CELA); z <= z1; z++)
    for (let x = Math.floor((b.x - c.faro) / CELA); x <= x1; x++)
      for (const o of celas.get(`${x},${z}`) ?? []) {
        const q = dist(o, b);
        if (q >= d || !c.come[o.tipo] || !serve(o, c) || fomeDe(b) < (c.desespero?.[o.tipo] ?? 0)) continue;
        // quem já está sendo perseguido por outra espécie não vale a briga
        const outro = m.bichos.get(o.cacado);
        if (outro?.caca?.id === o.id && outro.tipo !== b.tipo) continue;
        d = q;
        melhor = o;
      }
  return melhor;
}
const largar = (m, b) => {
  b.caca = null;
  b.farejaEm = m.passos + CACA.descansa * 20;
};
function perseguir(m, b, presa) {
  b.caca = { id: presa.id, ate: m.tempo + CACA.desiste };
  b.preso = 0;
}
// a presa que este bicho persegue agora: a que já tinha ou, com fome, uma nova. O bando corre atrás da mesma
function alvoDaCaca(m, b, c) {
  if (b.caca) {
    const p = m.bichos.get(b.caca.id);
    if (serve(p, c) && m.tempo < b.caca.ate && dist(p, b) < c.faro * 1.6 && !(b.preso > 2)) return p;
    largar(m, b);
    return null;
  }
  if (!comFome(b) || m.passos < (b.farejaEm ?? 0)) return null;
  b.farejaEm = m.passos + 16 + Math.floor(m.sorte() * 12);
  const p = acharPresa(m, b, c);
  if (!p) return null;
  perseguir(m, b, p);
  if (BICHOS[b.tipo].dia.bando)
    for (const o of m.bichos.values()) if (o !== b && o.tipo === b.tipo && presente(o) && !o.caca && !(o.come > 0) && fomeDe(o) > FOME.farto && dist(o, b) < CACA.bando) perseguir(m, o, p);
  return p;
}
// a presa morreu: não larga nada no chão, porque foi comida, e volta a nascer mais cedo
function pegar(m, b, p) {
  p.morreu = true;
  p.comido = true;
  marcarAutor(m, p, b);
  m.derrotou(p, 'caca');
  m.evento('cacou', p.x, p.z, { b: b.id, tipo: p.tipo });
  soltarLeva(m, p);
}

// ---- quem caça no chão e na água. Devolve se este passo já foi decidido aqui
export function cacar(m, b, f) {
  const c = CADEIA[b.tipo];
  if (!c?.come) return false;
  if (b.come > 0) {
    b.come -= PASSO;
    return true;
  }
  if (b.leva) return false;
  const p = alvoDaCaca(m, b, c);
  if (!p) return false;
  // quem é caçado sabe de quem fugir
  p.cacado = b.id;
  const d = dist(p, b);
  // a ave do chão levantou voo: não adianta correr atrás
  if (BICHOS[p.tipo].revoa && p.alt > CACA.alto) {
    p.cacado = null;
    largar(m, b);
    return false;
  }
  // empoleirada, ela só vê o outro rondar embaixo
  if (d > CACA.bote + BICHOS[p.tipo].raio || p.alt > CACA.alto || !m.terreno.ve(b, p, m.tempo)) {
    rumar(m, b, p.x, p.z, c.vel ?? f.vel);
    return true;
  }
  b.a = Math.atan2(p.z - b.z, p.x - b.x);
  if (b.espera > 0) return true;
  b.espera = 0.9;
  if (c.furtivo && m.sorte() < CACA.erra) return errou(m, b, p);
  p.vida -= c.mordida;
  p.dor = 0.25;
  m.evento('mordeu', b.x, b.z, { b: b.id });
  if (levouTroco(m, b, p) || p.vida > 0) return true;
  pegar(m, b, p);
  const sacia = c.come[p.tipo];
  // a carne é do bando todo
  for (const o of m.bichos.values()) {
    if (o.tipo !== b.tipo || !presente(o) || (o !== b && (!BICHOS[b.tipo].dia.bando || dist(o, b) > CACA.bando))) continue;
    alimentar(o, sacia);
    if (o.caca?.id === p.id) o.caca = null;
    if (o === b || dist(o, b) < 3) o.come = CACA.come;
  }
  return true;
}

// fechou a garra no vazio: a presa leva o susto e corre
function errou(m, b, p) {
  mudarHumor(p, HUMOR.susto);
  Object.assign(p, { faz: 'foge', folego: BICHOS[p.tipo].dia.folego, cansado: 0, cacado: null, susto: { x: b.x - 0.1, z: b.z, ate: m.tempo + 4 } });
  m.evento('escapou', p.x, p.z, { b: b.id });
  largar(m, b);
  return true;
}
// o coice do alce e o espinho do ouriço: dói, nunca mata, e quem caçava desiste
function levouTroco(m, b, p) {
  const [chance, dano] = CADEIA[p.tipo]?.revida ?? [0];
  if (!(m.sorte() < chance)) return false;
  // sobra pelo menos um fio de vida à presa também: ela escapou
  p.vida = Math.max(1, p.vida);
  b.vida = Math.max(1, b.vida - dano);
  b.dor = 0.25;
  p.cacado = null;
  p.susto = { x: b.x, z: b.z, ate: m.tempo + 3 };
  mudarHumor(b, HUMOR.susto);
  m.evento('escapou', b.x, b.z, { b: p.id });
  // e o bando dele junto
  for (const o of m.bichos.values()) if (o.tipo === b.tipo && o.caca?.id === p.id) largar(m, o);
  return true;
}

// ---- a presa
// a espécie que ele não suporta por perto: o gato e o cachorro
export function quemTeme(m, b) {
  const teme = CADEIA[b.tipo]?.teme;
  if (!teme) return null;
  if (!(m.passos < b.vigiaEm)) {
    b.vigiaEm = m.passos + 8;
    b.medoDe = null;
    for (const o of m.bichos.values()) if (teme[o.tipo] && presente(o) && dist(o, b) < teme[o.tipo]) b.medoDe = o.id;
  }
  const o = m.bichos.get(b.medoDe);
  if (!presente(o)) return null;
  b.caca = null;
  return { x: o.x, z: o.z, passoVel: 9 };
}
// o papagaio vê um caçador na carreira e grita: toda presa que ouve corre dele
export function vigiar(m, b) {
  const { vigia } = CADEIA[b.tipo];
  if (!vigia || m.passos < (b.vigiaEm ?? 0)) return;
  b.vigiaEm = m.passos + 10;
  for (const o of m.bichos.values()) {
    if (!o.caca || !presente(o) || dist(o, b) > vigia) continue;
    b.vigiaEm = m.passos + GRITO.cada * 20;
    for (const p of m.bichos.values()) {
      if (p === b || p === o || !PRESAS.has(p.tipo) || !presente(p) || CADEIA[o.tipo].come[p.tipo] === undefined || dist(p, b) > GRITO.ouve) continue;
      p.susto = { x: o.x, z: o.z, ate: m.tempo + GRITO.corre };
      mudarHumor(p, HUMOR.susto);
    }
    m.evento('gritou', b.x, b.z, { b: b.id });
    return;
  }
}
// de quem ela foge agora: `nota` diz se ela já percebeu quem vem
export function quemCaca(m, b, nota) {
  // escapou por pouco: continua correndo por uns segundos
  const susto = b.susto?.ate > m.tempo ? b.susto : null;
  if (!b.cacado) return susto;
  const c = m.bichos.get(b.cacado);
  if (!presente(c) || c.caca?.id !== b.id) {
    b.cacado = null;
    return susto;
  }
  // quem vem na carreira se ouve; quem vem pelas costas, só de perto
  const vulto = { x: c.x, z: c.z, passoVel: 9 };
  const { furtivo } = CADEIA[c.tipo];
  if ((furtivo && b.faz !== 'foge' && dist(c, b) > furtivo) || !nota([vulto])) return susto;
  if (b.faz !== 'foge') mudarHumor(b, HUMOR.susto);
  return vulto;
}
export const sentirSusto = (b) => {
  if (b.faz !== 'foge') mudarHumor(b, HUMOR.susto);
};
const temToca = (b) => !!CADEIA[b.tipo]?.toca;
// chegou na boca da toca, fugindo: entra. Devolve se entrou
export function entocar(m, b) {
  if (!temToca(b) || Math.hypot(b.cx - b.x, b.cz - b.z) > 0.6) return false;
  const [de, ate] = CACA.esconde;
  Object.assign(b, { entocado: de + m.sorte() * (ate - de), sumido: true, cacado: null, faz: 'para', t: 1, x: b.cx, z: b.cz });
  m.evento('entocou', b.x, b.z, { b: b.id });
  return true;
}
// lá dentro ninguém o vê nem o alcança; sai quando a poeira baixa
export function entocado(m, b) {
  if (!(b.entocado > 0)) return false;
  if ((b.entocado -= PASSO) > 0) return true;
  if (m.vivos.some((j) => dist(j, b) < 4)) {
    b.entocado = 2;
    return true;
  }
  b.entocado = 0;
  b.sumido = false;
  return false;
}
// o rumo de casa, se der para chegar antes de quem persegue
export function rumoDaToca(b, de) {
  // `abriga`: a foca, com o tubarão atrás, volta para a praia, onde ele não chega
  const abriga = CADEIA[b.tipo]?.abriga && !de.id;
  if (!temToca(b) && !abriga) return null;
  const falta = Math.hypot(b.cx - b.x, b.cz - b.z);
  if (abriga && falta < 0.8) return null;
  if (falta > 22 || Math.hypot(b.cx - de.x, b.cz - de.z) < falta * 0.6) return null;
  return Math.atan2(b.cz - b.z, b.cx - b.x);
}

// ---- o gavião, e de noite a coruja: plana em volta do ninho, mergulha na presa e a leva para casa. `alt` é a altura, de 0 (no chão) a 1
export const subir = (b, ate, vel = 0.9) => {
  const de = b.alt ?? 0;
  b.alt = de < ate ? Math.min(ate, de + vel * PASSO) : Math.max(ate, de - vel * PASSO);
};
const PLANA = { raio: 8, vel: 3.4 };
const PESADA = 0.4; // a presa deste raio para cima não sai do chão na garra
const MERGULHO = { de: 6, vel: 9.5, toca: 0.6 };
// a coruja não tem ninho: a casa dela é o galho mais perto. Devolve a altura do pouso
function pousoDe(m, b) {
  if (!CADEIA[b.tipo].noturno) return 0;
  if (b.galho === undefined) {
    b.galho = acharGalho(m, b);
    if (b.galho) Object.assign(b, { cx: b.galho.x, cz: b.galho.z });
  }
  return b.galho ? GALHO : 0;
}
// `hora`: se é hora de ele caçar
export function voar(m, b, f, hora) {
  const c = CADEIA[b.tipo];
  const pouso = pousoDe(m, b);
  const doNinho = Math.hypot(b.cx - b.x, b.cz - b.z);
  b.pousa = null;
  // quem o feriu fica para trás
  const j = b.bravo > 0 ? m.jogadores[b.alvo] : null;
  if (j && dist(j, b) < f.desiste) {
    b.caca = null;
    b.come = 0;
    subir(b, 1, 2);
    andar(m, b, Math.atan2(b.z - j.z, b.x - j.x), f.vel);
    return;
  }
  if (b.garra && !b.leva) b.garra = null;
  if (b.leva) {
    subir(b, doNinho < 3 ? pouso : 0.8, 1.4);
    if (doNinho > 0.3) {
      andar(m, b, Math.atan2(b.cz - b.z, b.cx - b.x), Math.min(c.vel * 0.7, doNinho / PASSO));
      return;
    }
    alimentar(b, 1);
    Object.assign(b, { leva: null, garra: null, come: CACA.come, alt: pouso });
    m.evento('comeuPresa', b.x, b.z, { b: b.id });
    return;
  }
  if (b.come > 0) {
    b.come -= PASSO;
    if (pouso) b.pousa = 'galho';
    subir(b, pouso, 2);
    return;
  }
  const p = hora ? alvoDaCaca(m, b, c) : null;
  if (p) return mergulhar(m, b, c, p);
  // de barriga cheia, ou fora de hora, fica pousado em casa
  if (!hora || fomeDe(b) < FOME.farto || b.pousado > 0) {
    b.pousado = Math.max(0, (b.pousado ?? 0) - PASSO);
    if (doNinho > 0.3) {
      subir(b, doNinho < 3 ? pouso : 1);
      andar(m, b, Math.atan2(b.cz - b.z, b.cx - b.x), Math.min(f.vel * 0.7, doNinho / PASSO));
    } else {
      if (pouso) b.pousa = 'galho';
      subir(b, pouso, 2);
    }
    return;
  }
  planar(m, b);
}
// dá voltas no alto, em torno de casa
export function planar(m, b) {
  subir(b, 1);
  const volta = Math.atan2(b.z - b.cz, b.x - b.cx) + 0.5;
  andar(m, b, Math.atan2(b.cz + Math.sin(volta) * PLANA.raio - b.z, b.cx + Math.cos(volta) * PLANA.raio - b.x), PLANA.vel);
}
function mergulhar(m, b, c, p) {
  p.cacado = b.id;
  const d = dist(p, b);
  const desce = d < MERGULHO.de;
  if (!desce) subir(b, 1, 1.4);
  else subir(b, 0, 1.8);
  const vel = desce ? MERGULHO.vel : c.vel;
  if (d > MERGULHO.toca) {
    andar(m, b, Math.atan2(p.z - b.z, p.x - b.x), Math.min(vel, d / PASSO));
    return;
  }
  if (b.alt > 0.15) return;
  m.evento('mergulhou', b.x, b.z, { b: b.id });
  if (m.sorte() < CACA.erra) {
    errou(m, b, p);
    b.preso = 0;
    return;
  }
  const { tipo } = p;
  pegar(m, b, p);
  // grande demais para levar no ar: come ali mesmo
  if (BICHOS[tipo].raio > PESADA) {
    alimentar(b, c.come[tipo]);
    Object.assign(b, { caca: null, come: CACA.come, alt: 0 });
    m.evento('comeuPresa', b.x, b.z, { b: b.id });
    return;
  }
  Object.assign(b, { caca: null, leva: novo('carne'), garra: tipo });
}

// ---- inseto: não vira, não luta e ninguém o fere. Só aparece na hora dele, e volta sempre para o mesmo canto
const HORA = {
  borboleta: (m) => !ehNoite(m.tempo),
  libelula: (m) => !ehNoite(m.tempo),
  vagalume: (m) => faseDe(m.tempo) !== 'dia',
};
export function inseto(m, b) {
  b.sumido = !(HORA[b.tipo]?.(m) ?? true);
  if (b.sumido || !m.vivos.some((j) => Math.abs(j.x - b.x) < CHUNK && Math.abs(j.z - b.z) < CHUNK)) return;
  if (b.faz === 'para') b.t = Math.min(b.t, 0.8);
  passear(m, b, BICHOS[b.tipo].dia.vel);
}
