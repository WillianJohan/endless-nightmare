// Quem quebrou a trégua em cada vila de duendes. Vem de arquivo: o que estiver torto fica de fora.
const MAX = 500;
const VILA = /^duendes:-?\d{1,7},-?\d{1,7}$/;

export function limparTreguas(valor) {
  if (!valor || typeof valor !== 'object' || Array.isArray(valor)) return {};
  const limpo = Object.entries(valor).flatMap(([v, l]) => {
    const quem = VILA.test(v) && Array.isArray(l) ? l.filter((id) => typeof id === 'string' && /^p\d{1,15}$/.test(id)).slice(0, 64) : [];
    return quem.length ? [[v, quem]] : [];
  });
  return Object.fromEntries(limpo.slice(-MAX));
}
export const treguas = { campo: 'treguas', limpar: limparTreguas };
