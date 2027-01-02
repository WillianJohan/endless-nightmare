// A aba Cidade do livro: Hoje (o que pede atenção, a comida, a segurança e o diário), Gente (cada morador e o que ele sente), Casas
// (nome e dono de cada uma), Armazéns (o que cada um guarda) e Defesa (./cidadeDefesa.js). Lê o retrato da cidade (`v.cidade`, nucleo/cidade/resumo.js), o mesmo para quem criou o mundo e quem visita.
import { el, imagem } from './base.js';
import { comRolagem } from './rolagem.js';
import { retratoBoneco } from './arte/boneco.js';
import { CIDADE_SUA as C } from '../../nucleo/dados/cidade.js';
import { DIA, diaDe } from '../../nucleo/dados/regras.js';
import { JEITOS, VOCACOES } from '../../nucleo/dados/jeitos.js';
import { falasDoMorador } from '../../nucleo/dados/falasDosMoradores.js';
import { TIPOS } from '../../nucleo/dados/gente.js';
import { noTerreo } from '../../nucleo/andares.js';
import { CUIDA, FESTA, METAS, NA_LISTA, PREFEITO, TRABALHOS, serveDeFerramenta } from '../../nucleo/dados/trabalhos.js';
import {
  MOTIVOS, PARTES, comoConfia, comoSegurar, confiaEm, paraSerPrefeito, conselhoDe, dias, emLinha, humorDe, comidaParada, linhaDoDiario, minutos, nomeDaCasa, nomeDoArmazem, nomeDoBando, oQueFaltaPara, ondeFalta, ondeFica, pedeFerramenta, porQueParou, trabalhoDe,
} from './cidadeTextos.js';
import { defesa } from './cidadeDefesa.js';
import { ITENS } from '../../nucleo/dados/itens.js';

const FOLHAS = [['hoje', 'Hoje'], ['gente', 'Gente'], ['casas', 'Casas'], ['armazens', 'Armazéns'], ['defesa', 'Defesa']];
const sinal = (n) => (n > 0 ? `+${n}` : `${n}`);
const cor = (n) => (n >= C.humor.contente ? '.boa' : n >= C.humor.triste ? '' : '.ruim');
const barra = (parte, classe = '') => el(`.trilho${classe}`, {}, el('i', { style: { width: `${Math.round(Math.min(1, Math.max(0, parte)) * 100)}%` } }));
export const rosto = (g) => el('img.rosto', { src: retratoBoneco(g.skin, 96, true), alt: '' });
export const lista = (...filhos) => comRolagem(el('.contos.cidade', {}, ...filhos));
export const botao = (texto, foco, onclick, mais = '') => el(`button.fazer${mais}`, { 'data-foco': foco, 'data-teste': foco.split(':')[0], onclick }, texto);

// o que a página guarda enquanto o livro existe: a folha, quem está escolhido e a confirmação pendente
export const estadoDaCidade = () => ({ folha: 'hoje', gente: null, casa: null, armazem: null, certeza: null, lista: false });

// um campo de texto com o botão do lado, como o da plaquinha
function campoDeNome(rotulo, valor, foco, aoSalvar) {
  const campo = el('input.recado', { value: valor, maxLength: C.letras, autocomplete: 'off', placeholder: rotulo, ariaLabel: rotulo, 'data-rotulo': rotulo, 'data-foco': foco, 'data-teste': foco });
  return el(
    'form.linha.escreve',
    {
      onsubmit: (e) => {
        e.preventDefault();
        campo.blur();
        aoSalvar(campo.value);
      },
    },
    campo,
    el('button.fazer', { type: 'submit', 'data-foco': `${foco}-ok`, 'data-teste': `${foco}-ok` }, 'Pronto'),
  );
}

// sem cidade: como fundar
const semCidade = (p) => ({
  esq: [
    el('h1', {}, 'Sua cidade'),
    lista(
      el('p', {}, 'Com um Carretel-mestre fincado, a sua base vira cidade, e gente da estrada vem pedir para morar.'),
      el('button.fazer', { 'data-foco': 'fundar', 'data-foco-inicial': 'true', 'data-teste': 'fundar', onclick: () => p.livro.fazer('carretelMestre') }, imagem('carretelMestre'), 'Construir o Carretel'),
      el('p.faltam', {}, 'Pede 10 toras, 10 pedras e 2 cordas. No chão e fora das vilas. Depois, outro encostado nela aumenta a cidade.'),
    ),
  ],
  dir: [
    el('h1', {}, 'Como funciona'),
    lista(
      el('p', {}, el('b', {}, 'Casa. '), 'Feche uma área com paredes e porta e ponha uma cama dentro: ela vira casa sozinha.'),
      el('p', {}, el('b', {}, 'Luz. '), 'Fogueira perto das camas. Tocha só clareia, não protege.'),
      el('p', {}, el('b', {}, 'Comida. '), 'Fica num armazém ou num baú da vila. Os moradores põem e tiram deles; em baú privado, ninguém mexe.'),
      el('p', {}, el('b', {}, 'Material. '), 'Dentro da cidade, dá para construir com o que está em qualquer baú ou armazém dela.'),
    ),
  ],
});

// quem pede para morar, com os dois botões
function cartaoDoPedido(p, c, g) {
  const cabe = c.vagas > 0;
  return el(
    '.recado-cidade.pede',
    { 'data-teste': 'pedido' },
    rosto(g),
    el('div', {}, el('b', {}, `${g.nome} quer morar aqui`), el('p', {}, `“${falasDoMorador(g)[1]}”`)),
    el(
      '.saidas',
      {},
      botao('Pode morar', `morar:${g.id}`, () => (cabe ? p.mandar({ t: 'morar', id: g.id, sim: true }) : p.aviso('Falta uma cama livre.')), cabe ? '' : '.nao'),
      botao('Hoje não', `recusar:${g.id}`, () => p.mandar({ t: 'morar', id: g.id, sim: false })),
    ),
  );
}
export const recado = (titulo, texto, classe = '', props = {}) => el(`.recado-cidade${classe}`, props, el('b', {}, titulo), el('p', {}, texto));

// fecha o livro e põe o destino do mapa no vão: o telhado esconde a parede que falta
function mostrarVao(p, [[x, z]]) {
  p.fecharTudo();
  p.mapa.marcadores.irPara(x, noTerreo(z), 'Falta parede');
  p.aviso('Siga o pino roxo no minimapa: a parede que falta está escrita no lugar.');
}
// a comida que há e não conta, com o que resolve
function cartaoDaComida(p, c, muda) {
  const o = comidaParada(c);
  if (!o) return null;
  return el(
    '.recado-cidade.ruim',
    { 'data-teste': 'comida-parada' },
    el('b', {}, 'Comida fora da conta'),
    el('p', {}, o.texto),
    el(
      '.saidas',
      {},
      o.falta && botao('Construir armazém', 'construir-armazem', () => p.livro.fazer('armazem')),
      o.armazem && botao('Ver o armazém', 'ver-comida', () => muda({ folha: 'armazens', armazem: o.armazem, certeza: null })),
    ),
  );
}
const prefeito = (c) => c.gente.find((g) => g.id === c.prefeito) ?? null;
// sem armazém, ninguém tem onde pôr nem de onde tirar. Num mundo de antes deles, diz também o que mudou
function cartaoDoArmazem(p, c) {
  if (c.armazens.some((a) => !a.fora) || !(c.gente.length || c.tinhaRegra)) return null;
  return el(
    '.recado-cidade.ruim',
    { 'data-teste': 'falta-armazem' },
    el('b', {}, 'Falta um armazém'),
    el('p', {}, `${c.tinhaRegra ? 'Mudou: seus baús agora são privados, e o que está neles continua lá. ' : ''}É de um armazém que os moradores tiram a comida e o material, e é nele que guardam o que trazem. Um baú também serve: abra ele e escolha “Da vila”.`),
    el('.saidas', {}, botao('Construir armazém', 'construir-armazem', () => p.livro.fazer('armazem'))),
  );
}
// quem parou por falta de alguma coisa que quem joga resolve; um recado por motivo
function parados(c) {
  const vistos = new Set();
  return c.gente
    .filter((g) => ['cheio', 'semCasa', 'semFogo', 'semMaterial', 'semBancada', 'semFerramenta'].includes(g.nota?.[0]))
    .filter((g) => g.nota[0] !== 'semCasa' || c.armazens.length) // sem nenhum, o recado do armazém já diz
    .filter((g) => !vistos.has(String(g.nota)) && vistos.add(String(g.nota)))
    .slice(0, 3)
    .map((g) => [g, porQueParou(g, c)]);
}
// a prefeitura: o que o prefeito decide sozinho, e a festa
function prefeitura(p, c) {
  if (!c.gente.length) return null;
  const chefe = prefeito(c);
  const falta = c.festa > 0 ? `Outra festa, só em ${dias(c.festa)}.` : `Gasta ${FESTA.comidas * c.gente.length} comidas dos armazéns e alegra todo mundo amanhã.`;
  return [
    el('h3', {}, 'Prefeitura'),
    chefe
      ? el('p', {}, el('b', {}, `${chefe.nome} é quem cuida. `), 'Quando alguém pede para morar:')
      : el('p.faltam', {}, `Com ${PREFEITO.moradores} moradores, quem tem ${PREFEITO.conf} de confiança em você pode ser prefeito. A ficha de cada um, em Gente, diz o que falta.`),
    chefe &&
      el(
        '.escolhas',
        {},
        Object.entries(PREFEITO.aceita).map(([modo, nome]) =>
          el(`button.escolha${c.manda ? '' : '.nao'}`, { ariaPressed: String(c.aceita === modo), 'data-foco': `aceita:${modo}`, 'data-teste': `aceita-${modo}`, onclick: () => p.mandar({ t: 'aceita', modo }) }, nome),
        ),
      ),
    botao('Dar uma festa', 'festa', () => p.mandar({ t: 'festa' }), c.festa > 0 ? '.menorzinho.nao' : '.menorzinho'),
    el('p.faltam', {}, falta),
  ];
}

// a grade dos trabalhos: a cara contente marca o que ele gosta de fazer, e a zangada, o que detesta
function trabalhos(p, v, c, g) {
  const tem = (qual) => {
    const { ferramenta } = TRABALHOS[qual];
    return !ferramenta || (ferramenta === 'arma' && g.arma) || (g.tem && serveDeFerramenta(qual, g.tem)) || c.ferramentas.includes(ferramenta) || v.eu.bolsa.some((e) => e && !e.e && serveDeFerramenta(qual, e.i));
  };
  const opcao = (qual, nome, icone, mais = '') =>
    el(
      `button.escolha.lida${qual && !tem(qual) ? '.nao' : ''}`,
      { ariaPressed: String((g.trabalho ?? null) === qual), 'data-foco': `trabalho:${qual}`, 'data-teste': `trabalho-${qual ?? 'livre'}`, onclick: () => p.mandar({ t: 'lidar', id: g.id, trabalho: qual }) },
      imagem(icone),
      el('span', {}, nome),
      mais && el('i', { role: 'img', ariaLabel: mais, 'data-teste': mais }, imagem(mais)),
    );
  const qual = g.trabalho ?? g.lida;
  const parou = porQueParou(g, c);
  const falta = Object.keys(TRABALHOS).filter((k) => !tem(k));
  return [
    el('h3', {}, 'Trabalho'),
    el(
      'p',
      { 'data-teste': 'faz-agora' },
      el('b', {}, g.cai ? 'De cama. ' : `${trabalhoDe(g)}. `),
      parou || (qual ? `${TRABALHOS[qual].diz} Rende ${g.rende}%.` : ''),
    ),
    el('.escolhas.lidas', {}, opcao(null, 'Onde precisar', 'carretelMestre'), Object.entries(TRABALHOS).map(([k, d]) => opcao(k, d.nome, d.icone, k === g.voc ? 'gosta' : k === g.odeia ? 'detesta' : ''))),
    qual !== 'soldado' && c.soldados[1] >= c.soldados[2] && el('p.faltam', {}, `Já há ${c.soldados[1]} soldados, e sem outro quartel não cabe mais nenhum.`),
    falta.length > 0 && el('p.faltam', {}, `Falta ferramenta: ${falta.map((k) => `${TRABALHOS[k].nome.toLowerCase()} pede ${pedeFerramenta(k)}`).join('; ')}. Deixe num armazém ou leve na bolsa.`),
  ];
}
// o botão que faz dele prefeito, ou o que falta para isso
function aoCargo(p, v, c, g) {
  if (c.prefeito === g.id) return c.manda && botao('Tirar da prefeitura', `prefeito:${g.id}`, () => p.mandar({ t: 'prefeito', id: null }), '.menorzinho');
  const falta = paraSerPrefeito(g, c, v.eu.id);
  return [
    el('h3', {}, 'Para ser prefeito'),
    ...falta.map(([conta, como]) => el('p', { 'data-teste': 'falta-prefeito' }, el('b', {}, `${conta} `), como)),
    !falta.length && el('p', { 'data-teste': 'pode-prefeito' }, 'Já tem tudo: é só escolher.'),
    c.manda && !g.contrato && botao('Fazer prefeito', `prefeito:${g.id}`, () => p.mandar({ t: 'prefeito', id: g.id }), falta.length ? '.menorzinho.nao' : '.menorzinho'),
  ];
}

function hoje(p, v, c, folhas, estado, muda) {
  const semCama = c.gente.filter((g) => g.semCama && !g.sai);
  const partindo = (g) => `Sai em ${minutos(g.sai - v.tempo)}. ${comoSegurar(g.motivos)}${g.motivos.includes('apanhou') ? '' : ' Um presente ganha mais um dia.'}`;
  return {
    esq: [
      ...folhas,
      lista(
        c.caiu && recado('O Carretel caiu', `Finque outro por perto em ${minutos(c.caiu + C.semCarretel - v.tempo)}, ou todos vão embora.`, '.ruim', { 'data-teste': 'sem-carretel' }),
        c.ataque && recado(`${nomeDoBando(c.ataque.quem)} ${c.ataque.fase === 'espera' ? 'vêm aí' : 'estão aqui'}`, 'Veja a folha Defesa.', '.ruim', { 'data-teste': 'vem-ataque' }),
        c.gente.filter((g) => g.chao).map((g) => recado(`${g.nome} caiu`, 'Leve um curativo até ele, e depressa.', '.ruim')),
        cartaoDoArmazem(p, c),
        c.pedidos.map((g) => cartaoDoPedido(p, c, g)),
        c.gente.filter((g) => g.sai).map((g) => recado(`${g.nome} fez a trouxa`, partindo(g), '.ruim')),
        c.conselho && recado(`${prefeito(c).nome} aconselha`, conselhoDe(c.conselho, c), '', { 'data-teste': 'conselho' }),
        parados(c).map(([g, porque]) => recado(`${g.nome}, ${trabalhoDe(g).toLowerCase()}`, porque)),
        semCama.length > 0 && recado('Falta cama', `${semCama.map((g) => g.nome).join(', ')} ${semCama.length > 1 ? 'dormem' : 'dorme'} no chão.`, '.ruim'),
        recado(...oQueFaltaPara(c, v.eu), '', { 'data-teste': 'falta-gente', tabIndex: 0, 'data-foco': 'falta-gente', 'data-foco-inicial': 'true' }),
        !c.vem && c.afasta === 'cama' && c.vaos && botao('Mostrar onde falta', 'mostrar-vao', () => mostrarVao(p, c.vaos[0]), '.menorzinho'),
        el(
          '.par-cidade',
          {},
          el('b', {}, 'Moradores'), el('span', {}, `${c.gente.length} de ${C.max.gente}`),
          el('b', {}, 'Carretéis'), el('span', { 'data-teste': 'carreteis' }, c.caiu ? '0' : `${1 + (c.outros?.length ?? 0)} de ${C.max.carreteis}`),
          el('b', {}, 'Camas livres'), el('span', {}, String(c.vagas)),
          el('b', {}, 'Comida'), el(`span${c.gente.length && c.dias < 1 ? '.ruim' : ''}`, { 'data-teste': 'dias-de-comida' }, c.dias >= 99 ? 'de sobra' : `para ${dias(c.dias)}`),
        ),
        cartaoDaComida(p, c, muda),
      ),
    ],
    dir: [
      el('h1', {}, `Segurança ${c.segura}`),
      lista(
        el('.par-cidade', { 'data-teste': 'seguranca' }, PARTES.flatMap(([nome, max], k) => [el('b', {}, nome), el('span', {}, `${c.partes[k]} de ${max}`)])),
        !c.cerca && el('p.faltam', {}, c.entrada ? `Dá para entrar a pé por um vão ${ondeFica(v.eu, { x: c.entrada[0], z: c.entrada[1] })}.` : `Uma cerca em volta, com portão, vale ${C.segura.cerca}.`),
        c.boletim && el('h3', {}, 'Ontem'),
        c.boletim && el('p', { 'data-teste': 'boletim' }, el('b', {}, 'Entrou: '), emLinha(c.boletim.entrou), '. ', el('b', {}, 'Saiu: '), emLinha(c.boletim.saiu), `. Comeram ${c.boletim.comeu}.`),
        prefeitura(p, c),
        c.manda && el('h3', {}, 'Nome da cidade'),
        c.manda && campoDeNome('Nome da cidade', c.nome, 'nome-cidade', (nome) => p.mandar({ t: 'batizarCidade', nome })),
        el('h3', {}, 'Diário'),
        c.diario.map((l) => linhaDoDiario(l, c)).filter(Boolean).reverse().map(([d, t]) => el('p', {}, el('b', {}, `${d}. `), t)),
      ),
    ],
  };
}

function gente(p, v, c, folhas, estado, muda) {
  const g = c.gente.find((o) => o.id === estado.gente) ?? c.gente[0];
  if (!g)
    return {
      esq: [...folhas, lista(el('p.faltam', {}, 'Ninguém mora aqui ainda. A folha Hoje diz o que falta.'))],
      dir: [
        el('h1', {}, 'Gente'),
        lista(
          el('p', {}, 'Cada um que vem tem um gosto, um jeito e um humor. Quem é bem tratado fica; quem passa fome vai embora.'),
          el('p', {}, 'Um amigo seu também pode vir: converse com ele e chame.'),
        ),
      ],
    };
  const moram = (o) => c.gente.filter((q) => q.casa === o.id && !q.semCama).length;
  const casas = c.casas.map((o, k) => [o, nomeDaCasa(o, k)]).filter(([o]) => !o.nossa && !o.aberta && o.camas > 0);
  const certeza = estado.certeza === g.id;
  const despedir = () => {
    muda({ certeza: certeza ? null : g.id });
    if (certeza) p.mandar({ t: 'despedirMorador', id: g.id });
  };
  return {
    esq: [
      ...folhas,
      lista(
        c.gente.map((o) =>
          el(
            'button.alguem',
            { ariaPressed: String(o === g), 'data-foco': `gente:${o.id}`, 'data-foco-inicial': o === g, 'data-teste': 'morador', onclick: () => muda({ gente: o.id, certeza: null }) },
            rosto(o),
            el('b', {}, o.nome),
            el(`small${cor(o.animo)}`, {}, o.sai ? 'vai embora' : o.chao ? 'caiu!' : o.cai ? 'de cama' : trabalhoDe(o)),
          ),
        ),
      ),
    ],
    dir: [
      el('h1', {}, g.nome, el('small.debaus', {}, c.prefeito === g.id ? 'prefeitura' : g.humor === 'amigo' ? 'morador' : TIPOS[g.humor].nome.toLowerCase())),
      lista(
        el('.humor-de', { 'data-teste': 'humor' }, el('b', {}, `Humor: ${humorDe(g.animo).toLowerCase()}`), barra(g.animo / 100, cor(g.animo))),
        g.sai && el('p.ruim', {}, `Sai em ${minutos(g.sai - v.tempo)}. ${comoSegurar(g.motivos)}`),
        g.porques.length > 0 && el('.par-cidade', {}, g.porques.flatMap(([k, n]) => [el('span', {}, MOTIVOS[k] ?? k), el(n < 0 ? 'b.ruim' : 'b.boa', {}, sinal(Math.round(n)))])),
        g.contrato ? el('p', { 'data-teste': 'contrato' }, el('b', {}, 'Contratado. '), `Luta pela cidade por mais ${dias(Math.max(1, diaDe(g.contrato) - diaDe(v.tempo)))}. Ocupa uma cama e janta como todos.`) : trabalhos(p, v, c, g),
        el('p.gostos', {}, imagem('gosta'), el('b', {}, 'Gosta de '), `${VOCACOES[g.voc]?.faz ?? 'sossego'}. `, imagem('detesta'), el('b', {}, 'Detesta '), `${VOCACOES[g.odeia]?.faz ?? 'pressa'}.`),
        g.jeitos.map((j) => el('p', {}, el('b', {}, `${JEITOS[j].nome}. `), JEITOS[j].diz)),
        g.jeitos.length < 2 && el('p.faltam', {}, 'O resto ele só conta a quem tiver a confiança dele.'),
        el('.humor-de', { 'data-teste': 'confia' }, el('b', {}, `Confia em você: ${confiaEm(g, v.eu.id)} de 100`), barra(confiaEm(g, v.eu.id) / 100)),
        el('p.faltam', {}, comoConfia(g)),
        casas.length > 1 && el('h3', {}, 'Onde dorme'),
        casas.length > 1 &&
          el(
            '.escolhas',
            {},
            casas.map(([o, nome]) =>
              el(
                `button.escolha${o.livres > 0 || o.id === g.casa ? '' : '.nao'}`,
                { ariaPressed: String(o.id === g.casa && !g.semCama), 'data-foco': `dorme:${o.id}`, 'data-teste': 'dorme', onclick: () => p.mandar({ t: 'lidar', id: g.id, casa: o.id }) },
                nome,
                el('small', {}, ` ${moram(o)}/${o.camas}`),
              ),
            ),
          ),
        aoCargo(p, v, c, g),
        c.manda && botao(certeza ? `Mandar ${g.nome} embora mesmo?` : 'Mandar embora', `despedir:${g.id}`, despedir, '.menorzinho'),
      ),
    ],
  };
}

const DIZ = {
  madeira: 'Graveto, tora e resina vêm para cá. Daqui sai a lenha e o conserto.',
  pedra: 'Pedra, sílex, carvão e minério vêm para cá.',
  oficina: 'As ferramentas e o que o artesão faz ficam aqui.',
  quartel: 'As armas e as flechas ficam aqui. A casa de duas camas mais perto vira quartel: cabem mais quatro soldados na cidade.',
  geral: 'Capim, couro e tudo o que não tem armazém próprio vem para cá.',
};
// o que o artesão não deixa faltar: a lista, com mais e menos, e a gaveta do que se pode acrescentar
function listaDoArtesao(p, o, estado, muda) {
  const manter = (i, n) => p.mandar({ t: 'manter', id: o.id, i, n });
  const cheia = o.manter.length >= C.max.manter;
  const fora = NA_LISTA.filter(([i]) => !o.manter.some(([k]) => k === i));
  return [
    el('h3', {}, 'O artesão mantém'),
    o.manter.length ? null : el('p.faltam', {}, 'Nada na lista: ele fica à toa.'),
    ...o.manter.map(([i, n, ha]) => {
      const passo = ITENS[i].pilha > 1 ? 4 : 1;
      return el(
        '.manter',
        { 'data-teste': 'manter' },
        imagem(i),
        el('span', {}, ITENS[i].nome, el('small', {}, ` há ${ha}`)),
        el('button.escolha', { 'data-foco': `menos:${i}`, ariaLabel: `Menos ${ITENS[i].nome}`, onclick: () => manter(i, Math.max(0, n - passo)) }, '−'),
        el('b.quanto', {}, String(n)),
        el('button.escolha', { 'data-foco': `mais:${i}`, ariaLabel: `Mais ${ITENS[i].nome}`, onclick: () => manter(i, Math.min(999, n + passo)) }, '+'),
      );
    }),
    cheia ? el('p.faltam', {}, `Cabem ${C.max.manter} coisas na lista.`) : botao(estado.lista ? 'Fechar' : 'Pôr na lista', 'abrir-lista', () => muda({ lista: !estado.lista }), '.menorzinho'),
    !cheia && estado.lista && el('.escolhas.lidas', {}, fora.map(([i, n]) => el('button.escolha.lida', { 'data-foco': `listar:${i}`, 'data-teste': `listar-${i}`, onclick: () => manter(i, n) }, imagem(i), el('span', {}, ITENS[i].nome)))),
  ];
}
const baus = (n) => `${n} ${n === 1 ? 'baú' : 'baús'}`;
function casas(p, v, c, folhas, estado, muda) {
  const k = Math.max(0, c.casas.findIndex((o) => o.id === estado.casa));
  const o = c.casas[k];
  if (!o)
    return {
      esq: [...folhas, lista(el('p.faltam', {}, 'Nenhuma casa ainda.'))],
      dir: [el('h1', {}, 'Casas'), lista(el('p', {}, 'Feche uma área com paredes e porta e ponha uma cama dentro: ela aparece aqui sozinho. Baú ao ar livre fica no Quintal.'))],
    };
  const manda = (mais) => p.mandar({ t: 'casa', id: o.id, ...mais });
  const moram = c.gente.filter((g) => g.casa === o.id && !g.semCama);
  const opcao = (texto, ligada, foco, mais) => el('button.escolha', { ariaPressed: String(ligada), 'data-foco': foco, 'data-teste': foco, onclick: () => manda(mais) }, texto);
  const vao = c.vaos?.[o.vao];
  const estadoDela = (q) => (q.longe ? 'fora da cidade' : q.aberta ? 'aberta' : q.nossa ? 'só nossa' : q.camas ? `${q.camas - q.livres}/${q.camas} camas` : baus(q.baus));
  return {
    esq: [
      ...folhas,
      lista(
        c.casas.map((q, n) =>
          el(
            'button.alguem',
            { ariaPressed: String(q === o), 'data-foco': `casa:${q.id}`, 'data-foco-inicial': q === o, 'data-teste': 'casa', onclick: () => muda({ casa: q.id }) },
            imagem(q.fora ? 'bau' : q.pronta ? 'barraca' : 'casa'),
            el('b', {}, nomeDaCasa(q, n)),
            el(`small${q.aberta ? '.ruim' : ''}`, {}, estadoDela(q)),
          ),
        ),
      ),
    ],
    dir: [
      el('h1', {}, nomeDaCasa(o, k)),
      lista(
        el('p.faltam', {}, `Fica ${ondeFica(v.eu, { x: o.x, z: noTerreo(o.z) })}. ${o.camas ? `${o.camas} ${o.camas === 1 ? 'cama' : 'camas'}, ` : ''}${baus(o.baus)}.${o.daVila ? ` Da vila: ${o.daVila}.` : ''}${moram.length ? ` Moram aqui: ${moram.map((g) => g.nome).join(', ')}.` : ''}`),
        o.longe && recado('Esta casa ficou fora da cidade', 'Finque um Carretel por perto, encostado na cidade, e ela volta como era.', '.ruim'),
        o.aberta && !o.longe && recado('Esta casa está aberta', `${vao ? `Repare: ${ondeFalta(vao, v.eu)}.` : 'Conserte a parede ou o telhado.'} Até lá, ninguém dorme nela.`, '.ruim'),
        vao && botao('Mostrar onde falta', 'mostrar-vao', () => mostrarVao(p, vao), '.menorzinho'),
        o.aberta && botao('Tirar da lista', 'esquecer', () => manda({ esquece: true }), '.menorzinho'),
        campoDeNome('Nome da casa', o.nome, 'nome-casa', (nome) => manda({ nome })),
        el('h3', {}, 'De quem é'),
        el('.escolhas', {}, opcao('Da cidade', !o.nossa, 'da-cidade', { nossa: false }), opcao('Só nossa', !!o.nossa, 'so-nossa', { nossa: true })),
        o.nossa && el('p.faltam', { 'data-teste': 'diz-nossa' }, `Nenhum morador dorme aqui${o.baus > (o.daVila ?? 0) ? ', e bandido não procura nos baús privados' : ''}.`),
        o.baus > 0 && el('p.faltam', { 'data-teste': 'diz-bau' }, 'Em baú privado, morador não põe nem tira. Para a vila usar um, abra ele e escolha “Da vila”.'),
      ),
    ],
  };
}

// os armazéns e os baús da vila: o que cada um guarda, quanto juntar, quanto deixar e, no da oficina, a lista do artesão
function armazens(p, v, c, folhas, estado, muda) {
  const k = Math.max(0, c.armazens.findIndex((o) => o.id === estado.armazem));
  const a = c.armazens[k];
  const construir = (inicial) => botao(a ? 'Construir outro' : 'Construir armazém', 'construir-armazem', () => p.livro.fazer('armazem'), inicial ? '' : '.menorzinho');
  if (!a)
    return {
      esq: [...folhas, lista(el('p', {}, 'Nenhum armazém ou baú da vila ainda. Sem isso, os moradores não têm onde guardar nem de onde tirar.'), construir(true))],
      dir: [
        el('h1', {}, 'Armazéns'),
        lista(
          el('p', {}, el('b', {}, 'Armazém '), 'é da vila. Os moradores guardam nele o que trazem e tiram dele a comida, a lenha e o material.'),
          el('p', {}, el('b', {}, 'Baú '), 'começa privado: morador não mexe. Abra ele e escolha “Da vila” para servir de armazém.'),
          el('p', {}, 'Construa em qualquer lugar da área da cidade, sem casa em volta, e escolha o que ele guarda.'),
        ),
      ],
    };
  const manda = (mais) => p.mandar({ t: 'armazem', id: a.id, ...mais });
  const opcao = (texto, ligada, foco, mais) => el('button.escolha', { ariaPressed: String(ligada), 'data-foco': foco, 'data-teste': foco, onclick: () => manda(mais) }, texto);
  const passo = (n) => el('button.escolha', { 'data-foco': `deixe:${n}`, 'data-teste': `deixe${n}`, ariaLabel: `${n > 0 ? 'Mais' : 'Menos'} ${Math.abs(n)}`, onclick: () => manda({ deixe: Math.max(0, a.deixe + n) }) }, sinal(n));
  const comida = a.cuida === 'comida';
  return {
    esq: [
      ...folhas,
      lista(
        c.armazens.map((q) =>
          el(
            'button.alguem',
            { ariaPressed: String(q === a), 'data-foco': `armazem:${q.id}`, 'data-foco-inicial': q === a, 'data-teste': 'armazem', onclick: () => muda({ armazem: q.id, lista: false }) },
            imagem(CUIDA[q.cuida].icone),
            el('b', {}, nomeDoArmazem(q)),
            el(`small${q.fora || q.cheio >= 100 ? '.ruim' : ''}`, {}, q.fora ? 'fora da cidade' : q.cheio >= 100 ? 'cheio' : `${q.cheio}%`),
          ),
        ),
        construir(false),
      ),
    ],
    dir: [
      el('h1', {}, nomeDoArmazem(a)),
      lista(
        el('p.faltam', {}, `Fica ${ondeFica(v.eu, { x: a.x, z: noTerreo(a.z) })}.${a.bau ? ' É um baú da vila: para voltar a ser privado, abra ele.' : ''}`),
        a.fora && recado(a.bau ? 'Ninguém usa este baú' : 'Ninguém usa este armazém', 'Ele está fora da área da cidade ou foi quebrado.', '.ruim'),
        el('h3', {}, 'Guarda'),
        el('.escolhas', {}, Object.entries(CUIDA).map(([q, d]) => opcao(d.nome, a.cuida === q, `cuida-${q}`, { cuida: q }))),
        el('p.faltam', { 'data-teste': 'diz-regra' }, comida ? `A ceia sai daqui, no fim da tarde. Há ${a.comida} de comer.` : DIZ[a.cuida]),
        el('h3', {}, 'Quanto juntar'),
        el('.escolhas', {}, Object.entries(METAS).map(([q, d]) => opcao(d.nome, a.meta === q, `meta-${q}`, { meta: q }))),
        el('p.faltam', {}, comida ? `Comida para ${dias(METAS[a.meta].dias)}, contando todos.` : a.meta === 'tudo' ? `Só param quando ${a.bau ? 'o baú' : 'o armazém'} encher.` : `Até ${METAS[a.meta].n} de cada coisa.`),
        a.cuida === 'oficina' && listaDoArtesao(p, a, estado, muda),
        el('h3', {}, 'Deixar sempre para vocês'),
        el('.escolhas', {}, passo(-10), passo(-1), el('b.quanto', { 'data-teste': 'deixe' }, String(a.deixe)), passo(1), passo(10)),
        el('p.faltam', {}, comida ? 'De tudo o que se come.' : 'De cada coisa.'),
        campoDeNome(a.bau ? 'Nome do baú' : 'Nome do armazém', a.nome, 'nome-armazem', (nome) => manda({ nome })),
      ),
    ],
  };
}

// as duas páginas; `muda` troca o que a página guarda e pede para desenhar de novo
export function paginasDaCidade(p, v, estado, muda, fecha) {
  const c = v.cidade && { ...v.cidade, manda: !!v.eu.dono || v.cidade.por === v.eu.id };
  const folhas = c && [
    el('h1', { 'data-teste': 'nome-da-cidade' }, c.nome, el('small.debaus', {}, `dia ${diaDe(v.tempo) - Math.floor(c.desde / DIA.total)}`)),
    el(
      '.folhas',
      { role: 'group', ariaLabel: 'Folhas da cidade' },
      FOLHAS.map(([id, nome]) =>
        el(
          `button.aba-cidade${(id === 'hoje' && c.pedidos.length) || (id === 'defesa' && c.ataque) ? '.tem-novo' : ''}`,
          { ariaPressed: String(estado.folha === id), 'data-foco': `folha:${id}`, 'data-teste': `folha-${id}`, onclick: () => muda({ folha: id, certeza: null }) },
          nome,
        ),
      ),
    ),
  ];
  const { esq, dir } = c ? { hoje, gente, casas, armazens, defesa }[estado.folha](p, v, c, folhas, estado, muda) : semCidade(p);
  return { esq, dir: [dir[0], fecha, ...dir.slice(1)] };
}
