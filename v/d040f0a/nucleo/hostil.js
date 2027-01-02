// Quem é inimigo para o que age sozinho: o olho de botão, no modo monstro, e a Torre de agulhas. É a ÚNICA regra disso; máquina nova que
// precise saber em quem mirar pergunta aqui. Quem ataca gente é assunto de `lado` (./lado.js), o mesmo que vale para o golem.
import { BICHOS, manso } from './dados/bichos.js';
import { lado } from './lado.js';

const NINGUEM = {}; // `lado` pede de quem é o lado: a máquina não é de vila nenhuma

export function hostil(m, o) {
  if (o.sumido || o.morreu || o.morto || o.golem || !(o.vida > 0)) return false;
  // gente, só quem está assaltando; nunca morador, aliado ou quem está em paz
  if (o.viajante) return !!o.hostil && !o.vila && !o.mora && !o.dono && lado(m, NINGUEM, o) === 'ataca';
  const b = BICHOS[o.tipo];
  if (!b || o.criado || o.filhote || manso(o)) return false;
  if (o.aldeao) return !!(o.virou || o.hostil);
  if (o.virou) return true;
  // o goblin e o ogro, e o que mora no escuro da caverna: não viram, mas já são monstros. O duende só rouba, e fica de fora
  if (b.dia.dano && (b.diurno || b.noEscuro === 'fica')) return true;
  return lado(m, NINGUEM, o) === 'ataca'; // lobo ou javali atacando alguém
}
export const hostis = (m) => [...m.bichos.values(), ...(m.viajantes?.values() ?? [])].filter((o) => hostil(m, o));
