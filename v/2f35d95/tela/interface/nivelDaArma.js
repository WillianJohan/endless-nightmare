// A aba Nível da bancada de imbuir: o que a arma já tem, a subida, a escolha de 1 de 3 atributos e o conserto. Os preços e as regras são
// de ../../nucleo/armas.js. `escolha` é a da janela (./imbuir.js); dela, aqui se usa `arma` (o lugar) e `atributo` (o que está marcado).
import { faltaFio } from './trocas.js';
import { HABILIDADES, NIVEL_DO_SEGUNDO, SEGUNDAS } from '../../nucleo/dados/habilidades.js';
import { corDe, el, imagem } from './base.js';
import { custo } from './oficina.js';
import { ITENS } from '../../nucleo/dados/itens.js';
import { ATRIBUTOS, DEGRAUS, NIVEL_MAX } from '../../nucleo/dados/atributos.js';
import { abriuSegundo, escolhendo, gasta, nivelDe, precoDeSubir, precoDoReparo } from '../../nucleo/armas.js';
import { contar, temTudo } from '../../nucleo/bolsa.js';
import { podePagar } from '../../nucleo/nivel.js';
import { bausPerto, tudoDe } from '../../nucleo/comandos.js';

const tudoPerto = (terreno, eu) => tudoDe(eu, bausPerto(terreno, eu)).filter(Boolean);
// o que muda os botões sem mudar a pessoa: o material nos baús em volta
export const materialDaArma = (terreno, eu, arma) => {
  const tem = tudoPerto(terreno, eu);
  return [...DEGRAUS.flatMap((d) => Object.keys(d.itens)), ...Object.keys(precoDoReparo(arma) ?? {})].map((i) => contar(tem, i)).join();
};
// as frases do que ela tem, para esta janela e para a ficha do livro
export const linhasDaArma = (e) =>
  (e.at ?? []).map((a) => el('li', { 'data-teste': 'tem-atributo', style: { '--cor': corDe(ATRIBUTOS[a]) } }, ATRIBUTOS[a].diz));

// os dois especiais da arma, para escolher o que fica no botão; nada antes do nível 3. `troca(q)` faz o pedido
export function escolhaDoEspecial(arma, troca) {
  if (!abriuSegundo(arma)) return null;
  const { estilo } = ITENS[arma.i].mao;
  const agora = arma.es ?? 1;
  return el('.opcoes.dois-especiais', { 'data-teste': 'dois-especiais' }, [HABILIDADES, SEGUNDAS].map((l, k) => {
    const on = agora === k + 1;
    return el(
      `button.atributo${on ? '.on' : ''}`,
      { 'data-foco': `especial:${k + 1}`, 'data-teste': `especial-${k + 1}`, ariaPressed: String(on), style: { '--cor': '#ffd36b' }, onclick: () => on || troca(k + 1) },
      imagem(`especial${k ? 2 : ''}_${estilo}`),
      el('b', {}, l[estilo].nome),
      el('small', {}, `${l[estilo].diz[0].toUpperCase()}${l[estilo].diz.slice(1)}.`),
    );
  }));
}

// `manda(t, mais)` faz o pedido para a arma escolhida
export function ladoDoNivel(p, escolha, arma, terreno, eu, manda) {
  if (!arma) return { lado: [el('p', {}, 'Traga uma arma ou uma ferramenta.')], barra: [el('p', {}, 'Aqui a arma sobe de nível e ganha atributos.')] };
  const tem = tudoPerto(terreno, eu);
  const n = nivelDe(arma);
  const { nome } = ITENS[arma.i];
  const abre = escolhendo(arma);
  if (!arma.op?.includes(escolha.atributo)) escolha.atributo = null;
  const botao = (rotulo, foco, pode, faz, falta) =>
    el(`button.fazer${pode ? '' : '.nao'}`, { 'data-foco': foco, 'data-teste': foco, ariaDisabled: String(!pode), onclick: () => (pode ? faz() : (p.som('nega'), p.aviso(falta))) }, rotulo);

  const lado = [
    el('h3', { 'data-teste': 'nivel-da-arma' }, `Nível ${n} de ${NIVEL_MAX}`),
    n > 1 && el('ul.atributos', {}, linhasDaArma(arma)),
    n === 1 && el('p', {}, 'Do nível 2 em diante, a arma gasta não some: você conserta aqui.'),
  ];
  if (abre)
    lado.push(
      el('h3', {}, 'Escolha um'),
      el('.opcoes', {}, arma.op.map((a, k) =>
        el(
          `button.atributo${a === escolha.atributo ? '.on' : ''}`,
          {
            'data-foco': `atributo:${a}`, 'data-teste': 'atributo', ...(!k && { 'data-foco-inicial': '' }), ariaPressed: String(a === escolha.atributo),
            style: { '--cor': corDe(ATRIBUTOS[a]) }, onclick: () => (escolha.atributo = a),
          },
          el('b', {}, ATRIBUTOS[a].nome),
          el('small', {}, ATRIBUTOS[a].diz),
        ))),
    );
  const outro = SEGUNDAS[ITENS[arma.i].mao.estilo];
  if (n < NIVEL_DO_SEGUNDO && outro) lado.push(el('p', { 'data-teste': 'abre-especial' }, `No nível ${NIVEL_DO_SEGUNDO} abre outro especial: ${outro.nome}.`));
  if (!abre && abriuSegundo(arma)) lado.push(el('h3', {}, 'Especial no botão'), escolhaDoEspecial(arma, (q) => manda('trocarEspecial', { q })));
  const reparo = !abre && precoDoReparo(arma);
  if (reparo)
    lado.push(
      el('.conserto', { 'data-teste': 'conserto' },
        el('p', {}, gasta(arma) ? 'Está gasta: bate fraco e sem nada do que tem.' : 'Dá para deixar como nova.'),
        ...custo(reparo, tem),
        botao('Consertar', 'consertar-arma', temTudo(tem, reparo), () => manda('consertarArma'), 'Falta material para consertar.')),
    );

  const preco = precoDeSubir(arma);
  const marcado = ATRIBUTOS[escolha.atributo];
  const barra = abre
    ? [
        el('p', {}, marcado ? [el('b', {}, `${nome} · ${marcado.nome}: `), marcado.diz] : 'Marque um dos três. Ele fica para sempre nesta arma.'),
        botao('Escolher', 'escolher-atributo', !!marcado, () => manda('escolherAtributo', { a: escolha.atributo }), 'Marque antes um dos três.'),
      ]
    : preco
      ? [
          el('p', {}, el('b', {}, `Nível ${n + 1}: `), 'aparecem 3 atributos e você fica com 1.'),
          el(`.s.custo${podePagar(eu, preco.fio) ? '.ok' : '.falta'}`, { title: 'Seu fio, em metros', ariaLabel: `Seu fio: ${eu.fio} de ${preco.fio} metros`, role: 'img' }, imagem('metros'), el('b', {}, `${Math.min(eu.fio, 9999)}/${preco.fio}`)),
          ...custo(preco.itens, tem),
          botao('Subir', 'subir-arma', podePagar(eu, preco.fio) && temTudo(tem, preco.itens), () => manda('subirArma'), podePagar(eu, preco.fio) ? 'Falta material para subir a arma.' : faltaFio(eu, preco.fio)),
        ]
      : [el('p', {}, el('b', {}, `${nome}: `), 'já está no último nível.')];
  return { lado: lado.filter(Boolean), barra };
}
