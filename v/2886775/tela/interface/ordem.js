// A faixa do alto da tela enquanto se dá uma ordem a um Pontinho: o que escolher agora, e como desistir.
import { el, icone } from './base.js';
import { glifo } from '../entrada/glifos.js';
import { iconeDoPontinho } from './arte/icones.js';

export class FaixaDaOrdem {
  constructor(aoCancelar) {
    this.raiz = el(
      '.ordem',
      { hidden: true, role: 'status', 'data-teste': 'ordem' },
      (this.retrato = el('img', { alt: '' })),
      el('div', {}, (this.nome = el('b')), (this.texto = el('span')), (this.dica = el('small'))),
      el('button.acao', { ariaLabel: 'Cancelar a ordem', 'data-teste': 'ordem-cancela', onclick: aoCancelar }, icone('fecha')),
    );
  }
  mostrar(o, modo) {
    const chave = o && `${o.nome}|${o.tipo}|${o.texto}|${modo}`;
    if (this.visto === chave) return;
    this.visto = chave;
    this.raiz.hidden = !o;
    if (!o) return;
    this.retrato.src = iconeDoPontinho(o.tipo);
    this.nome.textContent = o.nome;
    this.texto.textContent = o.passo ? `${o.passo} de 2 · ${o.texto}` : o.texto;
    this.dica.replaceChildren(...(modo === 'toque' ? ['Toque na construção'] : [modo === 'controle' ? 'Chegue perto e use ' : 'Clique nela, ou chegue perto e use ', ...glifo('usar', modo)]));
  }
}
