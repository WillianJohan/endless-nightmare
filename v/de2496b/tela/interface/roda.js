// A roda de armas e magias: só para trocar no meio da luta. Segurar abre, a direção escolhe, soltar troca. A mesma roda serve às atitudes
// (./atitudes.js): `com` é com quem, e `segurada` diz se foi aberta segurando o botão de usar, que ao soltar escolhe.
import { el, svg, imagem } from './base.js';
import { glifo } from '../entrada/glifos.js';
import { ITENS } from '../../nucleo/dados/itens.js';
import { MAGIAS as REGRAS } from '../../nucleo/dados/combate.js';
import { ESTILOS_NOMES } from './base.js';
import { jeitoDe } from '../../nucleo/dados/habilidades.js';
import { abriuSegundo, gasta, habilidadeDe, nivelDe, usaSegundo } from '../../nucleo/armas.js';
import { duasMaos } from '../../nucleo/maos.js';
import { arrumar, emVolta, gomoEm } from './gomos.js';

// o que a tela diz de cada magia; o nome e o custo são os do núcleo
export const MAGIAS = {
  agulha: { ...REGRAS.agulha, diz: 'Uma agulha que voa reta.', icone: 'magiaAgulha' },
  novelo: { ...REGRAS.novelo, diz: 'Rola e empurra quem está perto.', icone: 'magiaNovelo' },
  remendo: { ...REGRAS.remendo, diz: 'Costura um pouco da vida, devagar.', icone: 'magiaRemendo' },
  brasa: { ...REGRAS.brasa, diz: 'Bola de fogo: estoura e deixa queimando. Apaga o gelo.', icone: 'magiaBrasa' },
  geada: { ...REGRAS.geada, diz: 'Gela em volta de você. Duas seguidas congelam, e o golpe forte estilhaça.', icone: 'magiaGeada' },
  raio: { ...REGRAS.raio, diz: 'Cada uso sai de um jeito: forte em poucos, fraco em muitos ou, raro, fortíssimo. Eletrizado apanha mais.', icone: 'magiaRaio' },
};

export class Roda {
  constructor(painel) {
    this.p = painel;
    this.itens = [];
    this.sel = -1;
    this.disco = el('.disco');
    this.raiz = el('.camada.veuroda', { hidden: true, 'data-teste': 'roda' }, this.disco, (this.dicas = el('.rodape')));
    this.#dedo();
    addEventListener('mousemove', (e) => {
      if (!this.aberta || this.p.controles.modo !== 'teclado') return;
      const x = e.clientX - innerWidth / 2;
      const y = e.clientY - innerHeight / 2;
      if (Math.hypot(x, y) > 40) this.apontar(Math.atan2(y, x));
    });
  }
  // Aberta com um toque: o dedo pousa ou desliza em qualquer parte do gomo e escolhe ao soltar; fora da roda, fecha
  #dedo() {
    let id = null;
    const aponta = (e) => {
      const r = this.disco.getBoundingClientRect();
      const x = e.clientX - r.left - r.width / 2;
      const y = e.clientY - r.top - r.height / 2;
      const d = Math.hypot(x, y) / (r.width / 2);
      if (d > 0.36 && d < 1.12) this.apontar(Math.atan2(y, x));
      else this.apontar(null);
      return d;
    };
    this.raiz.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      id = e.pointerId;
      this.raiz.setPointerCapture(id);
      aponta(e);
    });
    this.raiz.addEventListener('pointermove', (e) => e.pointerId === id && aponta(e));
    this.raiz.addEventListener('pointerup', (e) => {
      if (e.pointerId !== id) return;
      id = null;
      const d = aponta(e);
      if (this.sel >= 0) this.p.aplicarRoda(this.fechar());
      else if (d >= 1.12) this.fechar(false);
    });
    // sem isto, o dedo que fecha a roda ainda "clica" no botão que estava atrás dela
    this.raiz.addEventListener('touchend', (e) => e.preventDefault(), { passive: false });
    this.raiz.addEventListener('pointercancel', () => {
      id = null;
      this.apontar(null);
    });
  }
  // O botão da tela: tocar e soltar deixa a roda aberta; segurar e arrastar para um lado escolhe por ali e troca ao soltar
  ligarBotao(botao, abrir) {
    let g = null;
    botao.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (g) return;
      if (this.aberta) return void this.fechar(false);
      abrir();
      if (!this.aberta) return;
      g = { id: e.pointerId, x: e.clientX, y: e.clientY, arrastou: false };
      botao.setPointerCapture(e.pointerId);
      botao.classList.add('ativo');
    });
    botao.addEventListener('pointermove', (e) => {
      if (e.pointerId !== g?.id) return;
      const x = e.clientX - g.x;
      const y = e.clientY - g.y;
      const d = Math.hypot(x, y);
      if (d > 24) {
        g.arrastou = true;
        this.apontar(Math.atan2(y, x));
      } else if (g.arrastou && d < 14) this.apontar(null);
    });
    const solta = (e, aplica) => {
      if (e.pointerId !== g?.id) return;
      const { arrastou } = g;
      g = null;
      botao.classList.remove('ativo');
      if (arrastou && this.aberta) this.p.aplicarRoda(this.fechar(aplica));
    };
    botao.addEventListener('pointerup', (e) => solta(e, true));
    botao.addEventListener('pointercancel', (e) => solta(e, false));
    botao.addEventListener('contextmenu', (e) => e.preventDefault());
  }
  get aberta() {
    return !this.raiz.hidden;
  }
  abrirAtitudes(gomos, com, segurada) {
    Object.assign(this, { itens: emVolta(gomos), com, segurada, sel: -1 });
    this.raiz.hidden = false;
    this.#desenhar();
  }
  abrir(magia) {
    const eu = this.p.eu;
    if (!eu) return;
    this.com = null;
    const armas = [];
    if (eu.mao) armas.push({ e: eu.mao, atual: true });
    eu.bolsa.forEach((e, k) => e && (ITENS[e.i].mao || ITENS[e.i].escudo) && armas.push({ e, k }));
    const magias = (eu.magias ?? Object.keys(MAGIAS)).filter((m) => Object.hasOwn(MAGIAS, m));
    this.itens = arrumar(
      armas.slice(0, 8).map((a) => ({
        nome: ITENS[a.e.i].nome,
        diz: ITENS[a.e.i].escudo ? ITENS[a.e.i].diz : [ESTILOS_NOMES[ITENS[a.e.i].mao.estilo], duasMaos(a.e) && 'duas mãos', (!jeitoDe(a.e.i)?.estoura || usaSegundo(a.e)) && ITENS[a.e.i].mao.estilo && habilidadeDe(a.e).nome, ITENS[a.e.i].mao.dano && `dano ${ITENS[a.e.i].mao.dano}`, nivelDe(a.e) > 1 && `nível ${nivelDe(a.e)}`, gasta(a.e) && 'gasta', a.atual && (abriuSegundo(a.e) ? 'escolha para trocar o especial' : 'na mão')].filter(Boolean).join(' · '),
        icone: a.e.i,
        k: a.k,
        // na roda se escolhe com o que lutar: a ferramenta vai para a mão, e não para o campo dela
        m: ITENS[a.e.i].corta || ITENS[a.e.i].mina ? 'mao' : undefined,
        especial: a.atual && abriuSegundo(a.e),
      })),
      magias.map((m) => ({
        ...MAGIAS[m],
        diz: `${MAGIAS[m].diz} Gasta ${MAGIAS[m].custo} de Linha.`,
        magia: m,
        atual: m === magia,
        sem: (eu.linha ?? 0) < MAGIAS[m].custo,
      })),
    );
    this.sel = -1;
    this.raiz.hidden = false;
    this.#desenhar();
  }
  // o ângulo do gomo, ou null para nenhum
  apontar(a) {
    if (!this.itens.length) return;
    const sel = a === null ? -1 : gomoEm(this.itens, a);
    if (sel !== this.sel) {
      this.sel = sel;
      this.#desenhar();
    }
  }
  // devolve o que foi escolhido (ou null) e fecha
  fechar(aplica = true) {
    const escolhido = aplica && this.aberta ? this.itens[this.sel] : null;
    this.raiz.hidden = true;
    this.com = null;
    return escolhido ?? null;
  }
  #desenhar() {
    const p = (r, t) => `${(r * Math.cos(t)).toFixed(1)} ${(r * Math.sin(t)).toFixed(1)}`;
    const gomos = this.itens.map((it, i) => {
      const a = it.a - it.larga / 2;
      const b = a + it.larga;
      const R = i === this.sel ? 296 : 280;
      const g = 0.03;
      const grande = it.larga > Math.PI ? 1 : 0;
      return svg(
        'g',
        { class: `gomo${i === this.sel ? ' on' : ''}${it.magia || it.mal ? ' magia' : ''}${it.atual ? ' atual' : ''}${it.sem ? ' sem' : ''}` },
        svg('path', {
          class: 'fatia',
          d: `M${p(140, a + g)} L${p(R, a + g)} A${R} ${R} 0 ${grande} 1 ${p(R, b - g)} `
            + `L${p(140, b - g)} A140 140 0 ${grande} 0 ${p(140, a + g)} Z`,
        }),
        svg('path', { class: 'ponto', d: `M${p(R - 14, a + 0.1)} A${R - 14} ${R - 14} 0 ${grande} 1 ${p(R - 14, b - 0.1)}` }),
      );
    });
    const roda = svg(
      'svg',
      { viewBox: '-310 -310 620 620' },
      gomos,
      svg('circle', { r: 128, class: 'miolo' }),
      svg('circle', { r: 115, class: 'costura' }),
    );
    const botoes = this.itens.map((it, i) => {
      const { a } = it;
      return el(
        `button.gomoic${it.larga < 0.5 ? '.fino' : ''}${i === this.sel ? '.on' : ''}${it.sem ? '.sem' : ''}`,
        {
          ariaLabel: it.nome,
          'data-teste': 'gomo',
          style: { left: `${50 + (214 / 620) * 100 * Math.cos(a)}%`, top: `${50 + (214 / 620) * 100 * Math.sin(a)}%` },
          // o dedo e o mouse são da roda inteira (#dedo); isto é o clique de quem usa leitor de tela
          onclick: (e) => {
            if (e.detail || !this.aberta) return;
            this.sel = i;
            this.p.aplicarRoda(this.fechar());
          },
        },
        imagem(it.icone),
        it.magia && el('b', {}, it.custo),
      );
    });
    const s = this.itens[this.sel];
    const modo = this.p.controles.modo;
    const toque = modo === 'toque';
    const meio = el(
      '.meio',
      {},
      el('h2', {}, s ? s.nome : this.com ? this.com.nome : this.itens.length ? 'Escolha' : 'Sem armas'),
      el('p', {}, s ? s.diz : !this.itens.length ? 'Faça uma no livro' : toque ? (this.com ? 'Toque no que quer fazer' : 'Toque no que quer usar') : this.com && !this.segurada ? 'Aponte e confirme' : 'Aponte e solte'),
    );
    this.disco.replaceChildren(roda, ...botoes, meio);
    // no toque a instrução é só a do meio: não se segura nem se solta nada
    this.dicas.replaceChildren(
      ...(toque
        ? []
        : [this.com ? el('span', {}, this.segurada ? 'Solte ' : 'Aperte ', ...glifo('usar', modo), ' para fazer') : el('span', {}, 'Solte ', ...glifo('roda', modo), ' para trocar'), el('span', {}, ...glifo('voltar', modo), 'Fechar')]),
    );
  }
}
