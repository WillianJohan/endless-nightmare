// Confere um mundo que veio de arquivo antes de aceitar: só passa o que o jogo conhece, com números de verdade.
// Cada assunto tem o seu limpador em salvo/.
import { LONGE, num, texto } from './salvo/comum.js';
import { temGerador } from './gerador.js';
import { DO_CHUNK, DO_JOGADOR, DO_MUNDO } from './salvo/indice.js';

export { limparItem } from './salvo/comum.js';
export const JOGO = 'endless-nightmare';

function limparRegistro(chave, r) {
  const s = { g: num(r.g, 1, 1000, 1) };
  for (const { campo, limpar } of DO_CHUNK) {
    const limpo = limpar(r[campo] ?? {}, chave);
    if (limpo !== undefined) s[campo] = limpo;
  }
  return s;
}

export function exportar(cabecalho, registros) {
  const jogadores = {};
  for (const [id, { chave, ...j }] of Object.entries(cabecalho.jogadores)) jogadores[id] = j; // a chave é segredo de cada visitante
  return JSON.stringify({ jogo: JOGO, ...cabecalho, id: undefined, jogadores, registros });
}
export function importar(conteudo) {
  let d;
  try {
    d = JSON.parse(conteudo);
  } catch {
    throw new Error('Este arquivo não é um mundo do jogo.');
  }
  if (d?.jogo !== JOGO || !d.jogadores || !Array.isArray(d.registros)) throw new Error('Este arquivo não é um mundo do jogo.');
  if (d.formato !== 1 || !temGerador(d.gerador ?? 1)) throw new Error('Este mundo é de uma versão mais nova do jogo.');
  try {
    const doMundo = {};
    for (const { campo, limpar } of DO_MUNDO) doMundo[campo] = limpar(d[campo], DO_JOGADOR);
    const registros = d.registros
      .filter((r) => Array.isArray(r) && /^-?\d+,-?\d+$/.test(r[0]) && r[1])
      .map(([k, r]) => [k, limparRegistro(k, r)]);
    return {
      formato: 1,
      gerador: d.gerador ?? 1,
      nome: texto(d.nome, 24) || 'Mundo',
      semente: String(d.semente ?? '').slice(0, 40),
      tempo: num(d.tempo, 0, LONGE),
      prox: Math.floor(num(d.prox, 1, 1e12)),
      ...doMundo,
      registros,
    };
  } catch {
    throw new Error('Este arquivo está estragado e não dá para abrir.');
  }
}
