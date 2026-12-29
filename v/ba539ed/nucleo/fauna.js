// Onde mora a fauna viva: ninhos, tocas e revoadas de inseto, por cima do que o gerador dá. Sai da semente e só ocupa bloco vazio,
// então vale igual para mundo novo, mundo salvo e visitante.
import { AREA, CHUNK } from './dados/regras.js';
import { FAUNA_VIVA } from './dados/cadeia.js';
import { COISAS } from './dados/biomas.js';
import { camadaDe } from './andares.js';

const SAL = 2100;
const LADO = AREA * CHUNK;
const POR_SITIO = 6; // nomes guardados para cada sítio
const POR_TIPO = 48;
const PERTO = [11, 16]; // a quantos blocos do ninho fica a primeira toca

const ponto = (t, ax, az, i, s) => {
  const sal = SAL + i * 100 + s * 10;
  return [ax * LADO + 6 + t.sorte(ax, az, sal) * (LADO - 12), az * LADO + 6 + t.sorte(ax, az, sal + 1) * (LADO - 12), sal];
};
// o bloco vazio mais perto do ponto, dentro do chunk e sem nada sólido encostado
function vazio(t, cx, cz, coisas, x, z) {
  const bx = Math.floor(x) - cx * CHUNK;
  const bz = Math.floor(z) - cz * CHUNK;
  const em = (i, j) => (i < 0 || j < 0 || i >= CHUNK || j >= CHUNK ? undefined : coisas.get(j * CHUNK + i));
  const serve = (i, j) => {
    if (i < 1 || j < 1 || i > CHUNK - 2 || j > CHUNK - 2 || em(i, j)) return false;
    if (t.margem(cx * CHUNK + i + 0.5, cz * CHUNK + j + 0.5) < 0.05) return false;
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
const FAIXA = 26;
const MATA = ['floresta', 'pinheiral', 'outonal'];
const doComeco = new WeakMap();
function pertoDoComeco(t) {
  if (doComeco.has(t)) return doComeco.get(t);
  const lista = [];
  FAUNA_VIVA.forEach((f, i) => {
    if (!f.comeco) return;
    const sal = SAL + i * 100 + f.sitios * 10;
    const achados = [];
    const onde = f.onde.includes('floresta') ? MATA : f.onde;
    let fim = LONGE_DEMAIS;
    for (let r = f.longe + 2; r < fim; r += 7)
      for (let k = 0; k < 20; k++) {
        const a = (k / 20) * Math.PI * 2;
        const [x, z] = [Math.cos(a) * r, Math.sin(a) * r];
        if (t.margem(x, z) < 0.08 || !onde.includes(t.bioma(x, z))) continue;
        fim = Math.min(fim, r + FAIXA);
        achados.push([x, z]);
      }
    if (achados.length) lista.push({ f, i, s: f.sitios, sal, ponto: achados[Math.floor(t.sorte(0, 0, sal) * achados.length)] });
  });
  doComeco.set(t, lista);
  return lista;
}

// os sítios do chunk: [{ i, vagas, casa: índice do bloco ou null, coisa }]
export function sitiosDe(t, cx, cz, coisas) {
  if (camadaDe(cz * CHUNK) !== 0) return [];
  const ax = Math.floor(cx / AREA);
  const az = Math.floor(cz / AREA);
  const lista = [];
  const usados = new Set();
  const morar = (f, i, s, sal, x, z, estreia) => {
    let casa = null;
    if (f.casa || f.livre) {
      const b = vazio(t, cx, cz, coisas, x, z);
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
  FAUNA_VIVA.forEach((f, i) => {
    for (let s = 0; s < f.sitios; s++) {
      let [x, z, sal] = ponto(t, ax, az, i, s);
      const vizinho = f.junto && s === 0; // a primeira toca não falta: é dela que o gavião vive
      if (vizinho) {
        const [px, pz] = ponto(t, ax, az, FAUNA_VIVA.findIndex((o) => o.tipo === f.junto), 0);
        const a = t.sorte(ax, az, sal + 2) * Math.PI * 2;
        const d = PERTO[0] + t.sorte(ax, az, sal + 3) * (PERTO[1] - PERTO[0]);
        [x, z] = [px + Math.cos(a) * d, pz + Math.sin(a) * d];
      }
      if (Math.floor(x / CHUNK) !== cx || Math.floor(z / CHUNK) !== cz) continue;
      if ((!vizinho && t.sorte(ax, az, sal + 4) >= f.chance) || Math.hypot(x, z) < f.longe || t.margem(x, z) < 0.05 || !f.onde.includes(t.bioma(x, z))) continue;
      morar(f, i, s, sal, x, z, f.estreia ?? 1);
    }
  });
  // por último, para não tirar do lugar quem já morava aqui
  for (const { f, i, s, sal, ponto: [x, z] } of pertoDoComeco(t)) if (Math.floor(x / CHUNK) === cx && Math.floor(z / CHUNK) === cz) morar(f, i, s, sal, x, z, f.comeco);
  return lista;
}
