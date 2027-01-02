// O que se faz com quem tem ofício na cidade, dentro da janela da conversa: a ferraria e a cama da taverna. Preços e regras são os do
// núcleo (../../nucleo/vilas/oficios.js). `escolha` ({ k, i }) é a coisa escolhida para o ferreiro, guardada na conversa aberta.
import { el, espaco, imagemDaTroca, nomeDe } from './base.js';
import { nomeCom } from './textos.js';
import { faltaFio } from './trocas.js';
import { ITENS } from '../../nucleo/dados/itens.js';
import { OFICIOS } from '../../nucleo/dados/vilas/oficios.js';
import { ehQuerido, ehTemido, precoComFama } from '../../nucleo/fama.js';
import { contar } from '../../nucleo/bolsa.js';
import { PRECO_DO_QUARTO, paraOFerreiro, podeCom, precoDaMelhora, precoDoConserto, proximaDe, temQuarto } from '../../nucleo/vilas/oficios.js';

const falta = (eu, itens) =>
  Object.entries(itens).filter(([i, n]) => contar(eu.bolsa, i) < n).map(([i]) => nomeDe(i).toLowerCase()).join(' e ');

// um botão por jeito de pagar
function pagamentos(p, eu, preco, nome, manda) {
  const botao = (com, icones, rotulo) => {
    const pode = podeCom(eu, preco, com);
    return el(
      `button.fazer${pode ? '' : '.nao'}`,
      {
        'data-foco': `${nome}:${com}`,
        'data-teste': `${nome}-${com}`,
        ariaDisabled: String(!pode),
        onclick: () => (pode ? manda(com) : p.aviso(com === 'fio' ? faltaFio(eu, preco.fio) : `Falta ${falta(eu, preco.ou[com])}.`)),
      },
      ...icones.map(imagemDaTroca),
      `Dar ${rotulo}`,
    );
  };
  return el(
    '.saidas',
    {},
    botao('fio', ['fio'], `${preco.fio} m de fio`),
    ...preco.ou.map((itens, k) => botao(k, Object.keys(itens), Object.entries(itens).map(([i, n]) => `${n} ${nomeCom(i, n).toLowerCase()}`).join(', '))),
  );
}

function ferraria(p, o, eu, escolha) {
  const coisas = paraOFerreiro(eu);
  const caixa = (...filhos) => el('.cobranca.ferraria', { 'data-teste': 'ferraria' }, el('h3', {}, 'Ferraria'), ...filhos);
  if (!coisas.length) return caixa(el('p', {}, 'Traga uma arma, ou algo gasto para consertar.'));
  // a arma melhorada continua escolhida: o lugar é o mesmo
  const [k, e] = coisas.find(([q]) => q === escolha.k) ?? coisas[0];
  escolha.k = k;
  const manda = (t) => (com) => p.mandar({ t, id: o.id, k, i: e.i, com });
  const conserto = precoComFama(eu, precoDoConserto(e));
  const melhora = precoComFama(eu, precoDaMelhora(e));
  const nova = proximaDe(e);
  return caixa(
    el(
      '.fila',
      {},
      coisas.map(([q, c]) =>
        espaco(c, {
          classe: q === k ? '.on' : '',
          props: { 'data-foco': `ferro:${q}`, 'data-teste': 'ferro', ariaPressed: String(q === k), onclick: () => (escolha.k = q) },
        }),
      ),
    ),
    conserto && el('p', {}, el('b', {}, 'Consertar: '), `${nomeDe(e.i)} fica como nova.`),
    conserto && pagamentos(p, eu, conserto, 'reparar', manda('reparar')),
    melhora && el('p', {}, el('b', {}, 'Melhorar: '), `vira ${nomeDe(nova)}, de ${ITENS[e.i].mao.dano} para ${ITENS[nova].mao.dano} de dano${e.e || e.nv ? ', com tudo o que ela já ganhou' : ''}.`),
    melhora && pagamentos(p, eu, melhora, 'melhorar', manda('melhorar')),
  );
}

function taverna(p, o, eu, tempo) {
  const pago = temQuarto(eu, o.daVila, tempo);
  return el(
    '.cobranca',
    { 'data-teste': 'quarto' },
    el('h3', {}, 'Cama para a noite'),
    !pago && !ehTemido(eu) && (ehQuerido(eu)
      ? el('button.fazer', { 'data-foco': 'hospedar:fio', 'data-teste': 'hospedar-fio', onclick: () => p.mandar({ t: 'hospedar', id: o.id, com: 'fio' }) }, 'Aceitar a cama, de graça')
      : pagamentos(p, eu, precoComFama(eu, PRECO_DO_QUARTO), 'hospedar', (com) => p.mandar({ t: 'hospedar', id: o.id, com }))),
    el('small', {}, !pago && ehTemido(eu) ? 'Com a sua fama, esta taverna não dá cama a você.' : !pago && ehQuerido(eu) ? 'Presente da casa. Vale até amanhecer, em qualquer cama da taverna.' : pago ? 'Está paga até amanhecer. Escolha qualquer cama da taverna.' : 'Escolha um. Vale até amanhecer, em qualquer cama da taverna.'),
  );
}

export const alugaCama = (o) => !!o.atende && o.oficio !== 'ferreiro' && !!OFICIOS[o.oficio]?.fora;

// `o` é o retrato de quem atende. Devolve o que pôr na janela, ou nada se o ofício é só de troca
export function servicoDe(p, o, eu, tempo, escolha) {
  const { fora } = OFICIOS[o.oficio];
  if (!fora) return null;
  if (!o.atende) return el('p', { 'data-teste': 'fora' }, fora);
  return o.oficio === 'ferreiro' ? ferraria(p, o, eu, escolha) : taverna(p, o, eu, tempo);
}
