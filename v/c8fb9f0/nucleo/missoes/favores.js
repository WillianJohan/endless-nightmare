// O que uma facção faz por vocês, ou contra, fora do quadro. Quem muda a relação está em ./missoes.js; o ataque de cada uma, em
// ../cidade/ataque.js. Números em TRATO (../dados/missoes.js).
import { PRESENTES_DA_VIGILIA, TRATO, VIGIA } from '../dados/missoes.js';
import { CIDADE_SUA as C } from '../dados/cidade.js';
import { BICHOS } from '../dados/bichos.js';
import { DIA, diaDe, ehNoite } from '../dados/regras.js';
import { relacaoCom } from '../faccoes.js';
import { mexeu } from '../cidade/fundar.js';
import { sortearVizinho } from '../cidade/vizinhos.js';

export const amiga = (m, f) => relacaoCom(m, f) >= TRATO.amiga;
export const inimiga = (m, f) => relacaoCom(m, f) < TRATO.inimiga;
export const ehMonstrao = (b) => !!b.virou && !!BICHOS[b.tipo].diurno;

// o sino tocou: a Liga manda um guerreiro, que fica até o dia seguinte. Ele entra como contratado, sem ninguém pagar
export function guardaDaLiga(m) {
  const c = m.cidade;
  if (!amiga(m, 'liga') || c.gente.length >= C.max.gente) return false;
  const g = sortearVizinho(m, 'guerreiro');
  const jeitos = ['valente', g.jeitos.find((o) => !['valente', 'medroso'].includes(o)) ?? 'madrugador'];
  c.gente.push({ ...g, jeitos, voc: 'soldado', trabalho: 'soldado', desde: m.tempo, contrato: (Math.floor(m.tempo / DIA.total) + 1) * DIA.total });
  m.evento('guardaDaLiga', c.x + 0.5, c.z + 0.5, { nome: g.nome, todos: true });
  mexeu(m);
  return true;
}
// ao amanhecer da hora `t`: o que a Vigília deixou ao pé do Carretel, ou null
export const presenteDaVigilia = (m, t) => (amiga(m, 'vigilia') && diaDe(t) % TRATO.cada === 0 ? PRESENTES_DA_VIGILIA[Math.floor(m.sorte() * PRESENTES_DA_VIGILIA.length)] : null);
// de noite, uma vez para cada um: há um monstrão ali
export function contarDeMonstrao(m) {
  if (!ehNoite(m.tempo) || !amiga(m, 'vigilia')) return;
  const dia = diaDe(m.tempo);
  for (const j of m.vivos) {
    if (m.contouDeMonstrao.get(j.id) === dia) continue;
    const b = [...m.bichos.values()].find((o) => ehMonstrao(o) && !o.sumido && !o.morreu && Math.hypot(o.x - j.x, o.z - j.z) < VIGIA);
    if (!b) continue;
    m.contouDeMonstrao.set(j.id, dia);
    m.evento('vigiliaContou', b.x, b.z, { j: j.id, tipo: b.tipo });
  }
}
