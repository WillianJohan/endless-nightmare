// O prefeito da cidade, a festa, o boletim da manhã e a gratidão. Sem prefeito, quem joga faz tudo o que ele faria: nada fica travado.
import { CIDADE_SUA as C } from '../dados/cidade.js';
import { diaDe } from '../dados/regras.js';
import { FESTA, GRATIDAO, PREFEITO } from '../dados/trabalhos.js';
import { receber } from '../nivel.js';
import { naCidade } from './area.js';
import { banquete, sumirDoArmazem } from './comida.js';
import { maisEmFalta } from './distribuir.js';
import { anotarNoDiario, manda, mexeu } from './fundar.js';
import { confDe } from './humor.js';
import { cabeMais, responder } from './morada.js';
import { prefeitoDe, tem } from './trabalho.js';

// o que falta para alguém virar prefeito, na ordem em que se diz; vazio se já pode. Contratado e quem não manda param no primeiro motivo: o resto
// não resolveria. A ficha do morador (tela/interface/cidadeTextos.js) faz a mesma conta com o retrato da cidade
export function faltaParaPrefeito({ contrato, manda, moradores, conf }) {
  if (contrato) return ['contratado'];
  if (!manda) return ['naoEscolhe'];
  return [moradores < PREFEITO.moradores && 'poucaGente', conf < PREFEITO.conf && 'poucaConfianca'].filter(Boolean);
}
// `j` pode fazer de `g` prefeito? Devolve null, ou o primeiro motivo que falta
export const semPrefeitura = (m, g, j) => faltaParaPrefeito({ contrato: g.contrato, manda: manda(m, j), moradores: m.cidade.gente.length, conf: confDe(g, j.id) })[0] ?? null;

// uma vez por segundo: responde por quem joga, conforme a regra dada
export function atenderPedidos(m) {
  const c = m.cidade;
  const chefe = prefeitoDe(c);
  if (!chefe || !['precisa', 'todos'].includes(c.aceita)) return;
  for (const g of c.pedidos.filter((o) => o.ate > 0)) {
    if (!cabeMais(m)) return;
    if (c.aceita === 'precisa' && !maisEmFalta(m).includes(g.voc)) continue; // quem não faz falta espera por vocês
    responder(m, g, { id: null }, true);
    anotarNoDiario(m, 'prefeitoAceitou', chefe.nome, g.nome);
  }
}

// ---- a festa
export const emFesta = (m) => !!m.cidade.festa && m.tempo - m.cidade.festa < FESTA.dura;
// em quantos dias já se pode fazer outra
export const faltaParaFesta = (m) => (m.cidade.festa ? Math.max(0, FESTA.cada - (diaDe(m.tempo) - diaDe(m.cidade.festa))) : 0);
export function festejar(m) {
  const c = m.cidade;
  if (!c.gente.length || faltaParaFesta(m)) return 'festaCedo';
  if (!banquete(m, FESTA.comidas * c.gente.length)) return 'festaSemComida';
  c.festa = Math.max(1, m.tempo);
  anotarNoDiario(m, 'festa', c.gente.length);
  mexeu(m);
  m.evento('festa', c.x + 0.5, c.z + 0.5, { todos: true });
  return null;
}

// ---- o que ele faz com o humor de todos (./humor.js, ao amanhecer: a festa de ontem ainda conta)
export function motivosDoPrefeito(m) {
  const c = m.cidade;
  const chefe = prefeitoDe(c);
  const l = Object.entries(PREFEITO.humor).filter(([j]) => chefe && tem(chefe, j)).map(([, n]) => ['prefeito', n]);
  if (c.festa && diaDe(m.tempo) - diaDe(c.festa) === 1) l.push(['festa', FESTA.humor]);
  return l;
}

// ---- de manhã
export function amanhecerDoPrefeito(m, t) {
  const c = m.cidade;
  const chefe = prefeitoDe(c);
  if (chefe && tem(chefe, 'maoLeve')) {
    const i = sumirDoArmazem(m);
    if (i) anotarNoDiario(m, 'sumiu', i);
  }
  c.boletim = { dia: diaDe(t) - 1, ...c.hoje };
  c.hoje = { entrou: {}, saiu: {}, comeu: 0 };
  // a gratidão: quem esteve na cidade no dia que passou
  const contentes = c.gente.filter((g) => g.animo >= C.humor.contente).length;
  const [, n] = GRATIDAO.find(([gente]) => contentes >= gente) ?? [0, 0];
  for (const id of n ? c.esteve : []) {
    const j = m.jogadores[id];
    if (!j?.on || j.morto) continue;
    receber(m, j, n);
    m.evento('gratidao', j.x, j.z, { j: j.id, n });
  }
  c.esteve = [];
}
// uma vez por segundo: quem da sala passou por aqui hoje
export function anotarQuemVeio(m) {
  const c = m.cidade;
  for (const j of m.vivos) if (!c.esteve.includes(j.id) && naCidade(c, j)) c.esteve.push(j.id);
}
// o conselho do prefeito: a chave da frase (a tela a escreve), ou null
export function conselho(m) {
  const c = m.cidade;
  const chefe = prefeitoDe(c);
  if (!chefe) return null;
  const com = (k) => c.gente.find((g) => g.nota?.[0] === k);
  const travado = ['cheio', 'semCasa', 'semFogo', 'semMaterial', 'semBancada'].find(com);
  if (travado) return [travado, com(travado).nota[1]];
  const soldados = c.gente.filter((g) => g.trabalho === 'soldado').length;
  if (tem(chefe, 'medroso') && soldados < 2) return ['soldados', 2 - soldados];
  if (c.gente.some((g) => g.fome)) return ['fome', null];
  if (c.gente.filter((g) => g.nota?.[0] === 'folga').length > c.gente.length / 3) return ['sobraGente', null];
  return faltaParaFesta(m) ? null : ['festa', null];
}
