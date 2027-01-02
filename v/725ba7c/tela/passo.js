// O passo da peça pelas setinhas, construindo: cada toque anda um quadrado para o lado da TELA que a seta aponta. Sem DOM.
// Câmera mais ou menos reta com os quadrados: a seta vale o eixo da grade mais perto dela.
// Câmera na diagonal: nenhum eixo está de lado nem de pé na tela, e os quadrados aparecem como tijolos. Para os lados, a peça vai ao vizinho
// de quina, que está na mesma fileira da tela; para cima e para baixo ela passa à fileira seguinte, um tico para cada lado por vez, e
// segue reta. Assim se chega a todo quadrado, e a seta contrária sempre desfaz a anterior.
const QUARTO = Math.PI / 2;
const DIAGONAL = (12 * Math.PI) / 180; // a até 12 graus dos 45 a câmera conta como na diagonal

// os passos [dx, dz] que servem para a seta [kx, ky] com a câmera em `angulo`, o preferido primeiro
export function passos([kx, ky], angulo, x, z) {
  const volta = ((angulo % QUARTO) + QUARTO) % QUARTO;
  const [s, c] = [Math.sin(angulo), Math.cos(angulo)];
  if (Math.abs(volta - QUARTO / 2) < DIAGONAL) {
    const [sx, sz] = [Math.sign(s), Math.sign(c)];
    if (kx) return [[kx * sz, -kx * sx]];
    const [emX, emZ] = [[ky * sx, 0], [0, ky * sz]];
    return ((x + z) & 1) === (ky > 0 ? 1 : 0) ? [emZ, emX] : [emX, emZ];
  }
  const dx = kx * c + ky * s;
  const dz = ky * c - kx * s;
  return [Math.abs(dx) > Math.abs(dz) ? [Math.sign(dx), 0] : [0, Math.sign(dz)]];
}
// para onde a peça em `de` vai. `longe(x, z)`: a distância até quem constrói. No limite ela fica onde está, e o toque contrário já responde
export function andarPeca(de, k, angulo, longe, alcance) {
  const agora = longe(de.x, de.z);
  for (const [dx, dz] of passos(k, angulo, de.x, de.z)) {
    const [x, z] = [de.x + dx, de.z + dz];
    const d = longe(x, z);
    if (d <= alcance || d < agora) return { x, z };
  }
  return { x: de.x, z: de.z };
}
