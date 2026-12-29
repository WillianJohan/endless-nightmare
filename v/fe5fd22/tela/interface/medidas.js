// Os medidores do corpo: corações e barriga, iguais em cima do jogo e na página da bolsa. `previsto` é onde o valor vai parar:
// o ganho aparece clarinho à frente do valor de agora, e a perda, escura no pedaço que vai embora.
import { el, svg } from './base.js';
import { CURA, GENTE } from '../../nucleo/dados/regras.js';
import { vidaMaxDe } from '../../nucleo/nivel.js';

const CORACAO = 'M20 35C6 25 2 18 2 12C2 6 6 2 11 2C15 2 18 4 20 8C22 4 25 2 29 2C34 2 38 6 38 12C38 18 34 25 20 35Z';
const CADA = GENTE.vida / 5; // quanto vale um coração

// 0 bem, 1 com fome, 2 vazia: a vida não volta de jeito nenhum
export const nivelDaFome = (fome) => (fome <= 0 ? 2 : fome <= 25 ? 1 : 0);
// onde a vida e a fome param se comer isto agora; sem comida, ficam onde estão
export const aoComer = (eu, come) => ({
  vida: Math.ceil(Math.max(0, Math.min(vidaMaxDe(eu), eu.vida + (come?.vida ?? 0)))),
  fome: Math.ceil(Math.min(GENTE.fome, eu.fome + (come?.fome ?? 0))),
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
    this.risco = el('i'); // daqui para cima a vida volta
    this.risco.style.left = `${CURA.fome * 100}%`;
    this.nome = el('span', {}, 'Comida');
    this.raiz = el('.barrinha.fome', { role: 'meter', ariaLabel: 'Comida na barriga', 'data-teste': teste }, this.previa, this.nivel,
      this.risco, this.nome);
  }
  mostrar(fome, previsto = fome) {
    this.nivel.style.width = `${fome}%`;
    this.previa.style.width = `${previsto}%`;
    this.raiz.classList.toggle('prevendo', previsto !== fome);
    this.raiz.ariaValueNow = fome;
    const nivel = nivelDaFome(fome);
    this.raiz.classList.toggle('pouco', nivel > 0);
    this.raiz.classList.toggle('vazia', nivel === 2);
    return nivel;
  }
}
