// A fila dos avisos no toque: um por vez, para não tapar o jogo. Perigo passa na frente; o bilhete espera a calmaria.
export const PERIGO = 2;
export const COMUM = 1;
export const BILHETE = 0;
const MINIMO = 1500; // quanto um aviso fica antes de dar lugar a outro do mesmo peso
const LIDO = 4000; // o bilhete interrompido antes disto volta depois
const ESPERA = [60000, 5000, 8000]; // por peso: esperou mais que isto, já não interessa

export class Fila {
  constructor() {
    this.espera = [];
    this.atual = null;
  }
  // `a`: { chave, peso, ms }; o novo toma o lugar do que tem a mesma chave
  por(a, agora) {
    this.espera = this.espera.filter((o) => o.chave !== a.chave);
    const novo = { ...a, chegou: agora };
    if (this.atual?.chave === a.chave) this.#mostrar(novo, agora);
    else this.espera.push(novo);
  }
  #mostrar(a, agora) {
    this.atual = { ...a, em: agora };
  }
  #interromper(agora) {
    const a = this.atual;
    this.atual = null;
    if (a.peso === BILHETE && agora - a.em < LIDO) this.espera.unshift(a);
  }
  // o que deve estar na tela agora, ou null
  passo(agora, calmo) {
    if (this.atual && agora - this.atual.em >= this.atual.ms) this.atual = null;
    if (this.atual?.peso === BILHETE && !calmo) this.#interromper(agora);
    this.espera = this.espera.filter((a) => agora - a.chegou <= ESPERA[a.peso]);
    let vez = null;
    for (const a of this.espera) if ((a.peso !== BILHETE || calmo) && (!vez || a.peso > vez.peso)) vez = a;
    if (!vez) return this.atual;
    if (this.atual) {
      const cede = vez.peso > this.atual.peso || (vez.peso === this.atual.peso && vez.peso !== BILHETE && agora - this.atual.em >= MINIMO);
      if (!cede) return this.atual;
      this.#interromper(agora);
    }
    this.espera = this.espera.filter((a) => a !== vez);
    this.#mostrar(vez, agora);
    return this.atual;
  }
}
