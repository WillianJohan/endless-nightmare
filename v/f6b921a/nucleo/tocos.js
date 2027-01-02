// Arrancar o toco, para a árvore não voltar, e plantar outra. A árvore plantada é uma coisa do mundo como as da semente: fica em
// `plantadas`, no registro do chunk, e cresce pela mesma lista de espera da cortada (terreno.js).
import { TOCO, VOLTA } from './dados/regras.js';
import { BIOMAS, COISAS } from './dados/biomas.js';
import { novo } from './bolsa.js';
import { batidas, campoPara, ferramentaPara, serveNa } from './corte.js';
import { gastar } from './golpes.js';
import { noEspaco } from './maos.js';

const DE_MACHADO = { corta: true }; // o que o toco pede, para as contas de ./corte.js
const SAL = 1301;

// a ferramenta com que esta pessoa arranca: o mesmo machado da árvore. null é a mão
export const ferramentaDoToco = (j) => ferramentaPara(j, DE_MACHADO);
export const batidasNoToco = (mao) => Math.ceil(batidas(mao, DE_MACHADO) * TOCO.parte);

// quem chama já conferiu o alcance e o tempo; `o` vem de `terreno.tocoEm`. Muda plantada sai inteira, de uma vez, e volta para a bolsa
export function arrancar(m, j, o) {
  j.a = Math.atan2(o.z + 0.5 - j.z, o.x + 0.5 - j.x);
  if (o.muda) {
    j.recarga = 0.3;
    tirarRaiz(m, j, o, { muda: 1 });
    return;
  }
  j.recarga = 0.5;
  let onde = ferramentaDoToco(j);
  const campo = campoPara(DE_MACHADO);
  // como na árvore: o machado guardado ocupa o campo dele, se está vago
  if (typeof onde === 'number' && !j[campo]) {
    j[campo] = j.bolsa[onde];
    j.bolsa[onde] = null;
    onde = campo;
    j.v++;
    m.evento('vestiu', j.x, j.z, { j: j.id });
  }
  const usa = onde === null ? null : noEspaco(j, onde);
  const serve = serveNa(usa, DE_MACHADO);
  const k = `toco:${o.x},${o.z}`;
  m.cortes ??= new Map();
  const ate = (m.cortes.get(k) ?? 0) + 1 / batidasNoToco(usa);
  m.evento('cortou', o.x + 0.5, o.z + 0.5, { j: j.id, a: j.a, ox: o.x, oz: o.z, mina: false, mao: !serve, toco: 1, ...(serve && { i: usa.i }) });
  if (serve) gastar(m, j, onde);
  if (ate < 1 - 1e-9) return void m.cortes.set(k, ate);
  m.cortes.delete(k);
  tirarRaiz(m, j, o, COISAS[o.tipo].toco);
}
function tirarRaiz(m, j, o, da) {
  m.terreno.arrancar(o.x, o.z);
  for (const [i, n] of Object.entries(da)) {
    const veio = n - (m.dar(j, novo(i, n))?.n ?? 0);
    if (veio) m.evento('pegou', o.x + 0.5, o.z + 0.5, { j: j.id, i, n: veio });
  }
  m.evento('arrancou', o.x + 0.5, o.z + 0.5, { j: j.id, tipo: o.tipo, ...(o.muda && { muda: 1 }) });
}

// que árvore a muda vira aqui: uma das que fecham a mata deste bioma, sempre a mesma no mesmo bloco. Onde não há árvore viva, a comum
export function arvoreDoLugar(terreno, x, z) {
  const mata = Object.entries(BIOMAS[terreno.bioma(x + 0.5, z + 0.5)]?.bosque ?? {}).filter(([t]) => COISAS[t].fino && COISAS[t].toco?.muda);
  let q = terreno.sorte(x, z, SAL) * mata.reduce((s, [, n]) => s + n, 0);
  return (mata.find(([, n]) => (q -= n) < 0) ?? mata[0])?.[0] ?? 'arvore';
}
// quem chama já conferiu o lugar (`terreno.empecilho`) e cobrou a muda
export function plantar(m, j, x, z) {
  const tipo = arvoreDoLugar(m.terreno, x, z);
  m.terreno.plantar(x, z, tipo, m.tempo + VOLTA.arvore);
  m.evento('plantou', x + 0.5, z + 0.5, { j: j.id, tipo });
}
