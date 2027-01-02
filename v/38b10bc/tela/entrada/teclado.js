// Teclado e mouse; dá para jogar só com o teclado. A mão esquerda anda (WASD), usa (E) e dá o dash (espaço ou Shift; segurar
// corre). A direita luta: J golpeia e segurado carrega, K solta o especial da arma e, segurado, carrega ele por inteiro, L ou F a magia, e O passa para a próxima. P troca o especial da arma. Q segurado abre a roda e a direção
// escolhe. Z e X giram a câmera e G inclina. Tab ou C abre o livro, N o nível, M o mapa, Esc pausa, 1 a 9 e 0 usam um espaço à mostra na
// barra e V mostra os outros; construindo, V passa para a aba seguinte de peças e T troca de andar. Com o mouse, clique golpeia e o botão direito arrastando gira.
const ACOES = { KeyC: 'livro', Tab: 'livro', KeyI: 'bolsa', KeyM: 'mapa', KeyN: 'nivel', Escape: 'menu', KeyR: 'girar', KeyB: 'reforma' };
const ACOES_JOGO = {
  Space: 'rolar', ShiftLeft: 'rolar', ShiftRight: 'rolar', KeyF: 'magia', KeyL: 'magia', KeyK: 'pesadoDesce',
  KeyT: 'travar', KeyV: 'virarBarra', KeyG: 'inclinar', KeyO: 'trocarMagia', KeyP: 'trocarEspecial',
};
const DASH = ['Space', 'ShiftLeft', 'ShiftRight'];
const LUTA = ['KeyJ', 'KeyK', 'KeyL']; // apertar uma destas passa a mirar sem o mouse
const JANELA = { KeyJ: 'confirmar', KeyK: 'usarSlot', KeyL: 'largarSlot' };
const ABAS = { KeyZ: 'abaAnterior', KeyX: 'abaProxima' };
const ZOOM = { Equal: 0.9, NumpadAdd: 0.9, Minus: 1.11, NumpadSubtract: 1.11 }; // segurar continua
// no mapa aberto; [ação, valor]. Andar por ele é com as mesmas teclas de andar
const MAPA = {
  KeyM: ['voltar'], Escape: ['voltar'], KeyC: ['livro'], Tab: ['livro'], KeyI: ['livro'], KeyZ: ['abaAnterior'], KeyX: ['abaProxima'],
  KeyJ: ['confirmar'], KeyE: ['confirmar'], Enter: ['confirmar'], Space: ['confirmar'],
  KeyK: ['tirarMarca'], Delete: ['tirarMarca'], Backspace: ['tirarMarca'],
  Equal: ['zoomMapa', 1.15], NumpadAdd: ['zoomMapa', 1.15], Minus: ['zoomMapa', 0.87], NumpadSubtract: ['zoomMapa', 0.87],
  Digit1: ['simbolo', 0], Digit2: ['simbolo', 1], Digit3: ['simbolo', 2], Digit4: ['simbolo', 3],
};
const SETAS = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
const LETRAS = { KeyW: [0, -1], KeyS: [0, 1], KeyA: [-1, 0], KeyD: [1, 0] };

export function ligarTeclado(c, tela) {
  addEventListener('keydown', (e) => {
    const contexto = c.contexto();
    const digitando = e.target.closest?.('input[type=text], input:not([type]), textarea');
    if (digitando && contexto !== 'texto') {
      if (e.code === 'Escape') e.target.blur();
      return;
    }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    c.mudarModo('teclado');
    if (contexto === 'menu' || contexto === 'texto') {
      if (contexto === 'texto' && c.aoDigitar?.(e)) return;
      if (e.code === 'Escape' && !e.repeat) {
        e.preventDefault();
        c.aoAgir('voltar');
      } else if (SETAS[e.code] && e.target.type !== 'range') {
        e.preventDefault();
        c.aoAgir('mover', SETAS[e.code]);
      }
      return;
    }
    if (!c.ligado) return;
    if (['Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
    const seta = SETAS[e.code] ?? LETRAS[e.code];
    if (contexto === 'mapa') {
      const acao = MAPA[e.code];
      if (acao || seta) e.preventDefault();
      if (acao && (!e.repeat || acao[0] === 'zoomMapa')) c.aoAgir(...acao);
      if (!seta && acao?.[0] !== 'confirmar') return;
      c.miraMouse = false; // sem o mouse, quem escolhe é a mira do meio
      if (seta) c.teclas.add(e.code);
      return;
    }
    if (contexto === 'janela' && seta) {
      c.miraMouse = false;
      c.aoAgir('mover', seta);
      return;
    }
    // construindo, as setas afastam a peça e quem anda é o WASD
    if (contexto === 'obra' && SETAS[e.code]) {
      c.miraMouse = false;
      c.aoAgir('ajuste', SETAS[e.code]);
      return;
    }
    if (contexto === 'jogo' && ZOOM[e.code]) c.aoZoom(ZOOM[e.code]);
    if (e.repeat) return;
    // num campo de texto marcado, confirmar é começar a escrever
    if (contexto === 'janela' && (e.code === 'Enter' || e.code === 'KeyJ') && c.aoEscrever?.()) {
      e.preventDefault();
      return;
    }
    // dentro de uma janela, Z e X trocam de aba em vez de girar
    if (contexto === 'janela' && ABAS[e.code]) {
      c.aoAgir(ABAS[e.code]);
      return;
    }
    if (contexto === 'janela' && JANELA[e.code]) {
      c.miraMouse = false;
      c.aoAgir(JANELA[e.code]);
      return;
    }
    // espaço num botão focado não pode clicar nele e rolar ao mesmo tempo
    if (e.code === 'Space') document.activeElement?.blur?.();
    c.teclas.add(e.code);
    if (LUTA.includes(e.code)) c.miraMouse = false;
    if (contexto === 'roda' && seta) {
      const [x, y] = c.ler().andar;
      if (x || y) c.aoAgir('apontar', Math.atan2(y, x));
    }
    if (contexto === 'obra' && (e.code === 'KeyJ' || e.code === 'Enter')) c.aoAgir('por');
    if (contexto === 'obra' && (e.code === 'Delete' || e.code === 'Backspace')) c.aoAgir('desmontar');
    if (contexto === 'obra' && e.code === 'KeyV') c.aoAgir('virarAba', 1);
    if (contexto === 'obra' && e.code === 'KeyT') c.aoAgir('trocarAndar');
    if (contexto === 'jogo' && e.code === 'KeyJ') {
      c.atacando = true;
      c.aoAgir('cliqueDesce');
    }
    if (e.code === 'KeyE') c.usar(true);
    if (e.code === 'KeyQ') c.aoAgir('rodaDesce');
    if (ACOES[e.code]) c.aoAgir(ACOES[e.code]);
    if (contexto === 'jogo' && ACOES_JOGO[e.code]) c.aoAgir(ACOES_JOGO[e.code]);
    if (/^Digit\d$/.test(e.code)) c.aoAgir('espaco', (Number(e.code[5]) + 9) % 10); // o 0 é o décimo
  });
  addEventListener('keyup', (e) => {
    if (!c.teclas.delete(e.code)) return;
    if (e.code === 'KeyJ') {
      c.segurando = false;
      c.aoAgir('cliqueSobe');
    }
    if (e.code === 'KeyK') c.aoAgir('pesadoSobe');
    if (DASH.includes(e.code) && !DASH.some((d) => c.teclas.has(d))) c.aoAgir('rolarSobe');
    if (e.code === 'KeyE') c.usar(false);
    if (e.code === 'KeyQ') c.aoAgir('rodaSobe');
  });

  let direito = null;
  addEventListener('mousemove', (e) => {
    c.mouse = { x: e.clientX, y: e.clientY };
    if (direito) {
      const andou = e.clientX - direito.x;
      direito.total += Math.abs(andou) + Math.abs(e.clientY - direito.y);
      direito.x = e.clientX;
      const desceu = e.clientY - direito.y;
      direito.y = e.clientY;
      if (direito.total > 6) c.aoGirar?.(-andou * 0.008, desceu * 0.004);
    }
    if (Math.hypot(e.movementX, e.movementY) > 6) {
      c.mudarModo('teclado');
      c.miraMouse = true;
    }
  });
  tela.addEventListener('contextmenu', (e) => e.preventDefault());
  tela.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      c.aoZoom(e.deltaY > 0 ? 1.1 : 0.91);
    },
    { passive: false },
  );
  tela.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse') return;
    c.mudarModo('teclado');
    c.miraMouse = true;
    c.mouse = { x: e.clientX, y: e.clientY };
    if (e.button === 2) direito = { x: e.clientX, y: e.clientY, total: 0 };
    else if (e.button === 1) {
      e.preventDefault();
      c.aoAgir('travar');
    } else if (e.button === 0 && !c.aoTocarChao(e.clientX, e.clientY, true)) {
      c.atacando = true;
      c.aoAgir('cliqueDesce');
    }
  });
  addEventListener('pointerup', (e) => {
    if (e.pointerType !== 'mouse') return;
    if (e.button === 0) c.aoSoltarChao?.(e.clientX, e.clientY);
    if (e.button === 0 && c.segurando) {
      c.atacando = false;
      c.aoAgir('cliqueSobe');
    }
    if (e.button === 2 && direito) {
      // clique direito sem arrastar cancela a construção
      if (direito.total <= 6) c.aoAgir('cancelar');
      direito = null;
    }
  });
}
