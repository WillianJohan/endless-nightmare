// O jeito de viver da cidade, no lugar do da vila tribal (moradores.js chama estas funções quando a ficha diz `jeito: 'cidade'`): cada
// ofício no seu balcão, guarda em cada portão e na ronda, e à noite a praça, a taverna e a cama. A cidade é grande: só existe quem está
// perto de alguém. Defesa, conversa, conta e troca são as de moradores.js, para todos.
import { DIA, faseDe } from '../dados/regras.js';
import { PECAS } from '../dados/itens.js';
import { OFICIOS } from '../dados/vilas/oficios.js';
import { VIAJANTE as V } from '../dados/viajantes.js';
import { camadaDe } from '../andares.js';
import { medidas } from '../terreno.js';
import { entre, longe, olhar, rumo } from '../viajantes.js';
import { irPara } from './caminho.js';
import { povoDe } from './ficha.js';
import { FAZERES, dizer } from './moradores.js';

const TURNO = 32; // quanto o guarda da ronda leva em cada parada, contando o caminho
const LEVAS = 8; // vão dormir em tantas levas, uma a cada SONO[1] segundos, a partir de SONO[0] depois de anoitecer
const SONO = [30, 7];

// ---- quem mora. `por(papel, tipos, mais)` e `sorte()` são os do elenco comum: a mesma semente dá as mesmas pessoas
function elenco(vila, { por, sorte }) {
  const { moradores: M, guardas: G, lojas } = povoDe(vila.id);
  const quartel = vila.predios.find((p) => p.papel === 'guarda') ?? null;
  for (const posto of vila.guardas) por('guarda', G.tipos, { posto, lar: quartel, loja: lojas.guarda });
  for (let k = 0; k < G.quantos; k++) por('guarda', G.tipos, { vez: k, de: G.quantos, lar: quartel, loja: lojas.guarda });

  const lares = vila.casas.slice(0, Math.max(1, vila.casas.length - M.livres));
  let vez = 0;
  for (const [oficio, o] of Object.entries(OFICIOS))
    for (const trabalho of vila.trabalhos.filter((t) => t.tipo === o.ponto)) {
      // o taverneiro mora no trabalho
      const lar = oficio === 'taverneiro' ? trabalho : (lares.shift() ?? null);
      por('morador', [[o.tipo, 1]], { vez: vez++, lar, trabalho, oficio, desarmado: true, loja: o.loja, quantas: o.ofertas });
    }
  const pontos = vila.trabalhos.filter((t) => lojas[t.tipo]);
  const quantos = Math.min(lares.length, M.quantos[0] + Math.floor(sorte() * (M.quantos[1] - M.quantos[0] + 1)));
  for (let k = 0; k < quantos; k++) {
    const trabalho = pontos[k] ?? null;
    por('morador', M.tipos, { vez: vez++, lar: lares[k], trabalho, desarmado: sorte() >= M.armados, loja: lojas[trabalho?.tipo] ?? lojas.geral });
  }
}

// ---- os pontos da cidade, feitos uma vez por planta
const umaVez = (fn) => {
  const feitos = new WeakMap();
  return (vila) => {
    if (!feitos.has(vila)) feitos.set(vila, fn(vila));
    return feitos.get(vila);
  };
};
const meio = ([x, z]) => ({ x: x + 0.5, z: z + 0.5 });
const balcaoDa = (vila) => vila.trabalhos.find((t) => t.tipo === OFICIOS.taverneiro.ponto);
// por onde a ronda passa, em volta do centro: um ponto de cada portão e a porta de cada prédio com função
const daRonda = umaVez((vila) => {
  const portoes = vila.guardas.filter((g, k, l) => l.findIndex((o) => o.entrada === g.entrada) === k);
  const portas = vila.predios.filter((p) => p.papel !== 'moradia').map((p) => p.porta);
  return [...portoes, ...portas].map(({ x, z }) => ({ x, z })).sort((a, b) => rumo(vila, a) - rumo(vila, b));
});
// onde se fica na praça ao anoitecer: chão livre, sem encostar no poço
const naPraca = umaVez((vila) => vila.caminhos.map(meio).filter((p) => longe(p, vila) > 2.6 && longe(p, vila) < vila.praca.raio));
// e dentro da taverna: chão sem móvel, longe da porta e do balcão. Sai da planta: o pedaço do mapa pode ainda não estar carregado
const naTaverna = umaVez((vila) => {
  const t = vila.predios.find((p) => p.papel === OFICIOS.taverneiro.ponto);
  const balcao = balcaoDa(vila);
  if (!t || !balcao) return [];
  const ocupado = new Set(
    vila.pecas.filter((p) => !PECAS[p.tipo].beira && !PECAS[p.tipo].teto).flatMap((p) => {
      const { w, h } = medidas(p);
      return Array.from({ length: w * h }, (_, k) => `${p.x + (k % w)},${p.z + Math.floor(k / w)}`);
    }),
  );
  const { x, z, w, h } = t.area;
  return Array.from({ length: w * h }, (_, k) => [x + (k % w), z + Math.floor(k / w)])
    .filter((c) => !ocupado.has(c.join()))
    .map(meio)
    .filter((p) => longe(p, t) > 1.2 && longe(p, balcao) > 1.8);
});

function postoDe(m, vila, v) {
  if (v.posto) return v.posto;
  const l = daRonda(vila);
  return l[(Math.floor((v.vez / v.de) * l.length) + Math.floor((m.tempo + v.vez * 9) / TURNO)) % l.length] ?? vila;
}
// um em cada três vai à taverna; os outros ficam na praça. Muda a cada dia
function serao(m, vila, v) {
  const dia = Math.floor(m.tempo / DIA.total);
  const mesas = (v.vez + dia) % 3 === 0 ? naTaverna(vila) : [];
  const l = mesas.length ? mesas : naPraca(vila);
  // de 7 em 7 lugares, para ninguém ficar em cima do outro
  return { onde: l[(v.vez * 7 + dia) % l.length] ?? v.lar ?? vila, mesa: !!mesas.length };
}
const horaDeDormir = (m, v) => m.tempo % DIA.total >= DIA.claro + DIA.entardecer + SONO[0] + SONO[1] * (v.vez % LEVAS);
const noOficio = (m, v) => !!v.oficio && OFICIOS[v.oficio].hora.includes(faseDe(m.tempo));

// onde ele estaria a esta hora
function onde(m, vila, q) {
  if (q.papel === 'guarda') return postoDe(m, vila, q);
  if (noOficio(m, q)) return q.trabalho;
  const fase = faseDe(m.tempo);
  if (fase !== 'dia') return fase === 'noite' && q.lar && horaDeDormir(m, q) ? q.lar : serao(m, vila, q).onde;
  if (q.trabalho) return q.trabalho;
  // na rua, a cada tanto num canto
  const l = vila.caminhos;
  return meio(l[Math.floor(m.terreno.sorte(vila.x + q.k, vila.z + Math.floor(m.tempo / 40), 3900) * l.length)]);
}

// ---- só existe quem está perto de alguém
const gente = (m) => m.presentes.filter((j) => camadaDe(j.z) === 0);
// `cheia`: já há gente aqui. Aí quem anda pela rua não brota na frente de ninguém; quem tem posto ou balcão, sim
function aparece(m, vila, p, q, cheia) {
  const { entra, vista } = povoDe(vila.id).alcance;
  const d = Math.min(...gente(m).map((j) => longe(j, p)), Infinity);
  return d < entra && (!cheia || !!q.oficio || q.papel === 'guarda' || d > vista);
}
const some = (m, v) => !gente(m).some((j) => longe(j, v) < povoDe(v.vila).alcance.sai);

// ---- a rotina. Devolve false no que é igual ao da vila tribal: o dia de quem não tem ofício
function rotina(m, v) {
  const { planta } = v;
  if (v.papel === 'guarda') {
    const p = postoDe(m, planta, v);
    if (irPara(m, v, planta, p.x, p.z, V.vel.passeio)) v.a = rumo(planta, v); // olhando para fora
    return true;
  }
  if (noOficio(m, v)) {
    if (v.faz?.t !== 'trabalhar') v.faz = { t: 'trabalhar', cada: OFICIOS[v.oficio].bate };
    FAZERES.trabalhar(m, v, v.faz);
    return true;
  }
  const fase = faseDe(m.tempo);
  if (fase === 'dia') return false;
  if (fase === 'noite' && v.lar && horaDeDormir(m, v)) {
    if (v.faz?.t !== 'descansar') v.faz = null;
    if (irPara(m, v, planta, v.lar.x, v.lar.z, V.vel.passeio)) v.faz ??= { t: 'descansar' };
    return true;
  }
  v.faz = null;
  const s = serao(m, planta, v);
  if (!irPara(m, v, planta, s.onde.x, s.onde.z, V.vel.passeio)) return true;
  olhar(v, s.mesa ? balcaoDa(planta) : planta);
  if (m.tempo < (v.prosa ??= m.tempo + entre(m, [4, 25]))) return true;
  v.prosa = m.tempo + entre(m, [20, 50]);
  dizer(m, v, s.mesa ? 'mesa' : 'fogo');
  return true;
}

export const CIDADAOS = { elenco, onde, aparece, some, rotina };
