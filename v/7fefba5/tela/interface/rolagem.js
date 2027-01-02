// A barra de rolagem do jogo: um trilho de pano com um carretel, igual em toda lista (o desenho está no fim de tela/estilo/base.css). A barra do
// navegador fica escondida, e quem rola continua sendo ele: roda do mouse, dedo e foco funcionam sem nada daqui. Esta peça mostra onde se
// está e deixa arrastar. Uso: comRolagem(el('.lista', ...)), que devolve a própria lista; a barra entra ao lado dela quando ela vai para a tela.
import { el } from './base.js';

const SOBRA = 2; // pontos a mais que ainda não pedem barra
const LINHA = 40; // pontos por linha da roda, no navegador que conta em linhas

export function comRolagem(lista) {
  const pino = el('i');
  const barra = el('.rolo', { hidden: true, ariaHidden: 'true', 'data-teste': 'rolo' }, pino);
  lista.dataset.rolagem = '';
  let esteve = false; // já foi para a tela
  const vao = () => barra.clientHeight - pino.offsetHeight;
  const resto = () => lista.scrollHeight - lista.clientHeight;
  const andar = () => {
    if (!barra.hidden) pino.style.translate = `0 ${vao() * Math.min(1, Math.max(0, lista.scrollTop / resto()))}px`;
  };
  const medir = () => {
    if (!lista.isConnected) {
      barra.remove();
      if (esteve) for (const o of [olho, filhos]) o.disconnect();
      return;
    }
    esteve = true;
    if (lista.nextSibling !== barra) lista.after(barra);
    const rola = lista.clientHeight > 0 && resto() > SOBRA;
    barra.hidden = !rola;
    lista.dataset.rolagem = rola ? 'rola' : '';
    if (!rola) return;
    Object.assign(barra.style, { left: `${lista.offsetLeft + lista.offsetWidth - barra.offsetWidth}px`, top: `${lista.offsetTop}px`, height: `${lista.offsetHeight}px` });
    pino.style.height = `${(barra.clientHeight * lista.clientHeight) / lista.scrollHeight}px`; // a folha põe o menor tamanho
    andar();
  };
  const olho = new ResizeObserver(medir);
  // a lista pela borda: o vão que se abre para a barra não conta como mudança de tamanho
  olho.observe(lista, { box: 'border-box' });
  const filhos = new MutationObserver((l) => {
    for (const m of l) {
      for (const e of m.removedNodes) if (e.nodeType === 1) olho.unobserve(e);
      for (const e of m.addedNodes) if (e.nodeType === 1) olho.observe(e);
    }
    medir();
  });
  filhos.observe(lista, { childList: true });
  for (const e of lista.children) olho.observe(e);
  lista.addEventListener('scroll', andar, { passive: true });

  // arrastar o carretel; tocar no trilho leva ele até ali
  let pega = null;
  const para = (y) => (lista.scrollTop = ((y - barra.getBoundingClientRect().top - barra.clientTop - pega) / vao()) * resto());
  barra.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    e.preventDefault();
    e.stopPropagation();
    const r = pino.getBoundingClientRect();
    pega = e.clientY >= r.top && e.clientY <= r.bottom ? e.clientY - r.top : r.height / 2;
    barra.setPointerCapture(e.pointerId);
    barra.classList.add('pega');
    para(e.clientY);
  });
  barra.addEventListener('pointermove', (e) => pega !== null && para(e.clientY));
  for (const fim of ['pointerup', 'pointercancel', 'lostpointercapture'])
    barra.addEventListener(fim, () => {
      pega = null;
      barra.classList.remove('pega');
    });
  barra.addEventListener('wheel', (e) => {
    e.preventDefault();
    lista.scrollTop += e.deltaY * (e.deltaMode ? LINHA : 1);
  }, { passive: false });
  return lista;
}

// o direcional da direita do controle: rola a lista em que está o foco ou, sem ela, a primeira que tem o que rolar
export function rolar(raiz, dy, perto) {
  if (!raiz) return;
  const listas = [raiz, ...raiz.querySelectorAll('[data-rolagem]')].filter((e) => e.dataset.rolagem === 'rola');
  (listas.findLast((e) => e.contains(perto)) ?? listas[0])?.scrollBy(0, dy);
}
