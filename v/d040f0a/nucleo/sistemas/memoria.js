// Os chunks vivos acompanham quem joga, e o que foi catado cresce de novo.
export const memoria = {
  nome: 'memoria',
  passo(m) {
    if (m.passos % 10 === 0) m.chunksVivos(true);
    else m.chunkQueFalta();
    if (m.passos % 100 === 0) for (const chave of m.terreno.chunks.keys()) m.terreno.crescer(chave, m.tempo);
  },
};
