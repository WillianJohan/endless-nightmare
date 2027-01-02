// O quadro de avisos, em três folhas: Missões (as pegas, as do dia e os bilhetes rasgados), Trocas e Facções. Quem manda é `eu.quadro`, que
// o núcleo monta (nucleo/comandos/quadro.js), e `v.missoes`, as da sala inteira; vale igual para o dono do mundo e para a visita.
import { faltaFio } from './trocas.js';
import { el, imagem, imagemDaTroca, icone } from './base.js';
import { glifo } from '../entrada/glifos.js';
import { comRolagem } from './rolagem.js';
import { retratoBoneco } from './arte/boneco.js';
import { FACCOES } from '../../nucleo/dados/faccoes.js';
import { EFEITOS, RARAS, TRATO, TROCAS_DO_QUADRO } from '../../nucleo/dados/missoes.js';
import { diaDe } from '../../nucleo/dados/regras.js';
import { contar } from '../../nucleo/bolsa.js';
import { distPeca } from '../../nucleo/terreno.js';
import { nomeCom } from './textos.js';
import { andamento, comoSeFaz, iconeDaMissao, mexeCom, pagaDe, prazoDe, prontaPara, tituloDe } from './missoesTextos.js';

const LONGE = 2.6;
const ESPERA = 3000; // ms sem resposta: fecha
const DE_NOVO = 1500;
const FOLHAS = [['missoes', 'Missões'], ['trocas', 'Trocas'], ['faccoes', 'Facções']];

export class Quadro {
  constructor(painel) {
    this.p = painel;
    this.aberta = null;
    this.titulo = el('h1');
    this.folhas = el('.folhas');
    this.corpo = comRolagem(el('.corpo'));
    this.dicas = el('.rodape');
    this.raiz = el(
      '.camada.veujanela.quadro',
      { hidden: true, 'data-camada': '' },
      el(
        'section.janela.pag',
        { 'data-teste': 'quadro' },
        el('.topo-quadro', {}, this.titulo, this.folhas),
        el('button.fecha', { ariaLabel: 'Fechar', 'data-foco': 'fechar', onclick: () => this.fechar() }, icone('fecha')),
        this.corpo,
      ),
      this.dicas,
    );
  }
  abrir(id) {
    Object.assign(this, { aberta: id, folha: 'missoes', certeza: null, visto: null, pediu: performance.now() });
    this.raiz.hidden = true; // só aparece já desenhado: o foco cai no primeiro item
    if (this.p.mandar({ t: 'verQuadro', id }) === false) this.fechar();
  }
  fechar() {
    this.aberta = null;
    this.raiz.hidden = true;
  }
  virar(folha) {
    Object.assign(this, { folha, certeza: null, visto: null });
    this.corpo.scrollTop = 0;
  }
  desenhar(v) {
    const { eu } = v;
    const peca = v.terreno.peca(this.aberta);
    if (!peca || eu.morto || distPeca(peca, eu.x, eu.z) > LONGE) return this.fechar();
    const agora = performance.now();
    const q = eu.quadro;
    const deHoje = q?.id === this.aberta && q.dia === diaDe(v.tempo);
    if (!deHoje) {
      if (this.raiz.hidden && agora - this.pediu > ESPERA) return this.fechar();
      // virou o dia com ele aberto: os papéis são outros
      if (!this.raiz.hidden && agora - this.pediu > DE_NOVO) {
        this.pediu = agora;
        this.p.mandar({ t: 'verQuadro', id: this.aberta });
      }
      if (this.raiz.hidden) return;
    }
    const modo = this.p.controles.modo;
    const chave = [eu.v, modo, this.folha, this.certeza, JSON.stringify(v.missoes), Math.floor(v.tempo / 60)].join('|');
    if (this.visto === chave) return;
    this.visto = chave;
    this.raiz.hidden = false;
    this.titulo.textContent = q.nome;
    this.folhas.replaceChildren(
      ...FOLHAS.map(([id, nome]) => el('button.escolha', { ariaPressed: String(this.folha === id), 'data-foco': `folha:${id}`, 'data-teste': `folha-${id}`, onclick: () => this.virar(id) }, nome)),
    );
    const rola = this.corpo.scrollTop;
    this.corpo.replaceChildren(...(q.pede ? this.#pedagio(q, eu) : { missoes: () => this.#missoes(v, q), trocas: () => this.#trocas(eu, q), faccoes: () => faccoes(v) }[this.folha]()).filter(Boolean));
    this.corpo.scrollTop = rola;
    this.dicas.replaceChildren(...(modo === 'toque' ? [] : [el('span', {}, ...glifo('confirmar', modo), 'Escolher'), el('span', {}, ...glifo('voltar', modo), 'Fechar')]));
  }
  #manda(c) {
    return () => this.p.mandar({ id: this.aberta, ...c });
  }
  #pedagio(q, eu) {
    if (this.folha === 'faccoes') return faccoes(this.p.vista);
    const pode = eu.fio >= q.pede;
    return [
      el('p', { 'data-teste': 'pedagio' }, 'A Liga do Dedal não anda contente com vocês. Para ler o quadro das vilas ela cobra fio, uma vez por dia.'),
      el(`button.fazer${pode ? '' : '.nao'}`, { 'data-foco': 'pedagio', 'data-foco-inicial': 'true', 'data-teste': 'pagar-pedagio', onclick: pode ? this.#manda({ t: 'pagarPedagio' }) : () => this.p.aviso(faltaFio(eu, q.pede)) }, imagem('metros'), `Pagar ${q.pede} m de fio`),
    ];
  }
  // ---- as missões
  #missoes(v, q) {
    const { eu } = v;
    const ativas = [...(v.missoes?.ativas ?? [])].sort((a, b) => prontaPara(b, eu, q.lugar) - prontaPara(a, eu, q.lugar));
    const limpas = q.ofertas.filter((o) => !RASGADA[o.fac]);
    const rasgadas = q.ofertas.filter((o) => RASGADA[o.fac]);
    return [
      ativas.length > 0 && el('h3', {}, 'Em andamento'),
      ativas.length > 0 && el('.cartoes', {}, ativas.map((o) => this.#ativa(v, q, o))),
      el('h3', {}, 'Hoje no quadro'),
      el('.cartoes', {}, limpas.map((o, k) => this.#oferta(v, o, k === 0 && !ativas.length))),
      rasgadas.length > 0 && el('h3', {}, 'Bilhetes rasgados, na parte de baixo'),
      rasgadas.length > 0 && el('.cartoes', {}, rasgadas.map((o) => this.#oferta(v, o))),
    ];
  }
  #cartao(o, classe, props, ...pe) {
    const cara = o.gente?.skin ? el('img.ic.rosto', { src: retratoBoneco(o.gente.skin, 96, true), alt: '' }) : imagem(iconeDaMissao(o));
    return el(
      `.cartao${classe}`,
      props,
      el('.cabeca', {}, cara, el('b', {}, tituloDe(o))),
      el('p', {}, comoSeFaz(o)),
      el('.paga', {}, pagaDe(o).map(([i, t]) => el('span', {}, imagemDaTroca(i), t))),
      ...pe,
    );
  }
  #oferta(v, o, primeira = false) {
    const { eu } = v;
    const tranca = o.fac === 'corta' && !((eu.fama ?? 0) <= -25) && (v.missoes?.faccoes.corta ?? 0) < TRATO.corta;
    const mexe = mexeCom(o);
    return this.#cartao(
      o,
      `${RASGADA[o.fac] ? `.rasgado.${o.fac}` : ''}${o.pega ? '.pega' : ''}`,
      { 'data-teste': 'oferta', 'data-tipo': o.tipo },
      mexe && el('small', {}, mexe),
      o.pega
        ? el('i.carimbo', {}, 'Já pegaram')
        : el(`button.fazer${tranca ? '.nao' : ''}`, {
          'data-foco': `pegar:${o.id}`, 'data-teste': 'pegar', ...(primeira && { 'data-foco-inicial': 'true' }),
          onclick: () => (tranca ? this.p.aviso('Só falam disso com gente de fama ruim.') : this.#manda({ t: 'pegarMissao', o: o.id })()),
        }, 'Aceitar'),
    );
  }
  #ativa(v, q, o) {
    const { eu } = v;
    const pronta = prontaPara(o, eu, q.lugar);
    const minha = o.por === eu.id;
    const quanto = andamento(o, eu);
    const dono = !minha && v.jogadores.find((j) => j.id === o.por)?.nome;
    const largar = () => {
      if (this.certeza !== o.id) return void (this.certeza = o.id);
      this.certeza = null;
      this.p.mandar({ t: 'largarMissao', qual: o.id });
    };
    return this.#cartao(
      o,
      `.ativa${pronta ? '.pronta' : ''}`,
      { 'data-teste': 'ativa', 'data-tipo': o.tipo },
      el('small', {}, [quanto, `prazo: ${prazoDe(o, v.tempo)}`, dono && `com ${dono}`].filter(Boolean).join(' · ')),
      el(
        '.saidas',
        {},
        pronta && el('button.fazer', { 'data-foco': `entregar:${o.id}`, 'data-foco-inicial': 'true', 'data-teste': 'entregar-missao', onclick: this.#manda({ t: 'entregarMissao', qual: o.id }) }, 'Entregar'),
        minha && !pronta && el('button.fazer.menorzinho', { 'data-foco': `largar:${o.id}`, 'data-teste': 'largar', onclick: largar }, this.certeza === o.id ? 'Largar mesmo? −2 de fama' : 'Desistir'),
      ),
    );
  }
  // ---- as trocas
  #trocas(eu, q) {
    const linha = (de, rara) => ([qual, resta], k) => {
      const { da, leva } = de[qual];
      const tem = contar(eu.bolsa, da[0]);
      const pode = resta > 0 && tem >= da[1];
      const lado = ([i, n]) => el('span.lado-troca', {}, imagem(i), el('span', {}, el('b', {}, n), ` ${nomeCom(i, n)}`));
      return el(
        `button.troca${pode ? '' : '.nao'}`,
        {
          'data-foco': `troca:${rara ? 'r' : ''}${k}`, 'data-teste': rara ? 'troca-rara' : 'troca-quadro', ...(k === 0 && !rara && { 'data-foco-inicial': 'true' }),
          ariaLabel: `Dar ${da[1]} ${nomeCom(...da)} e receber ${leva[1]} ${nomeCom(...leva)}`,
          onclick: () => (resta < 1 ? this.p.aviso('Por hoje acabou.') : tem < da[1] ? this.p.aviso(`Falta ${nomeCom(da[0], 1).toLowerCase()}.`) : this.#manda({ t: 'trocarNoQuadro', k, ...(rara && { rara: true }) })()),
        },
        lado(da),
        el('i.vira', { ariaLabel: 'por' }),
        lado(leva),
        el('small', {}, resta ? `você tem ${tem} · ${resta > 1 ? `restam ${resta}` : 'resta 1'}` : 'acabou por hoje'),
      );
    };
    return [
      el('p', {}, 'Item por item, só hoje. O que um levar falta para o outro.'),
      el('.trocas', {}, q.trocas.map(linha(TROCAS_DO_QUADRO, false))),
      q.raras.length > 0 && el('h3', {}, 'Do Bolso Furado, para amigos'),
      q.raras.length > 0 && el('.trocas', {}, q.raras.map(linha(RARAS, true))),
    ];
  }
}
const RASGADA = { corta: true, bolso: true, vigilia: true };

// ---- as facções: quem são, como estão com a sala e o que isso faz
const sinal = (n) => (n > 0 ? `+${n}` : String(n).replace('-', '−'));
const comoEsta = (f, n) => (n < TRATO.inimiga ? 'inimiga' : n >= (f === 'corta' ? TRATO.corta : TRATO.amiga) ? 'amiga' : 'neutra');
const PALAVRA = { inimiga: 'De mal com vocês', neutra: 'Nem amiga, nem inimiga', amiga: 'Amiga' };
const faccoes = (v) => [
  el('p', {}, 'Cada missão agrada uma facção e pode irritar outra. A relação é da sala inteira e volta um ponto por dia para o zero.'),
  el(
    '.cartoes.de-faccao',
    {},
    Object.entries(FACCOES).map(([f, d]) => {
      const n = v.missoes?.faccoes[f] ?? 0;
      const esta = comoEsta(f, n);
      return el(
        `.cartao.${esta}`,
        { 'data-teste': `faccao-${f}`, tabIndex: 0, 'data-foco': `faccao:${f}` },
        el('.cabeca', {}, el('b', {}, d.nome), el('em', {}, sinal(n))),
        el('.regua', {}, el('i', { style: { left: `${(n + 100) / 2}%` } })),
        el('p', {}, `${d.quem[0].toUpperCase()}${d.quem.slice(1)}. ${PALAVRA[esta]}.`),
        el(`p${esta === 'amiga' ? '.vale' : ''}`, {}, el('b', {}, 'Amiga: '), EFEITOS[f].amiga),
        el(`p${esta === 'inimiga' ? '.vale' : ''}`, {}, el('b', {}, 'Inimiga: '), EFEITOS[f].inimiga),
      );
    }),
  ),
];
