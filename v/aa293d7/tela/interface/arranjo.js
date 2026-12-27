// Onde vai cada marca do mapa e o nome dela, sem cobrir nem cortar. Só conta pixels do desenho.
// Entram as marcas já na ordem de importância: { x, y, lado, nome, largura } (`largura` é a do nome escrito).
const cruza = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
const caixa = (x, y, w, h) => ({ left: x - w / 2, right: x + w / 2, top: y - h / 2, bottom: y + h / 2 });
const dentro = (c, tela) => c.left >= 2 && c.top >= 2 && c.right <= tela.largura - 2 && c.bottom <= tela.altura - 2;
export const ALTURA_NOME = 24;

export function arrumar(marcas, tela, tapados = []) {
  const ocupado = [...tapados];
  // o desenho fica no lugar certo; se já houver outro ali, sai para o lado e um risco liga ao ponto
  const postas = marcas.map((m) => {
    const lado = m.lado;
    const preso = (v, max) => Math.max(lado / 2 + 2, Math.min(max - lado / 2 - 2, v));
    const em = { x: preso(m.x, tela.largura), y: preso(m.y, tela.altura) };
    let onde = em;
    busca: for (let volta = 0; volta <= 5; volta++) {
      for (let k = 0; k < (volta ? volta * 8 : 1); k++) {
        const a = (k / (volta * 8 || 1)) * Math.PI * 2 - Math.PI / 2;
        const p = { x: preso(em.x + Math.cos(a) * volta * lado * 0.55, tela.largura), y: preso(em.y + Math.sin(a) * volta * lado * 0.55,
          tela.altura) };
        if (ocupado.some((c) => cruza(c, caixa(p.x, p.y, lado * 0.8, lado * 0.8)))) continue;
        onde = p;
        break busca;
      }
    }
    ocupado.push(caixa(onde.x, onde.y, lado * 0.8, lado * 0.8));
    return { ...m, em, x: onde.x, y: onde.y, rotulo: null };
  });
  // o nome vai embaixo, em cima ou de um dos lados; sem lugar, só aparece com o foco ou o ponteiro em cima
  for (const m of postas) {
    const w = m.largura + 6;
    const h = ALTURA_NOME;
    const d = m.lado * 0.4 + h / 2;
    const l = m.lado * 0.4 + w / 2 + 2;
    for (const [x, y] of [[m.x, m.y + d], [m.x, m.y - d], [m.x + l, m.y], [m.x - l, m.y]]) {
      const c = caixa(x, y, w, h);
      if (!dentro(c, tela) || ocupado.some((o) => cruza(o, c))) continue;
      ocupado.push(c);
      m.rotulo = { x, y, ...c };
      break;
    }
  }
  return postas;
}

// marcas iguais e encostadas viram uma, com a conta
export function juntarMarcas(marcas, perto = 34) {
  const sai = [];
  for (const m of marcas) {
    const igual = sai.find((o) => o.tipo && o.tipo === m.tipo && Math.hypot(o.x - m.x, o.y - m.y) < perto);
    if (igual) igual.quantas++;
    else sai.push({ ...m, quantas: 1 });
  }
  return sai.map((m) => (m.quantas > 1 ? { ...m, nome: `${m.nome} (${m.quantas})` } : m));
}

// A vista que mostra todos os pontos do mundo ({ x, z }; o primeiro é quem joga): o meio deles e quantos pixels vale um bloco.
// Se nem com o menor aumento couber, fica em quem joga, e o que sobrar vira seta.
export const ESCALA = { menor: 0.4, enquadra: 0.6, normal: 4, maior: 9 };
export function enquadrar(pontos, tela, folga = { x: 100, y: 60 }) {
  const eixo = (k) => [Math.min(...pontos.map((p) => p[k])), Math.max(...pontos.map((p) => p[k]))];
  const [x0, x1] = eixo('x');
  const [z0, z1] = eixo('z');
  const cabe = Math.min((tela.largura - 2 * folga.x) / (x1 - x0 || 1), (tela.altura - 2 * folga.y) / (z1 - z0 || 1));
  if (cabe < ESCALA.enquadra) return { x: pontos[0].x, z: pontos[0].z, escala: ESCALA.enquadra };
  const escala = Math.min(ESCALA.normal, cabe);
  // perto de quem joga, o mapa fica centrado nele, como sempre
  const [eu] = pontos;
  const longe = (de, ate, papel, margem) => Math.abs(ate - de) * escala > papel / 2 - margem;
  const sobra = (p) => !longe(eu.x, p.x, tela.largura, folga.x) && !longe(eu.z, p.z, tela.altura, folga.y);
  return pontos.every(sobra) ? { x: eu.x, z: eu.z, escala } : { x: (x0 + x1) / 2, z: (z0 + z1) / 2, escala };
}

// O que ficou fora do papel vira uma seta só por direção (oito), com o mais perto na frente. As marcas entram já projetadas
// ({ x, y }) e com a distância `d`; saem [{ lado, a, x, y, marcas }], com o ponto na beirada.
export function rumos(fora, tela) {
  const lados = new Map();
  for (const m of fora) {
    const lado = (Math.round(Math.atan2(m.y - tela.altura / 2, m.x - tela.largura / 2) / (Math.PI / 4)) + 8) % 8;
    if (!lados.has(lado)) lados.set(lado, []);
    lados.get(lado).push(m);
  }
  return [...lados].map(([lado, marcas]) => {
    marcas.sort((a, b) => a.d - b.d);
    const a = (lado * Math.PI) / 4;
    // nas quinas, o raio vai até o canto do papel, que é mais largo que alto
    const c = Math.sign(Math.round(Math.cos(a) * 2));
    const s = Math.sign(Math.round(Math.sin(a) * 2));
    return { lado, a: Math.atan2((s * tela.altura) / 2, (c * tela.largura) / 2), x: ((c + 1) / 2) * tela.largura,
      y: ((s + 1) / 2) * tela.altura, marcas };
  });
}
