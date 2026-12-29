// O povo das vilas no mundo: aparece com quem chega perto e some com quem se afasta. Salva-se só quem morreu há pouco e quem deve.
// Só existe onde os encontros estão ligados (`comViajantes`, em viajantes.js). Vem depois dos golens, que criam `m.culpas`.
import { POVO } from '../dados/vilas/povo.js';
import { camadaDe } from '../andares.js';
import { limparCulpas, limparPovo } from '../salvo/mundo/povo.js';
import { esvaziar, povoar } from '../vilas/moradores.js';
import { cuidarDasPortas } from '../vilas/portas.js';

export const moradores = {
  nome: 'moradores',
  iniciar(m, dados) {
    m.mortosDeVila = new Map(Object.entries(limparPovo(dados.povo))); // lugar -> a hora em que vem outro
    m.vendas = new Map(); // lugar -> o que ele ainda tem hoje
    m.suspeitos = new Map(); // quem fez mal a alguém e foi embora (vilas/denuncia.js)
    m.portoesAbertos = new Map(); // com a vila fechada, desde quando cada portão está aberto
    m.fechadas = new Set(); // as vilas de portas fechadas
    for (const [vila, lista] of Object.entries(limparCulpas(dados.culpas))) {
      m.culpas.set(vila, Object.fromEntries(Object.entries(lista).map(([id, deve]) => [id, { n: 0, em: 0, ate: 0, deve }])));
      m.fechadas.add(vila);
    }
  },
  passo(m) {
    if (!m.comViajantes || m.passos % 20 !== 10) return;
    const gente = m.presentes.filter((j) => camadaDe(j.z) === 0);
    esvaziar(m, (v) => !gente.some((j) => Math.hypot(j.x - v.x, j.z - v.z) < v.raio + POVO.perto + POVO.folga));
    const vilas = new Map(gente.flatMap((j) => m.terreno.vilasPerto(j.x, j.z, POVO.perto)).map((v) => [v.id, v]));
    for (const v of vilas.values()) {
      if (!m.terreno.chunks.has(`${Math.floor(v.x / 32)},${Math.floor(v.z / 32)}`)) continue;
      povoar(m, v);
      cuidarDasPortas(m, v);
    }
  },
  cabecalho(m) {
    const mortos = [...m.mortosDeVila].filter(([, volta]) => volta > m.tempo);
    const devem = [...m.culpas]
      .map(([vila, lista]) => [vila, Object.fromEntries(Object.entries(lista).filter(([, c]) => c.deve > 0).map(([id, c]) => [id, c.deve]))])
      .filter(([, lista]) => Object.keys(lista).length);
    return { ...(mortos.length && { povo: Object.fromEntries(mortos) }), ...(devem.length && { culpas: Object.fromEntries(devem) }) };
  },
};
