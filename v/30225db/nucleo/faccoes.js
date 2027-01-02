// A relação da sala com cada facção. Quem precisar dela pergunta por `relacaoCom` e mexe só por `mudarRelacao`. Fica no mundo salvo
// (salvo/mundo/faccoes.js); o dia a dia roda em sistemas/fama.js.
import { FACCOES, GENTE_DA_CORTA, RELACAO as R } from './dados/faccoes.js';

const limita = (n) => Math.min(R.max, Math.max(R.min, n));
export const semRelacoes = () => Object.fromEntries(Object.entries(FACCOES).map(([f, d]) => [f, d.comeca]));
// de que facção é este viajante, ou null
export const faccaoDe = (v) => (v.vila ? 'liga' : v.bando === 'vigilia' ? 'vigilia' : v.mora || v.vampiro || v.bando === 'solto' ? null : GENTE_DA_CORTA.includes(v.humor) ? 'corta' : null);
// quanto a facção gosta da sala. Quem faz companhia ao escuro dentro da cidade conta a favor com a Vigília
export function relacaoCom(m, faccao) {
  const mais = faccao === 'vigilia' && m.cidade?.gente.some((g) => g.jeitos.includes('filhoDoEscuro')) ? R.filhoDoEscuro : 0;
  return limita((m.faccoes[faccao] ?? 0) + mais);
}
export function mudarRelacao(m, faccao, n) {
  if (Object.hasOwn(FACCOES, faccao)) m.faccoes[faccao] = limita(m.faccoes[faccao] + n);
}
// `dias` amanheceram: cada uma anda até o zero
export function esfriar(m, dias = 1) {
  for (const f of Object.keys(FACCOES)) {
    const n = m.faccoes[f];
    m.faccoes[f] = Math.sign(n) * Math.max(0, Math.abs(n) - R.porDia * dias);
  }
}
