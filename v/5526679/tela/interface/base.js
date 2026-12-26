// Um ajudante só para montar elementos. Texto entra sempre como texto, nunca como HTML.
export function el(tag, props = {}, ...filhos) {
  const [nome, ...classes] = tag.split('.');
  const e = document.createElement(nome || 'div');
  if (classes.length) e.className = classes.join(' ');
  for (const [k, v] of Object.entries(props ?? {})) {
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'style') Object.assign(e.style, v);
    else if (k in e && k !== 'list') e[k] = v;
    else e.setAttribute(k, v);
  }
  if (e.tagName === 'BUTTON' && !props?.type) e.type = 'button';
  e.append(...filhos.flat().filter((f) => f !== null && f !== undefined && f !== false));
  return e;
}
const SVG = {
  martelo: '<path d="M4 20l8-9M9 5l8 7 3-3-7-6z"/>', bolsa: '<path d="M5 9h14l1 11H4zM8 9c0-6 8-6 8 0"/>', menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  espada: '<path d="M19 4l-9 11M7 12l5 5M9 15l-5 5M19 4l-3 .6"/>', mao: '<path d="M7 12V6a1.5 1.5 0 013 0v5V4.500a1.500 1.500 0 013 0V11V6a1.500 1.500 0 013 0v7c0 5-2 7-5 7-4 0-5-3-7-7 1-1.500 2-1 3 0z"/>',
  fecha: '<path d="M6 6l12 12M18 6L6 18"/>', certo: '<path d="M5 13l5 5L20 6"/>', gira: '<path d="M4 12h16M8 7l-4 5 4 5M16 7l4 5-4 5"/>', vida: '<path d="M12 20C2 13 4 5 8.500 5 11 5 12 8 12 8s1-3 3.500-3C20 5 22 13 12 20z"/>', fome: '<path d="M6 4v6a2.500 2.500 0 005 0V4M8.500 4v16M17 20V4c-3 2-3 7 0 9"/>',
};
export function icone(nome) {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); s.innerHTML = SVG[nome];
  return s;
}
