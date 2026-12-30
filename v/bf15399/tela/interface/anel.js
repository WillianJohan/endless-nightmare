// Um anel costurado: pontos de linha num pano escuro, que se desfazem conforme o valor cai. Serve à Linha,
// em volta do botão de magia. O da estamina é desenhado no chão do jogo (tela/cena/folego.js).
import { svg } from './base.js';

const R = 19;
const VOLTA = 2 * Math.PI * R;

export class Anel {
  // `pontos`: quantos pontos de costura dão a volta
  constructor(classe, pontos = 12) {
    this.cheio = svg('circle', { r: R, class: 'cheio', transform: 'rotate(-90)' });
    this.vaos = svg('circle', { r: R, class: 'vaos', transform: 'rotate(-90)' });
    this.risco = svg('path', { class: 'risco-anel', d: `M0 ${-R - 5} V${-R + 5}`, display: 'none' });
    this.raiz = svg('svg', { viewBox: '-25 -25 50 50', class: `anel ${classe}`, 'aria-hidden': 'true' },
      svg('circle', { r: R, class: 'pano' }), this.cheio, this.vaos, this.risco);
    this.costurar(pontos);
    this.por(1);
  }
  costurar(pontos) {
    if (this.pontos === pontos) return;
    this.pontos = pontos;
    this.vaos.setAttribute('stroke-dasharray', `2 ${VOLTA / pontos - 2}`);
  }
  // de 0 a 1; só mexe na tela quando muda de verdade
  por(q) {
    const k = Math.round(Math.max(0, Math.min(1, q)) * 100) / 100;
    if (this.k === k) return;
    this.k = k;
    this.cheio.setAttribute('stroke-dasharray', `${k * VOLTA} ${VOLTA}`);
  }
  // o risco que diz quanto se pede
  marcar(q) {
    this.risco.removeAttribute('display');
    this.risco.setAttribute('transform', `rotate(${q * 360})`);
  }
}
