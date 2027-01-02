// O morador da cidade de quem joga. Quem ele é fica em `m.cidade.gente`; o boneco é um viajante com `mora: true` e o mesmo id, que só existe
// com alguém por perto. Ele nunca é apagado: some de perto ou cai, e volta para a cidade (`recolher`).
// Não use `vila` nele: esse campo é de quem mora numa vila do mapa, e puxa a ficha dela. E ele nunca fica `hostil`: contra bandido e bicho,
// luta como o aliado luta. Quem pede para morar (`m.cidade.pedidos`) também aparece por aqui, com `visita: true`, e espera no Carretel.
// Aqui há só o dia de cada um (passear, cear, dormir, se defender); as contas de comida e de humor moram nos vizinhos deste arquivo.
import { CIDADE_SUA as C } from '../dados/cidade.js';
import { TIPOS } from '../dados/gente.js';
import { DIA, PASSO, diaDe, faseDe } from '../dados/regras.js';
import { PECAS } from '../dados/itens.js';
import { POVO } from '../dados/vilas/povo.js';
import { VIAJANTE as V } from '../dados/viajantes.js';
import { SOLDADO } from '../dados/ataque.js';
import { camadaDe, noTerreo } from '../andares.js';
import { afastar, ehAmigo, falarComoAmigo, nascer } from '../amizade.js';
import { beirasDe, chaveBeira } from '../casa.js';
import { lado, seres } from '../lado.js';
import { chaveDe, medidas } from '../terreno.js';
import { brigar, entre, longe, maisPerto, olhar } from '../viajantes.js';
import { alcanca, fecharPorta, irPara, largarPorta, sortearPonto } from '../vilas/caminho.js';
import { pecasDaCidade } from './casas.js';
import { anotarNoDiario, mexeu } from './fundar.js';
import { beirada, carreteisDe, carretelPerto, naCidade } from './area.js';
import { abrirGrade, fecharGrade, naGrade } from './grade.js';
import { emFesta } from './prefeito.js';
import { agradar, apanhouDeAlguem, confDe, mexerConf } from './humor.js';
import { chefeNoMundo, distanciaDaSala, emAlarme } from './ataque.js';
import { acamar, esperarAjuda, mancar } from './caido.js';
import { estaFora, trabalhar } from './encenar.js';
import { INICIATIVAS, porConta } from './iniciativa.js';
import { armaDe, caidoPerto, deGuarda, dormeDeDia, ehSoldado, forcaDe, vigiar } from './soldados.js';
import { devolverFerramenta } from './trabalho.js';
import { devolverRoupa, skinDe } from './vestir.js';

// a cidade como lugar por onde se anda: é o que `irPara` pede no lugar da vila
export const lugarDa = (c) => ({ id: 'cidade', x: c.x, z: c.z, raio: C.raio, outros: c.outros, daCidade: true });
export const moradoresNoMundo = (m) => [...m.viajantes.values()].filter((v) => v.mora);
export const moradorDe = (m, id) => m.cidade?.gente.find((g) => g.id === id) ?? null;
export const pedidoDe = (m, id) => m.cidade?.pedidos.find((g) => g.id === id) ?? null;
const pessoaDe = (m, id) => moradorDe(m, id) ?? pedidoDe(m, id);

export const livre = (m, p) => m.terreno.chunks.has(chaveDe(p.x, p.z)) && !m.terreno.solido(p.x, p.z, V.raio, m.tempo);
// o ponto livre mais perto do bloco (x, z), a até `ate` blocos, ou null
export function livrePerto(m, x, z, ate) {
  for (let d = 0; d <= ate; d++)
    for (let k = 0; k < (d ? 12 : 1); k++) {
      const p = { x: x + 0.5 + Math.cos((k * Math.PI) / 6) * d, z: z + 0.5 + Math.sin((k * Math.PI) / 6) * d };
      if (livre(m, p)) return p;
    }
  return null;
}
// onde se fica dentro da casa: o quadrado dela ou, com um móvel em cima, um do lado, sem atravessar parede
function dentroDa(m, c, id) {
  const casa = id && c.casas.find((o) => o.id === id);
  if (!casa) return null;
  const vizinhos = beirasDe(casa.x, casa.z).filter(([x, z, g]) => !m.terreno.beiras.has(chaveBeira(x, z, g))).map(([, , , q]) => q);
  return [[casa.x, casa.z], ...vizinhos].map(([x, z]) => ({ x: x + 0.5, z: z + 0.5 })).find((p) => livre(m, p)) ?? null;
}
// Onde ele dorme: { x, z } e, conforme a casa, `leito` (a cama em que deita) ou `some` (a casa pronta, a barraca e o andar de cima: ele vai
// até a entrada, ou até o pé da escada, e some da vista até amanhecer)
function larDe(m, c, g) {
  const casa = m.casas?.get(g.casa);
  const p = m.leitos?.get(g.id);
  if (!casa || !p) return dentroDa(m, c, g.casa);
  if (casa.tipo === 'pronta' || camadaDe(casa.z) > 0) {
    const alto = camadaDe(casa.z) > 0;
    const escada = alto && pecasDaCidade(m.terreno, c).filter((q) => PECAS[q.tipo].sobe && !camadaDe(q.z)).sort((a, b) => longe(a, { x: casa.x, z: noTerreo(casa.z) }) - longe(b, { x: casa.x, z: noTerreo(casa.z) }))[0];
    const la = escada || (alto ? { x: casa.porta.x, z: noTerreo(casa.porta.z) } : casa.porta);
    const onde = livrePerto(m, Math.floor(la.x), Math.floor(la.z), 3);
    return onde && { ...onde, some: true };
  }
  const { w, h } = medidas(p);
  const dela = new Set(Array.from({ length: w * h }, (_, k) => `${p.x + (k % w)},${p.z + Math.floor(k / w)}`));
  for (const k of dela)
    for (const [x, z, lado, q] of beirasDe(...k.split(',').map(Number))) {
      const ao = { x: q[0] + 0.5, z: q[1] + 0.5 };
      if (!dela.has(String(q)) && !m.terreno.beiras.has(chaveBeira(x, z, lado)) && livre(m, ao)) return { ...ao, leito: p.id };
    }
  return dentroDa(m, c, g.casa);
}
const horaDeDormir = (m, vez) => m.tempo % DIA.total >= DIA.claro + DIA.entardecer + (vez % 8) * C.sono;

// de mãos vazias ainda há uma arma na ficha, porque a luta lê o alcance dela; `desarmado` é o que vale
const mao = (g) => {
  const arma = armaDe(g);
  return { arma: arma ?? TIPOS[g.humor].armas[0], desarmado: !arma, forca: forcaDe(g), casca: ehSoldado(g) ? SOLDADO.vida : 1 };
};

// ---- aparece e se recolhe
// numa cidade grande, nem tudo está na memória: só o que fica perto de alguém da sala
const carregado = (m, p) => m.terreno.chunks.has(chaveDe(p.x, p.z));
// em volta de que Carretel este aparece: cada um tem o seu, entre os que estão na memória
function meioDe(m, c, vez) {
  const l = carreteisDe(c).filter((o) => carregado(m, o));
  return l[vez % l.length] ?? c;
}
// a cama dele fica num pedaço da cidade que não está na memória: é para lá que ele vai dormir, sem ninguém ver
const dormeLonge = (m, g) => {
  const p = m.leitos?.get(g.id);
  return !!p && !carregado(m, { x: p.x, z: noTerreo(p.z) });
};
function aparecer(m, g, vez) {
  const c = m.cidade;
  const visita = c.pedidos.includes(g);
  const lar = visita ? null : larDe(m, c, g);
  const a = vez * 2.4; // espalhados em volta do Carretel
  const dorme = lar && horaDeDormir(m, vez) && !deGuarda(m, g);
  if (dorme && lar.some) return void m.recolhidos.add(g.id);
  const meio = visita ? c : meioDe(m, c, vez);
  const onde = (dorme && lar) || livrePerto(m, Math.floor(meio.x + Math.cos(a) * 5), Math.floor(meio.z + Math.sin(a) * 5), 12);
  if (onde) porNoMundo(m, g, vez, onde, { lar, visita });
}
export function porNoMundo(m, g, vez, onde, mais) {
  m.viajantes.set(g.id, nascer({
    id: g.id, mora: true, humor: g.humor, intencao: null, nome: g.nome, ...(g.skin && { skin: skinDe(g) }), vida: g.vida, amigos: [...g.amigos], ofertas: [], fala: vez,
    x: onde.x, z: onde.z, vez, ...mao(g), ...mais,
  }));
}
// quem pede para morar vem da beira da cidade, a pé se houver caminho, e longe dos olhos se der
function chegar(m, g, vez) {
  const c = m.cidade;
  const lugar = lugarDa(c);
  const a0 = m.sorte() * 6.28;
  const pontos = beirada(c, -4, a0).map((p) => livrePerto(m, p.x, p.z, 3)).filter(Boolean);
  const chega = pontos.filter((p) => alcanca(m, p, lugar, c.x + 0.5, c.z + 1.5));
  const onde = chega.find((p) => !maisPerto(p, m.vivos, 14)) ?? chega[0] ?? livrePerto(m, c.x, c.z + 2, 8);
  if (onde) porNoMundo(m, g, vez, onde, { visita: true });
}
const anotar = (v, g) => Object.assign(g, { vida: Math.max(1, Math.ceil(v.vida)), amigos: [...v.amigos] });
// o que os bonecos têm de novo passa para a cidade, sem tirar ninguém do mundo (antes de salvar)
export function anotarTodos(m) {
  for (const v of moradoresNoMundo(m)) {
    const g = pessoaDe(m, v.id);
    if (g) anotar(v, g);
  }
}
// tira o boneco do mundo e guarda a pessoa na cidade. `caiu`: fica de cama, e só reaparece depois de `cama`
export function recolher(m, v, caiu = false) {
  m.viajantes.delete(v.id);
  largarPorta(m, v);
  const g = pessoaDe(m, v.id);
  if (!g) return;
  anotar(v, g);
  if (!caiu) return;
  const cuidado = m.cidade.gente.some((o) => o !== g && o.jeitos.includes('bomCoracao')); // metade do tempo de cama
  m.cidade.feriu = true;
  Object.assign(g, { vida: V.vida[g.humor], cai: m.tempo + C.cama / (cuidado ? 2 : 1) });
  anotarNoDiario(m, 'caiu', g.nome);
  mexeu(m);
}
// deixa a cidade para sempre: quem está à vista sai andando, e o amigo de alguém continua amigo, na estrada
export function irEmbora(m, g) {
  const c = m.cidade;
  const morava = c.gente.includes(g);
  const venceu = g.contrato > 0; // o contratado só veio por uns dias
  if (morava) {
    devolverFerramenta(m, g, true);
    devolverRoupa(m, g);
  }
  if (c.prefeito === g.id) c.prefeito = null;
  c.gente = c.gente.filter((o) => o !== g);
  c.pedidos = c.pedidos.filter((o) => o !== g);
  if (morava && venceu) {
    anotarNoDiario(m, 'contratoAcabou', g.nome);
    m.evento('contratoAcabou', c.x, c.z, { v: g.id, nome: g.nome, todos: true });
  } else if (morava) {
    c.memoria.push({ nome: g.nome, dia: diaDe(m.tempo), como: 'saiu' });
    c.memoria.splice(0, c.memoria.length - C.max.memoria);
    anotarNoDiario(m, 'saiu', g.nome, g.motivos[0] ?? null);
    m.evento('foiEmbora', c.x, c.z, { v: g.id, nome: g.nome, n: Math.floor(m.sorte() * 3), todos: true });
  }
  if (!m.viajantes.has(g.id) && g.amigos.length) porNoMundo(m, g, 0, c, {});
  const v = m.viajantes.get(g.id);
  m.recolhidos.delete(g.id);
  m.foraDaCidade.delete(g.id);
  mexeu(m);
  if (!v) return;
  largarPorta(m, v);
  for (const k of ['mora', 'visita', 'lar', 'desarmado', 'pe', 'carrega', 'para', 'caido', 'manca', 'abrigado', 'forca', 'casca', 'usa']) delete v[k];
  if (longe(v, c) < 0.1) return afastar(m, v); // estava fora de vista
  if (v.amigos.length) return void Object.assign(v, { faz: null, passo: null, ficaAte: m.tempo, casa: { x: v.x, z: v.z } });
  const a = m.sorte() * 6.28;
  Object.assign(v, { dono: null, faz: null, passo: null, indo: true, destino: { x: c.x + Math.cos(a) * 80, z: c.z + Math.sin(a) * 80 }, casa: { x: v.x, z: v.z } });
}
// uma vez por segundo
export function cuidarDaGente(m) {
  const c = m.cidade;
  const d = c ? distanciaDaSala(m) : Infinity;
  for (const v of moradoresNoMundo(m)) {
    if (v.dono && !m.jogadores[v.dono]?.on) v.dono = null; // quem o levava saiu do mundo
    // quem ficou longe da cidade volta para ela sem ninguém ver o caminho
    const perdido = c && !v.dono && !naCidade(c, v, POVO.sai + 12) && !naGrade(m, v);
    const sumiu = c && !v.dono && !v.caido && !carregado(m, v); // ficou num pedaço da cidade que saiu da memória
    if (!pessoaDe(m, v.id) || (d > C.some && !v.dono) || perdido || sumiu) recolher(m, v);
  }
  // sem ninguém por perto não se morre: quem estava no chão vai para a cama
  for (const g of c?.gente ?? []) if (g.chao && !m.viajantes.has(g.id) && (d > C.some || g.chao <= m.tempo)) acamar(m, g);
  if (d > C.some) return fecharGrade(m);
  abrirGrade(m, lugarDa(c));
  c.gente.forEach((g, vez) => {
    const v = m.viajantes.get(g.id);
    if (!emAlarme(m) && !v?.dono && !v?.caido && !g.chao && faseDe(m.tempo) === 'noite' && horaDeDormir(m, vez) && !deGuarda(m, g) && dormeLonge(m, g) && !(v && maisPerto(v, m.vivos, 16))) {
      m.recolhidos.add(g.id);
      if (v) recolher(m, v);
      return;
    }
    // o registro manda: casa e arma mudadas valem na hora
    if (v) return void Object.assign(v, { visita: false, lar: larDe(m, c, g), skin: skinDe(g), ...mao(g) });
    if (g.chao) return void (d <= C.aparece && porNoMundo(m, g, vez, { x: g.onde?.[0] ?? c.x, z: g.onde?.[1] ?? c.z }, { lar: larDe(m, c, g), vida: 1, caido: g.chao }));
    if (m.recolhidos.has(g.id)) {
      const fica = emAlarme(m) ? !vaiLutar(m, g) : faseDe(m.tempo) === 'noite' || dormeDeDia(m, g);
      const casa = m.casas?.get(g.casa);
      const aVista = casa && casa.tipo !== 'pronta' && !camadaDe(casa.z) && !dormeLonge(m, g); // dormia longe, e alguém chegou perto
      if (fica && m.leitos?.has(g.id) && !aVista) return; // está lá dentro, dormindo ou de porta fechada
      m.recolhidos.delete(g.id);
      const lar = larDe(m, c, g);
      if (lar && d <= C.aparece) return porNoMundo(m, g, vez, lar, { lar });
    }
    if (g.cai > m.tempo || d > C.aparece || estaFora(m, g, vez)) return;
    g.cai = 0;
    aparecer(m, g, vez);
  });
  receberVisitas(m, c, d <= C.aparece && !!m.grade.pronta);
}
// quem pede para morar: só aparece com alguém da sala na cidade, de dia, e espera até escurecer. Sem ninguém por perto, fica para amanhã
function receberVisitas(m, c, perto) {
  const hoje = m.tempo % DIA.total;
  const dia = m.tempo - hoje;
  for (const g of [...c.pedidos]) {
    const vez = C.max.gente + c.pedidos.indexOf(g);
    if (!g.ate) {
      if (!perto || m.tempo < g.chega || g.cai > m.tempo || hoje > C.pedido.ultima) continue;
      g.ate = dia + C.noite;
      chegar(m, g, vez);
      anotarNoDiario(m, 'pediu', g.nome);
      mexeu(m);
      m.evento('pediuMorada', c.x, c.z, { v: g.id, nome: g.nome, todos: true });
    } else if (m.tempo > g.ate) {
      if (m.viajantes.has(g.id)) irEmbora(m, g);
      else Object.assign(g, { ate: 0, chega: dia + DIA.total });
      mexeu(m);
    } else if (perto && !m.viajantes.has(g.id) && !(g.cai > m.tempo)) aparecer(m, g, vez);
  }
}

// ---- o perigo
function perigo(m, v, lugar) {
  const vale = (o) => lado(m, v, o) === 'ataca' && !(o.recua > 0);
  if ((m.passos + v.vez) % 5) {
    const o = v.alvo && seres(m).find((q) => q.id === v.alvo);
    return o && vale(o) ? o : null;
  }
  const ve = v.faz?.t === 'descansar' ? C.ve.dorme : C.ve.acordado;
  const serve = (o) => longe(v, o) < ve && naCidade(lugar, o, POVO.sai) && !(v.larga?.id === o.id && v.larga.ate > m.tempo) && vale(o);
  return maisPerto(v, seres(m).filter((o) => serve(o) && (o.id === v.alvo || m.terreno.ve(v, o, m.tempo))), ve);
}
function refugiar(m, v, lugar) {
  const p = v.lar ?? { x: lugar.x + 0.5, z: lugar.z + 0.5 };
  return longe(v, p) < 1.6 || irPara(m, v, lugar, p.x, p.z, V.vel.segue);
}
const fraco = (v, g) => v.vida < V.vida[v.humor] * (ehSoldado(g) ? SOLDADO.recua : C.recua);
function enfrentar(m, v, o, lugar) {
  const g = moradorDe(m, v.id);
  const soldado = ehSoldado(g);
  const corre = (v.desarmado && !g?.jeitos.includes('valente')) || fraco(v, g);
  Object.assign(v, { faz: null, alvo: o.id, foge: corre });
  if (corre) {
    if (refugiar(m, v, lugar)) olhar(v, o);
    return;
  }
  const antes = { x: v.x, z: v.z };
  brigar(m, v, o, V.vel.segue);
  // à noite, quem está de guarda não deixa a luz forte
  const claro = (p) => m.terreno.luzForte(p.x, p.z, m.tempo);
  if (soldado && faseDe(m.tempo) === 'noite' && claro(antes) && !claro(v)) Object.assign(v, antes);
  if (v.preso > 2.5) Object.assign(v, { larga: { id: o.id, ate: m.tempo + POVO.desiste }, alvo: null, preso: 0 });
}
const vaiLutar = (m, g) => ehSoldado(g) || g.jeitos.includes('valente') || (m.cidade.ataque.armas && !!armaDe(g) && !g.jeitos.includes('medroso'));
// o sino tocou: soldado, contratado, valente e quem foi chamado às armas lutam; o resto fica em casa, e lá o bando não mexe com ninguém
function defender(m, v, lugar, g) {
  const a = m.cidade.ataque;
  const luta = !fraco(v, g) && vaiLutar(m, g);
  const bandidos = [...m.viajantes.values()].filter((o) => o.bando && o.hostil && naCidade(lugar, o, 8));
  const o = maisPerto(v, bandidos, 60);
  Object.assign(v, { faz: null, abrigado: false, foge: !luta && !!o });
  if (!(o && longe(v, o) < 4) && !fraco(v, g) && (ehSoldado(g) || g.jeitos.includes('bomCoracao'))) {
    const ferido = caidoPerto(m, v);
    if (ferido) return void (longe(v, ferido) < 1.4 ? olhar(v, ferido) : irPara(m, v, lugar, ferido.x, ferido.z, V.vel.segue));
  }
  if (!luta) {
    v.alvo = null;
    if (!refugiar(m, v, lugar) || !v.lar) return;
    if (v.lar.some) {
      m.recolhidos.add(v.id);
      return recolher(m, v);
    }
    return void Object.assign(v, { abrigado: true, foge: false });
  }
  v.alvo = o?.id ?? null;
  if (o && longe(v, o) < 7 && m.terreno.ve(v, o, m.tempo)) return brigar(m, v, o, V.vel.segue);
  // antes da briga, em fila entre o Carretel e quem vem
  const para = a.para ?? [lugar.x, lugar.z + 6];
  const meio = carretelPerto(lugar, { x: para[0], z: para[1] });
  const r = Math.atan2(para[1] - meio.z, para[0] - meio.x) + ((v.vez % 5) - 2) * 0.35;
  const la = o ?? { x: meio.x + 0.5 + Math.cos(r) * 5, z: meio.z + 0.5 + Math.sin(r) * 5 };
  if (longe(v, la) < 1.2 || v.preso > 3 || irPara(m, v, lugar, la.x, la.z, V.vel.segue)) olhar(v, o ?? chefeNoMundo(m) ?? { x: para[0], z: para[1] });
}
// ../viajantes.js já tirou a vida e deu o empurrão; quem bateu sendo da casa só leva um susto
export function apanhouNaCidade(m, v, quem) {
  v.faz = null;
  const c = m.cidade;
  if (!quem || quem.viajante || quem.golem) {
    if (c && naCidade(c, v)) c.feriu = true;
    return;
  }
  v.susto = { id: quem.id, ate: m.tempo + 5 };
  const g = moradorDe(m, v.id);
  if (!g || !apanhouDeAlguem(m, g, quem.id)) return;
  anotarNoDiario(m, 'trouxa', g.nome, 'apanhou');
  mexeu(m);
  m.evento('vaiEmbora', c.x, c.z, { v: g.id, nome: g.nome, porque: 'apanhou', todos: true });
}

// a conversa (1) e o presente (2) contam uma vez por dia. O presente segura quem está de trouxa feita, e a confiança cheia vira amizade
export function agradarMorador(m, v, j, bit) {
  const g = moradorDe(m, v.id);
  if (!g || !agradar(g, j.id, bit)) return;
  if (bit === 2 && g.sai && !g.motivos.includes('apanhou')) {
    g.sai += DIA.total;
    m.evento('esperaMais', v.x, v.z, { v: v.id, j: j.id, nome: g.nome });
  }
  virarAmigo(m, v, g, j);
  mexeu(m);
}
function virarAmigo(m, v, g, j) {
  if (confDe(g, j.id) < C.conf.segredo || ehAmigo(v, j.id) || v.rompeu.includes(j.id)) return;
  v.amigos.push(j.id);
  falarComoAmigo(m, v, 'amigou', j, 'virou');
}
// o que uma atitude muda na confiança dele, ou de quem pede para morar (../atitudes.js)
export function confiarMorador(m, v, j, n) {
  const g = pessoaDe(m, v.id);
  if (!g) return;
  mexerConf(g, j.id, n);
  if (moradorDe(m, v.id)) virarAmigo(m, v, g, j);
  mexeu(m);
}

// ---- o dia
function dormir(m, v, lugar, ja = false) {
  if (!v.lar || !(ja || horaDeDormir(m, v.vez)) || !alcanca(m, v, lugar, v.lar.x, v.lar.z)) return false;
  if (v.faz?.t !== 'descansar') v.faz = null;
  if (!irPara(m, v, lugar, v.lar.x, v.lar.z, V.vel.passeio)) v.faz = null;
  else if (v.lar.some) {
    m.recolhidos.add(v.id);
    recolher(m, v);
  } else v.faz = { t: 'descansar', ...(v.lar.leito && { leito: v.lar.leito }) };
  return true;
}
// em volta do Carretel, cada um no lugar dele
function roda(m, v, lugar) {
  const a = v.vez * 0.9;
  if (v.pe?.obras !== m.terreno.obras) v.pe = { obras: m.terreno.obras, p: livrePerto(m, Math.floor(lugar.x + Math.cos(a) * 2.6), Math.floor(lugar.z + Math.sin(a) * 2.6), 4) };
  const { p } = v.pe;
  if (!p || !alcanca(m, v, lugar, p.x, p.z)) return false;
  if (longe(v, p) < 0.6 || irPara(m, v, lugar, p.x, p.z, V.vel.passeio)) olhar(v, { x: lugar.x + 0.5, z: lugar.z + 0.5 });
  return true;
}
function passear(m, v, lugar) {
  if (v.faz?.t !== 'passear' || m.tempo > v.faz.ate) {
    const p = sortearPonto(m, v, lugar);
    v.faz = { t: 'passear', x: p?.x ?? v.x, z: p?.z ?? v.z, ate: m.tempo + (p ? entre(m, C.passeio) : 2) };
  }
  if (irPara(m, v, lugar, v.faz.x, v.faz.z, V.vel.passeio * 0.8)) v.faz.ate = Math.min(v.faz.ate, m.tempo + 3);
}
// um passo da vida dele; ../viajantes.js já cuidou do golpe, do empurrão e do atordoamento
export function viverNaCidade(m, v, gente) {
  const c = m.cidade;
  if (!c) return; // sai do mundo na próxima conferência
  if (v.caido) return esperarAjuda(m, v);
  const lugar = lugarDa(c);
  if (v.abriu) fecharPorta(m, v);
  if (v.manca) return mancar(m, v, lugar);
  if (v.preso > 8) {
    // travou de vez: vai para o ponto livre mais perto, se ninguém estiver olhando ou se puseram alguma coisa em cima dele
    Object.assign(v, { preso: 0, passo: null, faz: null });
    if (!maisPerto(v, gente, 16) || m.terreno.solido(v.x, v.z, V.raio * 0.8, m.tempo)) Object.assign(v, livrePerto(m, Math.floor(v.x), Math.floor(v.z), 4));
  }
  const o = perigo(m, v, lugar);
  const g = moradorDe(m, v.id);
  if (g && !v.dono && emAlarme(m) && !(o && !o.bando)) return defender(m, v, lugar, g);
  v.abrigado = false;
  if (o) return enfrentar(m, v, o, lugar);
  Object.assign(v, { alvo: null, foge: false, indo: false });
  v.vida = Math.min(V.vida[v.humor], v.vida + V.cura * PASSO);
  const autor = v.susto?.ate > m.tempo && m.jogadores[v.susto.id];
  if (autor) return olhar(v, autor);
  if (faseDe(m.tempo) === 'noite' && ((!v.dono && vigiar(m, v, lugar, g, V.vel.passeio)) || dormir(m, v, lugar))) return;
  if (dormeDeDia(m, g) && dormir(m, v, lugar, true)) return;
  // alguém chegou perto: para um pouco, e enquanto conversam
  const j = maisPerto(v, gente, 5);
  if (j && longe(v, j) < V.conversa + 1 && v.conversa > m.tempo) return olhar(v, j);
  const junto = j && longe(v, j) < 2.4;
  v.parado = junto ? Math.min(POVO.paradinha * 2, (v.parado ?? 0) + PASSO) : Math.max(0, (v.parado ?? 0) - PASSO);
  if (junto && v.parado < POVO.paradinha) return olhar(v, j);
  if (v.visita) return void (roda(m, v, lugar) || olhar(v, { x: lugar.x + 0.5, z: lugar.z + 0.5 }));
  reclamar(m, v, j);
  // a ceia, todos juntos; e quem não tem onde dormir passa a noite ao pé do Carretel, que é onde costuma haver luz
  const hora = m.tempo % DIA.total;
  if (((hora >= C.ceia && hora < C.ceia + CEIA) || emFesta(m) || (!v.lar && horaDeDormir(m, v.vez))) && roda(m, v, lugar)) return void (v.faz = null);
  if (trabalhar(m, v, lugar, g)) return;
  if (['oficio', 'fora', 'entrega'].includes(v.faz?.t)) v.faz = null;
  if (porConta(m, v, lugar, g)) return;
  if (INICIATIVAS.includes(v.faz?.t)) v.faz = null;
  passear(m, v, lugar);
}
const CEIA = 40; // quanto ficam juntos à mesa
const DIZ = 70; // de quanto em quanto ele puxa assunto
// quem está mal diz em voz alta o que falta, e quem está bem solta a fala do jeito dele
function reclamar(m, v, j) {
  if (!j || longe(v, j) > 5 || (v.disse ?? 0) > m.tempo) return;
  v.disse = m.tempo + DIZ * (0.8 + m.sorte() * 0.6);
  m.evento('moradorDisse', v.x, v.z, { v: v.id, n: Math.floor(m.sorte() * 60) });
}
