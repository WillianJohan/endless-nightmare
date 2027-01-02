// A barra de baixo, sempre à vista: as duas mãos, a mochila e os primeiros bolsos. O direcional escolhe e RB usa o escolhido.
// No toque são nove bolsos, com os corações, a comida e o nível em cima.
import { el, espaco, imagem } from './base.js';
import { glifo } from '../entrada/glifos.js';
import { MAGIAS } from './roda.js';
import { duasMaos } from '../../nucleo/maos.js';
import { BarraDeNivel } from './nivel.js';
import { Coracoes, Coxas } from './medidas.js';

const NO_TOQUE = 9;

export class Barra {
  constructor(painel) {
    this.p = painel;
    this.sel = 0;
    this.ini = 0;
    this.veste = el('.veste');
    this.bolsos = el('.bolsos');
    this.nivel = new BarraDeNivel(() => painel.abrirNivel());
    this.vida = new Coracoes('vida-barra');
    this.fome = new Coxas('fome-barra');
    this.raiz = el('.cinto', { 'data-teste': 'barra' }, el('.corpo-barra', {}, this.vida.raiz, this.fome.raiz), this.nivel.raiz, this.veste, this.bolsos);
  }
  get cabem() {
    if (this.p.controles.toque) return NO_TOQUE;
    return innerWidth < 1000 || innerHeight < 520 ? 6 : 10;
  }
  // o espaço que está no lugar `i` da barra (0 é o primeiro à mostra), ou null
  espacoDe(i) {
    const n = this.p.eu?.bolsa.length ?? 0;
    return i < Math.min(this.cabem, n) ? this.ini + i : null;
  }
  mover(passo) {
    const n = this.p.eu?.bolsa.length;
    if (n) this.sel = (this.sel + passo + n) % n;
  }
  // a próxima leva de bolsos; da última volta à primeira
  virar() {
    const n = this.p.eu?.bolsa.length;
    if (!n) return;
    const cabem = Math.min(this.cabem, n);
    this.ini = this.ini + cabem >= n ? 0 : Math.min(this.ini + cabem, n - cabem);
    this.sel = this.ini;
  }
  desenhar(eu, magia) {
    const cabem = Math.min(this.cabem, eu.bolsa.length);
    this.sel = Math.min(this.sel, eu.bolsa.length - 1);
    if (this.sel < this.ini) this.ini = this.sel;
    if (this.sel >= this.ini + cabem) this.ini = this.sel - cabem + 1;
    this.ini = Math.max(0, Math.min(this.ini, eu.bolsa.length - cabem));
    const vestido = (m, marca, vazio) =>
      espaco(eu[m], {
        marca,
        vazio,
        classe: '.redondo',
        props: { 'data-lugar': m, onclick: () => eu[m] && this.p.mandar({ t: 'tirar', m }) },
      });
    const ocupada = !eu.esquerda && duasMaos(eu.mao);
    this.veste.replaceChildren(vestido('mao', 'espadaPedra', 'Mão direita'),
      vestido('esquerda', ocupada ? eu.mao.i : 'escudoMadeira', ocupada ? 'A arma ocupa as duas mãos' : 'Mão esquerda'),
      vestido('mochila', 'mochila', 'Costas'), this.p.golpes.slot, this.#magia(eu, magia));
    this.bolsos.replaceChildren(
      ...eu.bolsa.slice(this.ini, this.ini + cabem).map((e, i) => {
        const k = this.ini + i;
        const q = espaco(e, {
          tecla: i < 10 ? String((i + 1) % 10) : null,
          classe: k === this.sel ? '.on' : '',
          props: this.p.arrasto(k, () => {
            this.sel = k;
            this.p.usarEspaco(k);
          }),
        });
        q.dataset.k = k;
        q.tabIndex = -1;
        return q;
      }),
      this.#sobra(cabem, eu.bolsa.length),
    );
  }
  // o botão para os outros espaços; no controle mostra o direcional, que leva a escolha até lá
  #sobra(cabem, n) {
    const faixa = `${this.ini + 1}-${this.ini + cabem}/${n}`;
    const pad = glifo('barra', this.p.controles.modo);
    return el(
      'button.sobra',
      {
        hidden: n <= cabem,
        'data-teste': 'mais-espacos',
        ariaLabel: `Ver os outros espaços, agora ${faixa}`,
        tabIndex: -1,
        onclick: () => this.virar(),
      },
      el('span', {}, pad.length ? pad : '›'),
      el('small', {}, this.p.controles.toque ? `${this.ini + cabem >= n ? Math.ceil(n / cabem) : Math.floor(this.ini / cabem) + 1}/${Math.ceil(n / cabem)}` : faixa),
    );
  }
  // a magia escolhida, com o custo dela; apagada quando a Linha não dá
  #magia(eu, magia) {
    const m = MAGIAS[magia];
    const sem = (eu.linha ?? 0) < m.custo;
    return el(
      `button.s.redondo.feitico${sem ? '.sem' : ''}`,
      {
        title: `${m.nome}: ${m.custo} de Linha`,
        ariaLabel: `Magia ${m.nome}, ${m.custo} de Linha${sem ? ', falta Linha' : ''}`,
        'data-teste': 'magia-barra',
        tabIndex: -1,
        onclick: () => this.p.aoBotao('magia'),
      },
      imagem(m.icone),
      el('b', {}, m.custo),
      el('span.qual', {}, ...glifo('magia', this.p.controles.modo)),
    );
  }
}
