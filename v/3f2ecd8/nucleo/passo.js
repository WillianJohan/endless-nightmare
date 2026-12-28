// A que velocidade a pessoa anda ou nada, com o que está calçando. A tela anda por esta conta e o mundo confere por ela.
import { GENTE, NADO } from './dados/regras.js';
import { ITENS } from './dados/itens.js';

export function velocidade(j, corre, nadando = false) {
  const ritmo = nadando ? NADO : GENTE;
  const calca = ITENS[j.pes?.i];
  return (corre ? ritmo.corre : ritmo.vel) * ((nadando ? calca?.nada : calca?.anda) ?? 1);
}
