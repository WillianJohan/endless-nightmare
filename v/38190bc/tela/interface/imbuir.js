// O miolo da janela da bancada de imbuir: a arma e, ao lado, uma de duas abas: o nível dela (./nivelDaArma.js) ou o fragmento. Embaixo, o que
// ela vai ganhar antes de confirmar. `escolha` é { arma: o campo ('mao', 'esquerda'...) ou o espaço da bolsa, aba, encanto, atributo }, guardada na janela aberta.
import { corDe, el, espaco, imagem } from './base.js';
import { ITENS } from '../../nucleo/dados/itens.js';
import { CAMPOS } from '../../nucleo/dados/regras.js';
import { noEspaco } from '../../nucleo/maos.js';
import { ENCANTOS } from '../../nucleo/dados/encantos.js';
import { encantoDe, imbuivel } from '../../nucleo/encantos.js';
import { gasta, nivelDe } from '../../nucleo/armas.js';
import { ladoDoNivel, materialDaArma } from './nivelDaArma.js';
import { contar } from '../../nucleo/bolsa.js';
import { bausPerto, tudoDe } from '../../nucleo/comandos.js';

const ONDE = { mao: 'na mão direita', esquerda: 'na mão esquerda', machado: 'no campo do machado', picareta: 'no campo da picareta' };
const quantos = (terreno, eu) => {
  const tudo = tudoDe(eu, bausPerto(terreno, eu)).filter(Boolean);
  return Object.entries(ENCANTOS).map(([e, d]) => [e, contar(tudo, d.fragmento)]);
};
export const armasDe = (eu) =>
  [...CAMPOS.map((l) => [l, eu[l]]), ...eu.bolsa.map((e, k) => [k, e])].filter(([, e]) => imbuivel(e));

// tudo o que redesenha esta janela sem mudar a pessoa
export const chaveDeImbuir = (escolha, terreno, eu) =>
  [escolha.aba, escolha.arma, escolha.encanto, escolha.atributo, quantos(terreno, eu).map(([, n]) => n), materialDaArma(terreno, eu, noEspaco(eu, escolha.arma))].join('|');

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
  const noNivel = escolha.aba === 'nivel';
  const aba = (nome, rotulo) =>
    el(`button.aba-da-arma${escolha.aba === nome ? '.on' : ''}`, { 'data-foco': `aba-da-arma:${nome}`, 'data-teste': `aba-${nome}`, ariaPressed: String(escolha.aba === nome), onclick: () => (escolha.aba = nome) }, rotulo);
  const abas = el('.abas-da-arma', {}, aba('nivel', 'Nível'), aba('fragmento', 'Fragmento'));
  const sub = (k, e) => (gasta(e) ? 'gasta' : noNivel ? `nível ${nivelDe(e)}` : (encantoDe(e)?.nome ?? ONDE[k]));
  const manda = (t, mais) => p.mandar({ t, id: peca.id, k: escolha.arma, i: arma.i, ...mais });
  const partes = [
    el('div', {}, el('h3', {}, 'Arma'),
      armas.length
        ? el('.fila', {}, armas.map(([k, e]) =>
            opcao(`arma:${k}`, k === escolha.arma, () => (escolha.arma = k), e, ITENS[e.i].nome, sub(k, e))))
        : el('p', {}, 'Traga uma arma: espada, adaga, machado, lança ou arco.')),
  ];
  if (noNivel) {
    const { lado, barra } = ladoDoNivel(p, escolha, arma, terreno, eu, manda);
    return [...partes, el('div', {}, abas, ...lado), el('.vaiganhar', { 'data-teste': 'vai-subir' }, ...barra)];
  }
  partes.push(
    el('div', {}, abas,
      tem.length
        ? el('.fila', {}, tem.map(([e, n]) =>
            opcao(`fragmento:${e}`, e === escolha.encanto, () => (escolha.encanto = e), { i: ENCANTOS[e].fragmento, n }, ENCANTOS[e].nome)))
        : el('p', {}, 'Nenhum. Os monstros da noite largam, se você lutar com eles.')),
  );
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
          onclick: () => (pode ? manda('imbuir', { e: escolha.encanto }) : p.som('nega')),
        },
        'Imbuir',
      ),
    ),
  );
  return partes;
}
