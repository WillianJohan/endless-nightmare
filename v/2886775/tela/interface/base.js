// Ajudantes para montar elementos. Texto entra sempre como texto, nunca como HTML.
import { ITENS, PECAS } from '../../nucleo/dados/itens.js';
import { usosMax } from '../../nucleo/bolsa.js';
import { encantoDe } from '../../nucleo/encantos.js';
import { iconeDe } from './arte/icones.js';

export function el(tag, props = {}, ...filhos) {
  const [nome, ...classes] = tag.split('.');
  const e = document.createElement(nome || 'div');
  if (classes.length) e.className = classes.join(' ');
  for (const [k, v] of Object.entries(props ?? {})) {
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'style') for (const [n, x] of Object.entries(v)) n.startsWith('--') ? e.style.setProperty(n, x) : (e.style[n] = x);
    else if (k in e && k !== 'list') e[k] = v;
    else e.setAttribute(k, v);
  }
  if (e.tagName === 'BUTTON' && !props?.type) e.type = 'button';
  e.append(...filhos.flat().filter((f) => f !== null && f !== undefined && f !== false));
  return e;
}
export function svg(tag, props = {}, ...filhos) {
  const e = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(props)) e.setAttribute(k, v);
  e.append(...filhos.flat());
  return e;
}
export const ESTILOS_NOMES = { adaga: 'Adaga', espada: 'Espada', machado: 'Machado', lanca: 'Lança', arco: 'Arco', manopla: 'Manopla', foice: 'Foice', bumerangue: 'Bumerangue' };
export const imagem = (nome) => el('img.ic', { src: iconeDe(nome), alt: '', draggable: false });
export const nomeDe = (i) => ITENS[i]?.nome ?? PECAS[i]?.nome ?? i;

export const corDe = (encanto) => `rgb(${encanto.cor.map((v) => Math.round(v * 255)).join(' ')})`;
// Um espaço com um item. `e` é { i, n, u } ou null; o resto vai para o botão.
export function espaco(e, { marca, tecla, vazio = 'Espaço vazio', classe = '', props = {} } = {}) {
  const d = e && ITENS[e.i];
  const max = d && (usosMax(e) ?? d.dura);
  const encanto = encantoDe(e);
  const nome = d && `${d.nome}${encanto ? ` · ${encanto.nome}` : ''}${e.ponta ? ' · ponta de diamante' : ''}`;
  return el(
    `button.s${classe}`,
    { title: e ? nome : vazio, ariaLabel: e ? `${nome}${e.n > 1 ? `, ${e.n}` : ''}` : vazio, ...props },
    e ? imagem(e.i) : marca && imagem(marca),
    !e && marca && el('i.marca'),
    e?.n > 1 && el('b', {}, e.n),
    encanto && el('i.encanto', { style: { '--cor': corDe(encanto) } }),
    max && el('i.uso', {}, el('u', { style: { width: `${Math.max(6, (e.u / max) * 100)}%` } })),
    tecla && el('kbd', {}, tecla),
  );
}

const RISCOS = {
  fecha: 'M6 6l12 12M18 6L6 18',
  certo: 'M5 13l5 5L20 6',
  camera: 'M19.5 12a7.5 7.5 0 1 1-2.4-5.5M17.6 2.6v4.4h-4.4',
  lupa: 'M10.5 4a6.5 6.5 0 1 1 0 13a6.5 6.5 0 0 1 0-13M15.4 15.4L20.5 20.5M7.6 10.5h5.8M10.5 7.6v5.8',
  lixo: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13M10.5 11v5M13.5 11v5',
  gira: 'M4 12h16M8 7l-4 5 4 5M16 7l4 5-4 5',
};
export const icone = (nome) =>
  svg('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true', class: 'risco' }, svg('path', { d: RISCOS[nome] }));
