// O golem anda contornando o que é sólido: em linha reta enquanto ela está livre e, quando não está, pelo caminho de quadrado em quadrado
// (busca.js). Não abre porta nem portão. A conta só se refaz se o alvo andou, se houve obra ou se ele travou, no máximo a cada
// `CADA` passos, e dividida em vários quando é comprida.
import { GOLEM } from './dados/golem.js';
import { PASSO } from './dados/regras.js';
import { VIAJANTE } from './dados/viajantes.js';
import { buscar } from './busca.js';
import { noTerritorio } from './lado.js';
import { andar, ir, longe, rumo } from './viajantes.js';

const CADA = 10; // passos do mundo entre uma conta e outra
const POR_PASSO = 50; // quadrados olhados por passo do mundo: a volta comprida se divide em vários, para não engasgar o celular
const LARGO = 0.6; // nas retas ele passa longe das quinas; no aperto, o corpo cabe no meio do quadrado
const meio = (x, z) => ({ x: x + 0.5, z: z + 0.5 });

// dá para andar reto de um ponto a outro?
function reta(m, a, b, raio) {
  const n = Math.max(1, Math.ceil(longe(a, b) / 0.25));
  for (let k = 1; k <= n; k++) if (m.terreno.solido(a.x + ((b.x - a.x) * k) / n, a.z + ((b.z - a.z) * k) / n, raio, m.tempo)) return false;
  return true;
}
// daqui já serve: está perto e, se for para bater, sem nada no meio
const serve = (m, p, alvo) => longe(p, alvo) <= alvo.perto && (!alvo.ve || m.terreno.ve(p, alvo, m.tempo));

// chega lá sem contornar nada?
function temReta(m, g, alvo) {
  const d = longe(g, alvo);
  const f = Math.max(0, d - alvo.perto + 0.05) / (d || 1);
  const para = { x: g.x + (alvo.x - g.x) * f, z: g.z + (alvo.z - g.z) * f };
  return reta(m, g, para, LARGO) && serve(m, para, alvo);
}
function volta(m, g, alvo) {
  const de = { x: g.x, z: g.z };
  const livre = (x, z) => !m.terreno.solido(x, z, VIAJANTE.raio, m.tempo);
  const [x0, z0] = [Math.floor(g.x), Math.floor(g.z)];
  // não dá a volta ao mundo: fica no lugar que ele guarda, ou até onde já está fora dele
  const folga = Math.max(GOLEM.sai, longe(g, g.casa) - g.territorio) + 1;
  return buscar(x0, z0, {
    falta: (x, z) => Math.max(0, Math.abs(x + 0.5 - alvo.x) + Math.abs(z + 0.5 - alvo.z) - alvo.perto * Math.SQRT2),
    chegou: (x, z) => serve(m, meio(x, z), alvo) && livre(x + 0.5, z + 0.5),
    dentro: (x, z) => noTerritorio(g, meio(x, z), folga),
    livre: (x, z) => livre(x + 0.5, z + 0.5),
    // de um quadrado livre a outro, só a beirada entre eles pode barrar; do primeiro ele sai de onde o corpo está, que pode ser um canto
    passa: (x, z, k, u, w) => (x === x0 && z === z0 && reta(m, de, meio(u, w), VIAJANTE.raio)) || livre((x + u + 1) / 2, (z + w + 1) / 2),
  });
}
// o ponto mais adiante a que se vai reto; os de antes ficam para trás
function seguinte(m, g, pontos) {
  for (let k = Math.min(pontos.length, 12) - 1; k > 0; k--)
    if (reta(m, g, pontos[k], k > 1 ? LARGO : VIAJANTE.raio)) return void pontos.splice(0, k);
}

// um passo até `alvo`: { id, x, z, perto, ve }. Para quando está a `perto` dele e, com `ve`, sem nada no meio. Devolve se há caminho
export function irAte(m, g, alvo, vel) {
  const t = m.terreno;
  // empurrado para dentro de alguma coisa: primeiro sai dela
  if (t.solido(g.x, g.z, VIAJANTE.raio, m.tempo)) {
    g.caminho = null;
    ir(m, g, alvo.x, alvo.z, vel);
    return true;
  }
  let c = g.caminho;
  if (c?.id !== alvo.id) c = g.caminho = null;
  // `pontos` é por onde passar (vazio, vai reto) e `busca`, a conta que ainda não acabou: enquanto isso ele segue pelo que já sabia
  if (!c?.busca && (!c || (m.passos - c.em >= CADA && (!c.pontos.length || longe(c, alvo) > 1 || c.obras !== t.obras || g.preso > 0.3)))) {
    const novo = { id: alvo.id, x: alvo.x, z: alvo.z, em: m.passos, obras: t.obras };
    c = g.caminho = temReta(m, g, alvo) ? { ...novo, pontos: [] } : { ...novo, pontos: c?.pontos ?? [], busca: volta(m, g, { ...alvo }) };
  }
  if (c.busca) {
    const lista = c.busca(POR_PASSO);
    if (lista === null) {
      g.caminho = null;
      return false;
    }
    if (lista) {
      Object.assign(c, { busca: null, pontos: lista.map(({ x, z }) => meio(x, z)) });
      seguinte(m, g, c.pontos);
    } else if (!c.pontos.length) return true;
  }
  const { pontos } = c;
  while (pontos.length && longe(g, pontos[0]) < 0.15) {
    pontos.shift();
    if (pontos.length) seguinte(m, g, pontos);
  }
  const para = pontos[0] ?? alvo;
  const falta = pontos.length ? longe(g, para) : Infinity;
  if (andar(m, g, rumo(g, para), Math.min(vel, falta / PASSO))) g.preso = Math.max(0, g.preso - PASSO * 0.5);
  else g.preso += PASSO;
  return true;
}
