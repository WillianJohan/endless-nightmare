// Na conversa com quem mora na sua cidade: encomendar roupa e mochila ao artesão, buscar a que ficou pronta, e vestir o morador com o que
// está na bolsa. A conta do material é a mesma de fabricar: a bolsa e todos os baús e armazéns da cidade.
import { el, espaco, imagem, nomeDe } from '../base.js';
import { ITENS } from '../../../nucleo/dados/itens.js';
import { TRAJES } from '../../../nucleo/dados/itens/trajes.js';
import { DE_VESTIR } from '../../../nucleo/dados/skins.js';
import { ENCOMENDA } from '../../../nucleo/dados/trabalhos.js';
import { contar, novo } from '../../../nucleo/bolsa.js';
import { bausPerto, tudoDe } from '../../../nucleo/comandos.js';
import { encomendavel, tempoDaPeca } from '../../../nucleo/cidade/encomendas.js';
import { lugarDe } from '../../../nucleo/cidade/vestir.js';
import { registrarAcao } from '../acoesDaConversa.js';
import { pessoaDaCidade } from '../cidadeTextos.js';
import { retratoBoneco } from '../arte/boneco.js';

const pessoa = ({ v, o }) => {
  const g = o.mora ? pessoaDaCidade(v, o.id) : null;
  return g?.pede ? null : g;
};
const PECAS_DELE = Object.keys(TRAJES).filter(encomendavel);
const MATERIAIS = [...new Set(PECAS_DELE.flatMap((i) => Object.keys(ITENS[i].receita)))];
const PARADA = { semOficina: 'falta a oficina', semMao: 'o artesão não está na bancada' };
// quanto há de cada material, na bolsa e nos baús
function temos({ v, eu }) {
  const tudo = tudoDe(eu, bausPerto(v.terreno, eu));
  return Object.fromEntries(MATERIAIS.map((i) => [i, contar(tudo, i)]));
}
const da = (i, ha) => Object.entries(ITENS[i].receita).every(([k, n]) => ha[k] >= n);
const minhas = ({ v, eu }) => v.cidade.encomendas.filter((e) => e.por === eu.id);

function pedida(c, e) {
  const quanto = e.pronta ? 'pronta' : e.para ? `parada: ${PARADA[e.para]}` : e.falta > 0 ? `uns ${e.falta} s` : 'quase pronta';
  return el(
    '.encomenda',
    { 'data-teste': 'encomenda' },
    imagem(e.i),
    el('span', {}, nomeDe(e.i), el('small', {}, quanto)),
    e.pronta
      ? el('button.fazer', { 'data-foco': `buscar:${e.id}`, 'data-teste': 'buscar', onclick: c.manda({ t: 'buscar', e: e.id }) }, 'Pegar')
      : el('button.fazer', { 'data-foco': `desistir:${e.id}`, 'data-teste': 'desistir', onclick: c.manda({ t: 'desistir', e: e.id }) }, 'Desistir'),
  );
}
function catalogo(c) {
  const { estado, p, manda } = c;
  const ha = temos(c);
  const i = (estado.peca ??= PECAS_DELE.find((k) => da(k, ha)) ?? PECAS_DELE[0]);
  const { receita, diz } = ITENS[i];
  const falta = Object.entries(receita).filter(([k, n]) => ha[k] < n);
  const cheia = minhas(c).length >= ENCOMENDA.porPessoa;
  const porque = falta.length ? `Falta ${falta.map(([k]) => nomeDe(k).toLowerCase()).join(' e ')}.` : cheia ? 'Busque antes o que você já pediu.' : '';
  const tempo = Math.ceil((tempoDaPeca(i) * 100) / (pessoa(c).rende || 100) / 5) * 5;
  return el(
    '.vitrine-dele',
    {},
    el(
      '.fila.catalogo',
      {},
      PECAS_DELE.map((k) =>
        espaco(novo(k), {
          classe: `${k === i ? '.on' : ''}${da(k, ha) ? '' : '.nao'}`,
          props: { 'data-foco': `peca:${k}`, 'data-teste': `peca-${k}`, ariaPressed: String(k === i), onclick: () => void (estado.peca = k) },
        }),
      ),
    ),
    el(
      'div',
      {},
      el('p', { 'data-teste': 'peca-diz' }, el('b', {}, `${ITENS[i].nome}. `), diz),
      el('.materiais', { 'data-teste': 'materiais' }, Object.entries(receita).map(([k, n]) => el(`span${ha[k] < n ? '.falta' : ''}`, {}, imagem(k), `${nomeDe(k)} ${ha[k]}/${n}`))),
      el(
        '.saidas',
        {},
        el(`button.fazer${porque ? '.nao' : ''}`, { 'data-foco': 'pedir', 'data-teste': 'pedir', onclick: porque ? () => p.aviso(porque) : manda({ t: 'encomendar', i }) }, imagem(i), 'Pedir esta'),
      ),
      el('small', {}, porque || `Leva uns ${tempo} segundos. O material sai da bolsa, dos baús e dos armazéns da cidade.`),
    ),
  );
}

registrarAcao({
  nome: 'encomenda',
  ordem: 8,
  quando: (c) => { const g = pessoa(c); return !!g && (g.trabalho ?? g.lida) === 'artesao'; },
  chave: (c) => `${c.estado.peca}|${JSON.stringify(minhas(c))}|${pessoa(c).rende}|${c.estado.painel === 'encomenda' ? Object.values(temos(c)) : ''}`,
  desenhar: (c) =>
    (c.estado.painel === 'encomenda' || minhas(c).length > 0) &&
    el('.cobranca.ferraria', { 'data-teste': 'artesao' }, el('h3', {}, 'Encomendas'), minhas(c).map((e) => pedida(c, e)), c.estado.painel === 'encomenda' && catalogo(c)),
  botao: () => ({ icone: 'bancada', nome: 'Encomendar', foco: 'encomendar', teste: 'encomendar', painel: true }),
});

const daBolsa = (eu) => eu.bolsa.map((e, k) => [k, e]).filter(([, e]) => e && lugarDe(e.i));
registrarAcao({
  nome: 'vestir',
  ordem: 37,
  quando: (c) => !!pessoa(c),
  chave: (c) => `${pessoa(c).skin}|${JSON.stringify(pessoa(c).veste ?? '')}`,
  desenhar(c) {
    if (c.estado.painel !== 'vestir') return null;
    const { eu, manda } = c;
    const g = pessoa(c);
    const usa = DE_VESTIR.filter((l) => g.veste?.[l]);
    const coisas = daBolsa(eu);
    return el(
      '.cobranca.provador',
      { 'data-teste': 'provador' },
      el('img.de-corpo', { src: retratoBoneco(g.skin, 192), alt: '' }),
      el(
        'div',
        {},
        el('h3', {}, 'Da sua bolsa'),
        coisas.length
          ? el('.fila', {}, coisas.map(([k, e]) => espaco(e, { props: { 'data-foco': `vestir:${k}`, 'data-teste': 'dar-roupa', ariaLabel: `Dar ${nomeDe(e.i)}`, onclick: manda({ t: 'vestirMorador', k, i: e.i }) } })))
          : el('p.sem-nada', {}, 'Nenhuma roupa nem mochila.'),
        usa.length > 0 && el('h3', {}, 'Pedir de volta'),
        usa.length > 0 && el('.fila', {}, usa.map((l) => espaco(novo(g.veste[l]), { props: { 'data-foco': `despir:${l}`, 'data-teste': 'despir', ariaLabel: `Pedir de volta ${nomeDe(g.veste[l])}`, onclick: manda({ t: 'despirMorador', l }) } }))),
        el('small', {}, 'Armadura protege quem trabalha de soldado. O resto é só aparência.'),
      ),
    );
  },
  botao: () => ({ icone: 'colete', nome: 'Dar roupa', foco: 'vestir', teste: 'vestir', painel: true }),
});
