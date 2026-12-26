// Teclado e mouse. WASD anda, clique golpeia e segurar carrega, espaço rola, F magia, Q segurado abre a roda, Z e X giram,
// botão direito arrastando gira, E usa, Tab ou C abre o livro, M o mapa, Esc pausa, 1 a 9 e 0 usam um espaço à mostra
// na barra e V mostra os outros.
const ACOES = { KeyC: 'livro', Tab: 'livro', KeyI: 'bolsa', KeyM: 'mapa', Escape: 'menu', KeyR: 'girar' };
const ACOES_JOGO = { Space: 'rolar', KeyF: 'magia', KeyT: 'travar', KeyV: 'virarBarra' };
const ABAS = { KeyZ: 'abaAnterior', KeyX: 'abaProxima' };
const ZOOM = { Equal: 0.9, NumpadAdd: 0.9, Minus: 1.11, NumpadSubtract: 1.11 }; // segurar continua
const SETAS = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };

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
    if (contexto === 'janela' && SETAS[e.code]) {
      c.aoAgir('mover', SETAS[e.code]);
      return;
    }
    if (contexto === 'jogo' && ZOOM[e.code]) c.aoZoom(ZOOM[e.code]);
    if (e.repeat) return;
    // dentro de uma janela, Z e X trocam de aba em vez de girar
    if (contexto === 'janela' && ABAS[e.code]) {
      c.aoAgir(ABAS[e.code]);
      return;
    }
    // espaço num botão focado não pode clicar nele e rolar ao mesmo tempo
    if (e.code === 'Space') document.activeElement?.blur?.();
    c.teclas.add(e.code);
    if (e.code === 'KeyE') c.usar(true);
    if (e.code === 'KeyQ') c.aoAgir('rodaDesce');
    if (ACOES[e.code]) c.aoAgir(ACOES[e.code]);
    if (contexto === 'jogo' && ACOES_JOGO[e.code]) c.aoAgir(ACOES_JOGO[e.code]);
    if (/^Digit\d$/.test(e.code)) c.aoAgir('espaco', (Number(e.code[5]) + 9) % 10); // o 0 é o décimo
  });
  addEventListener('keyup', (e) => {
    if (!c.teclas.delete(e.code)) return;
    if (e.code === 'KeyE') c.usar(false);
    if (e.code === 'KeyQ') c.aoAgir('rodaSobe');
  });

  let direito = null;
  addEventListener('mousemove', (e) => {
    c.mouse = { x: e.clientX, y: e.clientY };
    if (direito) {
      const andou = e.clientX - direito.x;
      direito.total += Math.abs(andou);
      direito.x = e.clientX;
      if (direito.total > 6) c.aoGirar?.(-andou * 0.008);
    }
    if (Math.hypot(e.movementX, e.movementY) > 6) c.mudarModo('teclado');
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
    c.mouse = { x: e.clientX, y: e.clientY };
    if (e.button === 2) direito = { x: e.clientX, total: 0 };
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
