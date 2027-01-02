// As horas marcadas da cidade de quem joga: o amanhecer (nota, humor, quem sai e quem vem), a ceia e os momentos da noite em que se olha
// a luz. São contas do relógio do mundo: valem com todo mundo longe, e com o jogo fechado nada anda.
import { CIDADE_SUA as C } from '../dados/cidade.js';
import { ACHADOS_DO_CURIOSO, AGRADOS } from '../dados/jeitos.js';
import { DIA } from '../dados/regras.js';
import { LIDA } from '../dados/trabalhos.js';
import { novo } from '../bolsa.js';
import { furtoDeLonge, marcarAtaque } from './ataque.js';
import { conferirCasas } from './casas.js';
import { cear, sumirDoArmazem } from './comida.js';
import { distribuir, ocupar } from './distribuir.js';
import { andarEncomendas, fecharEncomendas } from './encomendas.js';
import { anotarNoDiario, mexeu } from './fundar.js';
import { irEmbora } from './gente.js';
import { amanhecerDe, confDe, decidirSaida } from './humor.js';
import { amanhecerDoPrefeito } from './prefeito.js';
import { conferirCerca, darNota, medirLuz } from './segura.js';
import { acenderTudo, lidaDe, prefeitoDe, turno, virarDia } from './trabalho.js';
import { chamarVizinho } from './vizinhos.js';
import { presenteDaVigilia } from '../missoes/favores.js';

// em ordem de hora. Duas marcas nunca caem na mesma: só a primeira valeria
const MARCAS = [
  [0, amanhecer],
  [C.ceia, ceia],
  ...C.luzEm.map((s) => [s, medirLuz]),
  ...Array.from({ length: LIDA.turnos }, (_, k) => [LIDA.turno * (k + 1), trabalho]),
  [LIDA.meioDia, distribuir],
  ...LIDA.doPrefeito.map((s) => [s, (m, t) => prefeitoDe(m.cidade) && distribuir(m, t)]),
  ...LIDA.luzes.map((s) => [s, acenderTudo]),
].sort((a, b) => a[0] - b[0]);
const DE_UMA_VEZ = 10 * DIA.total; // o relógio que pulou mais que isto não é refeito inteiro

// a próxima hora marcada depois de `de`: [hora, o que fazer]
function proxima(de) {
  const dia = Math.floor(de / DIA.total) * DIA.total;
  for (const base of [dia, dia + DIA.total]) for (const [s, faz] of MARCAS) if (base + s > de) return [base + s, faz];
  return null;
}
export function andarHoras(m) {
  const c = m.cidade;
  if (!c.hora) return void (c.hora = m.tempo);
  let de = Math.max(c.hora, m.tempo - DE_UMA_VEZ);
  while (m.cidade) {
    const [t, faz] = proxima(de);
    if (t > m.tempo) break;
    faz(m, t);
    de = t;
    mexeu(m);
  }
  andarEncomendas(m, c.hora, m.tempo);
  c.hora = m.tempo;
}

function trabalho(m, t) {
  if (!m.casas) conferirCasas(m);
  if (m.cidade.gente.some((g) => !lidaDe(g))) ocupar(m, t); // quem está de folga vê se já apareceu serviço
  turno(m, t);
}
function ceia(m) {
  conferirCasas(m);
  const { gente } = m.cidade;
  if (!gente.length) return;
  cear(m);
  const sem = gente.filter((g) => g.comeu === 'nada').length;
  anotarNoDiario(m, sem ? 'faltouComida' : 'ceia', sem || gente.length);
}
const um = (m, l) => l[Math.floor(m.sorte() * l.length)];
const emCada = (m, n) => m.sorte() * n < 1;
// deixa no chão, ao pé do Carretel: em baú ninguém da cidade mexe
function deixar(m, i, n) {
  const { x, z } = m.cidade;
  m.largar(novo(i, n), x + 0.5, z + 1.6, 0.6);
}
function amanhecer(m, t) {
  const c = m.cidade;
  conferirCasas(m);
  c.paz = c.feriu ? 0 : c.paz + 1;
  c.feriu = false;
  conferirCerca(m);
  darNota(m);
  for (const g of [...c.gente]) {
    if (g.contrato) {
      if (g.contrato <= t) irEmbora(m, g);
      continue; // está de passagem: não tem humor de quem mora
    }
    amanhecerDe(m, g);
    const faz = decidirSaida(g, t);
    if (faz === 'avisa') {
      anotarNoDiario(m, 'trouxa', g.nome, g.motivos[0] ?? null);
      m.evento('vaiEmbora', c.x, c.z, { v: g.id, nome: g.nome, porque: g.motivos[0] ?? null, todos: true });
    }
    if (faz === 'vai') {
      irEmbora(m, g);
      continue;
    }
    const tem = (j) => g.jeitos.includes(j);
    if (tem('maoLeve') && Math.max(0, ...Object.keys(g.conf).map((id) => confDe(g, id))) < C.conf.segredo) {
      const i = sumirDoArmazem(m);
      if (i) anotarNoDiario(m, 'sumiu', i);
    }
    if (tem('curioso') && emCada(m, C.acaso.achado)) {
      const i = um(m, ACHADOS_DO_CURIOSO);
      deixar(m, i, 1);
      anotarNoDiario(m, 'achou', g.nome, i);
    } else if (g.animo >= C.humor.contente && emCada(m, C.acaso.agrado)) {
      const [i, n] = um(m, AGRADOS);
      deixar(m, i, n);
      anotarNoDiario(m, 'agrado', g.nome, i);
    }
  }
  for (const g of c.gente) Object.assign(g, { comeu: null, breu: 0, hoje: {}, apanhou: {} });
  c.noite = [0, 0];
  furtoDeLonge(m, t);
  const presente = presenteDaVigilia(m, t);
  if (presente) {
    deixar(m, presente, 1);
    anotarNoDiario(m, 'vigilia', presente);
  }
  amanhecerDoPrefeito(m, t);
  virarDia(m);
  // quem não achou ninguém ontem volta hoje; e talvez venha mais um
  for (const g of c.pedidos) if (!g.ate && g.chega < t) g.chega = t + (g.chega % C.pedido.chega);
  chamarVizinho(m, t);
  distribuir(m, t);
  marcarAtaque(m, t);
}
// um dia inteiro sem Carretel: despedida, e a cidade acaba. O que está nas casas fica
function acabar(m) {
  const c = m.cidade;
  fecharEncomendas(m);
  for (const g of [...c.gente]) irEmbora(m, g);
  for (const g of [...c.pedidos]) irEmbora(m, g);
  m.evento('cidadeAcabou', c.x, c.z, { nome: c.nome, todos: true });
  Object.assign(m, { cidade: null, casas: null, armazens: null, leitos: new Map(), vagas: 0, vaos: [] });
  m.terreno.cidade = null;
}
// a qualquer hora, uma vez por segundo
export function olharPrazo(m) {
  if (m.cidade?.caiu && m.tempo - m.cidade.caiu >= C.semCarretel) acabar(m);
}
