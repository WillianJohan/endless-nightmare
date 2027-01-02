// A folha Defesa da aba Cidade: o ataque que vem, ou que está acontecendo, com o que dá para responder de longe; quem defende a cidade, o
// quartel, as vitórias e quem já morou aqui. Lê `v.cidade.ataque`, `soldados`, `vitorias` e `memoria` (nucleo/cidade/resumo.js).
import { el, imagem } from './base.js';
import { ATAQUE as A, SOLDADO as S } from '../../nucleo/dados/ataque.js';
import { diaDe } from '../../nucleo/dados/regras.js';
import { botao, lista, recado, rosto } from './cidade.js';
import { dias, minutos, nomeDoBando, ondeFica } from './cidadeTextos.js';
import { nomeDaTroca, quantoTem } from './trocas.js';

const quantosDias = (n) => (n <= 0 ? 'hoje' : n === 1 ? 'amanhã' : `em ${dias(n)}`);
function oAtaque(p, v, c) {
  const a = c.ataque;
  if (!a) return [recado('Ninguém à vista', `Bandido só ataca cidade com ${A.moradores} moradores ou mais, com alguém de vocês por perto, e avisa um dia antes.`, '', { 'data-teste': 'sem-ataque', tabIndex: 0, 'data-foco': 'sem-ataque', 'data-foco-inicial': 'true' })];
  const quem = nomeDoBando(a.quem);
  if (a.fase === 'espera') return [recado(`${quem} vêm ${quantosDias(diaDe(a.em) - diaDe(v.tempo))}`, 'Feche a cerca, dê armas aos soldados e esteja aqui. Se ninguém de vocês estiver na cidade, eles deixam para outro dia.', '.ruim', { 'data-teste': 'ataque-marcado', tabIndex: 0, 'data-foco': 'ataque-marcado', 'data-foco-inicial': 'true' })];
  const onde = a.para ? ` Param ${ondeFica(v.eu, { x: a.para[0], z: a.para[1] })}.` : '';
  const DIZ = {
    sino: ['O sino tocou', `${quem} chegam em ${minutos(a.em - v.tempo)}.${onde}`],
    vem: ['Eles chegaram', `São ${a.n}.${onde}`],
    cobra: ['O chefe quer uma resposta', `Ele espera mais ${minutos(a.ate - v.tempo)}. Cara a cara, também dá para blefar.`],
    briga: ['Estão atacando!', `Ainda há ${a.n}. Derrube o chefe, ou metade deles, e os outros correm.`],
    foge: ['Estão indo embora', a.como === 'pagou' || a.como === 'blefou' ? 'Deixe que vão.' : 'Quem for derrubado larga o que levava.'],
  };
  const tributo = (com, icone, texto, tem) => el(`button.fazer${tem ? '' : '.nao'}`, { 'data-foco': `tributo:${com}`, 'data-teste': `tributo-${com}`, onclick: () => (tem ? p.mandar({ t: 'tributo', com }) : p.aviso('Você não tem esse nível.')) }, icone && imagem(icone), texto);
  const chamou = !!a.armas;
  return [
    recado(...DIZ[a.fase], '.ruim', { 'data-teste': 'ataque', tabIndex: 0, 'data-foco': 'ataque', 'data-foco-inicial': 'true' }),
    a.fase === 'cobra' && a.pede &&
      el(
        '.saidas',
        {},
        tributo('nivel', 'nivel', `Dar ${a.pede.nivel} ${nomeDaTroca('nivel', a.pede.nivel)}`, quantoTem(v.eu, 'nivel') >= a.pede.nivel),
        a.pede.item && tributo('item', a.pede.item[0], `Dar ${a.pede.item[1]} ${nomeDaTroca(...a.pede.item)} da cidade`, true),
        tributo('brigar', null, 'Brigar', true),
      ),
    a.fase === 'cobra' && el('p.faltam', {}, `Quem paga vê o bando voltar uns ${A.pagou} dias mais cedo.`),
    a.fase !== 'foge' && botao(chamou ? 'Todos em armas' : 'Todos às armas', 'armas', () => !chamou && p.mandar({ t: 'armas' }), chamou ? '.nao' : ''),
    a.fase !== 'foge' && el('p.faltam', {}, `Quem tem arma ou ferramenta sai para lutar, menos os medrosos. Cada um perde ${A.armas} de humor.`),
  ];
}
export function defesa(p, v, c, folhas) {
  const [prontos, todos, cabem] = c.soldados;
  const luta = c.gente.filter((g) => (g.trabalho ?? g.lida) === 'soldado');
  const quarteis = c.casas.filter((o) => o.quartel).length;
  const estado = (g) => (g.chao ? 'caiu!' : g.cai ? 'de cama' : g.contrato ? `fica mais ${dias(Math.max(1, diaDe(g.contrato) - diaDe(v.tempo)))}` : 'pronto');
  return {
    esq: [...folhas, lista(...oAtaque(p, v, c))],
    dir: [
      el('h1', {}, 'Quem defende'),
      lista(
        el('.par-cidade', { 'data-teste': 'soldados' }, el('b', {}, 'Soldados'), el('span', {}, `${todos} de ${cabem}${prontos < todos ? `, ${prontos} de pé` : ''}`), el('b', {}, 'Quartéis'), el('span', {}, String(quarteis)), el('b', {}, 'Vitórias'), el('span', {}, String(c.vitorias))),
        luta.map((g) => el('button.alguem', { 'data-foco': `soldado:${g.id}`, 'data-teste': 'soldado', onclick: () => p.abrirCidade('gente', { gente: g.id }) }, rosto(g), el('b', {}, g.nome), el('small', {}, estado(g)))),
        !luta.length && el('p.faltam', {}, 'Escolha alguém na folha Gente, com o trabalho de soldado. Ele precisa de uma arma.'),
        el('p.faltam', {}, `Sem quartel cabem ${S.livres} soldados. Construa um armazém de quartel, e a casa de ${S.camas} camas mais perto dele vira um: cabem mais ${S.porQuartel}, e quem dorme lá aprende em metade do tempo.`),
        el('p.faltam', {}, 'Um guerreiro da estrada também luta por uns dias, se você o contratar.'),
        c.memoria.length > 0 && el('h3', {}, 'Quem já morou aqui'),
        c.memoria.length > 0 && el('p', { 'data-teste': 'memoria' }, [...c.memoria].reverse().map((o) => `${o.nome}, ${o.como === 'morreu' ? 'morreu' : 'foi embora'} no dia ${o.dia}`).join('; '), '.'),
      ),
    ],
  };
}
