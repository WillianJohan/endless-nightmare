// O miolo da janela da bancada de imbuir: a arma, o fragmento e o que a arma vai ganhar antes de confirmar.
// `escolha` é { arma: 'mao' ou o espaço da bolsa, encanto }, guardada na janela enquanto ela está aberta.
import { corDe, el, espaco, imagem } from './base.js';
import { ITENS } from '../../nucleo/dados/itens.js';
import { ENCANTOS } from '../../nucleo/dados/encantos.js';
import { encantoDe, imbuivel } from '../../nucleo/encantos.js';
import { contar } from '../../nucleo/bolsa.js';
import { bausPerto, tudoDe } from '../../nucleo/comandos.js';

const quantos = (terreno, eu) => {
  const tudo = tudoDe(eu, bausPerto(terreno, eu)).filter(Boolean);
  return Object.entries(ENCANTOS).map(([e, d]) => [e, contar(tudo, d.fragmento)]);
};
export const fragmentosPerto = (terreno, eu) => quantos(terreno, eu).map(([, n]) => n).join();
export const armasDe = (eu) =>
  [['mao', eu.mao], ...eu.bolsa.map((e, k) => [k, e])].filter(([, e]) => imbuivel(e));

export function ladoDeImbuir(p, escolha, peca, terreno, eu) {
  const armas = armasDe(eu);
  if (!armas.some(([k]) => k === escolha.arma)) escolha.arma = armas[0]?.[0] ?? null;
  const tem = quantos(terreno, eu).filter(([, n]) => n > 0);
  if (!tem.some(([e]) => e === escolha.encanto)) escolha.encanto = null;
  const arma = armas.find(([k]) => k === escolha.arma)?.[1];
  const d = ENCANTOS[escolha.encanto];
  const antes = encantoDe(arma);
  const opcao = (foco, on, faz, item, nome, sub) =>
    el(
      `.opcao${on ? '.on' : ''}`,
      {},
      espaco(item, { props: { 'data-foco': foco, 'data-teste': foco.split(':')[0], ariaPressed: String(on), onclick: faz } }),
      el('span.nome', {}, nome),
      sub && el('small', {}, sub),
    );
  const partes = [
    el('div', {}, el('h3', {}, 'Arma'),
      armas.length
        ? el('.fila', {}, armas.map(([k, e]) =>
            opcao(`arma:${k}`, k === escolha.arma, () => (escolha.arma = k), e, ITENS[e.i].nome, encantoDe(e)?.nome ?? (k === 'mao' && 'na mão'))))
        : el('p', {}, 'Traga uma arma: espada, adaga, machado, lança ou arco.')),
    el('div', {}, el('h3', {}, 'Fragmento'),
      tem.length
        ? el('.fila', {}, tem.map(([e, n]) =>
            opcao(`fragmento:${e}`, e === escolha.encanto, () => (escolha.encanto = e), { i: ENCANTOS[e].fragmento, n }, ENCANTOS[e].nome)))
        : el('p', {}, 'Nenhum. Os monstros da noite largam, se você lutar com eles.')),
  ];
  const igual = d && arma?.e === escolha.encanto;
  const pode = !!(arma && d && !igual);
  partes.push(
    el(
      '.vaiganhar',
      { 'data-teste': 'vai-ganhar', style: { '--cor': d ? corDe(d) : 'var(--ponto)' } },
      d && imagem(d.fragmento),
      el(
        'p',
        {},
        !arma || !d
          ? 'Escolha a arma e o fragmento para ver o que ela ganha.'
          : [el('b', {}, `${ITENS[arma.i].nome} · ${d.nome}: `), d.diz, igual ? el('small', {}, 'Ela já tem este.') : antes && el('small', {}, `Apaga ${antes.nome}.`)],
      ),
      el(
        `button.fazer${pode ? '' : '.nao'}`,
        {
          'data-foco': 'imbuir',
          'data-teste': 'imbuir',
          ariaDisabled: String(!pode),
          onclick: () => (pode ? p.mandar({ t: 'imbuir', id: peca.id, k: escolha.arma, i: arma.i, e: escolha.encanto }) : p.som('nega')),
        },
        'Imbuir',
      ),
    ),
  );
  return partes;
}
