// Onde fica a seta que aponta a trouxa ou a cama: na direção dela, o mais perto da beirada que der sem ficar atrás de nada.
// Só conta pixels. `a` é o ângulo na tela, `raio` é meia seta com o rótulo e `tapados` são os retângulos já ocupados.
export function posicaoSeta({ a, tela, raio, tapados }) {
  const cx = tela.largura / 2;
  const cy = tela.altura / 2;
  const cos = Math.cos(a);
  const sin = Math.sin(a);
  const borda = Math.min((cx - raio) / Math.abs(cos || 1e-6), (cy - raio) / Math.abs(sin || 1e-6));
  const em = (q) => ({ x: cx + cos * q, y: cy + sin * q });
  const livre = ({ x, y }) =>
    x >= raio && y >= raio && x <= tela.largura - raio && y <= tela.altura - raio &&
    tapados.every((r) => x + raio <= r.left || x - raio >= r.right || y + raio <= r.top || y - raio >= r.bottom);
  // primeiro na própria direção, vindo da beirada; se ela estiver toda tapada, um pouco para um lado ou para o outro
  for (const desvio of [0, 0.15, -0.15, 0.3, -0.3, 0.5, -0.5, 0.8, -0.8]) {
    const c = Math.cos(a + desvio);
    const s = Math.sin(a + desvio);
    const max = Math.min((cx - raio) / Math.abs(c || 1e-6), (cy - raio) / Math.abs(s || 1e-6));
    for (let q = max; q >= raio * 1.5; q -= 4) {
      const p = { x: cx + c * q, y: cy + s * q };
      if (livre(p)) return p;
    }
  }
  return em(borda);
}
export const caixaDe = ({ x, y }, raio) => ({ left: x - raio, right: x + raio, top: y - raio, bottom: y + raio });
