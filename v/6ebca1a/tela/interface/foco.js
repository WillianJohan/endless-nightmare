// Foco visível e navegação só com direções: controle e setas. A raiz é a camada da frente (pergunta, teclado na tela, menu,
// livro ou janela). Cada coisa que dá para escolher é um botão ou um campo; data-foco é o nome estável que recupera o foco
// quando a tela é redesenhada.
const ALVOS = 'button, input:not([type=file]), summary, [data-foco]';
const CAMADAS = ['dialog[open]', '.tecladotela', '#telas:not([hidden])', '#painel [data-camada]:not([hidden])'];
// o que se lê em linhas: para o lado, o foco segue pela linha
const EM_LINHAS = '.receitas, .grade';
// a coluna de uma janela: dentro dela, para cima e para baixo alcança também o que está de lado
const COLUNA = '.metade';
// campo de texto dentro do jogo: andar até ele só o marca, senão as teclas de andar escreveriam nele. Escrever é com clique ou Enter
const ESCREVE = '#painel input:not([type]), #painel input[type=text]';
const nomeDe = (e) => e.dataset.foco ?? (e.id || null);

export const foco = {
  pilha: [],
  el: null,
  nome: null,
  abrir(raiz) {
    this.pilha.push(raiz);
    this.atualizar(true);
  },
  fechar() {
    this.pilha.pop();
    this.limpar();
  },
  raiz() {
    const topo = this.pilha.at(-1);
    if (topo?.isConnected) return topo;
    for (const s of CAMADAS) {
      const r = document.querySelector(s);
      if (r) return r;
    }
    return null;
  },
  lista(raiz = this.raiz()) {
    if (!raiz) return [];
    return [...raiz.querySelectorAll(ALVOS)].filter((e) => !e.disabled && e.tabIndex >= 0 && e.getClientRects().length);
  },
  limpar() {
    this.el?.classList.remove('focado');
    this.el = null;
  },
  por(el) {
    if (!el) return;
    if (this.el !== el) this.limpar();
    this.el = el;
    el.classList.add('focado');
    if (el.matches(ESCREVE)) document.activeElement?.blur?.();
    else el.focus({ preventScroll: true });
    el.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    this.nome = nomeDe(el);
    this.aoMudar?.(el);
  },
  esquecer() {
    this.limpar();
    this.nome = null;
  },
  // o campo marcado recebe o cursor. Devolve se havia um
  escrever() {
    if (!this.el?.isConnected || !this.el.matches(ESCREVE)) return false;
    this.el.focus({ preventScroll: true });
    return true;
  },
  // chamado a cada quadro: mantém um foco quando se joga de controle ou depois de um redesenho
  atualizar(visivel) {
    const raiz = this.raiz();
    if (!raiz) {
      this.esquecer();
      return;
    }
    if (!visivel) {
      this.limpar();
      return;
    }
    if (this.el?.isConnected && raiz.contains(this.el) && this.el.getClientRects().length) return;
    const l = this.lista(raiz);
    const mesmo = this.nome && l.find((e) => nomeDe(e) === this.nome);
    this.por(mesmo || raiz.querySelector('[data-foco-inicial]') || l[0]);
  },
  // [dx, dy] na tela
  mover([dx, dy]) {
    const raiz = this.raiz();
    if (!this.el?.isConnected || !raiz?.contains(this.el)) {
      this.atualizar(true);
      return;
    }
    if (this.el.type === 'range' && dx) {
      this.el[dx > 0 ? 'stepUp' : 'stepDown']();
      this.el.dispatchEvent(new Event('input', { bubbles: true }));
      return;
    }
    const de = this.el.getBoundingClientRect();
    const meio = (r) => [r.left + r.width / 2, r.top + r.height / 2];
    const [x, y] = meio(de);
    // numa lista rolada, o que está escondido nela fica por trás do cabeçalho: enquanto houver linha, a lista vem primeiro
    const rolagem = dy ? this.el.closest('.lista') : null;
    const linhas = dx ? this.el.closest(EM_LINHAS) : null;
    let melhor = null;
    let nota = Infinity;
    let reto = null; // o mais perto na mesma altura
    let notaReto = Infinity;
    const coluna = dy ? this.el.closest(COLUNA) : null;
    let deLado = null; // o mais perto na mesma coluna da janela, para quando não há nada na reta
    let notaDeLado = Infinity;
    for (const e of this.lista(raiz)) {
      if (e === this.el) continue;
      const r = e.getBoundingClientRect();
      const [u, v] = meio(r);
      const frente = (u - x) * dx + (v - y) * dy;
      if (frente <= 2) continue;
      // para o lado é o que está depois da borda, não um vizinho de cima ou de baixo mais estreito
      if (dx && (dx > 0 ? u <= de.right : u >= de.left)) continue;
      // o botão largo de cima ou de baixo, que cobre este de ponta a ponta, não está do lado dele
      if (dx && r.left <= de.left + 1 && r.right >= de.right - 1) continue;
      // o desvio conta pela folga entre as bordas: um botão largo logo abaixo não perde para um pequeno na diagonal
      const folga = dx ? Math.max(0, r.top - de.bottom, de.top - r.bottom) : Math.max(0, r.left - de.right, de.left - r.right);
      // para cima e para baixo não se pula de coluna: sem nada embaixo, o foco fica onde está
      if (dy && folga > frente) {
        const depois = dy > 0 ? r.top >= de.bottom - 2 : r.bottom <= de.top + 2;
        const d = frente + folga * 0.2;
        if (depois && coluna?.contains(e) && d < notaDeLado) {
          notaDeLado = d;
          deLado = e;
        }
        continue;
      }
      const lado = Math.abs((u - x) * dy - (v - y) * dx);
      const n = frente + folga * 4 + lado * 0.4 + (rolagem && !rolagem.contains(e) ? 1e5 : 0);
      if (n < nota) {
        nota = n;
        melhor = e;
      }
      if (dx && !folga && n < notaReto) {
        notaReto = n;
        reto = e;
      }
    }
    // no fim da linha passa para o que está ao lado, em vez de subir ou descer para outra linha da mesma lista
    if (reto && linhas?.contains(melhor)) melhor = reto;
    melhor ??= deLado;
    if (melhor) this.por(melhor);
  },
  confirmar() {
    if (!this.el?.isConnected) {
      this.atualizar(true);
      return;
    }
    this.el.click();
  },
};
