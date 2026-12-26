// Tela de toque: alavanca no lado esquerdo; no direito, dois dedos aproximam (pinça) e giram a câmera (torção ou arrasto).
export function ligarToque(c, tela) {
  const dedos = new Map();
  const par = () => {
    const [p, q] = [...dedos.values()];
    if (!q) return null;
    return { d: Math.hypot(p[0] - q[0], p[1] - q[1]), a: Math.atan2(q[1] - p[1], q[0] - p[0]), x: (p[0] + q[0]) / 2 };
  };
  tela.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse') return;
    c.mudarModo('toque');
    if (c.construindo && e.clientX > innerWidth * 0.4 && !c.arrasta) {
      c.arrasta = e.pointerId;
      c.aoTocarChao(e.clientX, e.clientY, false);
      return;
    }
    if (!c.alavanca && e.clientX < innerWidth * 0.5) {
      c.alavanca = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 };
      tela.setPointerCapture(e.pointerId);
      c.aoAlavanca?.(c.alavanca);
      return;
    }
    dedos.set(e.pointerId, [e.clientX, e.clientY]);
  });
  tela.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse') return;
    if (e.pointerId === c.arrasta) {
      c.aoTocarChao(e.clientX, e.clientY, false);
      return;
    }
    const a = c.alavanca;
    if (a?.id === e.pointerId) {
      const dx = e.clientX - a.x;
      const dy = e.clientY - a.y;
      const d = Math.hypot(dx, dy);
      const k = Math.min(1, d / 52) / (d || 1);
      a.dx = dx * k;
      a.dy = dy * k;
      c.aoAlavanca?.(a);
      return;
    }
    if (!dedos.has(e.pointerId)) return;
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
    if (e.pointerId === c.arrasta) c.arrasta = null;
    if (c.alavanca?.id === e.pointerId) {
      c.alavanca = null;
      c.aoAlavanca?.(null);
    }
  };
  addEventListener('pointerup', solta);
  addEventListener('pointercancel', solta);
}
