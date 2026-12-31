// A estamina: o fôlego que o dash, a corrida e o golpe pesado gastam. O golpe comum e a magia não. Os números estão em dados/combate.js.
import { ESTAMINA } from './dados/combate.js';
import { GASTO } from './dados/regras.js';
import { efeitoDaRoupa } from './roupa.js';
import { vale } from './dificuldade.js';

// quem entra ou renasce vem descansado; mundo antigo não tem o campo
export function descansar(j) {
  j.estaminaMax ??= ESTAMINA.max;
  Object.assign(j, { estamina: j.estaminaMax, respira: 0, cansado: false });
}
export const temEstamina = (j, custo) => (j.estamina ?? ESTAMINA.max) >= custo - 1e-6;
export function gastarEstamina(j, custo) {
  j.estamina = Math.max(0, j.estamina - custo);
  j.respira = ESTAMINA.demora;
}
// a cada passo: a corrida gasta só enquanto a pessoa sai do lugar com os próprios pés, e parar de gastar faz voltar
export function respirar(m, j, dt) {
  const corre = j.corre && !j.cansado && !(j.freio > 0) && m.tempo - (j.anda ?? -1) < 0.15;
  if (corre) {
    gastarEstamina(j, ESTAMINA.corrida * efeitoDaRoupa(j, 'folego') * dt);
    if (j.estamina <= 0) {
      j.cansado = true;
      m.evento('exausto', j.x, j.z, { j: j.id });
    }
    return;
  }
  j.respira = Math.max(0, j.respira - dt);
  if (j.respira > 1e-9 || j.estamina >= j.estaminaMax) return;
  const antes = j.estamina;
  j.estamina = Math.min(j.estaminaMax, antes + ESTAMINA.volta * (j.fome > 0 ? 1 : GASTO.vazia) * dt);
  j.fome = Math.max(0, j.fome - (j.estamina - antes) * GASTO.estamina * vale(m).fome);
  if (j.cansado && j.estamina >= ESTAMINA.refaz) j.cansado = false;
}
