// O humor de cada morador: a cada amanhecer ele anda metade do caminho até o alvo do dia, que sai do que aconteceu na véspera. Os
// motivos ficam guardados em `porques`, e é deles que saem a ficha, as falas e o que segura quem ia embora.
import { CIDADE_SUA as C } from '../dados/cidade.js';
import { DIA } from '../dados/regras.js';
import { motivosDaDefesa } from './ataque.js';
import { motivosDoPrefeito } from './prefeito.js';
import { motivosDoTrabalho } from './trabalho.js';

const { humor: H, segura: S } = C;
const limita = (n, de, ate) => Math.min(ate, Math.max(de, n));
// [no primeiro dia, a mais a cada dia seguido, até]
const seguido = ([um, mais, fim], dias) => Math.max(fim, um + mais * (Math.max(1, dias) - 1));

// de onde sai o alvo de hoje: [[motivo, quanto]]
export function motivosDe(m, g) {
  const c = m.cidade;
  const tem = (j) => g.jeitos.includes(j);
  const l = [];
  const poe = (k, n) => n && l.push([k, n]);
  if (g.comeu === 'nada') poe('fome', seguido(H.fome, g.fome));
  else if (g.comeu) poe(g.comeu, H[g.comeu] + (g.comeu === 'prato' && tem('comilao') ? H.comilao : 0));
  if (!m.leitos.has(g.id)) poe('relento', seguido(H.relento, g.relento));
  else if (c.noite[1]) {
    const escuro = g.breu * 2 > c.noite[1];
    if (!escuro) poe('luz', H.luz);
    else if (!tem('filhoDoEscuro')) poe('escuro', H.escuro);
  }
  const dobra = tem('medroso') ? 2 : 1;
  if (c.segura >= S.alta) poe('segura', H.segura * dobra);
  else if (c.segura < S.baixa) poe('inseguro', H.inseguro * dobra);
  if (Object.values(g.hoje).some((n) => n & 3)) poe('atencao', H.atencao);
  if (Object.values(g.hoje).some((n) => n & 4)) poe('ofendido', H.ofendido);
  if (Object.keys(g.apanhou).length) poe('apanhou', H.inseguro);
  if (tem('dorminhoco')) poe('dorminhoco', H.dorminhoco);
  if (tem('resmungao')) poe('resmungao', H.resmungao);
  if (c.gente.some((o) => o !== g && o.casa === g.casa && g.casa && o.jeitos.includes('conversador'))) poe('conversador', H.conversador);
  return [...l, ...motivosDoTrabalho(g), ...motivosDoPrefeito(m), ...motivosDaDefesa(m)];
}
// o humor do dia novo
export function amanhecerDe(m, g) {
  g.relento = m.leitos.has(g.id) ? 0 : g.relento + 1;
  g.porques = motivosDe(m, g);
  const alvo = limita(H.base + g.porques.reduce((s, [, n]) => s + n, 0), 0, 100);
  g.animo = Math.round((g.animo + (alvo - g.animo) / 2) * 10) / 10;
  g.baixo = g.animo < H.trouxa ? g.baixo + 1 : 0;
}
// os dois que mais pesam contra
export const piores = (porques) => porques.filter(([, n]) => n < 0).sort((a, b) => a[1] - b[1]).slice(0, 2).map(([k]) => k);

// 'fica', 'avisa' (acabou de fazer a trouxa) ou 'vai'. `t` é a hora deste amanhecer
export function decidirSaida(g, t) {
  if (!g.sai) {
    if (g.baixo < H.dias) return 'fica';
    Object.assign(g, { sai: t + DIA.total, motivos: piores(g.porques) });
    return 'avisa';
  }
  if (g.sai > t) return 'fica';
  const apanhou = g.motivos.includes('apanhou');
  if (!apanhou && g.animo >= H.trouxa) {
    Object.assign(g, { sai: 0, motivos: [] }); // passou
    return 'fica';
  }
  // um dos dois motivos se resolveu: espera mais um dia
  if (!apanhou && g.motivos.some((k) => !g.porques.some(([q, n]) => q === k && n < 0))) {
    g.sai = t + DIA.total;
    return 'fica';
  }
  return 'vai';
}
// quem apanha demais de alguém da sala num dia faz a trouxa na hora. Devolve se foi agora
export function apanhouDeAlguem(m, g, id) {
  g.apanhou[id] = (g.apanhou[id] ?? 0) + 1;
  g.conf[id] = Math.max(0, confDe(g, id) + C.conf.pancada + (g.apanhou[id] === C.conf.pancadas ? C.conf.insistiu : 0));
  if (g.apanhou[id] < C.conf.pancadas || g.motivos.includes('apanhou')) return false;
  Object.assign(g, { sai: (Math.floor(m.tempo / DIA.total) + 1) * DIA.total, motivos: ['apanhou'] });
  return true;
}

// ---- a confiança, de cada morador com cada pessoa da sala
export const confDe = (g, id) => g.conf[id] ?? C.conf.comeca;
// o que as atitudes mudam nela (../atitudes.js). Perder confiança também pesa no humor de amanhã, uma vez
export function mexerConf(g, id, n) {
  g.conf[id] = limita(confDe(g, id) + n, 0, 100);
  if (n < 0) g.hoje[id] = (g.hoje[id] ?? 0) | 4;
}
// `bit`: 1 a conversa, 2 o presente; cada um conta uma vez por dia
export function agradar(g, id, bit) {
  if ((g.hoje[id] ?? 0) & bit) return false;
  g.hoje[id] = (g.hoje[id] ?? 0) | bit;
  g.conf[id] = Math.min(100, confDe(g, id) + (bit === 1 ? C.conf.conversa : C.conf.presente));
  return true;
}
