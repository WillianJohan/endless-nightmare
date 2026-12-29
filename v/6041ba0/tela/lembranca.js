// O que cada aparelho lembra de cada mundo: a magia e o espaço escolhidos e a volta da câmera. Não entra no salvar nem na rede.
import { MAGIAS } from '../nucleo/dados/combate.js';

const GUARDADOS = 40; // mundos lembrados; o mais antigo sai

// o espaço escolhido (`sel`) e o primeiro à mostra (`ini`): o primeiro da bolsa não precisa ser guardado
const barra = (v) =>
  Object.fromEntries(['sel', 'ini'].filter((k) => Number.isInteger(v?.[k]) && v[k] > 0 && v[k] < 100).map((k) => [k, v[k]]));

export function lembrar(vistas, chave, v) {
  const { [chave]: _, ...resto } = vistas ?? {};
  const { magia, angulo } = v;
  return Object.fromEntries([...Object.entries(resto).slice(1 - GUARDADOS), [chave, { magia, angulo, ...barra(v) }]]);
}
export function lembrada(vistas, chave) {
  const v = vistas && Object.hasOwn(vistas, chave) ? vistas[chave] : null;
  return {
    magia: Object.hasOwn(MAGIAS, v?.magia ?? '') ? v.magia : 'agulha',
    angulo: Number.isFinite(v?.angulo) ? v.angulo : 0,
    ...barra(v),
  };
}
// null: mundo de teste, que não deixa rastro
export const chaveDaVista = (p) => (p.mundo ? (p.mundo.teste ? null : p.mundo.id) : `visita-${p.nome}`);
