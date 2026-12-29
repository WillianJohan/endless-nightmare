// O que se cava na rocha da caverna. Cada bloco aberto fica em `cavado` no registro do chunk dele ({ índice: 1 }), que é salvo e vai
// pela rede, e não fecha mais. Nada aqui sabe em que caverna ou nível está: basta o gerador responder `fechado` e `rochaEm`.
import { CHUNK } from './dados/regras.js';

const emVolta = [-1, 0, 1].flatMap((b) => [-1, 0, 1].map((a) => [a, b]));
const pedaco = (v) => Math.floor(v / CHUNK);
const indice = (x, z) => (z - pedaco(z) * CHUNK) * CHUNK + (x - pedaco(x) * CHUNK);
export const blocosDe = (chave, cavado = {}) => {
  const [cx, cz] = chave.split(',').map(Number);
  return Object.keys(cavado).map((i) => [cx * CHUNK + (i % CHUNK), cz * CHUNK + Math.floor(i / CHUNK)]);
};

export class Rocha {
  #gerador;
  constructor(gerador) {
    this.#gerador = gerador;
    this.abertos = new Set(); // "x,z" de cada bloco cavado
    this.finas = new Set(); // e dos que encostam neles: ali a rocha é mais fina, para se passar num túnel de um bloco
    this.vezes = new Map(); // chunk -> quantas vezes o chão dele mudou; a tela refaz a malha por aqui
  }
  // abre o bloco e mostra a rocha que apareceu em volta. Devolve os chunks carregados em que algo mudou
  abrir(x, z, chunks) {
    const mudaram = new Set();
    if (this.abertos.has(`${x},${z}`)) return mudaram;
    this.abertos.add(`${x},${z}`);
    for (const [a, b] of emVolta) {
      if (a || b) this.finas.add(`${x + a},${z + b}`);
      const c = chunks.get(`${pedaco(x + a)},${pedaco(z + b)}`);
      if (!c) continue;
      this.#mostrar(c, x + a, z + b);
      mudaram.add(c.chave);
    }
    for (const k of mudaram) this.vezes.set(k, (this.vezes.get(k) ?? 0) + 1);
    return mudaram;
  }
  // o visitante não guarda o que ficou longe
  esquecer(chave, cavado) {
    for (const [x, z] of blocosDe(chave, cavado)) this.abertos.delete(`${x},${z}`);
  }
  // um chunk que acabou de carregar: põe nele o que já se cavou ali e nos vizinhos
  aplicar(c, registros) {
    for (const [a, b] of emVolta) {
      const chave = `${c.cx + a},${c.cz + b}`;
      for (const [x, z] of blocosDe(chave, registros.get(chave)?.cavado))
        for (const [p, q] of emVolta) if (pedaco(x + p) === c.cx && pedaco(z + q) === c.cz) this.#mostrar(c, x + p, z + q);
    }
  }
  #mostrar(c, x, z) {
    const i = indice(x, z);
    if (!this.#gerador.fechado(x + 0.5, z + 0.5)) return;
    if (this.abertos.has(`${x},${z}`)) c.coisas.delete(i);
    else if (!c.coisas.has(i)) c.coisas.set(i, this.#gerador.rochaEm(x, z));
  }
  // a rocha da semente é curva e entra um pouco nos blocos de chão da beira; junto do que se cavou vale o bloco inteiro, senão essa
  // sobra taparia a entrada do túnel
  fechado(x, z) {
    if (!this.abertos.size) return this.#gerador.fechado(x, z);
    const [i, j] = [Math.floor(x), Math.floor(z)];
    const k = `${i},${j}`;
    if (this.abertos.has(k)) return false;
    return this.finas.has(k) ? this.#gerador.fechado(i + 0.5, j + 0.5) : this.#gerador.fechado(x, z);
  }
  aberto(x, z) {
    return this.abertos.size > 0 && this.abertos.has(`${Math.floor(x)},${Math.floor(z)}`);
  }
  // de 0 a 1, quanto o ponto é chão cavado: 1 dentro do bloco, sumindo em um bloco de distância. É a borda da pintura do chão
  chao(x, z) {
    if (!this.abertos.size) return 0;
    let k = 0;
    for (const [a, b] of emVolta) {
      const [i, j] = [Math.floor(x) + a, Math.floor(z) + b];
      if (!this.abertos.has(`${i},${j}`)) continue;
      k = Math.max(k, 1 - Math.hypot(x - Math.max(i, Math.min(i + 1, x)), z - Math.max(j, Math.min(j + 1, z))));
    }
    return k;
  }
}
