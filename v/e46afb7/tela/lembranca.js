// O que cada aparelho lembra de cada mundo: a magia escolhida e a volta da câmera. Não entra no salvar nem na rede.
import { MAGIAS } from '../nucleo/dados/combate.js';

const GUARDADOS = 40; // mundos lembrados; o mais antigo sai

export function lembrar(vistas, chave, { magia, angulo }) {
  const { [chave]: _, ...resto } = vistas ?? {};
  return Object.fromEntries([...Object.entries(resto).slice(1 - GUARDADOS), [chave, { magia, angulo }]]);
}
export function lembrada(vistas, chave) {
  const v = vistas && Object.hasOwn(vistas, chave) ? vistas[chave] : null;
  return {
    magia: Object.hasOwn(MAGIAS, v?.magia ?? '') ? v.magia : 'agulha',
    angulo: Number.isFinite(v?.angulo) ? v.angulo : 0,
  };
}
// null: mundo de teste, que não deixa rastro
export const chaveDaVista = (p) => (p.mundo ? (p.mundo.teste ? null : p.mundo.id) : `visita-${p.nome}`);
