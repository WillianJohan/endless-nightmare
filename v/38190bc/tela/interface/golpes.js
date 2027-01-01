// O que mostra os golpes na tela: o botão do especial, com a recarga e o motivo quando não dá, e as magias que se abrem ao
// segurar o botão de magia, como os dois especiais ao segurar o dele. No teclado e no controle o especial mora na barra de baixo, com a tecla ao lado.
import { el, iconeDoEspecial, imagem } from './base.js';
import { glifo } from '../entrada/glifos.js';
import { MAGIAS } from './roda.js';
import { ITENS } from '../../nucleo/dados/itens.js';
import { HABILIDADES, SEGUNDAS } from '../../nucleo/dados/habilidades.js';
import { abriuSegundo, habilidadeDe, usaSegundo } from '../../nucleo/armas.js';
import { ESTAMINA } from '../../nucleo/dados/combate.js';
import { fichaArma } from '../../nucleo/combate.js';
import { porQueNaoEspecial } from '../../nucleo/especiais.js';

const SEGURA = 260; // ms: mais que isto é escolher a magia, e não soltar
const PUXA = 20; // pixels: arrastar também abre
const PEGA = 40; // do centro de uma magia até onde o dedo ainda a escolhe
const FATIAS = 40; // em quantos pedaços a recarga se desenha: não se mexe na tela a cada quadro

export class Golpes {
  constructor(painel, btMagia) {
    this.p = painel;
    this.btMagia = btMagia;
    this.cheia = 0; // de quantos segundos é a recarga de agora
    this.especial = el('button.acao.especial', { 'data-teste': 'especial', ariaLabel: 'Especial' }, imagem('especial_mao'), el('i.recarga'), el('b.conta'));
    // na barra de baixo, para quem joga no teclado ou no controle
    this.slot = el('button.s.redondo.do-especial', { 'data-teste': 'especial-barra', tabIndex: -1, onclick: () => painel.aoBotao('especial') },
      imagem('especial_mao'), el('i.recarga'), el('b.conta'), el('span.qual'));
    this.magias = el('.magias', { hidden: true, 'data-teste': 'magias' }, Object.entries(MAGIAS).map(([m, f]) =>
      el('button.opcao', { 'data-magia': m, ariaLabel: `${f.nome}, ${f.custo} de Linha`, tabIndex: -1, onclick: () => this.#escolher(m) }, imagem(f.icone), el('b', {}, f.custo), el('small', {}, f.nome))));
    // os dois especiais da arma, a partir do nível 3
    this.especiais = el('.magias.especiais', { hidden: true, 'data-teste': 'especiais' }, [1, 2].map((q) =>
      el('button.opcao', { 'data-especial': q, tabIndex: -1, onclick: () => this.#trocar(q) }, imagem('especial_mao'), el('small'))));
    btMagia.append(el('i.mais'));
    this.especial.append(el('i.mais'));
    this.#ligar(btMagia, this.magias, 'magia', () => true, () => this.abrir());
    this.#ligar(this.especial, this.especiais, 'especial', () => abriuSegundo(this.p.eu?.mao), () => this.abrirEspeciais());
  }
  get partes() {
    return [this.especial, this.magias, this.especiais];
  }
  // tocar solta; segurar ou arrastar abre as opções de `caixa`, e a que estiver no dedo ao soltar passa a ser a do botão. `acao` é a do
  // toque, e `tem` diz se há o que escolher: sem isso o botão age assim que o dedo encosta
  #ligar(bt, caixa, acao, tem, abrir) {
    let g = null;
    const abre = () => tem() && abrir();
    bt.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (g) return;
      if (!caixa.hidden) return void this.fechar();
      const espera = tem();
      g = { id: e.pointerId, x: e.clientX, y: e.clientY, espera, relogio: espera && setTimeout(abre, SEGURA) };
      bt.setPointerCapture(e.pointerId);
      bt.classList.add('ativo');
      if (!espera) this.p.aoBotao(acao);
    });
    bt.addEventListener('pointermove', (e) => {
      if (e.pointerId !== g?.id || !g.espera) return;
      if (caixa.hidden && Math.hypot(e.clientX - g.x, e.clientY - g.y) > PUXA) abre();
      if (!caixa.hidden) this.#apontar(caixa, e.clientX, e.clientY);
    });
    const solta = (e, vale) => {
      if (e.pointerId !== g?.id) return;
      clearTimeout(g.relogio);
      const { espera } = g;
      g = null;
      bt.classList.remove('ativo');
      const na = caixa.querySelector('.on');
      if (caixa.hidden) vale && espera && this.p.aoBotao(acao);
      else if (na) na.click();
    };
    bt.addEventListener('pointerup', (e) => solta(e, true));
    bt.addEventListener('pointercancel', (e) => solta(e, false));
    bt.addEventListener('contextmenu', (e) => e.preventDefault());
    // tocar fora fecha, sem roubar o toque de ninguém
    addEventListener('pointerdown', (e) => !caixa.hidden && !caixa.contains(e.target) && !bt.contains(e.target) && this.fechar(), true);
  }
  #apontar(caixa, x, y) {
    let perto = PEGA;
    let na = null;
    for (const o of caixa.children) {
      const r = o.getBoundingClientRect();
      const d = Math.hypot(r.x + r.width / 2 - x, r.y + r.height / 2 - y);
      if (d < perto) [perto, na] = [d, o];
    }
    for (const o of caixa.children) o.classList.toggle('on', o === na);
  }
  #escolher(m) {
    this.fechar();
    this.p.aplicarRoda({ magia: m, nome: MAGIAS[m].nome });
  }
  abrir() {
    const { eu } = this.p;
    if (!eu || eu.morto) return;
    for (const o of this.magias.children) {
      const m = o.dataset.magia;
      o.hidden = !eu.magias?.includes(m);
      o.classList.remove('on');
      o.classList.toggle('atual', m === this.magia);
      o.classList.toggle('sem', (eu.linha ?? 0) < MAGIAS[m].custo);
    }
    this.magias.hidden = false;
    this.p.botoes.classList.add('escolhendo');
  }
  #trocar(q) {
    this.fechar();
    const { mao } = this.p.eu;
    if (mao && q !== (mao.es ?? 1)) this.p.mandar({ t: 'trocarEspecial', k: 'mao', i: mao.i, q });
  }
  abrirEspeciais() {
    const { eu } = this.p;
    if (!eu || eu.morto) return;
    const { estilo } = ITENS[eu.mao.i].mao;
    for (const o of this.especiais.children) {
      const q = Number(o.dataset.especial);
      const { nome } = (q === 2 ? SEGUNDAS : HABILIDADES)[estilo];
      o.firstChild.src = imagem(`especial${q === 2 ? 2 : ''}_${estilo}`).src;
      o.lastChild.textContent = o.ariaLabel = nome;
      o.classList.remove('on');
      o.classList.toggle('atual', q === (eu.mao.es ?? 1));
    }
    this.especiais.hidden = false;
    this.p.botoes.classList.add('escolhendo');
  }
  fechar() {
    this.magias.hidden = this.especiais.hidden = true;
    this.p.botoes.classList.remove('escolhendo');
  }
  // o botão diz não: treme, e o aviso vem de quem pediu (tela/luta.js)
  negar() {
    for (const b of [this.especial, this.slot]) {
      b.classList.remove('nega');
      void b.offsetWidth;
      b.classList.add('nega');
    }
  }
  // depois da esquiva certeira, o golpe comum brilha enquanto vale o revide
  revide(s) {
    const { btAtacar } = this.p;
    clearTimeout(this.brilho);
    btAtacar.classList.toggle('revide', s > 0);
    if (s > 0) this.brilho = setTimeout(() => btAtacar.classList.remove('revide'), s * 1000);
  }
  // `poe(nome, valor, fazer)` só mexe na tela quando o valor muda
  atualizar(v, eu, magia, modo, poe) {
    this.magia = magia;
    const aberta = !this.magias.hidden || !this.especiais.hidden;
    if (aberta && (eu.morto || this.p.temJanela || this.p.botoes.hidden || modo !== 'toque' || (!this.especiais.hidden && !abriuSegundo(eu.mao)))) this.fechar();
    const dois = [this.especial, this.slot];
    const estilo = fichaArma(eu)?.estilo ?? 'mao';
    const resta = eu.esfria ?? 0;
    this.cheia = resta > 0 ? Math.max(this.cheia, resta) : 0;
    const motivo = porQueNaoEspecial(v, eu, false);
    const dos2 = abriuSegundo(eu.mao);
    poe('especial', `${estilo}|${modo}|${usaSegundo(eu.mao)}|${dos2}`, () => {
      const { nome, diz } = habilidadeDe(eu.mao);
      this.especial.classList.toggle('dois', dos2);
      for (const b of dois) {
        b.firstChild.src = imagem(iconeDoEspecial(eu.mao)).src;
        b.ariaLabel = `Especial: ${nome}`;
        b.title = `${nome}: ${diz}. Gasta ${ESTAMINA.pesado} de estamina.`;
      }
      this.slot.lastChild.replaceChildren(...glifo('especial', modo));
    });
    poe('especialNao', motivo ?? '', (m) => dois.forEach((b) => b.classList.toggle('vazio', !!m)));
    poe('especialFatia', this.cheia && Math.ceil((resta / this.cheia) * FATIAS), (n) => dois.forEach((b) => b.style.setProperty('--falta', n / FATIAS)));
    poe('especialConta', Math.ceil(resta), (n) => {
      for (const b of dois) {
        b.querySelector('.conta').textContent = n || '';
        b.classList.toggle('esfria', n > 0);
      }
    });
  }
}
