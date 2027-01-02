// Tela de toque: alavanca no lado esquerdo; no direito, um dedo arrastado gira a câmera, e dois
// aproximam (pinça) e giram (torção ou arrasto). Construindo, um dedo leva a peça e dois giram a câmera; a alavanca
// só nasce no direcional desenhado no canto, e o resto da tela inteira é da edição.
const INCLINA = 0.005; // por pixel: 200 pixels vão de uma ponta à outra
const CURSO = 52; // pixels do centro até a alavanca toda aberta
const FOLGA = 14; // em volta do direcional fixo, o dedo que erra por pouco ainda anda
export function ligarToque(c, tela) {
  const dedos = new Map();
  let onde = null; // o dedo que leva a peça
  const par = () => {
    const [p, q] = [...dedos.values()];
    if (!q) return null;
    return { d: Math.hypot(p[0] - q[0], p[1] - q[1]), a: Math.atan2(q[1] - p[1], q[0] - p[0]), x: (p[0] + q[0]) / 2 };
  };
  const puxar = (a, e) => {
    const dx = e.clientX - a.x;
    const dy = e.clientY - a.y;
    const d = Math.hypot(dx, dy);
    const k = Math.min(1, d / CURSO) / (d || 1);
    a.dx = dx * k;
    a.dy = dy * k;
    c.aoAlavanca?.(a);
  };
  const nascer = (e, x, y) => {
    c.alavanca = { id: e.pointerId, x, y, dx: 0, dy: 0, em: e.timeStamp };
    tela.setPointerCapture(e.pointerId);
    puxar(c.alavanca, e);
  };
  tela.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse') return;
    c.mudarModo('toque');
    const editando = c.construindo || c.reformando;
    // o direcional fixo vem antes de tudo: dá para andar com a peça na outra mão
    const fixo = editando && !c.alavanca && c.direcional?.();
    if (fixo && Math.hypot(e.clientX - fixo.x, e.clientY - fixo.y) <= fixo.raio + FOLGA) {
      nascer(e, fixo.x, fixo.y);
      return;
    }
    // dando ordem a um Pontinho, o dedo numa construção que serve a escolhe; fora dela, anda e gira como sempre
    if (c.escolhendo && !editando && c.aoTocarChao(e.clientX, e.clientY, false)) return;
    if (c.construindo && c.arrasta) {
      // o segundo dedo: a peça fica onde está e a câmera gira
      dedos.set(c.arrasta, onde);
      c.arrasta = null;
      dedos.set(e.pointerId, [e.clientX, e.clientY]);
      return;
    }
    // no modo construção o dedo pega a peça em qualquer lugar da tela; fora dela, gira a câmera
    if (c.reformando && !dedos.size && !c.arrasta && !c.construindo && c.aoTocarChao(e.clientX, e.clientY, false)) {
      c.arrasta = e.pointerId;
      onde = [e.clientX, e.clientY];
      return;
    }
    if (c.construindo && !dedos.size) {
      c.arrasta = e.pointerId;
      onde = [e.clientX, e.clientY];
      c.aoTocarChao(e.clientX, e.clientY, false);
      return;
    }
    if (!editando && !c.alavanca && e.clientX < innerWidth * 0.5) {
      nascer(e, e.clientX, e.clientY);
      return;
    }
    // pinça que começou no lado da alavanca: se ela acabou de nascer e mal saiu do lugar, os dois dedos são a pinça
    const a = c.alavanca;
    if (!editando && a && e.timeStamp - a.em < 400 && Math.hypot(a.dx, a.dy) < 0.25) {
      dedos.set(a.id, [a.x, a.y]);
      c.alavanca = null;
      c.aoAlavanca?.(null);
    }
    dedos.set(e.pointerId, [e.clientX, e.clientY]);
  });
  tela.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse') return;
    if (e.pointerId === c.arrasta) {
      onde = [e.clientX, e.clientY];
      c.aoTocarChao(e.clientX, e.clientY, false);
      return;
    }
    const a = c.alavanca;
    if (a?.id === e.pointerId) {
      puxar(a, e);
      return;
    }
    if (!dedos.has(e.pointerId)) return;
    const [de, deY] = dedos.get(e.pointerId);
    // para os lados gira; para baixo puxa o chão de longe para dentro da tela
    if (dedos.size === 1 && !c.construindo) c.aoGirar?.(-(e.clientX - de) * 0.008, (e.clientY - deY) * INCLINA);
    const antes = par();
    dedos.set(e.pointerId, [e.clientX, e.clientY]);
    const depois = par();
    if (!antes || !depois || antes.d < 20 || depois.d < 20) return;
    c.aoZoom(antes.d / depois.d);
    const torce = Math.atan2(Math.sin(depois.a - antes.a), Math.cos(depois.a - antes.a));
    c.aoGirar?.(torce - (depois.x - antes.x) * 0.008);
  });
  const solta = (e) => {
    if (e.pointerType === 'mouse') return;
    dedos.delete(e.pointerId);
    if (e.pointerId === c.arrasta) {
      c.arrasta = null;
      c.aoSoltarChao?.(e.clientX, e.clientY);
    }
    if (c.alavanca?.id === e.pointerId) {
      c.alavanca = null;
      c.aoAlavanca?.(null);
    }
  };
  addEventListener('pointerup', solta);
  addEventListener('pointercancel', solta);
}
