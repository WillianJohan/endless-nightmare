// O que está escrito nas plaquinhas, em cima de cada uma: bem apagado de longe, para não tapar a vista, e legível de perto.
import { PECAS } from '../nucleo/dados/itens.js';
import { pecasPerto } from '../nucleo/comandos.js';
import { el } from './interface/base.js';

const VE = 12; // de quantos blocos se vê
const LE = 2.8; // de quantos se lê sem esforço
export const forcaDaPlaca = (d) => (d <= LE ? 1 : Math.max(0, 0.34 * Math.min(1, (VE - d) / 3)));

const letreiros = new Map(); // id da peça -> elemento
let raiz = null;
export function mostrarPlacas(terreno, cena, eu, cidade) {
  // antes de tudo no painel: nunca por cima de botão nem de janela
  if (!raiz) document.getElementById('painel').prepend((raiz = el('.placas')));
  const placas = terreno ? pecasPerto(terreno, eu, VE).filter((p) => PECAS[p.tipo].escreve && p.texto) : [];
  const vivas = placas.map(({ id, texto, x, z }) => ({ id, texto, x: x + 0.5, z: z + 0.5, alto: 1.15 }));
  // a casa da cidade que tem nome o mostra em cima da porta
  for (const o of cidade?.casas ?? []) if (o.nome && Math.hypot(o.x - eu.x, o.z - eu.z) < VE) vivas.push({ id: `casa:${o.id}`, texto: o.nome, x: o.x, z: o.z, alto: 2.3 });
  // o vão que deixa a casa aberta, que o telhado esconde
  for (const [x, z] of (cidade?.vaos ?? []).flat()) if (Math.hypot(x - eu.x, z - eu.z) < VE) vivas.push({ id: `vao:${x},${z}`, texto: 'Falta parede aqui', x, z, alto: 0.9, forte: true });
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
    const d = Math.hypot(p.x - eu.x, p.z - eu.z);
    const { x, y } = cena.naTela(p.x, p.z, p.alto);
    e.classList.toggle('perto', d <= LE);
    e.style.opacity = p.forte ? 1 : forcaDaPlaca(d);
    e.style.translate = `${Math.round(x)}px ${Math.round(y)}px`;
  }
}
