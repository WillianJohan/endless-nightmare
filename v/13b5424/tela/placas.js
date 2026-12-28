// O que está escrito nas plaquinhas, em cima de cada uma: bem apagado de longe, para não tapar a vista, e legível de perto.
import { PECAS } from '../nucleo/dados/itens.js';
import { pecasPerto } from '../nucleo/comandos.js';
import { el } from './interface/base.js';

const VE = 12; // de quantos blocos se vê
const LE = 2.8; // de quantos se lê sem esforço
export const forcaDaPlaca = (d) => (d <= LE ? 1 : Math.max(0, 0.34 * Math.min(1, (VE - d) / 3)));

const letreiros = new Map(); // id da peça -> elemento
let raiz = null;
export function mostrarPlacas(terreno, cena, eu) {
  // antes de tudo no painel: nunca por cima de botão nem de janela
  if (!raiz) document.getElementById('painel').prepend((raiz = el('.placas')));
  const vivas = terreno ? pecasPerto(terreno, eu, VE).filter((p) => PECAS[p.tipo].escreve && p.texto) : [];
  const ids = new Set(vivas.map((p) => p.id));
  for (const [id, e] of letreiros)
    if (!ids.has(id)) {
      e.remove();
      letreiros.delete(id);
    }
  for (const p of vivas) {
    let e = letreiros.get(p.id);
    if (!e) {
      letreiros.set(p.id, (e = el('p', { 'data-teste': 'placa' })));
      raiz.append(e);
    }
    if (e.textContent !== p.texto) e.textContent = p.texto;
    const d = Math.hypot(p.x + 0.5 - eu.x, p.z + 0.5 - eu.z);
    const { x, y } = cena.naTela(p.x + 0.5, p.z + 0.5, 1.15);
    e.classList.toggle('perto', d <= LE);
    e.style.opacity = forcaDaPlaca(d);
    e.style.translate = `${Math.round(x)}px ${Math.round(y)}px`;
  }
}
