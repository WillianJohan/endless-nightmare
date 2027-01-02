// Onde falta parede numa casa quase fechada. Do quadrado de dentro até o lado de fora, procura o menor número de beiradas que, fechadas,
// fariam dali um cômodo (corte mínimo, com uma unidade por beirada aberta). Entre cortes iguais fica com o mais de fora: é o buraco da
// parede, e não a passagem estreita entre a cama e o canto.
import { beirasDe, chaveBeira } from '../casa.js';
import { COMODO } from '../dados/pecas/casa.js';

const LONGE = 12; // a tantos quadrados do começo já é lado de fora
const VAOS = 2; // com mais buracos que isto, ainda não é uma casa

// { onde: [{ x, z }] com o meio de cada vão, tem(x, z): o quadrado é de dentro? }, ou null se não é uma casa quase pronta
export function vaosDe(terreno, x0, z0) {
  const fora = ([x, z]) => Math.max(Math.abs(x - x0), Math.abs(z - z0)) > LONGE;
  const saidas = ([x, z]) => beirasDe(x, z).filter(([a, b, g]) => !terreno.beiras.has(chaveBeira(a, b, g)));
  const passa = new Set(); // 'de>para' das beiradas já usadas por um caminho
  const sobra = (de, para) => !passa.has(`${de}>${para}`);
  // um caminho a mais até o lado de fora; devolve se havia
  const abrirCaminho = () => {
    const veio = new Map([[`${x0},${z0}`, null]]);
    const fila = [[x0, z0]];
    for (const q of fila)
      for (const [, , , vai] of saidas(q)) {
        if (veio.has(String(vai)) || !sobra(q, vai)) continue;
        veio.set(String(vai), String(q));
        if (!fora(vai)) {
          fila.push(vai);
          continue;
        }
        for (let k = String(vai); veio.get(k); k = veio.get(k)) {
          const de = veio.get(k);
          // voltar por onde outro caminho veio desfaz os dois
          if (!passa.delete(`${k}>${de}`)) passa.add(`${de}>${k}`);
        }
        return true;
      }
    return false;
  };
  let n = 0;
  while (abrirCaminho()) if (++n > VAOS) return null;
  if (!n) return null; // já está fechada
  // quem ainda chega lá fora, andando de fora para dentro
  const solto = new Set();
  const fila = [];
  const r = LONGE + 1;
  for (let k = -r; k <= r; k++) for (const q of [[x0 + k, z0 - r], [x0 + k, z0 + r], [x0 - r, z0 + k], [x0 + r, z0 + k]]) if (!solto.has(String(q))) solto.add(String(q)) && fila.push(q);
  for (const q of fila)
    for (const [, , , de] of saidas(q)) {
      if (fora(de) || solto.has(String(de)) || !sobra(de, q)) continue;
      solto.add(String(de));
      fila.push(de);
    }
  const onde = [];
  const dentro = new Set([`${x0},${z0}`]);
  const celas = [[x0, z0]];
  for (const q of celas)
    for (const [a, b, g, vai] of saidas(q)) {
      if (solto.has(String(vai))) onde.push(g & 1 ? { x: a, z: b + 0.5 } : { x: a + 0.5, z: b });
      else if (!dentro.has(String(vai))) {
        if (celas.length >= COMODO) return null;
        dentro.add(String(vai));
        celas.push(vai);
      }
    }
  return { onde, tem: (x, z) => dentro.has(`${x},${z}`) };
}
// as casas quase fechadas em volta destes quadrados, uma vez cada
export function acharVaos(terreno, pontos) {
  const achados = [];
  for (const { x, z } of pontos) {
    if (achados.some((o) => o.tem(x, z))) continue;
    const o = vaosDe(terreno, x, z);
    if (o) achados.push(o);
  }
  return achados;
}
