// A criação: alimentar, seguir a comida, ter filhote, e tirar lã, leite e ovo. Quem a pessoa amansou não vem da semente: mora no
// registro do chunk onde está (`rebanho`), muda de registro quando muda de chunk, e por isso volta sempre.
import { CHUNK, CORPO_ENTRE_BICHOS, ehNoite } from './dados/regras.js';
import { BICHOS } from './dados/bichos.js';
import { CRIACAO, REBANHO, gosta } from './dados/criacao.js';
import { ITENS, PECAS } from './dados/itens.js';
import { GANHO } from './dados/nivel.js';
import { ganhar } from './nivel.js';
import { chaveDe, distPeca, medidas } from './terreno.js';
import { naCaverna } from './cavernas.js';
import { andar, fugir, maisPerto, mancar, passear, rumar } from './andar.js';
import { nascerCom } from './animo.js';
import { quemCaca } from './caca.js';
import { novo, por } from './bolsa.js';
import { morrer } from './bichos.js';

const OUVE = 14; // de quantos blocos ele corre de quem o caça
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const aqui = (b) => !b.sumido && !b.morreu && !b.virou;

// ---- como ele está
export const ehFilhote = (m, b) => b.nasceu !== undefined && m.tempo < b.nasceu + REBANHO.cresce;
export const temProduto = (m, b) => !!CRIACAO[b.tipo]?.da && aqui(b) && !ehFilhote(m, b) && !(b.pronto > m.tempo);
export const querComida = (m, b) => !!CRIACAO[b.tipo] && aqui(b) && !ehFilhote(m, b) && !(b.amor > m.tempo) && !(b.cria > m.tempo);
const olhar = (m, b) => Object.assign(b, { filhote: ehFilhote(m, b), da: temProduto(m, b), quer: querComida(m, b) });

// ---- o registro
const dec = (v) => Math.round(v * 10) / 10;
function apagar(m, b, chave = b.casa) {
  const r = m.terreno.registros.get(chave);
  if (!r?.rebanho?.[b.id]) return;
  delete r.rebanho[b.id];
  m.terreno.sujos.add(chave);
}
export const esquecer = (m, b) => apagar(m, b);
// escreve onde e como ele está. Ele fica num registro só: o do chunk em que pisa agora
export function anotar(m, b) {
  const chave = chaveDe(b.x, b.z);
  if (chave !== b.casa) {
    apagar(m, b);
    b.casa = chave;
  }
  m.terreno.registro(chave).rebanho[b.id] = {
    tipo: b.tipo,
    x: dec(b.x),
    z: dec(b.z),
    v: Math.max(0.01, Math.round((b.vida / BICHOS[b.tipo].dia.vida) * 100) / 100),
    ...(ehFilhote(m, b) && { n: dec(b.nasceu) }),
    ...(b.pronto > m.tempo && { p: dec(b.pronto) }),
    ...(b.cria > m.tempo && { c: dec(b.cria) }),
  };
  m.terreno.sujos.add(chave);
}
function criar(m, id, { tipo, x, z, a = 0, v = 1, n, p, c }) {
  const b = {
    id, area: 'rebanho', tipo, casa: chaveDe(x, z), cx: x, cz: z, x, z, a, virou: false, vida: BICHOS[tipo].dia.vida * v,
    faz: 'para', t: m.sorte() * 3, espera: 0, criado: true, nasceu: n, pronto: p, cria: c,
  };
  nascerCom(b, m.sorte);
  m.bichos.set(id, olhar(m, b));
  return b;
}
// o chunk entrou na memória: o rebanho dele volta, menos quem nem chegou a sair. A casa é o chunk do registro: o lugar guardado é
// arredondado e pode cair no vizinho, e aí é `acompanhar` que muda o registro, sem deixar cópia
export function reviver(m, chave) {
  for (const [id, s] of Object.entries(m.terreno.registro(chave).rebanho)) if (!m.bichos.has(id)) criar(m, id, s).casa = chave;
}
// quem mudou de chunk muda de registro
export function acompanhar(m) {
  for (const b of m.bichos.values()) if (b.criado && !b.morreu && chaveDe(b.x, b.z) !== b.casa) anotar(m, b);
}
export function cheio(m, x, z) {
  const [cx, cz] = [Math.floor(x / CHUNK), Math.floor(z / CHUNK)];
  let n = 0;
  for (let j = -1; j <= 1; j++)
    for (let i = -1; i <= 1; i++) n += Object.keys(m.terreno.registros.get(`${cx + i},${cz + j}`)?.rebanho ?? {}).length;
  return n >= REBANHO.limite;
}

// ---- o que a pessoa faz com ele
// a comida certa na mão: amansa o selvagem, cura e deixa pronto para ter filhote. Devolve se ele comeu
export function alimentarBicho(m, j, b) {
  if (!querComida(m, b) || !gosta(b.tipo, j.mao?.i)) return false;
  if (!b.criado && cheio(m, b.x, b.z)) {
    j.recarga = 1; // segurando o botão, não repete o aviso sem parar
    m.evento('recusou', j.x, j.z, { j: j.id, motivo: 'rebanhoCheio' });
    return false;
  }
  const { i } = j.mao;
  if (--j.mao.n <= 0) {
    // acabou o punhado: vem o resto da bolsa
    const k = j.bolsa.findIndex((e) => e?.i === i);
    j.mao = j.bolsa[k] ?? null;
    if (j.mao) j.bolsa[k] = null;
  }
  j.v++;
  let quem = b;
  if (!b.criado) {
    // o lugar dele na semente fica vago, e um dia nasce outro selvagem ali
    morrer(m, b);
    quem = criar(m, `f${m.prox++}`, { tipo: b.tipo, x: b.x, z: b.z, a: b.a, p: b.pronto });
  }
  Object.assign(quem, { vida: BICHOS[b.tipo].dia.vida, amor: m.tempo + REBANHO.amor });
  olhar(m, quem);
  anotar(m, quem);
  m.evento('alimentou', quem.x, quem.z, { b: quem.id, j: j.id, i });
  return true;
}
export function tirarProduto(m, j, b) {
  if (!temProduto(m, b)) return false;
  const { da, n, cada } = CRIACAO[b.tipo];
  b.pronto = m.tempo + cada;
  olhar(m, b);
  if (b.criado) anotar(m, b);
  m.dar(j, novo(da, n));
  ganhar(m, j, GANHO.catar);
  m.evento('pegou', b.x, b.z, { j: j.id, i: da, n });
  return true;
}

// ---- o passo dele, de dia ou manso no escuro
export function pastar(m, b, f) {
  olhar(m, b);
  const algoz = (b.bravo > 9 ? m.jogadores[b.alvo] : null) ?? quemCaca(m, b, ([v]) => dist(v, b) < OUVE);
  if (algoz) {
    Object.assign(b, { faz: 'foge', t: 0, amor: 0 });
    fugir(m, b, Math.atan2(b.z - algoz.z, b.x - algoz.x), m.jogadores[algoz.id] ? mancar(m, b, f.corre) : f.corre);
    if (b.criado) Object.assign(b, { cx: b.x, cz: b.z });
    return;
  }
  if (b.faz === 'foge') Object.assign(b, { faz: 'para', t: 1 });
  if (b.amor > m.tempo && namorar(m, b, f)) return;
  if (seguir(m, b, f)) return;
  if (ehNoite(m.tempo) || naCaverna(b.z)) {
    b.faz = 'para';
    b.est = 'farto';
    return;
  }
  if (irServir(m, b, f)) return;
  const andava = b.faz === 'vai';
  passear(m, b, f.vel);
  // pasta mais do que anda
  if (andava && b.faz === 'para') b.t += 4 + m.sorte() * 8;
}
function seguir(m, b, f) {
  const j = maisPerto(b, m.vivos.filter((o) => gosta(b.tipo, o.mao?.i) && !o.dorme), REBANHO.cheira);
  if (!j) return false;
  if (dist(j, b) > REBANHO.junto) rumar(m, b, j.x, j.z, f.vel);
  else b.a = Math.atan2(j.z - b.z, j.x - b.x);
  // o novo canto dele é aqui. `veio`: o selvagem levado para longe também é guardado onde ficou
  Object.assign(b, { cx: b.x, cz: b.z, faz: 'para', t: 2, veio: true });
  return true;
}

// ---- o cocho e o galinheiro: só de dia, e só para quem é criado
const cabeOvo = (p, i) => p.itens.some((e) => !e || (e.i === i && e.n < ITENS[i].pilha));
// come se está ferido ou se há com quem ter filhote: senão o cocho se esvaziaria à toa
function precisaComer(m, b) {
  if (!querComida(m, b) || b.farto > m.tempo) return false;
  if (b.vida < BICHOS[b.tipo].dia.vida) return true;
  if (cheio(m, b.x, b.z)) return false;
  return [...m.bichos.values()].some(
    (o) => o !== b && o.criado && o.tipo === b.tipo && dist(o, b) < REBANHO.par && (o.amor > m.tempo || querComida(m, o)),
  );
}
const serve = (m, b, p) => {
  const d = PECAS[p.tipo];
  if (d.cocho) return p.itens.some((e) => gosta(b.tipo, e?.i)) && precisaComer(m, b);
  return d.ninho === b.tipo && temProduto(m, b) && cabeOvo(p, CRIACAO[b.tipo].da);
};
function procurarPeca(m, b) {
  const [bx, bz, r] = [Math.floor(b.x), Math.floor(b.z), REBANHO.acha];
  let achou = null;
  let perto = r;
  for (let z = bz - r; z <= bz + r; z++)
    for (let x = bx - r; x <= bx + r; x++) {
      const p = m.terreno.celas.get(`${x},${z}`);
      const d = p && (PECAS[p.tipo].cocho || PECAS[p.tipo].ninho) ? distPeca(p, b.x, b.z) : Infinity;
      if (d >= perto || !serve(m, b, p)) continue;
      perto = d;
      achou = p;
    }
  return achou;
}
function irServir(m, b, f) {
  if (!b.criado || b.filhote) return false;
  if (!b.vaiA) {
    if (b.espia > m.tempo) return false;
    b.espia = m.tempo + REBANHO.espia;
    const p = procurarPeca(m, b);
    if (!p) return false;
    Object.assign(b, { vaiA: p.id, cansa: m.tempo + REBANHO.tenta });
  }
  const p = m.terreno.peca(b.vaiA);
  if (!p || m.tempo > b.cansa || !serve(m, b, p)) {
    // não deu para chegar (há cerca no caminho): só tenta de novo daqui a um bom tempo
    if (m.tempo > b.cansa) b.espia = m.tempo + REBANHO.farto;
    b.vaiA = null;
    return false;
  }
  Object.assign(b, { faz: 'para', t: 2 });
  if (distPeca(p, b.x, b.z) > BICHOS[b.tipo].raio + 0.5) {
    const { w, h } = medidas(p);
    rumar(m, b, Math.max(p.x, Math.min(p.x + w, b.x)), Math.max(p.z, Math.min(p.z + h, b.z)), f.vel * 0.6);
    return true;
  }
  b.vaiA = null;
  if (PECAS[p.tipo].cocho) comerNoCocho(m, b, p);
  else {
    const { da, n, cada } = CRIACAO[b.tipo];
    por(p.itens, novo(da, n));
    b.pronto = m.tempo + cada;
  }
  m.terreno.pecaMudou(p);
  olhar(m, b);
  anotar(m, b);
  return true;
}
function comerNoCocho(m, b, p) {
  const k = p.itens.findIndex((e) => gosta(b.tipo, e?.i));
  const { i } = p.itens[k];
  if (--p.itens[k].n <= 0) p.itens[k] = null;
  Object.assign(b, { vida: BICHOS[b.tipo].dia.vida, amor: m.tempo + REBANHO.amor, farto: m.tempo + REBANHO.farto });
  m.evento('alimentou', b.x, b.z, { b: b.id, i });
}
function namorar(m, b, f) {
  const pares = [...m.bichos.values()].filter((o) => o !== b && o.criado && o.tipo === b.tipo && aqui(o) && o.amor > m.tempo);
  const par = maisPerto(b, pares, REBANHO.par);
  if (!par) return false;
  if (dist(par, b) > f.corpo * 2 * CORPO_ENTRE_BICHOS + 0.4) {
    // alguém parado bem no meio dos dois: um espera e o outro dá a volta
    const meio = m.vivos.find((o) => dist(o, b) < f.corpo + 1 && dist(o, par) < dist(b, par));
    if (!meio) rumar(m, b, par.x, par.z, f.vel);
    else if (b.id < par.id) andar(m, b, Math.atan2(meio.z - b.z, meio.x - b.x) + 1.4, f.vel);
    return true;
  }
  for (const o of [b, par]) Object.assign(o, { amor: 0, cria: m.tempo + REBANHO.descansa, faz: 'para', t: 3, cx: o.x, cz: o.z });
  if (cheio(m, b.x, b.z)) {
    const j = maisPerto(b, m.vivos, CHUNK);
    if (j) m.evento('recusou', j.x, j.z, { j: j.id, motivo: 'rebanhoCheio' });
  } else {
    // nasce onde a mãe está, que é sempre do lado de dentro da cerca
    const cria = criar(m, `f${m.prox++}`, { tipo: b.tipo, x: b.x, z: b.z, n: m.tempo });
    anotar(m, cria);
    m.evento('nasceuFilhote', b.x, b.z, { b: cria.id, tipo: b.tipo });
  }
  for (const o of [b, par]) {
    olhar(m, o);
    anotar(m, o);
  }
  return true;
}
