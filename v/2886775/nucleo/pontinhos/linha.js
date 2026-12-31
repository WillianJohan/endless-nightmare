// A linha: as máquinas, os baús e os cestinhos que as ordens ligam. Ela vive inteira ou para inteira. Enquanto há alguém perto de uma
// das pontas, anda ao vivo; sem ninguém, para, e cada peça guarda em `visto` a hora em que parou. Na volta, o tempo é refeito para
// todos juntos, do minerador ao último baú: de dois em dois segundos, com o circuito assentado a cada bloco de trinta, até três dias.
// Nada disso cria nem apaga item: são as mesmas regras de quando se está olhando (vida.js, ../sistemas/minerador.js e forno.js).
import { PONTINHO } from '../dados/pontinhos.js';
import { PECAS } from '../dados/itens.js';
import { ehNoite } from '../dados/regras.js';
import { naCaverna } from '../cavernas.js';
import { costurar } from '../maquinas.js';
import { ligar, recebe, refazer, sensorDeBau, temFio } from '../circuito.js';
import { assar } from '../sistemas/forno.js';
import { cavar } from '../sistemas/minerador.js';
import { agir, sofrer } from './vida.js';

const PASSINHO = 2;
const RODADAS = 8; // de quantos nós seguidos o sinal atravessa num bloco
const CIRCUITO_PERTO = 40;
const trabalhaSo = (p) => PECAS[p.tipo].minera || PECAS[p.tipo].costura || PECAS[p.tipo].cesto || PECAS[p.tipo].forno;

// refaz a lista de linhas. Minerador e costuradeira com fio também esperam: o que fizeram longe depende do circuito
export function montarLinhas(m) {
  const t = m.terreno;
  const pai = new Map();
  const topo = (id) => {
    if (!pai.has(id)) pai.set(id, id);
    let k = id;
    while (pai.get(k) !== k) k = pai.get(k);
    pai.set(id, k);
    return k;
  };
  for (const p of t.maquinas.values()) {
    if (p.vila) continue;
    for (const po of p.pontinhos ?? []) if (po.de) for (const id of [po.de, po.para]) if (t.peca(id)) pai.set(topo(id), topo(p.id));
    if (p.visto !== undefined || ((PECAS[p.tipo].minera || PECAS[p.tipo].costura) && temFio(t, p))) topo(p.id);
  }
  for (const p of t.luzes.values()) if (p.visto !== undefined) topo(p.id);
  const linhas = new Map();
  for (const id of pai.keys()) {
    const k = topo(id);
    if (!linhas.has(k)) linhas.set(k, { pecas: [], viva: false });
    linhas.get(k).pecas.push(t.peca(id));
  }
  return [...linhas.values()];
}
const carregada = (m, p) => m.terreno.chunks.has(p.id.split('|')[0]);

export function conferirLinhas(m) {
  for (const l of m.linhas) {
    l.viva = l.pecas.some((p) => carregada(m, p));
    if (!l.viva) {
      for (const p of l.pecas) {
        if (p.visto !== undefined || !trabalhaSo(p)) continue;
        p.visto = m.tempo;
        m.terreno.sujos.add(p.id.split('|')[0]);
      }
      continue;
    }
    const desde = l.pecas.map((p) => p.visto).filter((v) => v !== undefined);
    if (desde.length) recuperar(m, l, Math.min(...desde));
  }
}

// o circuito perto da linha fica como ficaria se esperassem por ele: sensores, nós e fios, sem a demora de cada um
function assentar(m, l, t) {
  const perto = (c) => l.pecas.some((p) => Math.hypot(p.x - c.x, p.z - c.z) < CIRCUITO_PERTO);
  const sensores = (l.sensores ??= [...m.terreno.sensores.values()].filter((p) => ['bau', 'sol'].includes(PECAS[p.tipo].aciona) && perto(p)));
  const logicos = (l.logicos ??= [...m.terreno.logicos.values()].filter(perto));
  if (!sensores.length && !logicos.length) return;
  for (let k = 0; k < RODADAS; k++) {
    for (const p of sensores)
      if (PECAS[p.tipo].aciona === 'bau') sensorDeBau(m.terreno, p);
      else ligar(m.terreno, p, (!ehNoite(t) && !naCaverna(p.z)) !== !!p.k);
    for (const p of logicos) if (!p.queimou) ligar(m.terreno, p, recebe(m.terreno, p) !== (PECAS[p.tipo].logica === 'no'));
    if (!m.terreno.fiacao?.size) break;
    for (const p of refazer(m.terreno)) m.seguindo.add(p);
  }
}

export function recuperar(m, l, desde) {
  const agora = m.tempo;
  const fim = Math.min(agora, desde + PONTINHO.longe);
  const maquinas = l.pecas.filter(trabalhaSo);
  const quem = maquinas.flatMap((casa) => (casa.pontinhos ?? []).map((po) => ({ casa, po })));
  for (const { po } of quem) po.prox = 0;
  m.refazendo = true;
  delete l.sensores;
  delete l.logicos;
  let bloco = desde;
  for (let t = desde; t < fim;) {
    if (t >= bloco) {
      assentar(m, l, t);
      bloco += PONTINHO.bloco;
    }
    t = Math.min(t + PASSINHO, fim);
    for (const p of maquinas) {
      if (PECAS[p.tipo].minera) cavar(m, p, t, true);
      else if (PECAS[p.tipo].costura) costurar(m, p, t, true);
      else if (p.forno) assar(m, p, t, true);
    }
    for (const { casa, po } of quem) {
      sofrer(m, casa, po, t, PASSINHO);
      if (t >= po.prox) agir(m, casa, po, t);
    }
  }
  m.refazendo = false;
  // o que passou dos três dias não conta: quem estava no meio de algo continua dali
  const sobra = agora - fim;
  for (const { casa, po } of quem) {
    for (const c of ['sai', 'chega', 'conta', 'espera']) if (po[c] !== undefined) po[c] += sobra;
    const v = m.trajetos.get(po.id);
    if (v && sobra) m.trajetos.set(po.id, { ...v, s: v.s + sobra, e: v.e + sobra });
    po.prox = agora;
    m.terreno.sujos.add(casa.id.split('|')[0]);
  }
  for (const p of maquinas) {
    delete p.visto;
    if (p.desde !== undefined) p.desde += sobra;
    m.terreno.pecaMudou(p);
  }
}
