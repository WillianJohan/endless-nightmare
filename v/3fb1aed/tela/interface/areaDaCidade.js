// A área da cidade de quem joga no papel do mapa e no minimapa: a soma dos círculos dos Carretéis, pintada, com a costura só na beira de fora.
import { carreteisDe } from '../../nucleo/cidade/area.js';

const PONTOS = 72; // por círculo
// os pedaços da beira de fora: [[x, z], [x, z]], sem o que cai dentro do círculo de outro Carretel
export function beiraDe(c) {
  const todos = carreteisDe(c).map((o) => ({ x: o.x + 0.5, z: o.z + 0.5 }));
  const em = (o, k) => [o.x + Math.cos((k / PONTOS) * Math.PI * 2) * c.raio, o.z + Math.sin((k / PONTOS) * Math.PI * 2) * c.raio];
  const fora = (o, [x, z]) => todos.every((q) => q === o || Math.hypot(x - q.x, z - q.z) >= c.raio);
  return todos.flatMap((o) => Array.from({ length: PONTOS }, (_, k) => k).filter((k) => fora(o, em(o, k + 0.5))).map((k) => [em(o, k), em(o, k + 1)]));
}
// `em(x, z)`: o ponto do mundo no desenho, { x, y }. `escala`: medidas por bloco
export function pintarCidade(g, c, em, escala) {
  g.save();
  g.beginPath();
  for (const o of carreteisDe(c)) {
    const p = em(o.x + 0.5, o.z + 0.5);
    g.moveTo(p.x + c.raio * escala, p.y);
    g.arc(p.x, p.y, c.raio * escala, 0, Math.PI * 2);
  }
  g.fillStyle = 'rgba(92, 168, 92, 0.24)';
  g.fill();
  g.beginPath();
  beiraDe(c).forEach(([a, b], k) => {
    if (k % 2) return; // um ponto sim, um não
    const [p, q] = [em(...a), em(...b)];
    g.moveTo(p.x, p.y);
    g.lineTo(q.x, q.y);
  });
  g.strokeStyle = '#2f6b3a';
  g.lineWidth = 2.5;
  g.lineCap = 'round';
  g.stroke();
  g.restore();
}
