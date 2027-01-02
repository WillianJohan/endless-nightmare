// Os medidores do corpo: corações e barriga, iguais em cima do jogo e na página da bolsa. No toque a barriga são coxas assadas. `previsto` é onde o valor vai parar:
// o ganho aparece clarinho à frente do valor de agora, e a perda, escura no pedaço que vai embora.
import { el, svg } from './base.js';
import { CURA, GENTE } from '../../nucleo/dados/regras.js';
import { vidaMaxDe } from '../../nucleo/nivel.js';

const CORACAO = 'M20 35C6 25 2 18 2 12C2 6 6 2 11 2C15 2 18 4 20 8C22 4 25 2 29 2C34 2 38 6 38 12C38 18 34 25 20 35Z';
const CADA = 20; // quanto vale um coração, ou uma coxa
export const fomeMaxDe = (eu) => eu.fomeMax ?? GENTE.fome;

// 0 bem, 1 com fome (a vida já não volta sozinha), 2 vazia: a estamina também demora a voltar
export const nivelDaFome = (fome) => (fome <= 0 ? 2 : fome < CURA.minimo ? 1 : 0);
// onde a vida e a fome param se comer isto agora; sem comida, ficam onde estão
export const aoComer = (eu, come) => ({
  vida: Math.ceil(Math.max(0, Math.min(vidaMaxDe(eu), eu.vida + (come?.vida ?? 0)))),
  fome: Math.ceil(Math.min(fomeMaxDe(eu), eu.fome + (come?.fome ?? 0))),
});

export class Coracoes {
  constructor(teste) {
    this.raiz = el('.coracoes', { role: 'meter', ariaLabel: 'Vida', 'data-teste': teste });
    this.#costurar(GENTE.vida);
  }
  // um coração a cada 20 de vida que a pessoa aguenta
  #costurar(max) {
    this.max = max;
    this.partes = Array.from({ length: Math.ceil(max / CADA) }, () => {
      const cheio = svg('path', { d: CORACAO, class: 'cheio' });
      const previa = svg('path', { d: CORACAO, class: 'previa' });
      const c = svg('svg', { viewBox: '-2 -2 44 41', class: 'coracao' }, svg('path', { d: CORACAO, class: 'vazio' }), previa, cheio,
        svg('path', { d: CORACAO, class: 'borda' }));
      return { c, cheio, previa };
    });
    // o último pode ser meio: só aparece a parte que a pessoa tem
    this.partes.at(-1).c.style.clipPath = max % CADA ? `inset(0 ${(1 - (max % CADA) / CADA) * 100}% 0 0)` : '';
    this.raiz.replaceChildren(...this.partes.map((h) => h.c));
    this.raiz.ariaValueMax = max;
  }
  mostrar(vida, previsto = vida, max = GENTE.vida) {
    if (max !== this.max) this.#costurar(max);
    const corta = (valor, i) => `inset(0 ${(1 - Math.max(0, Math.min(1, (valor - i * CADA) / CADA))) * 100}% 0 0)`;
    this.partes.forEach((h, i) => {
      h.cheio.style.clipPath = corta(Math.min(vida, previsto), i);
      h.previa.style.clipPath = corta(Math.max(vida, previsto), i);
    });
    this.raiz.ariaValueNow = vida;
    this.raiz.classList.toggle('pouco', vida <= 25);
    this.raiz.classList.toggle('prevendo', previsto !== vida);
    this.raiz.classList.toggle('perde', previsto < vida);
  }
}

export class Barriga {
  constructor(teste) {
    this.previa = el('u.previa');
    this.nivel = el('u');
    this.nome = el('span', {}, 'Comida');
    this.raiz = el('.barrinha.fome', { role: 'meter', ariaLabel: 'Comida na barriga', 'data-teste': teste }, this.previa, this.nivel, this.nome);
  }
  mostrar(fome, previsto = fome, max = GENTE.fome) {
    this.nivel.style.width = `${(fome / max) * 100}%`;
    this.previa.style.width = `${(previsto / max) * 100}%`;
    this.raiz.ariaValueMax = max;
    this.raiz.classList.toggle('prevendo', previsto !== fome);
    this.raiz.ariaValueNow = fome;
    const nivel = nivelDaFome(fome);
    this.raiz.classList.toggle('pouco', nivel > 0);
    this.raiz.classList.toggle('vazia', nivel === 2);
    return nivel;
  }
}

// a coxinha escolhida pelo dono: osso com duas pontas, carne, sombra e brilho. Só linhas grossas, para se ler a 16 px
const TINTA = { stroke: '#1a1020', 'stroke-linejoin': 'round', 'stroke-linecap': 'round' };
const CARNE = 'M4 19C3 9 12 2 21 4C32 6 36 18 31 27C25 35 6 33 4 19Z';
const CABO = 'M27 27L36 36';
const pontas = (props) => [[39.5, 34.5], [34.5, 39.5]].map(([cx, cy]) => svg('circle', { cx, cy, r: 4.6, ...props }));
const CHEIA = { osso: '#f7ead2', carne: '#c9743a', sombra: '#8f4826', brilho: '#f3b06b' };
const VAZIA = { osso: '#4b4440', carne: '#3b2418', sombra: '#2b1812', brilho: '#59412f' };
const coxa = (c) => [
  svg('path', { ...TINTA, d: CABO, 'stroke-width': 13 }),
  ...pontas({ ...TINTA, 'stroke-width': 4, fill: c.osso }),
  svg('path', { d: CABO, stroke: c.osso, 'stroke-width': 6, 'stroke-linecap': 'round' }),
  svg('path', { ...TINTA, d: CARNE, 'stroke-width': 4, fill: c.carne }),
  svg('path', { d: 'M9 25C14 31 25 31 29 25C32 20 31 14 29 11C30 20 22 27 9 25Z', fill: c.sombra }),
  svg('path', { d: 'M10 15C12 10 16 8 20 8', stroke: c.brilho, 'stroke-width': 3.6, fill: 'none', 'stroke-linecap': 'round' }),
];
export class Coxas {
  constructor(teste) {
    this.raiz = el('.coxas', { role: 'meter', ariaLabel: 'Comida na barriga', 'data-teste': teste });
    this.#costurar(GENTE.fome);
  }
  // uma coxa a cada 20 de comida que a pessoa aguenta
  #costurar(max) {
    this.max = max;
    this.partes = Array.from({ length: Math.ceil(max / CADA) }, () => {
      const cheia = svg('g', { class: 'cheia' }, coxa(CHEIA));
      return { c: svg('svg', { viewBox: '0 0 46 46', class: 'coxa' }, svg('g', {}, coxa(VAZIA)), cheia), cheia };
    });
    // enche da direita para a esquerda: a meia coxa é a primeira
    this.partes[0].c.style.clipPath = max % CADA ? `inset(0 0 0 ${(1 - (max % CADA) / CADA) * 100}%)` : '';
    this.raiz.replaceChildren(...this.partes.map((h) => h.c));
    this.raiz.ariaValueMax = max;
  }
  // esvazia da esquerda para a direita, de encontro aos corações
  mostrar(fome, max = GENTE.fome) {
    if (max !== this.max) this.#costurar(max);
    const n = this.partes.length;
    this.partes.forEach((h, i) => {
      const tem = Math.max(0, Math.min(1, (fome - (n - 1 - i) * CADA) / CADA));
      h.cheia.style.clipPath = `inset(0 0 0 ${(1 - tem) * 100}%)`;
    });
    this.raiz.ariaValueNow = fome;
    this.raiz.classList.toggle('pouco', nivelDaFome(fome) > 0);
  }
}
