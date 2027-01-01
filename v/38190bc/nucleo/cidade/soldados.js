// Quem defende a cidade: o soldado (trabalho `soldado`), o contratado (`g.contrato`, até quando ele fica) e quem mais luta quando o sino toca.
// Aqui se diz quem luta, com que arma e onde fica de guarda; o golpe é o de todo aliado (../viajantes.js).
import { CIDADE_SUA as C } from '../dados/cidade.js';
import { CONTRATO, SOLDADO as S } from '../dados/ataque.js';
import { DIA, ehNoite } from '../dados/regras.js';
import { ITENS, PECAS } from '../dados/itens.js';
import { LIDA } from '../dados/trabalhos.js';
import { contar, tirar } from '../bolsa.js';
import { camadaDe } from '../andares.js';
import { cobrar } from '../nivel.js';
import { longe, maisPerto, olhar } from '../viajantes.js';
import { alcanca, irPara } from '../vilas/caminho.js';
import { bausDe, pecasDaCidade, valeRegra } from './casas.js';
import { livrePerto } from './gente.js';
import { cabeMais, entrarNaCidade } from './morada.js';
import { sortearJeito } from './vizinhos.js';

export const ehSoldado = (g) => (g?.trabalho ?? g?.lida) === 'soldado';
export const dePe = (m, g) => !(g.cai > m.tempo) && !g.chao;
export const soldadosDe = (c) => c.gente.filter((g) => ehSoldado(g) && !g.contrato);
// quem mora aqui de verdade: o contratado está só de passagem
export const moradoresDe = (c) => c.gente.filter((g) => !g.contrato);

// ---- a arma: a que saiu do baú vale mais que a que ele trouxe da estrada
const briga = (i) => !!ITENS[i]?.mao?.dano && !!ITENS[i].mao.alcance && !ITENS[i].corta && !ITENS[i].mina;
export const armaDe = (g) => (g.ferramenta && briga(g.ferramenta.i) ? g.ferramenta.i : g.arma);
// a prática de soldado vira força no braço
export const forcaDe = (g) => (ehSoldado(g) ? 1 + Math.min(LIDA.pratica.ate, Math.floor(g.pratica / LIDA.pratica.cada) * LIDA.pratica.soma) : 1);

// ---- o quartel: a casa com essa regra, duas camas e um baú
const camasDa = (m, casa) => (m.casas?.get(casa.id)?.camas ?? []).reduce((n, p) => n + PECAS[p.tipo].camas, 0);
export const ehQuartel = (m, casa) => valeRegra(m, casa, 'quartel') && bausDe(m, casa).length > 0 && camasDa(m, casa) >= S.camas;
export const limiteDeSoldados = (m) => S.livres + S.porQuartel * m.cidade.casas.filter((o) => ehQuartel(m, o)).length;
export const cabeSoldado = (m) => soldadosDe(m.cidade).length < limiteDeSoldados(m);
// quem dorme no quartel aprende em metade do tempo
export const praticaDoDia = (m, g) => (ehSoldado(g) && m.cidade.casas.some((o) => o.id === g.casa && ehQuartel(m, o)) ? 2 : 1);

// um sim, um não: metade guarda de dia e metade de noite. Com um só, é de dia
const daNoite = (c, g) => c.gente.filter(ehSoldado).indexOf(g) % 2 === 1;
// este soldado está de guarda agora? O da noite dorme de manhã, e à tarde já está de pé
export function deGuarda(m, g) {
  if (!ehSoldado(g) || !dePe(m, g)) return false;
  const hora = m.tempo % DIA.total;
  return daNoite(m.cidade, g) ? ehNoite(m.tempo) || hora >= LIDA.meioDia : hora < C.ceia;
}
const claro = (m, p) => !ehNoite(m.tempo) || !!m.terreno.luzForte(p.x, p.z, m.tempo);
// onde se vigia: ao pé dos portões ou, sem eles, em volta do Carretel. De noite, só na luz forte
function escolherPosto(m, v, lugar) {
  const portoes = pecasDaCidade(m.terreno, lugar).filter((p) => !p.vila && !camadaDe(p.z) && PECAS[p.tipo].porta && !PECAS[p.tipo].beira);
  const serve = (p) => p && claro(m, p) && alcanca(m, v, lugar, p.x, p.z);
  for (let k = 0; k < portoes.length; k++) {
    const p = portoes[(k + v.vez + Math.floor(m.tempo / 40)) % portoes.length];
    const [dx, dz] = [lugar.x - p.x, lugar.z - p.z];
    const d = Math.hypot(dx, dz) || 1;
    const la = livrePerto(m, Math.round(p.x + (dx / d) * 1.6), Math.round(p.z + (dz / d) * 1.6), 2); // do lado de dentro
    if (serve(la)) return { ...la, olha: { x: p.x * 2 - lugar.x, z: p.z * 2 - lugar.z } };
  }
  for (let k = 0; k < 6; k++) {
    const a = m.sorte() * Math.PI * 2;
    const la = livrePerto(m, Math.floor(lugar.x + Math.cos(a) * 5), Math.floor(lugar.z + Math.sin(a) * 5), 2);
    if (serve(la)) return { ...la, olha: { x: la.x + Math.cos(a) * 4, z: la.z + Math.sin(a) * 4 } };
  }
  return null;
}
// um passo da guarda, à noite. Devolve se está cuidando disso; sem luz onde ficar, ele dorme como todo mundo
export function vigiar(m, v, lugar, g, vel) {
  if (!deGuarda(m, g)) return false;
  if (v.faz?.t !== 'oficio' || m.tempo > v.faz.ate) {
    const la = escolherPosto(m, v, lugar);
    if (!la) return false;
    v.faz = { t: 'oficio', ...la, ate: m.tempo + 20 + m.sorte() * 20 };
  }
  if (irPara(m, v, lugar, v.faz.x, v.faz.z, vel)) olhar(v, v.faz.olha);
  return true;
}
// o da noite dorme de manhã
export const dormeDeDia = (m, g) => ehSoldado(g) && !ehNoite(m.tempo) && m.tempo % DIA.total < LIDA.meioDia && daNoite(m.cidade, g);

// ---- contratar um guerreiro que está de passagem: luta por uns dias, ocupa uma cama e come como todos
export const contratados = (c) => c.gente.filter((g) => g.contrato);
// null, ou o que impede
export function semContrato(m, j, com) {
  const c = m.cidade;
  if (!c || c.caiu || longe(j, c) > C.raio + 60) return 'longeDaCidade';
  if (contratados(c).length >= CONTRATO.max) return 'contratadosDemais';
  if (!cabeMais(m)) return 'semCama';
  const paga = com === 'nivel' ? j.nivel >= CONTRATO.nivel : contar(j.bolsa, 'couro') >= CONTRATO.couro;
  return paga ? null : 'semPagamento';
}
export function contratar(m, v, j, com) {
  if (com === 'nivel') cobrar(j, CONTRATO.nivel);
  else tirar(j.bolsa, 'couro', CONTRATO.couro);
  j.v++;
  const jeito = sortearJeito(m, v.humor);
  const jeitos = ['valente', jeito.jeitos.find((o) => !['valente', 'medroso'].includes(o)) ?? 'madrugador'];
  const ate = (Math.floor(m.tempo / DIA.total) + 1 + CONTRATO.dias) * DIA.total;
  entrarNaCidade(m, v, j, { ...jeito, jeitos, voc: 'soldado', trabalho: 'soldado', contrato: ate }, 'contratou');
}
export const caidoPerto = (m, v) => maisPerto(v, [...m.viajantes.values()].filter((o) => o.mora && o.caido), S.socorre);
