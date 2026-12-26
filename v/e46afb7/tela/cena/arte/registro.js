// Onde todo desenho se inscreve. Desenho novo entra com uma chamada daqui, sem mexer no laço nem no atlas.
// Cada um é desenhado em "pixels de desenho" (64 por bloco), com o pé em (0, 0) e a altura para cima (y negativo).
export const DESENHOS = new Map();
let n = 100;

// e: escala ao assar; contorno: grossura do nanquim de fora (0 não tem); linha: contorno na cor de linha das plantas
export function desenho(nome, fn, { e = 1, contorno = 5, cor = null, linha = false, semente = null } = {}) {
  DESENHOS.set(nome, { nome, fn, e, contorno, cor, linha, semente: semente ?? (n += 7919) });
}
export const tem = (nome) => DESENHOS.has(nome);
