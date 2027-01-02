// matriz 2x3 no sentido do canvas: [a, b, c, d, tx, ty]
export const junta = (...ms) => ms.reduce((A, B) => [
  A[0] * B[0] + A[2] * B[1], A[1] * B[0] + A[3] * B[1], A[0] * B[2] + A[2] * B[3], A[1] * B[2] + A[3] * B[3],
  A[0] * B[4] + A[2] * B[5] + A[4], A[1] * B[4] + A[3] * B[5] + A[5]
]);
export const mover = (x, y) => [1, 0, 0, 1, x, y];
export const girar = (a) => [Math.cos(a), Math.sin(a), -Math.sin(a), Math.cos(a), 0, 0];
export const esticar = (x, y) => [x, 0, 0, y, 0, 0];
export const emTorno = (x, y, a) => junta(mover(x, y), girar(a), mover(-x, -y));
export const mistura = (a, b, k) => a + (b - a) * k;
export const limita = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const suave = (k) => { const q = limita(k); return q * q * (3 - 2 * q); };
export const dispara = (k) => 1 - (1 - limita(k)) ** 3; // sai rápido e freia
