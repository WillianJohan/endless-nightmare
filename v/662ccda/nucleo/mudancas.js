// O que mudou em cada chunk, para a sala mandar só isso. Mudança de peça se anota pela peça; qualquer outra (item largado, árvore
// cortada, rocha cavada) pede o registro inteiro. Cada mudança sobe a versão do chunk.
const MUITAS = 400; // peças anotadas num chunk; acima disso, o registro inteiro sai mais barato

export class Mudancas {
  #chunks = new Map(); // chave -> { v, inteiro, pecas }: a versão, a da última mudança que não foi de peça e, por peça, [versão, versão do que não foi só acender]

  #de(chave) {
    let c = this.#chunks.get(chave);
    if (!c) this.#chunks.set(chave, (c = { v: 0, inteiro: 0, pecas: new Map() }));
    return c;
  }
  versao(chave) {
    return this.#chunks.get(chave)?.v ?? 0;
  }
  tudo(chave) {
    const c = this.#de(chave);
    c.inteiro = ++c.v;
    c.pecas.clear();
  }
  // `soAcendeu`: mudou apenas se ela está ligada
  peca(chave, id, soAcendeu = false) {
    const c = this.#de(chave);
    if (c.pecas.size >= MUITAS && !c.pecas.has(id)) return this.tudo(chave);
    c.v++;
    c.pecas.set(id, [c.v, soAcendeu ? (c.pecas.get(id)?.[1] ?? 0) : c.v]);
  }
  // o que mudou depois da versão `v`: { pecas, acesas } com os ids, ou null se só o registro inteiro conta
  desde(chave, v) {
    const c = this.#de(chave);
    if (v < c.inteiro) return null;
    const pecas = [];
    const acesas = [];
    for (const [id, [ultima, cheia]] of c.pecas)
      if (cheia > v) pecas.push(id);
      else if (ultima > v) acesas.push(id);
    return { pecas, acesas };
  }
}
