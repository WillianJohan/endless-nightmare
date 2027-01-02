// O que se vê do trabalho: o boneco vai ao fogão, à bancada ou à horta, ou sai da cidade e volta com o que traz nas mãos. É só encenação: a
// conta mora em ./trabalho.js e não olha para nada daqui, nem o contrário. O que ele carrega é um desenho, e não um item.
import { DIA, PASSO } from '../dados/regras.js';
import { PECAS } from '../dados/itens.js';
import { LIDA, TRABALHOS } from '../dados/trabalhos.js';
import { VIAJANTE as V } from '../dados/viajantes.js';
import { camadaDe } from '../andares.js';
import { voltaDe } from '../volta.js';
import { longe, maisPerto, olhar } from '../viajantes.js';
import { medidas } from '../terreno.js';
import { aoLadoDe, irPara, passosDe } from '../vilas/caminho.js';
import { beirada, naCidade } from './area.js';
import { pecaDo, queValem } from './armazens.js';
import { pecasDaCidade } from './casas.js';
import { armazensPara } from './estoque.js';
import { emAlarme } from './ataque.js';
import { livrePerto, porNoMundo, recolher } from './gente.js';
import { acharRecurso } from './recursos.js';
import { lidaDe } from './trabalho.js';

const E = { olhos: 14, fora: [22, 42], demora: 25, posto: [12, 26], gesto: 1.6, batidas: 7, catadas: 4, entrega: 2.5, tenta: 10, cheio: [30, 90] };
const expediente = (t) => t % DIA.total < LIDA.turno * LIDA.turnos;
const um = (m, l) => l[Math.floor(m.sorte() * l.length)];
const entre = (m, [a, b]) => a + m.sorte() * (b - a);

// que peças da cidade são o lugar de cada ofício
export const POSTO = {
  cozinheiro: (d) => d.cozinha || d === PECAS.caldeirao,
  artesao: (d) => [PECAS.bancada, PECAS.bigorna, PECAS.fornalha].includes(d),
  agricultor: (d) => d.colhe || d.ninho,
  construtor: (d) => d.beira || d.guarda || d === PECAS.cerca,
  faroleiro: (d) => d.luz && !d.luz.fraca,
  soldado: (d) => d.porta && !d.beira,
};
// o quadrado livre ao pé da peça aonde se chega andando, ou null
function aoPeDa(m, v, lugar, p) {
  const { w, h } = medidas(p);
  const la = aoLadoDe(m, v, lugar, p, w, h);
  return la && { ...la, olha: { x: p.x + w / 2, z: p.z + h / 2 } };
}
function escolherPosto(m, v, lugar, qual) {
  const todas = pecasDaCidade(m.terreno, lugar).filter((p) => !p.vila && !camadaDe(p.z) && POSTO[qual](PECAS[p.tipo]));
  for (let k = 0; k < 4 && todas.length; k++) {
    const la = aoPeDa(m, v, lugar, todas.splice(Math.floor(m.sorte() * todas.length), 1)[0]);
    if (la) return la;
  }
  return null;
}
export function gesto(m, v, olha) {
  olhar(v, olha);
  if ((v.gesto ?? 0) > m.tempo) return false;
  v.gesto = m.tempo + E.gesto;
  m.evento('trabalhou', v.x, v.z, { v: v.id });
  return true;
}
// quem trabalha dentro da cidade: vai ao posto, faz o gesto um tempo e muda para outro
function noPosto(m, v, lugar, qual) {
  if (v.faz?.t !== 'oficio' || m.tempo > v.faz.ate) {
    if ((v.semLugar ?? 0) > m.tempo) return false;
    const la = escolherPosto(m, v, lugar, qual);
    if (!la) {
      v.semLugar = m.tempo + E.tenta;
      return false;
    }
    v.faz = { t: 'oficio', ...la, ate: m.tempo + entre(m, E.posto) };
  }
  if (!irPara(m, v, lugar, v.faz.x, v.faz.z, V.vel.passeio)) return true;
  if (qual === 'soldado') olhar(v, v.faz.olha);
  else gesto(m, v, v.faz.olha);
  return true;
}

// ---- quem sai
const itemDe = (m, qual) => um(m, Object.keys(TRABALHOS[qual].da));
// leva o que traz até o armazém que cuida disso: o primeiro do térreo a que se chega. Um baú pode estar murado, ou no andar de cima
function entregar(m, v, lugar) {
  if (v.faz?.t !== 'entrega') {
    let la = null;
    for (const a of armazensPara(m, v.carrega)) {
      const p = pecaDo(m, a);
      if (!camadaDe(p.z) && (la = aoPeDa(m, v, lugar, p))) break;
    }
    if (!la) return (v.carrega = null); // o armazém sumiu: larga o desenho
    v.faz = { t: 'entrega', ...la, ate: m.tempo + 60 };
  }
  if (m.tempo > v.faz.ate) return (v.carrega = null);
  if (!irPara(m, v, lugar, v.faz.x, v.faz.z, V.vel.passeio)) return true;
  gesto(m, v, v.faz.olha);
  Object.assign(v, { carrega: null, faz: null, para: m.tempo + E.entrega });
  return true;
}
// por onde se sai da cidade, a começar pelo lado mais perto dele
export function acharSaida(m, v, lugar) {
  const passos = passosDe(m, v, lugar);
  if (!passos) return null;
  for (const p of beirada(lugar, 1, m.sorte() * Math.PI * 2, v)) {
    const la = livrePerto(m, p.x, p.z, 2);
    if (la && passos(la.x, la.z) >= 0) return { ...la, olha: { x: la.x + Math.cos(p.a) * 4, z: la.z + Math.sin(p.a) * 4 } };
  }
  return null;
}
// A árvore e a pedra caem de verdade e voltam no tempo de sempre; o que elas dão já está na conta do dia, e por isso não fica nada no chão.
// A moita e o pé de fruta ficam no lugar: o que ele cata não faz falta a quem joga
function tirarDaNatureza(m, v, qual) {
  const [x, z] = v.faz.coisa;
  const o = m.terreno.coisaEm(x, z);
  if (!o || o.tirado) return void (v.faz = null);
  olhar(v, v.faz.olha);
  if ((v.gesto ?? 0) > m.tempo) return;
  v.gesto = m.tempo + E.gesto;
  v.faz.bate = (v.faz.bate ?? 0) + 1;
  if (qual === 'catador') {
    m.evento('trabalhou', v.x, v.z, { v: v.id });
    if (v.faz.bate < E.catadas) return;
  } else {
    const mina = qual === 'mineiro';
    m.evento('cortou', x + 0.5, z + 0.5, { j: null, v: v.id, ...(v.usa && { i: v.usa }), a: v.a, ox: x, oz: z, mina, mao: false });
    if (v.faz.bate < E.batidas) return;
    m.terreno.tirar(x, z, m.tempo + voltaDe(o.tipo));
    m.evento('tombou', x + 0.5, z + 0.5, { tipo: o.tipo, mina });
  }
  Object.assign(v, { carrega: itemDe(m, qual), faz: null });
}
// some da vista na saída da cidade, com `mais`: até quando, o que traz e se é viagem. `lida`: se ela mudar, ele volta na hora
export function sairDeVista(m, v, mais) {
  const g = m.cidade.gente.find((o) => o.id === v.id);
  m.foraDaCidade.set(v.id, { x: v.x, z: v.z, lida: g ? lidaDe(g) : null, ...mais });
  recolher(m, v);
}
function sair(m, v, lugar, qual, gente) {
  if (v.para > m.tempo) return true;
  if (v.carrega) return !!entregar(m, v, lugar);
  if (v.faz?.t !== 'fora') {
    if ((v.semLugar ?? 0) > m.tempo) return false;
    const la = acharRecurso(m, v, lugar, qual) || acharSaida(m, v, lugar);
    if (!la) {
      v.semLugar = m.tempo + E.tenta; // cidade sem saída: acha outra coisa para fazer, e a conta segue igual
      return false;
    }
    v.faz = { t: 'fora', ...la, ate: m.tempo + 90 };
  }
  if (m.tempo > v.faz.ate) {
    v.faz = null;
    return true;
  }
  if (!irPara(m, v, lugar, v.faz.x, v.faz.z, V.vel.passeio)) return true;
  if (v.faz.coisa) tirarDaNatureza(m, v, qual);
  else if (maisPerto(v, gente, E.olhos)) {
    // com alguém olhando ele não some: trabalha ali mesmo
    gesto(m, v, v.faz.olha);
    if ((v.faz.fica = (v.faz.fica ?? 0) + PASSO) > E.demora) Object.assign(v, { carrega: itemDe(m, qual), faz: null });
  } else {
    sairDeVista(m, v, { ate: m.tempo + entre(m, E.fora), carrega: itemDe(m, qual) });
  }
  return true;
}
// está longe da vista, trabalhando? Na hora de voltar, reaparece onde sumiu, com o que trouxe
export function estaFora(m, g, vez) {
  const o = m.foraDaCidade.get(g.id);
  if (!o) return false;
  const mudou = o.lida !== lidaDe(g); // chegou ordem, ou serviço: volta já
  if ((o.ate > m.tempo && !mudou && expediente(m.tempo)) || emAlarme(m)) return true; // ouviu o sino de longe: espera passar
  m.foraDaCidade.delete(g.id);
  if (!naCidade(m.cidade, o, 8)) return false; // a cidade mudou de lugar enquanto isso
  porNoMundo(m, g, vez, o, { carrega: mudou ? null : o.carrega });
  return true;
}
// ao lado do armazém que encheu; de tempos em tempos sai e faz outra coisa
function esperarNoArmazem(m, v, lugar, id) {
  const [fica, sai] = E.cheio;
  if ((v.cheio ?? -Infinity) + fica + sai < m.tempo) v.cheio = m.tempo;
  if (m.tempo > v.cheio + fica) return false;
  if (v.faz?.t !== 'oficio' || m.tempo > v.faz.ate) {
    const p = queValem(m).filter((a) => a.id === id).map((a) => pecaDo(m, a)).find((q) => !camadaDe(q.z));
    const la = p && aoPeDa(m, v, lugar, p);
    if (!la) return false;
    v.faz = { t: 'oficio', ...la, ate: m.tempo + 30 };
  }
  if (irPara(m, v, lugar, v.faz.x, v.faz.z, V.vel.passeio)) olhar(v, v.faz.olha);
  return true;
}

// um passo do dia de trabalho. Devolve se ele está ocupado; senão, o resto da vida dele segue (./gente.js)
export function trabalhar(m, v, lugar, g) {
  const qual = g && lidaDe(g);
  v.usa = g?.ferramenta?.i;
  if (!qual || v.dono || !expediente(m.tempo)) return !!v.carrega && !!entregar(m, v, lugar);
  const [porque, onde] = g.nota ?? [];
  if (porque === 'cheio') {
    v.carrega = null;
    return esperarNoArmazem(m, v, lugar, onde);
  }
  if (porque && !v.carrega) return false; // sem serviço: inventa o que fazer (./iniciativa.js)
  return TRABALHOS[qual].fora ? sair(m, v, lugar, qual, m.vivos) : noPosto(m, v, lugar, qual);
}
