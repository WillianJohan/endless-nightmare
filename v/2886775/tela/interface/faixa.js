// A barra de peças do modo construção, no lugar da barra de itens: abas por tipo e todas as peças de cada uma, apagadas quando não dá
// para fazer. Quem diz o que falta e o que está na mão é a reforma (tela/reforma.js).
import { el, imagem, nomeDe } from './base.js';
import { ABAS_OBRA } from './abasObra.js';

export class Faixa {
  constructor(aoBotao) {
    this.abas = el('.abas-obra', { role: 'tablist' }, Object.keys(ABAS_OBRA).map((a) =>
      el('button', { role: 'tab', 'data-aba': a, tabIndex: -1, onclick: () => aoBotao('abaObra', a) }, a)));
    this.lista = el('.pecas');
    this.aoBotao = aoBotao;
    this.raiz = el('.novas', { 'data-teste': 'novas' }, this.abas, this.lista);
  }
  // `aba`: a aberta; `falta`: { tipo: { texto } } do que não dá para fazer; `nova`: o tipo que está na mão
  atualizar({ aba, falta }, nova, modo) {
    if (this.aba !== `${aba}|${modo}`) {
      this.aba = `${aba}|${modo}`;
      for (const b of this.abas.children) {
        b.classList.toggle('on', b.dataset.aba === aba);
        b.ariaSelected = String(b.dataset.aba === aba);
      }
      this.lista.replaceChildren(...ABAS_OBRA[aba].map((i, k) =>
        el('button.s', { title: nomeDe(i), 'data-tipo': i, tabIndex: -1, onclick: () => this.aoBotao('nova', k) },
          imagem(i), modo === 'teclado' && k < 10 && el('kbd', {}, `${(k + 1) % 10}`))));
      this.lista.scrollLeft = 0;
      this.visto = null;
    }
    const visto = `${nova}|${ABAS_OBRA[aba].map((i) => falta[i]?.texto ?? '')}`;
    if (this.visto === visto) return;
    const trocou = this.nova !== nova;
    Object.assign(this, { visto, nova });
    for (const b of this.lista.children) {
      const { tipo } = b.dataset;
      const f = falta[tipo]?.texto;
      b.classList.toggle('sel', tipo === nova);
      b.classList.toggle('sem', !!f);
      b.ariaPressed = String(tipo === nova);
      b.ariaLabel = f ? `${nomeDe(tipo)}, ${f}` : nomeDe(tipo);
      // só a barra anda, e só se a escolhida estiver fora da vista
      if (tipo === nova && trocou) b.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
  }
}
