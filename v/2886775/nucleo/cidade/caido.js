// O morador que cai: fica no chão por um minuto. Um curativo de quem joga, ou um soldado ao lado, o levanta; ele vai para casa e passa um
// dia de cama. Sem ajuda, morre, e o nome fica na memória da cidade. Só com alguém da sala por perto: longe, quem estava no chão vai para a
// cama. Derrubado por alguém da sala, também vai direto para a cama. `g.chao` é até quando ele aguenta, e `g.onde`, o lugar.
import { CIDADE_SUA as C } from '../dados/cidade.js';
import { CAIDO as K, CAIU, LEVANTOU } from '../dados/ataque.js';
import { PASSO, diaDe } from '../dados/regras.js';
import { VIAJANTE as V } from '../dados/viajantes.js';
import { contar, tirar } from '../bolsa.js';
import { fezBem } from '../fama.js';
import { longe } from '../viajantes.js';
import { irPara, largarPorta } from '../vilas/caminho.js';
import { conferirCasas } from './casas.js';
import { distanciaDaSala } from './ataque.js';
import { anotarNoDiario, mexeu } from './fundar.js';
import { confiarMorador, moradorDe, recolher } from './gente.js';
import { devolverFerramenta, tem } from './trabalho.js';
import { ehSoldado } from './soldados.js';
import { devolverRoupa } from './vestir.js';

const cent = (n) => Math.round(n * 100) / 100;
const umDe = (m, l) => Math.floor(m.sorte() * l.length);

// a vida acabou. Devolve se ele ficou no chão, à espera de ajuda
export function noChao(m, v) {
  const g = moradorDe(m, v.id);
  if (!g || v.porPessoa || distanciaDaSala(m) > C.some) return false;
  const ate = m.tempo + K.fica;
  largarPorta(m, v);
  Object.assign(v, { vida: 1, caido: ate, golpe: null, alvo: null, foge: false, faz: null, dono: null, carrega: null, passo: null, emp: null, abrigado: false, conversa: 0 });
  Object.assign(g, { chao: ate, onde: [cent(v.x), cent(v.z)] });
  m.cidade.feriu = true;
  mexeu(m);
  m.evento('moradorCaiu', v.x, v.z, { v: v.id, nome: g.nome, n: umDe(m, CAIU), todos: true });
  return true;
}
// põe de cama. Bom coração na cidade corta o tempo pela metade
export function acamar(m, g) {
  const cuidado = m.cidade.gente.some((o) => o !== g && o.jeitos.includes('bomCoracao'));
  m.cidade.feriu = true;
  Object.assign(g, { chao: 0, onde: null, vida: V.vida[g.humor], cai: m.tempo + C.cama / (cuidado ? 2 : 1) });
  anotarNoDiario(m, 'caiu', g.nome);
  mexeu(m);
}
// levantou: vai mancando para casa. `j` é quem ajudou, ou null se foi um soldado
export function levantar(m, v, j = null) {
  const g = moradorDe(m, v.id);
  if (!g || !v.caido) return false;
  acamar(m, g);
  Object.assign(v, { caido: 0, ajuda: 0, vida: V.vida[v.humor] * K.levanta, manca: m.tempo + 40 });
  m.evento('moradorLevantou', v.x, v.z, { v: v.id, nome: g.nome, n: umDe(m, LEVANTOU), ...(j && { j: j.id }) });
  if (j) {
    fezBem(m, j, 'levantar');
    confiarMorador(m, v, j, K.conf);
  }
  return true;
}
export const curaNaBolsa = (j) => K.cura.find((i) => contar(j.bolsa, i) > 0) ?? null;
export function levantarCom(m, v, j) {
  const i = curaNaBolsa(j);
  if (!i || !levantar(m, v, j)) return false;
  tirar(j.bolsa, i, 1);
  j.v++;
  return true;
}
function morrer(m, v, g) {
  const c = m.cidade;
  const lugar = [v.x, v.z];
  m.viajantes.delete(v.id);
  devolverFerramenta(m, g, true);
  devolverRoupa(m, g);
  if (c.prefeito === g.id) c.prefeito = null;
  c.gente = c.gente.filter((o) => o !== g);
  c.memoria.push({ nome: g.nome, dia: diaDe(m.tempo), como: 'morreu' });
  c.memoria.splice(0, c.memoria.length - C.max.memoria);
  c.luto = Math.max(1, m.tempo);
  if (c.ataque) c.ataque.perdeu = true;
  m.recolhidos.delete(g.id);
  m.foraDaCidade.delete(g.id);
  anotarNoDiario(m, 'morreu', g.nome);
  m.evento('moradorMorreu', ...lugar, { v: g.id, nome: g.nome, todos: true });
  conferirCasas(m);
  mexeu(m);
}
// um passo de quem está no chão. Quem o levanta é o soldado que chega ao lado, ou quem tem bom coração
export function esperarAjuda(m, v) {
  const g = moradorDe(m, v.id);
  if (!g) return;
  const sabe = (o) => {
    const q = o.mora && !o.caido && !o.manca && !o.golpe && moradorDe(m, o.id);
    return !!q && !(q.cai > m.tempo) && (ehSoldado(q) || tem(q, 'bomCoracao')) && longe(o, v) < 1.8;
  };
  v.ajuda = [...m.viajantes.values()].some(sabe) ? (v.ajuda ?? 0) + PASSO : 0;
  if (v.ajuda >= K.ajuda) levantar(m, v);
  else if (m.tempo >= v.caido) morrer(m, v, g);
}
// e de quem acabou de levantar: até a cama, e some da vista
export function mancar(m, v, lugar) {
  const p = v.lar ?? { x: lugar.x + 0.5, z: lugar.z + 0.5 };
  if (longe(v, p) < 1.6 || m.tempo > v.manca || irPara(m, v, lugar, p.x, p.z, V.vel.passeio)) recolher(m, v);
}
