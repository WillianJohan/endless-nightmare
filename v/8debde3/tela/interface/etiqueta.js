// O nome e a cor do que se construiu, dentro da janela dele: o botão que abre e a folha de editar. Vale para toda peça com `etiqueta`.
import { el } from './base.js';
import { ETIQUETA } from '../../nucleo/dados/etiqueta.js';
import { PECAS } from '../../nucleo/dados/itens.js';
import { iconeNaCor } from './arte/icones.js';

// `j` é a janela, que guarda em `etiquetando` se a folha está aberta
export const botaoDaEtiqueta = (j, p) =>
  PECAS[p.tipo].etiqueta && !p.vila &&
  el('button.fazer', { 'data-foco': 'etiqueta', 'data-teste': 'etiqueta', onclick: () => j.etiquetar(true) }, 'Nome e cor');

// a cor vale ao tocar; o nome, ao sair do campo ou no Pronto. Os botões das cores ficam em `j.cores`, para `marcarCor` não redesenhar o campo de quem escreve
export function folhaDaEtiqueta(j, p) {
  const { mandar } = j.p;
  const que = PECAS[p.tipo].nome.toLowerCase();
  const campo = el('input.recado', {
    value: p.nome ?? '', maxLength: ETIQUETA.letras, autocomplete: 'off', placeholder: 'Sem nome', ariaLabel: `Nome do ${que}`, 'data-rotulo': `Nome do ${que}`,
    'data-foco': 'nome-peca', 'data-foco-inicial': 'true', 'data-teste': 'nome-peca',
  });
  let era = p.nome ?? '';
  // sair do campo já guarda: no celular e no controle se toca numa cor logo depois de escrever
  const guardar = () => {
    const nome = campo.value.trim();
    if (nome !== era) mandar({ t: 'etiquetar', id: p.id, nome: (era = nome) });
  };
  campo.addEventListener('change', guardar);
  campo.addEventListener('pronto', guardar); // o do teclado na tela
  const pronto = (e) => {
    e.preventDefault();
    campo.blur();
    guardar();
    j.etiquetar(false);
  };
  j.cores = [[null, { nome: 'Normal' }], ...Object.entries(ETIQUETA.cores)].map(([cor, { nome }]) => {
    const b = el(
      'button.opcao.tinta',
      { 'data-foco': `cor:${cor ?? 'normal'}`, 'data-teste': `cor-${cor ?? 'normal'}`, onclick: () => mandar({ t: 'etiquetar', id: p.id, cor }) },
      el('span.s', {}, el('img.ic', { src: iconeNaCor(p.tipo, cor), alt: '', draggable: false })),
      el('span.nome', {}, nome),
    );
    return [cor, b];
  });
  marcarCor(j, p);
  return [
    el('form.linha.escreve', { onsubmit: pronto }, campo, el('button.fazer', { type: 'submit', 'data-foco': 'nome-pronto', 'data-teste': 'nome-pronto' }, 'Pronto')),
    el('p.faltam', {}, 'O nome aparece em cima dele para quem chega perto. Apague para ficar sem nome.'),
    el('h3', {}, 'Cor'),
    el('.fila.tintas', {}, j.cores.map(([, b]) => b)),
  ];
}
export function marcarCor(j, p) {
  for (const [cor, b] of j.cores ?? []) {
    const e = String(cor === (p.cor ?? null));
    if (b.getAttribute('aria-pressed') !== e) b.setAttribute('aria-pressed', e);
  }
}
