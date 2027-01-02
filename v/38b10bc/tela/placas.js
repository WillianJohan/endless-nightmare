// O que está escrito no mundo, em cima de cada coisa. Plaquinha e casa: bem apagado de longe, para não tapar a vista, e legível de perto.
// O nome que se deu a um baú só existe de perto, e onde há vários juntos aparece o do mais próximo e os que cabem ao lado dele.
import { PECAS } from '../nucleo/dados/itens.js';
import { distPeca, medidas } from '../nucleo/terreno.js';
import { pecasPerto } from '../nucleo/comandos.js';
import { el } from './interface/base.js';

const VE = 12; // de quantos blocos se vê
const LE = 2.8; // de quantos se lê sem esforço
const NOME = 5; // de quantos o nome de um baú aparece
export const forcaDaPlaca = (d) => (d <= LE ? 1 : Math.max(0, 0.34 * Math.min(1, (VE - d) / 3)));
export const forcaDoNome = (d) => Math.max(0, Math.min(1, (NOME - d) / 1.2));
// dos nomes `{ x, y, w, h, d }` (o meio de baixo, em pixels, e a distância), os que cabem na tela sem cobrir um mais próximo
export function nomesQueCabem(nomes, folga = 6) {
  const ficam = [];
  for (const n of [...nomes].sort((a, b) => a.d - b.d))
    if (!ficam.some((o) => Math.abs(o.x - n.x) < (o.w + n.w) / 2 + folga && n.y - n.h < o.y + folga && o.y - o.h < n.y + folga)) ficam.push(n);
  return new Set(ficam);
}

const letreiros = new Map(); // id da peça -> elemento
let raiz = null;
export function mostrarPlacas(terreno, cena, eu, cidade) {
  // antes de tudo no painel: nunca por cima de botão nem de janela
  if (!raiz) document.getElementById('painel').prepend((raiz = el('.placas')));
  const vivas = [];
  for (const p of terreno ? pecasPerto(terreno, eu, VE) : []) {
    const f = PECAS[p.tipo];
    if (f.escreve && p.texto) vivas.push({ id: p.id, texto: p.texto, x: p.x + 0.5, z: p.z + 0.5, alto: 1.15 });
    if (!f.etiqueta || !p.nome) continue;
    const d = distPeca(p, eu.x, eu.z);
    const { w, h } = medidas(p);
    if (d < NOME) vivas.push({ id: p.id, texto: p.nome, x: p.x + w / 2, z: p.z + h / 2, alto: h > 1 ? 2.75 : 1.15, nome: true, d });
  }
  // a casa da cidade que tem nome o mostra em cima da porta
  for (const o of cidade?.casas ?? []) if (o.nome && Math.hypot(o.x - eu.x, o.z - eu.z) < VE) vivas.push({ id: `casa:${o.id}`, texto: o.nome, x: o.x, z: o.z, alto: 2.3 });
  // o vão que deixa a casa aberta, que o telhado esconde
  for (const [x, z] of (cidade?.vaos ?? []).flat()) if (Math.hypot(x - eu.x, z - eu.z) < VE) vivas.push({ id: `vao:${x},${z}`, texto: 'Falta parede aqui', x, z, alto: 0.9, forte: true });
  const ids = new Set(vivas.map((p) => p.id));
  for (const [id, { e }] of letreiros)
    if (!ids.has(id)) {
      e.remove();
      letreiros.delete(id);
    }
  const nomes = [];
  for (const p of vivas) {
    let l = letreiros.get(p.id);
    if (!l) {
      letreiros.set(p.id, (l = { e: el('p', { 'data-teste': p.nome ? 'nome-da-peca' : 'placa' }) }));
      if (p.nome) l.e.style.opacity = 0; // nasce apagado, para não piscar antes de saber se cabe
      raiz.append(l.e);
    }
    const { e } = l;
    if (e.textContent !== p.texto) e.textContent = p.texto;
    const d = p.d ?? Math.hypot(p.x - eu.x, p.z - eu.z);
    const { x, y } = cena.naTela(p.x, p.z, p.alto);
    e.classList.toggle('perto', d <= LE);
    e.style.translate = `${Math.round(x)}px ${Math.round(y)}px`;
    if (!p.nome) {
      e.style.opacity = p.forte ? 1 : forcaDaPlaca(d);
      continue;
    }
    // medir obriga o navegador a refazer a conta da página: só quando algo que muda o tamanho mudou
    const chave = `${p.texto}|${d <= LE}|${innerWidth}|${innerHeight}`;
    if (l.chave !== chave) Object.assign(l, { chave, w: e.offsetWidth, h: e.offsetHeight });
    nomes.push({ e, x, y, w: l.w, h: l.h, d });
  }
  const cabem = nomesQueCabem(nomes);
  for (const n of nomes) n.e.style.opacity = cabem.has(n) ? forcaDoNome(n.d) : 0;
}
