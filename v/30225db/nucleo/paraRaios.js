// O para-raios: a peça com `paraRaio` (até onde protege, em blocos) chama para si o raio que cairia por perto, e o segura sem estrago
// nenhum, seja qual for a força e a área dele. Só vale a céu aberto. Peça nova que segure raio: basta o campo na ficha.
import { PECAS } from './dados/itens.js';
import { RAIO } from './dados/clima.js';
import { PLACA_SOLTA } from './dados/pecas/circuito.js';
import { nivelDe } from './cavernas.js';

// o para-raios que está neste ponto, ou null. Serve ao dono do mundo e à visita
export function paraRaiosEm(terreno, x, z) {
  const p = terreno.celas.get(`${Math.floor(x)},${Math.floor(z)}`);
  return p && PECAS[p.tipo].paraRaio && !terreno.coberto(x, z) ? p : null;
}
// Troca o alvo do raio pelo para-raios mais perto. `area` é o raio do estrago: conta também o que cairia fora e respingaria dentro do círculo
export function puxarRaio(m, alvo, area = RAIO.area) {
  let melhor = null;
  for (const p of alvo ? m.terreno.sensores.values() : []) {
    const alcance = PECAS[p.tipo].paraRaio;
    if (!alcance || nivelDe(p.z) !== nivelDe(alvo.z) || m.terreno.coberto(p.x + 0.5, p.z + 0.5)) continue;
    const d = Math.hypot(p.x + 0.5 - alvo.x, p.z + 0.5 - alvo.z);
    if (d <= alcance + area && !(melhor?.d <= d)) melhor = { p, d };
  }
  return melhor ? { ...alvo, x: melhor.p.x + 0.5, z: melhor.p.z + 0.5 } : alvo;
}
// o raio caiu num para-raios? Então acaba ali, e o fio embaixo dele recebe o sinal
export function segurarRaio(m, x, z) {
  const p = paraRaiosEm(m.terreno, x, z);
  if (p) m.pisadas.set(p.id, m.tempo + PLACA_SOLTA);
  return !!p;
}
