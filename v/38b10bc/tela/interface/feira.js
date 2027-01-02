// O que aparece na janela de conversa quando se negocia numa banca da vila de duendes. Quem manda é `eu.feira`, que o núcleo monta
// (nucleo/comandos/feira.js) e vale igual para o dono do mundo e para a visita.
import { el, imagemDaTroca } from './base.js';
import { nomeCom } from './textos.js';
import { faltaFio, quantoTem } from './trocas.js';
import { diaDe } from '../../nucleo/dados/regras.js';
import { FEIRA } from '../../nucleo/dados/aldeias.js';
import { distPeca } from '../../nucleo/terreno.js';

const LONGE = 2; // o mesmo alcance que o núcleo aceita
const ESPERA = 3000; // ms sem resposta até desistir de abrir
const DE_NOVO = 2000; // ms entre um pedido do estoque do dia novo e outro
const GRUPOS = [['venda', 'À venda'], ['troca', 'Trocas'], ['compra', 'Compram de você']];

const coisaDe = (c) => (c.fio ? ['fio', c.fio] : [c.i, c.n]);
const falta = (p, i, n) => p.aviso(i === 'fio' ? faltaFio(p.eu, n) : `Falta ${nomeCom(i, n).toLowerCase()}: você tem ${quantoTem(p.eu, i)} de ${n}.`);

// as partes a mostrar, ou null se nada mudou ou a janela fechou. `c` é a Conversa
export function partesDaFeira(c, v) {
  const { eu } = v;
  const { p } = c;
  const id = c.aberta;
  const peca = v.terreno.peca(id);
  const agora = performance.now();
  if (!peca || eu.morto || distPeca(peca, eu.x, eu.z) > LONGE) return c.fechar(), null;
  const { feira } = eu;
  if (feira?.id !== id) {
    if (agora - c.pediu > ESPERA) c.fechar();
    return null;
  }
  // virou o dia com a janela aberta: o estoque é outro
  if (feira.dia !== diaDe(v.tempo) && agora - c.pediu > DE_NOVO) {
    c.pediu = agora;
    p.mandar({ t: 'verBanca', id });
  }
  c.raiz.hidden = false;
  const chave = `${eu.v}|${p.controles.modo}`;
  if (c.visto === chave) return null;
  c.visto = chave;
  const [grupo, n] = feira.fala;
  c.banqueiro(`Banca de ${feira.tema}`, FEIRA.falas[grupo][n]);
  if (feira.deve) return [pazes(p, id, eu)];
  const lista = (titulo, ofertas) =>
    ofertas.length > 0 && el('div', {}, el('h3', {}, titulo), el('.trocas', {}, ofertas.map((o) => oferta(p, id, eu, o))));
  return [
    lista('Isto era seu!', feira.ofertas.filter((o) => o.roubo)),
    ...GRUPOS.map(([tipo, titulo]) => lista(titulo, feira.ofertas.filter((o) => o.tipo === tipo && !o.roubo))),
  ].filter(Boolean);
}

function oferta(p, id, eu, o) {
  const [da, quanto] = coisaDe(o.paga);
  const [leva, vem] = coisaDe(o.recebe);
  const tem = quantoTem(eu, da);
  const lado = (i, n) => el('span.lado-troca', {}, imagemDaTroca(i), el('span', {}, el('b', {}, n), ` ${nomeCom(i, n)}`));
  return el(
    `button.troca${o.roubo ? '.sua' : ''}${o.resta && tem >= quanto ? '' : '.nao'}`,
    {
      'data-foco': `oferta:${o.id}`,
      'data-teste': o.roubo ? 'recomprar' : `oferta-${o.tipo}`,
      ariaLabel: `Dar ${quanto} ${nomeCom(da, quanto)} e receber ${vem} ${nomeCom(leva, vem)}`,
      onclick: () => {
        if (!o.resta) p.aviso('Acabou por hoje. Amanhã tem mais.');
        else if (quantoTem(p.eu, da) < quanto) falta(p, da, quanto);
        else p.mandar({ t: 'negociarBanca', id, o: o.id });
      },
    },
    lado(da, quanto),
    el('i.vira', { ariaLabel: 'por' }),
    lado(leva, vem),
    el('small', {}, `você tem ${tem} · ${o.roubo ? 'roubaram de você, e só há este' : o.resta ? `restam ${o.resta} hoje` : 'acabou por hoje'}`),
  );
}

function pazes(p, id, eu) {
  return el(
    '.cobranca',
    { 'data-teste': 'pazes' },
    el('h3', {}, 'Fazer as pazes'),
    el(
      '.saidas',
      {},
      FEIRA.pazes.map((preco) => {
        const [i, n] = coisaDe(preco);
        const tem = quantoTem(eu, i) >= n;
        return el(
          `button.fazer${tem ? '' : '.nao'}`,
          { 'data-foco': `pazes:${i}`, 'data-teste': `pazes-${i}`, onclick: () => (quantoTem(p.eu, i) >= n ? p.mandar({ t: 'pagarPazes', id, com: i }) : falta(p, i, n)) },
          imagemDaTroca(i), `Dar ${n} ${nomeCom(i, n)}`,
        );
      }),
    ),
    el('small', {}, 'Escolha um. Depois disso ninguém mexe na sua bolsa aqui dentro, e as bancas voltam a negociar.'),
  );
}
