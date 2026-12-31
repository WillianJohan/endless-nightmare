// A fama de cada pessoa (`j.fama`) e quem a espalha. Para consultar: `famaDe(j)`, `faixaDe(j)`, `ehTemido(j)`, `melhorFama(m)`. Para
// mexer: `fezBem` e `fezMal`, nunca `j.fama` direto. O mal só pesa se alguém viu e contou: com guarda por perto, na hora; sem, quem viu
// corre para avisar (`m.testemunhas`), e nesse tempo dá para calá-lo. Números em dados/fama.js; o passo está em sistemas/fama.js.
import { DA_TESTEMUNHA, FAIXAS, FAMA as F } from './dados/fama.js';
import { diaDe } from './dados/regras.js';
import { VIAJANTE as V } from './dados/viajantes.js';
import { ehAmigo } from './amizade.js';
import { assalta, chanceDeBlefe } from './intencao.js';
import { cobrar } from './nivel.js';
import { ir, longe, maisPerto, olhar, viajantesNoMundo } from './viajantes.js';
import { irPara } from './vilas/caminho.js';

const limita = (n) => Math.min(F.max, Math.max(F.min, n));

// ---- consultar. Valem também na tela, com o `eu` da vista
export const famaDe = (j) => j.fama ?? 0;
export const faixaDe = (j) => FAIXAS.find((f) => famaDe(j) >= f.de);
export const ehQuerido = (j) => faixaDe(j).id === 'querido';
export const ehBemVisto = (j) => famaDe(j) >= 25;
export const ehTemido = (j) => faixaDe(j).id === 'temido';
export const melhorFama = (m) => (m.presentes.length ? Math.max(...m.presentes.map(famaDe)) : 0);

// ---- os preços em nível, na tela e no núcleo
export const nivelComFama = (j, n) => (n < 1 ? n : ehQuerido(j) ? Math.max(1, n - F.preco) : famaDe(j) <= -25 ? n + F.preco : n);
// o que se dá numa troca: [item ou 'nivel', quantos]
export const daComFama = (j, [i, n]) => [i, i === 'nivel' ? nivelComFama(j, n) : n];
export const precoComFama = (j, preco) => preco && { ...preco, nivel: nivelComFama(j, preco.nivel) };

// ---- o que já se fez hoje, e com quem. `v` pode ser o retrato público
export const diaNovo = (dia) => ({ dia, saudou: 0, mal: false, fez: {} });
const chaveDe = (v) => v.lugar ?? v.id; // em vila, quem volta amanhã no mesmo lugar é a mesma pessoa
export function doDia(m, j) {
  const dia = diaDe(m.tempo);
  if (j.famaDia.dia !== dia) {
    // um dia sem fazer mal: esquecem um pouco
    if (j.famaDia.dia < dia && !j.famaDia.mal && famaDe(j) < F.ate) mudar(m, j, Math.min(F.volta, F.ate - famaDe(j)), 'tempo');
    j.famaDia = diaNovo(dia);
    j.v++;
  }
  return j.famaDia;
}
export const jaFez = (j, v, qual) => !!j.famaDia?.fez[chaveDe(v)]?.includes(qual);
export function anotarFeito(m, j, v, qual) {
  const { fez } = doDia(m, j);
  (fez[chaveDe(v)] ??= []).push(qual);
  j.v++;
}
// quem mora em vila guarda uma oferta a mais por dia para o Bem-visto: vale quando a de todos acabou
export const temExtra = (j, v) => !!v.vila && ehBemVisto(j) && !jaFez(j, v, 'extra');

// ---- mexer
function mudar(m, j, n, porque) {
  const antes = faixaDe(j).id;
  const era = famaDe(j);
  j.fama = limita(era + n);
  if (j.fama === era) return;
  j.v++;
  const faixa = faixaDe(j).id;
  m.evento('fama', j.x, j.z, { j: j.id, n: j.fama - era, porque, ...(faixa !== antes && { faixa }) });
}
export const fezBem = (m, j, qual) => mudar(m, j, F.bem[qual], qual);
// o que todo mundo fica sabendo de qualquer jeito (missão que não se cumpriu, bilhete da Corta-Linha entregue)
export const perderFama = (m, j, qual) => mudar(m, j, -F.perde[qual], qual);

const acordado = (v) => v.faz?.t !== 'descansar' && !(v.atordoado > 0);
const mau = (v) => !!v.malfeitor || !!v.jurado || assalta(v);
export const ehMalfeitor = mau;
// quem viu e contaria: acordado, sem parede no meio, e nem bandido, nem amigo, nem aliado de alguém
export function quemViu(m, j, vitima) {
  return viajantesNoMundo(m)
    .filter((v) => v !== vitima && !v.dono && !v.hostil && !v.foge && acordado(v) && !mau(v) && !ehAmigo(v, j.id) && longe(v, j) <= F.ve && m.terreno.ve(v, j, m.tempo))
    .sort((a, b) => longe(a, j) - longe(b, j));
}
const guardas = (m) => viajantesNoMundo(m).filter((v) => v.papel === 'guarda' && acordado(v));
const dizer = (m, t, v, lista, mais) => m.evento(t, v.x, v.z, { v: v.id, n: Math.floor(m.sorte() * lista.length), ...mais });

// `qual` é de FAMA.mal; `viram`, quando quem chama já sabe quem viu. Devolve 'ninguem', 'contou' ou 'corre'
export function fezMal(m, j, qual, vitima = null, viram = quemViu(m, j, vitima)) {
  doDia(m, j).mal = true;
  const n = F.mal[qual];
  if (!viram.length) return 'ninguem';
  const conta = () => {
    mudar(m, j, -n, qual);
    return 'contou';
  };
  // de uma zombaria ninguém corre para avisar: só pega mal
  if (qual === 'zombar' || viram.some((v) => v.papel === 'guarda' || guardas(m).some((g) => longe(g, v) <= F.ve))) return conta();
  const ja = viram.find((v) => m.testemunhas.get(v.id)?.j === j.id);
  if (ja) {
    m.testemunhas.get(ja.id).n += n;
    return 'corre';
  }
  const v = viram.find((o) => !m.testemunhas.has(o.id));
  if (!v) return conta();
  const ate = m.tempo + F.avisa;
  m.testemunhas.set(v.id, { v, j: j.id, n, qual, ate });
  Object.assign(v, { avisa: { j: j.id, ate }, faz: null, conversa: 0 });
  dizer(m, 'testemunhou', v, DA_TESTEMUNHA.viu, { j: j.id });
  return 'corre';
}

// ---- a testemunha
function esquecer(m, v) {
  m.testemunhas.delete(v.id);
  v.avisa = null;
}
function contar(m, t) {
  esquecer(m, t.v);
  dizer(m, 'avisouGuarda', t.v, DA_TESTEMUNHA.contou, { j: t.j });
  const j = m.jogadores[t.j];
  if (j) mudar(m, j, -t.n, t.qual);
}
export const deveCalar = (m, v, j) => m.testemunhas.get(v.id)?.j === j.id;
// `com`: 'nivel' paga o silêncio, 'ameaca' tenta assustar. Devolve null (não deu para pagar), true ou false (a ameaça falhou, e ela conta já)
export function calar(m, v, j, com) {
  if (com === 'nivel' && !cobrar(j, F.silencio)) return null;
  const calou = com === 'nivel' || m.sorte() < chanceDeBlefe(m, v, j);
  if (!calou) {
    contar(m, m.testemunhas.get(v.id));
    return false;
  }
  esquecer(m, v);
  dizer(m, 'calou', v, DA_TESTEMUNHA[com], { j: j.id, com });
  return true;
}
// a cada passo: foi embora sem ninguém calar, ou o tempo acabou
export function passoTestemunhas(m) {
  for (const t of m.testemunhas.values()) if (m.tempo >= t.ate || m.viajantes.get(t.v.id) !== t.v) contar(m, t);
}
// quem caiu não conta mais nada
export const calouDeVez = (m, v) => m.testemunhas.has(v.id) && esquecer(m, v);
// corre para um guarda ou, sem nenhum, para longe de quem fez. Devolve se está cuidando disso
export function correrParaAvisar(m, v, gente) {
  const j = v.avisa && m.jogadores[v.avisa.j];
  if (!j) return false;
  if (v.conversa > m.tempo && gente.includes(j) && longe(v, j) <= V.conversa) {
    olhar(v, j);
    return true;
  }
  const g = maisPerto(v, guardas(m).filter((o) => o.vila === v.vila), 60);
  if (g && longe(v, g) < 2.5) contar(m, m.testemunhas.get(v.id));
  else if (v.planta) {
    const p = g ?? v.planta;
    irPara(m, v, v.planta, p.x, p.z, V.vel.caca);
  } else if (longe(v, j) < F.ve) ir(m, v, v.x * 2 - j.x, v.z * 2 - j.z, V.vel.passeio * 1.3);
  else olhar(v, j);
  return true;
}
