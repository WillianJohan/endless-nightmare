// Andar dentro da vila sem bater em parede: uma grade do chão dela e, para cada destino, quantos passos faltam de cada quadrado. A
// porta das casas conta como passagem, e quem passa abre e fecha; o portão fechado conta como parede. A cidade de quem joga tem a grade
// dela, que acompanha a obra aos poucos (../cidade/grade.js); o resto é igual.
import { PECAS } from '../dados/itens.js';
import { PASSO } from '../dados/regras.js';
import { camadaDe } from '../andares.js';
import { chaveBeira } from '../casa.js';
import { temFio } from '../circuito.js';
import { carreteisDe } from '../cidade/area.js';
import { PAREDE, PORTA, gradePronta } from '../cidade/grade.js';
import { abrirPortao } from '../cidade/portoes.js';
import { ir, longe } from '../viajantes.js';

const FOLGA = 4; // quanto da grade passa da cerca
const LADOS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const CANTOS = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
const grades = new WeakMap(); // terreno -> Map(id da vila -> grade)

// a da cidade de quem joga é null enquanto não fica pronta
function gradeDe(m, vila) {
  if (vila.daCidade) return gradePronta(m);
  const t = m.terreno;
  if (!grades.has(t)) grades.set(t, new Map());
  const dele = grades.get(t);
  const fechada = m.fechadas.has(vila.id);
  const ja = dele.get(vila.id);
  // enquanto se constrói ou se carrega o mapa, refaz no máximo a cada 2 s
  if (ja && ja.fechada === fechada && (ja.obras === t.obras || m.passos - ja.em < 40)) return ja;
  const r = Math.ceil(vila.raio) + FOLGA;
  const L = 2 * r + 1;
  const g = { x0: vila.x - r, z0: vila.z - r, L, H: L, fechada, obras: t.obras, em: m.passos, livre: new Uint8Array(L * L), beiras: new Uint8Array(L * L), campos: new Map() };
  for (let j = 0; j < L; j++)
    for (let i = 0; i < L; i++) {
      const [x, z] = [g.x0 + i, g.z0 + j];
      const k = j * L + i;
      g.livre[k] = t.solido(x + 0.5, z + 0.5, 0.3, m.tempo) ? 0 : 1;
      for (const lado of [0, 1]) {
        const p = t.beiras.get(chaveBeira(x, z, lado));
        if (p) g.beiras[k] |= (PECAS[p.tipo].porta ? PORTA : PAREDE) << lado;
      }
    }
  if (dele.size > 8) dele.clear();
  dele.set(vila.id, g);
  return g;
}
const dentro = (g, i, j) => i >= 0 && j >= 0 && i < g.L && j < g.H;
// o que há entre um quadrado e o do lado: 0 nada, PAREDE ou PORTA
const entre = (g, i, j, a, b) => (a ? g.beiras[j * g.L + Math.max(i, i + a)] >> 1 : g.beiras[Math.max(j, j + b) * g.L + i]) & (PAREDE | PORTA);
const passa = (g, i, j, a, b) => dentro(g, i + a, j + b) && entre(g, i, j, a, b) !== PAREDE;
// na diagonal, só com os quatro quadrados abertos entre si
const aberto = (g, i, j, a, b) => dentro(g, i + a, j + b) && g.livre[(j + b) * g.L + i + a] && !entre(g, i, j, a, b);
const naQuina = (g, i, j, a, b) => aberto(g, i, j, a, 0) && aberto(g, i, j, 0, b) && aberto(g, i + a, j, 0, b) && aberto(g, i, j + b, a, 0);

// quem mora na cidade abre o portão dela; para o bando e para todos os outros, portão fechado é parede
const abrePortao = (g, v) => !!v?.mora && g.portoes > 0;

// quantos passos faltam de cada quadrado até (i, j); -1 onde não se chega. `abre`: passando pelos portões
function campoAte(g, i, j, abre = false) {
  const alvo = j * g.L + i;
  const chave = abre ? -1 - alvo : alvo;
  let d = g.campos.get(chave);
  if (d) return d;
  d = new Int16Array(g.L * g.H).fill(-1);
  d[alvo] = 0;
  const fila = [alvo];
  for (const k of fila) {
    const [a, b] = [k % g.L, Math.floor(k / g.L)];
    for (const [x, z] of LADOS) {
      const q = k + x + z * g.L;
      if (!passa(g, a, b, x, z) || d[q] >= 0 || !(g.livre[q] || (abre && g.portao[q]))) continue;
      d[q] = d[k] + 1;
      fila.push(q);
    }
  }
  if (g.campos.size > 60) g.campos.clear();
  g.campos.set(chave, d);
  return d;
}

// ---- as portas das casas
const meioDaPorta = (p) => (p.g & 1 ? { x: p.x, z: p.z + 0.5 } : { x: p.x + 0.5, z: p.z });
function mexer(m, p, aberto) {
  p.aberto = aberto;
  m.terreno.pecaMudou(p);
  const { x, z } = meioDaPorta(p);
  m.evento('portao', x, z);
}
// passou: fecha a porta que abriu, quando não há ninguém nela
export function fecharPorta(m, v) {
  const p = v.abriu && m.terreno.peca(v.abriu);
  if (!p?.aberto || temFio(m.terreno, p)) return void (v.abriu = null);
  const la = meioDaPorta(p);
  if (longe(v, la) < 1.1 || [...m.vivos, ...m.viajantes.values()].some((o) => longe(o, la) < 0.8)) return;
  mexer(m, p, false);
  v.abriu = null;
}

// quem abriu deixou o mundo: a porta não fica aberta por causa dele
export function largarPorta(m, v) {
  const p = v.abriu && m.terreno.peca(v.abriu);
  v.abriu = null;
  if (!p?.aberto || temFio(m.terreno, p)) return;
  const la = meioDaPorta(p);
  if (![...m.vivos, ...m.viajantes.values()].some((o) => o !== v && longe(o, la) < 0.8)) mexer(m, p, false);
}

// ---- perguntas sobre o caminho, para quem escolhe aonde ir
const quadrado = (g, o) => [Math.floor(o.x) - g.x0, Math.floor(o.z) - g.z0];
// dá para ir a pé de onde ele está até o ponto? null enquanto não se sabe
export function alcanca(m, v, vila, x, z) {
  const g = gradeDe(m, vila);
  if (!g) return null;
  const [ti, tj] = quadrado(g, { x, z });
  const [vi, vj] = quadrado(g, v);
  if (!dentro(g, ti, tj)) return false;
  if (!dentro(g, vi, vj)) return true;
  const d = campoAte(g, ti, tj, abrePortao(g, v));
  const aqui = vj * g.L + vi;
  // encostado num móvel, o quadrado dele conta como ocupado: vale se de um do lado se chega
  return d[aqui] >= 0 || (!g.livre[aqui] && LADOS.some(([a, b]) => passa(g, vi, vj, a, b) && d[(vj + b) * g.L + vi + a] >= 0));
}
// Quantos passos dele até cada ponto, numa conta só, para quem compara vários lugares: devolve uma função (x, z) -> passos, ou -1 se não chega.
// null enquanto não se sabe
export function passosDe(m, v, vila) {
  const g = gradeDe(m, vila);
  if (!g) return null;
  const [vi, vj] = quadrado(g, v);
  if (!dentro(g, vi, vj)) return () => -1;
  const d = campoAte(g, vi, vj, abrePortao(g, v));
  return (x, z) => {
    const [i, j] = quadrado(g, { x, z });
    return dentro(g, i, j) ? d[j * g.L + i] : -1;
  };
}
// O meio do quadrado livre encostado na peça ou na coisa `p`, do mesmo lado da parede que ela, aonde ele chega com menos passos; ou null
export function aoLadoDe(m, v, vila, p, w = 1, h = 1) {
  const g = gradeDe(m, vila);
  const passos = g && passosDe(m, v, vila);
  if (!passos) return null;
  let melhor = null;
  const olha = (i, j) => {
    if (!dentro(g, i, j) || !g.livre[j * g.L + i]) return;
    const o = { x: g.x0 + i + 0.5, z: g.z0 + j + 0.5 };
    const n = passos(o.x, o.z);
    if (n >= 0 && n < (melhor?.n ?? Infinity)) melhor = { ...o, n };
  };
  for (let k = 0; k < w * h; k++) {
    const [i, j] = quadrado(g, { x: p.x + (k % w), z: p.z + Math.floor(k / w) });
    if (!dentro(g, i, j)) continue;
    olha(i, j); // no que não ocupa o chão (canteiro, parede), ali mesmo
    for (const [a, b] of LADOS) if (passa(g, i, j, a, b)) olha(i + a, j + b);
    // a pedra grande ocupa também os quadrados do lado: serve o canto
    if (!melhor) for (const [a, b] of CANTOS) if (passa(g, i, j, a, 0) && passa(g, i, j, 0, b)) olha(i + a, j + b);
  }
  return melhor && { x: melhor.x, z: melhor.z };
}
// quem ficou murado (../cidade/preso.js): o quadrado mais perto de `v`, a até `ate` blocos, de onde se chega a `meio`. false: não está murado
export function foraDoMuro(m, v, vila, meio, ate) {
  const g = gradeDe(m, vila);
  if (!g) return false;
  const [vi, vj] = quadrado(g, v);
  const [ti, tj] = quadrado(g, meio);
  if (!dentro(g, vi, vj) || !dentro(g, ti, tj) || alcanca(m, v, vila, meio.x, meio.z)) return false;
  const d = campoAte(g, ti, tj, abrePortao(g, v));
  let melhor = null;
  let quantos = 0;
  for (let k = 0; k < d.length; k++) {
    if (d[k] <= 0 || !g.livre[k]) continue;
    quantos++;
    const o = { x: g.x0 + (k % g.L) + 0.5, z: g.z0 + Math.floor(k / g.L) + 0.5 };
    const n = longe(v, o);
    if (n <= ate && n < (melhor?.n ?? Infinity)) melhor = { ...o, n };
  }
  return quantos < 40 ? false : melhor && { x: melhor.x, z: melhor.z }; // o meio é que está fechado
}
// um ponto qualquer da vila aonde ele chega a pé, ou null. Na cidade de quem joga, em volta de qualquer Carretel
export function sortearPonto(m, v, vila) {
  const g = gradeDe(m, vila);
  const [vi, vj] = g ? quadrado(g, v) : [];
  if (!g || !dentro(g, vi, vj)) return g ? { x: vila.x + 0.5, z: vila.z + 0.5 } : null;
  const d = campoAte(g, vi, vj, abrePortao(g, v));
  const meios = carreteisDe(vila);
  for (let n = 0; n < 16; n++) {
    const meio = meios.length > 1 ? meios[Math.floor(m.sorte() * meios.length)] : vila;
    const a = m.sorte() * Math.PI * 2;
    const r = Math.sqrt(m.sorte()) * vila.raio;
    const p = { x: Math.floor(meio.x + Math.cos(a) * r) + 0.5, z: Math.floor(meio.z + Math.sin(a) * r) + 0.5 };
    const [i, j] = quadrado(g, p);
    if (g.livre[j * g.L + i] && d[j * g.L + i] >= 0) return p;
  }
  return null;
}

// um passo até o ponto, pelo caminho. Devolve se chegou
export function irPara(m, v, vila, x, z, vel) {
  if (longe(v, { x, z }) < 0.45) {
    v.passo = null;
    return true;
  }
  const g = gradeDe(m, vila);
  if (!g || (vila.daCidade && camadaDe(z))) return false; // espera; e na cidade de quem joga só se anda no térreo
  const [ti, tj] = [Math.floor(x) - g.x0, Math.floor(z) - g.z0];
  const [vi, vj] = [Math.floor(v.x) - g.x0, Math.floor(v.z) - g.z0];
  if (!dentro(g, vi, vj) || !dentro(g, ti, tj) || (vi === ti && vj === tj)) {
    v.passo = null;
    ir(m, v, x, z, vel);
    return false;
  }
  // vai de meio em meio de quadrado: no vão da porta não sobra espaço para cortar caminho
  const meio = (q) => ({ x: g.x0 + q.i + 0.5, z: g.z0 + q.j + 0.5 });
  const alvo = tj * g.L + ti;
  let q = v.passo;
  if (!q || q.alvo !== alvo || q.vez !== g.vez || Math.max(Math.abs(q.i - vi), Math.abs(q.j - vj)) > 1 || longe(v, meio(q)) < 0.3) {
    const d = campoAte(g, ti, tj, abrePortao(g, v));
    const aqui = d[vj * g.L + vi];
    let menor = aqui < 0 ? Infinity : aqui;
    q = null;
    for (const [a, b] of [...LADOS, ...CANTOS]) {
      if (a && b ? !naQuina(g, vi, vj, a, b) : !passa(g, vi, vj, a, b)) continue;
      const n = d[(vj + b) * g.L + vi + a];
      if (n < 0 || n >= menor) continue;
      menor = n;
      q = { i: vi + a, j: vj + b, a, b, alvo, vez: g.vez };
    }
    v.passo = q;
    if (!q) {
      if (vila.daCidade && aqui < 0) {
        // não há caminho: não fica batendo na parede
        v.preso = (v.preso ?? 0) + PASSO;
        return false;
      }
      ir(m, v, x, z, vel);
      return false;
    }
  }
  const para = meio(q);
  const [a, b] = [q.i - vi, q.j - vj];
  if (!!a !== !!b && entre(g, vi, vj, a, b) & PORTA) {
    const p = m.terreno.beiras.get(chaveBeira(g.x0 + Math.max(vi, q.i), g.z0 + Math.max(vj, q.j), a ? 1 : 0));
    if (p && !p.aberto && !temFio(m.terreno, p)) {
      mexer(m, p, true);
      v.abriu = p.id;
    }
    // primeiro fica de frente para o vão
    const torto = a ? para.z - v.z : para.x - v.x;
    if (Math.abs(torto) > 0.09) {
      ir(m, v, a ? v.x : para.x, a ? para.z : v.z, Math.min(vel, 1.5));
      return false;
    }
  }
  // o portão: de frente para o vão na entrada e na saída
  if (v.mora && (g.portao[q.j * g.L + q.i] || g.portao[vj * g.L + vi])) {
    const p = m.terreno.celas.get(`${g.x0 + q.i},${g.z0 + q.j}`);
    if (p && g.portao[q.j * g.L + q.i]) abrirPortao(m, p);
    const torto = a ? para.z - v.z : para.x - v.x;
    if (!!a !== !!b && Math.abs(torto) > 0.09) {
      ir(m, v, a ? v.x : para.x, a ? para.z : v.z, Math.min(vel, 1.5));
      return false;
    }
  }
  ir(m, v, para.x, para.z, vel);
  return false;
}
