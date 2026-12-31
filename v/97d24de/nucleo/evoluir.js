// Evoluir o que já está de pé: a peça vira a seguinte (`evolui` na ficha) no mesmo lugar e com o mesmo id, então fio, ordem de Pontinho,
// itens e fogo continuam. Custa a receita nova menos o que a antiga devolveria ao desmontar.
import { ITENS, PECAS } from './dados/itens.js';

export function custoDaEvolucao(tipo) {
  const velha = PECAS[tipo];
  const nova = PECAS[velha.evolui];
  // a tocha posta é o item inteiro: vale a receita dele, e a que já está ali entra nela
  const custo = { ...(nova.desfaz ? ITENS[nova.desfaz].receita : nova.receita) };
  const abate = velha.desfaz ? { [velha.desfaz]: 1 } : Object.fromEntries(Object.entries(velha.receita).map(([i, n]) => [i, Math.floor(n / 2)]));
  for (const [i, n] of Object.entries(abate)) if (custo[i]) custo[i] -= n;
  return Object.fromEntries(Object.entries(custo).filter(([, n]) => n > 0));
}
// troca a peça. Quem chama já cobrou
export function evoluir(m, p) {
  const velha = PECAS[p.tipo];
  const nova = PECAS[velha.evolui];
  m.terreno.tirarPeca(p);
  p.tipo = velha.evolui;
  p.vida = Math.min(nova.vida, p.vida + nova.vida - velha.vida); // o que estava quebrado continua por consertar
  if (nova.guarda) while (p.itens.length < nova.guarda) p.itens.push(null);
  if (nova.forno && p.forno) while (p.forno.length < nova.forno) p.forno.push(null);
  if (nova.luz?.sempre) delete p.fogo;
  m.terreno.por(p);
  m.linhasVelhas = true;
}
