// Onde mora a fauna viva: ninhos, tocas e revoadas de inseto, por cima do que o gerador dá. Sai da semente e só ocupa bloco vazio,
// então vale igual para mundo novo, mundo salvo e visitante.
import { AREA, CHUNK } from './dados/regras.js';
import { FAUNA_VIVA } from './dados/cadeia.js';
import { SO_DAQUI } from './dados/moradores.js';
import { COISAS } from './dados/biomas.js';
import { camadaDe } from './andares.js';

const SAL = 2100;
const LADO = AREA * CHUNK;
const POR_SITIO = 6; // nomes guardados para cada sítio
const POR_TIPO = 48;
const ANTIGA = 4; // até esta leva, o lugar de cada um não muda mais
const NOVAS = [...new Set(FAUNA_VIVA.map((f) => f.comeco ?? f.estreia ?? 1))].filter((l) => l > ANTIGA).sort((a, b) => a - b);
const PERTO = [11, 16]; // a quantos blocos do ninho fica a primeira toca

// em mundo do gerador 3 em diante, há bicho que mora em menos biomas
const ondeDe = (t, f) => (t.versaoGerador > 2 && SO_DAQUI[f.tipo]) || f.onde;

const ponto = (t, ax, az, i, s) => {
  const sal = SAL + i * 100 + s * 10;
  return [ax * LADO + 6 + t.sorte(ax, az, sal) * (LADO - 12), az * LADO + 6 + t.sorte(ax, az, sal + 1) * (LADO - 12), sal];
};
// `beira`: entre que margens ele mora (negativo é dentro d'água). O gerador 1 não tem costa: lá, qualquer beira serve
const naBeira = (t, f, x, z) => {
  const q = t.margem(x, z);
  return q >= f.beira[0] && q <= f.beira[1] && (f.onde.includes(t.bioma(x, z)) || (t.versaoGerador < 2 && f.onde[0] === 'costa'));
};
// a beira mais perto do ponto sorteado, sem sair da área. Guardada, porque os 16 chunks da área perguntam a mesma coisa
const beiras = new WeakMap();
function beiraPerto(t, f, ax, az, i, s) {
  if (!beiras.has(t)) beiras.set(t, new Map());
  const guarda = beiras.get(t);
  const chave = `${ax},${az},${i},${s}`;
  if (guarda.has(chave)) return guarda.get(chave);
  const [px, pz] = ponto(t, ax, az, i, s);
  const dentro = (v, a) => v > a * LADO + 2 && v < (a + 1) * LADO - 2;
  let achou = null;
  for (let r = 0; r < 64 && !achou; r += 4)
    for (let k = 0; k < (r ? 14 : 1) && !achou; k++) {
      const a = (k / 14) * Math.PI * 2 + r;
      const [x, z] = [px + Math.cos(a) * r, pz + Math.sin(a) * r];
      if (dentro(x, ax) && dentro(z, az) && naBeira(t, f, x, z)) achou = [x, z];
    }
  if (guarda.size > 600) guarda.clear();
  guarda.set(chave, achou);
  return achou;
}
// o bloco vazio mais perto do ponto, dentro do chunk e sem nada sólido encostado
function vazio(t, cx, cz, coisas, x, z, f) {
  const bx = Math.floor(x) - cx * CHUNK;
  const bz = Math.floor(z) - cz * CHUNK;
  const em = (i, j) => (i < 0 || j < 0 || i >= CHUNK || j >= CHUNK ? undefined : coisas.get(j * CHUNK + i));
  const serve = (i, j) => {
    if (i < 1 || j < 1 || i > CHUNK - 2 || j > CHUNK - 2 || em(i, j)) return false;
    const [mx, mz] = [cx * CHUNK + i + 0.5, cz * CHUNK + j + 0.5];
    if (f.beira ? !naBeira(t, f, mx, mz) : t.margem(mx, mz) < 0.05) return false;
    for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if (COISAS[em(i + a, j + b)]?.solido) return false;
    return true;
  };
  for (let r = 0; r <= 5; r++)
    for (let j = -r; j <= r; j++)
      for (let i = -r; i <= r; i++) if (Math.max(Math.abs(i), Math.abs(j)) === r && serve(bx + i, bz + j)) return [bx + i, bz + j];
  return null;
}

// A morada garantida: um ponto sorteado na faixa em que a mata começa, seja qual for (o alce fica no pinheiral), a partir de `longe` blocos do começo do mundo.
const LONGE_DEMAIS = 320;
const LONGE_DE_UM_SO = 450; // quem mora num bioma só pode ter de ir mais longe (veja `PERTO` no gerador 3)
const FAIXA = 26;
const MATA = ['floresta', 'pinheiral', 'outonal'];
const doComeco = new WeakMap();
function pertoDoComeco(t) {
  if (doComeco.has(t)) return doComeco.get(t);
  const lista = [];
  // vários bichos perguntam pelos mesmos pontos
  const vistos = new Map();
  const biomaEm = (r, volta, x, z) => {
    const n = r + volta;
    if (!vistos.has(n)) vistos.set(n, t.margem(x, z) < 0.08 ? null : t.bioma(x, z));
    return vistos.get(n);
  };
  FAUNA_VIVA.forEach((f, i) => {
    if (!f.comeco) return;
    const sal = SAL + i * 100 + f.sitios * 10;
    const achados = [];
    const mora = ondeDe(t, f);
    const onde = mora.includes('floresta') ? MATA : mora;
    // praia e brejo são faixas finas; os biomas distantes são largos
    const voltas = f.comeco > ANTIGA && !f.ate ? 44 : 20;
    let fim = f.ate ?? (mora === f.onde ? LONGE_DEMAIS : LONGE_DE_UM_SO);
    for (let r = f.longe + 2; r < fim; r += 7)
      for (let k = 0; k < voltas; k++) {
        const a = (k / voltas) * Math.PI * 2;
        const [x, z] = [Math.cos(a) * r, Math.sin(a) * r];
        if (f.beira ? !naBeira(t, f, x, z) : !onde.includes(biomaEm(r, k / voltas, x, z))) continue;
        fim = Math.min(fim, r + FAIXA);
        achados.push([x, z]);
      }
    if (achados.length) lista.push({ f, i, s: f.sitios, sal, ponto: achados[Math.floor(t.sorte(0, 0, sal) * achados.length)] });
  });
  doComeco.set(t, lista);
  return lista;
}

// onde estão as moradas garantidas, para quem constrói sozinho (as vilas) não pôr nada em cima
export const moradasDoComeco = (t) => pertoDoComeco(t).map((m) => m.ponto);

// os sítios do chunk: [{ i, vagas, casa: índice do bloco ou null, coisa }]
export function sitiosDe(t, cx, cz, coisas) {
  if (camadaDe(cz * CHUNK) !== 0) return [];
  const ax = Math.floor(cx / AREA);
  const az = Math.floor(cz / AREA);
  const lista = [];
  const usados = new Set();
  const morar = (f, i, s, sal, x, z, estreia) => {
    let casa = null;
    if (f.casa || f.livre || f.beira) {
      const b = vazio(t, cx, cz, coisas, x, z, f);
      if (!b || usados.has(b[1] * CHUNK + b[0])) return;
      const bloco = b[1] * CHUNK + b[0];
      usados.add(bloco);
      if (f.casa) casa = bloco;
      [x, z] = [cx * CHUNK + b[0] + 0.5, cz * CHUNK + b[1] + 0.5];
    }
    const n = f.min + Math.floor(t.sorte(ax, az, sal + 5) * (f.max - f.min + 1));
    const vagas = Array.from({ length: n }, (_, k) => ({
      id: `${ax}_${az}_${500 + i * POR_TIPO + s * POR_SITIO + k}`, area: `${ax}_${az}`, tipo: f.tipo, x, z, nova: true,
    }));
    lista.push({ vagas, casa, coisa: f.casa ?? null, estreia });
  };
  const sortear = (f, i) => {
    for (let s = 0; s < f.sitios; s++) {
      let [x, z, sal] = ponto(t, ax, az, i, s);
      const vizinho = f.junto && s === 0; // a primeira toca não falta: é dela que o gavião vive
      if (vizinho) {
        const [px, pz] = ponto(t, ax, az, FAUNA_VIVA.findIndex((o) => o.tipo === f.junto), 0);
        const a = t.sorte(ax, az, sal + 2) * Math.PI * 2;
        const d = PERTO[0] + t.sorte(ax, az, sal + 3) * (PERTO[1] - PERTO[0]);
        [x, z] = [px + Math.cos(a) * d, pz + Math.sin(a) * d];
      }
      if (f.beira) {
        if (t.sorte(ax, az, sal + 4) >= f.chance) continue;
        const beira = beiraPerto(t, f, ax, az, i, s);
        if (!beira) continue;
        [x, z] = beira;
        if (Math.floor(x / CHUNK) === cx && Math.floor(z / CHUNK) === cz && Math.hypot(x, z) >= f.longe) morar(f, i, s, sal, x, z, f.estreia ?? 1);
        continue;
      }
      if (Math.floor(x / CHUNK) !== cx || Math.floor(z / CHUNK) !== cz) continue;
      if ((!vizinho && t.sorte(ax, az, sal + 4) >= f.chance) || Math.hypot(x, z) < f.longe || t.margem(x, z) < 0.05 || !ondeDe(t, f).includes(t.nicho(x, z))) continue;
      morar(f, i, s, sal, x, z, f.estreia ?? 1);
    }
  };
  const garantir = (serve) => {
    for (const { f, i, s, sal, ponto: [x, z] } of pertoDoComeco(t)) if (serve(f.comeco) && Math.floor(x / CHUNK) === cx && Math.floor(z / CHUNK) === cz) morar(f, i, s, sal, x, z, f.comeco);
  };
  // leva por leva, para quem chega não tirar do lugar quem já morava aqui
  const chegar = (serve) => {
    FAUNA_VIVA.forEach((f, i) => serve(f.estreia ?? 1) && sortear(f, i));
    garantir(serve);
  };
  chegar((leva) => leva <= ANTIGA);
  for (const nova of NOVAS) chegar((leva) => leva === nova);
  return lista;
}
