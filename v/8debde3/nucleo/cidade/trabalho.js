// O trabalho de quem mora na cidade, em conta: doze turnos por dia, nas mesmas horas com gente perto ou longe. O item nasce ou muda aqui, e
// só aqui; o boneco que se vê carregando coisa é a encenação disso (./encenar.js). Do turno, o que não chega a um item inteiro fica em
// `g.resto`. Sem lugar para guardar, ele para: nada cai no chão e nada se perde. Ninguém sorteia nada nesta conta.
import { CIDADE_SUA as C } from '../dados/cidade.js';
import { DIA } from '../dados/regras.js';
import { ITENS, PECAS } from '../dados/itens.js';
import { LIDA, SERVE, TRABALHOS, assuntoDe, serveDeFerramenta } from '../dados/trabalhos.js';
import { novo } from '../bolsa.js';
import { pecasDaCidade } from './casas.js';
import { cozinhar, fabricarDaLista } from './cozinha.js';
import { cabe, armazensPara, comum, contarNoDia, emLote, guardar, mexeuNo, parteDaMeta, pegarUma, haUma, trocar } from './estoque.js';
import { abastecerTudo } from './fogos.js';
import { anotarNoDiario } from './fundar.js';
import { comEncomenda } from './encomendas.js';
import { trabalharNaObra } from './reparos.js';
import { cabeSoldado, praticaDoDia } from './soldados.js';

const UM = 1 - 1e-6; // doze partes de um dia somam um inteiro, com a folga da conta quebrada
export const tem = (g, j) => g.jeitos.includes(j);
// o que ele faz hoje: o que alguém mandou, ou o que a cidade precisa (./distribuir.js)
export const lidaDe = (g) => g.trabalho ?? g.lida;
export const prefeitoDe = (c) => c.gente.find((g) => g.id === c.prefeito) ?? null;
// de cama, ou andando com alguém: hoje não trabalha
export const disponivelPara = (m, g, t = m.tempo) => !(g.cai > t) && !g.chao && !m.viajantes.get(g.id)?.dono;

export function rendimento(m, g, trabalho = lidaDe(g)) {
  const chefe = prefeitoDe(m.cidade);
  let n = 1;
  if (g.voc === trabalho) n += LIDA.voc;
  if (g.odeia === trabalho && !tem(g, 'resmungao')) n += LIDA.odeia;
  if (g.animo >= C.humor.contente) n += LIDA.contente;
  else if (g.animo < C.humor.triste) n += LIDA.triste;
  for (const j of g.jeitos) n += LIDA.jeitos[j] ?? 0;
  if (trabalho === lidaDe(g)) n += Math.min(LIDA.pratica.ate, Math.floor(g.pratica / LIDA.pratica.cada) * LIDA.pratica.soma);
  if (chefe && tem(chefe, 'resmungao')) n += LIDA.prefeito;
  return Math.min(LIDA.ate, Math.max(LIDA.de, n));
}

// ---- a ferramenta: fica com a pessoa, não se gasta, e volta inteira para o armazém
export function temFerramenta(g, trabalho) {
  const qual = TRABALHOS[trabalho].ferramenta;
  return !qual || (qual === 'arma' && !!g.arma) || (!!g.ferramenta && SERVE[qual](g.ferramenta.i));
}
export const haFerramenta = (m, g, trabalho) => temFerramenta(g, trabalho) || haUma(m, SERVE[TRABALHOS[trabalho].ferramenta]);
export const ferramentasGuardadas = (m) => Object.keys(SERVE).filter((qual) => haUma(m, SERVE[qual]));
// `chao`: se não couber em armazém nenhum, vai para o pé do Carretel; sem isso, ele fica com ela
export function devolverFerramenta(m, g, chao = false) {
  const e = g.ferramenta;
  if (!e || (!chao && !cabe(m, e.i))) return;
  g.ferramenta = null;
  const resta = guardar(m, e);
  if (resta) m.largar(resta, m.cidade.x + 0.5, m.cidade.z + 1.6, 0.6);
}
// Põe a pessoa num trabalho. `fixo`: foi alguém da sala que mandou. A ferramenta sai dos armazéns ou da bolsa de `j`.
// Devolve null, ou o que impede: 'medroso', 'semQuartel' ou 'semFerramenta'
export function porNoTrabalho(m, g, trabalho, { fixo = false, j = null } = {}) {
  if (trabalho === 'soldado' && tem(g, 'medroso')) return 'medroso';
  if (trabalho === 'soldado' && lidaDe(g) !== 'soldado' && !cabeSoldado(m)) return 'semQuartel';
  return emLote(m, () => {
    if (trabalho && !temFerramenta(g, trabalho)) {
      const serve = SERVE[TRABALHOS[trabalho].ferramenta];
      let e = pegarUma(m, serve);
      const k = e || !j ? -1 : j.bolsa.findIndex((o) => comum(o) && ITENS[o.i].pilha === 1 && serve(o.i));
      if (k >= 0) {
        [e] = j.bolsa.splice(k, 1, null);
        j.v++;
      }
      if (!e) return 'semFerramenta';
      devolverFerramenta(m, g, true);
      g.ferramenta = e;
    } else if (g.ferramenta && !(trabalho && serveDeFerramenta(trabalho, g.ferramenta.i))) devolverFerramenta(m, g, fixo);
    if (lidaDe(g) !== trabalho) Object.assign(g, { pratica: 0, turnos: 0, resto: {}, nota: null });
    Object.assign(g, { trabalho: fixo ? trabalho : null, lida: trabalho });
    return null;
  });
}

// ---- um turno
// soma ao resto e devolve quantos inteiros já dá para fazer
function juntar(g, k, n) {
  g.resto[k] = (g.resto[k] ?? 0) + n;
  return Math.floor(g.resto[k] / UM);
}
const gastarResto = (g, k, n) => (g.resto[k] = Math.max(0, g.resto[k] - n));
// o que não pôde ser feito não acumula: quando houver lugar, ele recomeça dali, e não com uma semana de atraso
const segurar = (g, k) => (g.resto[k] = Math.min(1, g.resto[k]));

// traz de fora. Devolve o que o impediu, se nada entrou nem está a caminho
function trazer(m, g, da, vezes) {
  let foi = false;
  let porque = null;
  for (const [i, porDia] of Object.entries(da)) {
    const parte = parteDaMeta(m, i);
    if (parte === null || parte >= 1) {
      porque ??= parte === null ? ['semCasa', i] : ['meta', i];
      continue;
    }
    const n = juntar(g, i, porDia * vezes);
    const resta = n ? (guardar(m, novo(i, n))?.n ?? 0) : 0;
    gastarResto(g, i, n - resta);
    if (n > resta) contarNoDia(m, 'entrou', i, n - resta);
    if (resta) {
      segurar(g, i);
      porque = ['cheio', armazensPara(m, i)[0].id];
    } else foi = true;
  }
  // encheu só para uma das coisas: ele continua com as outras, mas avisa
  return foi && porque?.[0] !== 'cheio' ? null : porque;
}
const FEITO = 'feito';
// repete a tarefa quantas vezes couberem no turno. `faz` devolve null se fez, ou o que o impediu
function repetir(g, vezes, faz) {
  const n = juntar(g, FEITO, vezes);
  if (!n) return g.nota; // ainda no meio de uma: nada mudou
  for (let k = 0; k < n; k++) {
    const porque = faz();
    if (porque) {
      segurar(g, FEITO);
      return k && porque[0] !== 'cheio' ? null : porque;
    }
    gastarResto(g, FEITO, 1);
  }
  return null;
}
// a horta, o canteiro e o ninho que têm o que dar, sempre na mesma ordem
export const maduro = (p, t) => !p.vila && !!PECAS[p.tipo].colhe && t - p.desde >= PECAS[p.tipo].colhe.cada;
const comOvo = (p) => !p.vila && !!PECAS[p.tipo].ninho && p.itens.some(Boolean);
// `madeira`: só o viveiro, que o lenhador também colhe, sem o quarto a mais de quem é da roça
const daMadeira = (p) => !!PECAS[p.tipo].colhe && assuntoDe(Object.keys(PECAS[p.tipo].colhe.da)[0]) === 'madeira';
function colher(m, g, t, madeira = false) {
  let porque = ['semColheita', null];
  const mais = madeira ? 0 : TRABALHOS.agricultor.mais;
  for (const p of pecasDaCidade(m.terreno, m.cidade)) {
    if (madeira && !daMadeira(p)) continue;
    if (comOvo(p)) {
      let foi = false;
      p.itens.forEach((e, k) => {
        if (!e || !(parteDaMeta(m, e.i) < 1)) return;
        const n = e.n - (guardar(m, e)?.n ?? 0);
        if (!n) return;
        contarNoDia(m, 'entrou', e.i, n);
        p.itens[k] = n === e.n ? null : { ...e, n: e.n - n };
        foi = true;
      });
      if (foi) {
        mexeuNo(m, p);
        return null;
      }
    }
    if (!maduro(p, t)) continue;
    const { da } = PECAS[p.tipo].colhe;
    const [dela] = Object.keys(da);
    const parte = parteDaMeta(m, dela);
    if (parte === null || parte >= 1) {
      porque = parte === null ? ['semCasa', dela] : ['meta', dela];
      continue;
    }
    // o quarto a mais também sai em inteiros
    const vai = Object.entries(da).map(([i, n]) => novo(i, n + Math.floor(((g.resto[`mais ${i}`] ?? 0) + n * mais) / UM)));
    if (!trocar(m, {}, vai)) {
      porque = ['cheio', armazensPara(m, dela)[0].id];
      continue;
    }
    for (const e of mais ? vai : []) {
      juntar(g, `mais ${e.i}`, da[e.i] * mais);
      gastarResto(g, `mais ${e.i}`, e.n - da[e.i]);
    }
    p.desde = t;
    mexeuNo(m, p);
    return null;
  }
  return porque;
}
const FAZ = {
  agricultor: colher,
  cozinheiro: cozinhar,
  artesao: fabricarDaLista,
  construtor: (m) => (trabalharNaObra(m) ? null : ['semObra', null]),
};
function umTurno(m, g, t) {
  const qual = lidaDe(g);
  const d = TRABALHOS[qual];
  if (!d) return void (g.nota = ['folga', null]);
  const vezes = rendimento(m, g) / LIDA.turnos;
  const antes = g.nota?.[0];
  if (!temFerramenta(g, qual)) g.nota = ['semFerramenta', null];
  else if (qual === 'artesao' && comEncomenda(m, g)) g.nota = null; // a encomenda passa na frente da lista
  else if (d.faz) g.nota = repetir(g, d.faz * vezes, () => FAZ[qual](m, g, t));
  else g.nota = d.da ? trazer(m, g, d.da, vezes) : null;
  // de passagem, um viveiro por turno
  if (qual === 'lenhador' && temFerramenta(g, qual)) colher(m, g, t, true);
  if (!g.nota || g.nota[0] === 'cheio') g.turnos++;
  if (g.nota?.[0] === 'cheio' && antes !== 'cheio' && !m.cidade.diario.some(([dia, k, a]) => k === 'encheu' && a === g.nota[1] && dia === Math.floor(t / DIA.total) + 1))
    anotarNoDiario(m, 'encheu', g.nota[1]);
}
// todos, na hora `t`
export function turno(m, t) {
  emLote(m, () => {
    for (const g of m.cidade.gente) if (disponivelPara(m, g, t)) umTurno(m, g, t);
  });
}
// ao anoitecer, o faroleiro põe em cada fogo o que falta para chegar até de manhã
export function acenderTudo(m, t) {
  if (m.cidade.gente.some((g) => lidaDe(g) === 'faroleiro' && disponivelPara(m, g, t))) emLote(m, () => abastecerTudo(m, t));
}
// o dia virou: a prática conta os dias trabalhados
export function virarDia(m) {
  for (const g of m.cidade.gente) {
    if (g.turnos >= LIDA.turnos / 2) g.pratica += praticaDoDia(m, g);
    g.turnos = 0;
  }
}
// o que o dia de trabalho fez com o humor (./humor.js)
export function motivosDoTrabalho(g) {
  const qual = lidaDe(g);
  // folga de barriga vazia não alegra ninguém
  if (!g.turnos) return ['meta', 'folga'].includes(g.nota?.[0]) && g.comeu && g.comeu !== 'nada' ? [['folga', C.humor.folga]] : [];
  if (g.voc === qual) return [['gosta', C.humor.gosta]];
  return g.odeia === qual && !tem(g, 'resmungao') ? [['detesta', C.humor.detesta]] : [];
}
