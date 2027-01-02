// Fabricar, construir e desmontar.
import { ITENS, PECAS } from '../dados/itens.js';
import { chaveDe, distPeca, medidas } from '../terreno.js';
import { novo, temTudo } from '../bolsa.js';
import { herdar } from '../armas.js';
import { porNoLugar, saiNoLugar } from '../maos.js';
import { ALCANCE_OBRA, GENTE, LETRAS, LIBERA_OBRA } from '../dados/regras.js';
import { texto } from '../salvo/comum.js';
import { MEIA, chaveBeira, custoDe, paredeDoLado, parDaPorta } from '../casa.js';
import { cobrir, normal, porqueFica } from './telhado.js';
import { ANDAR, cairDe, naAltura, pisaEm } from '../andares.js';
import { esquecerBau } from '../cidade/armazens.js';
import { ehCarretel, fundar, manda } from '../cidade/fundar.js';
import { plantar } from '../tocos.js';
import { abrirSaida, ehSaida } from '../descida.js';
import { alcanca, bausPerto, pagar, podeConstruir, temOficina, tudoDe } from './comum.js';

// paga com a bolsa e com os baús em volta
function gastarMaterial(m, j, receita, baus) {
  for (const p of pagar(j, receita, baus)) m.terreno.pecaMudou(p);
}

export const OBRA = {
  fabricar(m, j, c) {
    const d = Object.hasOwn(ITENS, c.i) && ITENS[c.i];
    const baus = bausPerto(m.terreno, j);
    // item com mais de uma receita: vale a primeira que a pessoa consegue pagar
    const receita = d?.receita && [d.receita, ...(d.outras ?? [])].find((r) => temTudo(tudoDe(j, baus), r));
    if (!receita || d.artesao || !temOficina(m, j, d)) return false; // `artesao`: quem faz é o da cidade
    // a arma que entra na receita passa o que tem de seu para a que sai
    const antes = tudoDe(j, baus).filter((e) => (e?.e || e?.ponta || e?.nv) && receita[e.i]);
    gastarMaterial(m, j, receita, baus);
    const feito = novo(c.i, d.rende ?? 1);
    const sobrou = new Set(tudoDe(j, baus));
    herdar(feito, antes.find((e) => !sobrou.has(e)));
    // arma, ferramenta e mochila vão direto para o lugar delas, se está vazio: nem passam pela bolsa
    if (saiNoLugar(c.i) && porNoLugar(j, feito)) j.v++;
    else m.dar(j, feito);
    m.evento('fabricou', j.x, j.z, { j: j.id, i: c.i });
    return true;
  },
  construir(m, j, c) {
    const d = Object.hasOwn(PECAS, c.p) && PECAS[c.p];
    if (!d?.receita || !Number.isInteger(c.x) || !Number.isInteger(c.z)) return false; // sem receita, só as vilas têm
    if (d.teto) return cobrir(m, j, c, gastarMaterial);
    const g = normal(c.p, c.g);
    const m2 = medidas({ tipo: c.p, g });
    if (longe(j, { tipo: c.p, x: c.x, z: c.z, g })) return false;
    const baus = bausPerto(m.terreno, j);
    if (!podeConstruir(m, j, d) || !temTudo(tudoDe(j, baus), d.receita)) return false;
    if (!m.terreno.cabe(c.p, c.x, c.z, m.tempo, g)) return false;
    // parede bem onde a pessoa está: ela dá um passo para o lado em que já estava
    const desvio = d.beira ? sairDaLinha(m, j, c.x, c.z, g) : null;
    // porta ou janela no lugar da parede de uma vila: não
    const motivo = d.beira && m.terreno.beiras.get(chaveBeira(c.x, c.z, g))?.vila ? 'daVila' : !d.passa && ocupado(m, m2, c.x, c.z, desvio && j);
    if (motivo) {
      m.evento('recusou', j.x, j.z, { j: j.id, motivo });
      return false;
    }
    if (d.planta) {
      gastarMaterial(m, j, d.receita, baus);
      plantar(m, j, c.x, c.z);
      j.v++;
      return true;
    }
    const la = d.desce && abrirSaida(m, c.x, c.z);
    if (d.desce && !la) {
      m.evento('recusou', j.x, j.z, { j: j.id, motivo: 'semFundo' });
      return false;
    }
    // a tocha usada entra com o tempo que ainda tem
    const tochas = d.desfaz && tudoDe(j, baus).filter((e) => e?.i === d.desfaz);
    gastarMaterial(m, j, d.receita, baus);
    // porta ou janela no lugar da parede: a que estava devolve metade
    const antiga = d.beira && m.terreno.beiras.get(chaveBeira(c.x, c.z, g));
    if (antiga) {
      m.terreno.tirarPeca(antiga);
      devolver(m, j, antiga);
    }
    const p = erguer(m, c.p, c.x, c.z, g, c.v, tochas ? parteQueResta(tochas, tudoDe(j, baus)) : 1);
    if (la) p.la = la;
    if (d.sobe) abrirVao(m, j, p);
    assentar(m, p);
    esquecerBau(m, p);
    // porta nova ao lado de uma aberta: as duas ficam do mesmo jeito
    const { par } = parDaPorta(m.terreno, p);
    if (par?.aberto) p.aberto = true;
    if (desvio) Object.assign(j, desvio, { corrige: (j.corrige ?? 0) + 1 });
    if (LIBERA_OBRA.includes(c.p) && !j.oficinas.includes(c.p)) j.oficinas = [...j.oficinas, c.p];
    m.evento('construiu', c.x + m2.w / 2, c.z + m2.h / 2, { j: j.id, tipo: c.p });
    if (d.funda) fundar(m, j, p);
    j.v++;
    return true;
  },
  // muda de lugar o que já está de pé, com tudo o que tem dentro; de graça. Também serve para virar no mesmo lugar
  mover(m, j, c) {
    const p = m.terreno.peca(c.id);
    if (!p || PECAS[p.tipo].teto || !Number.isInteger(c.x) || !Number.isInteger(c.z)) return false;
    const g = normal(p.tipo, c.g);
    const vai = { tipo: p.tipo, x: c.x, z: c.z, g };
    if (longe(j, p) || longe(j, vai)) return false;
    if (p.vila) {
      m.evento('recusou', j.x, j.z, { j: j.id, motivo: 'daVila' });
      return false;
    }
    if (!m.terreno.cabe(p.tipo, c.x, c.z, m.tempo, g, p)) return false;
    const motivo = PECAS[p.tipo].desce ? 'descidaFixa' : m.presentes.some((o) => o.dorme === p.id) ? 'dormindo' : m.terreno.sustenta(p) ? 'sustenta' : porqueFica(m, p) ?? (!PECAS[p.tipo].passa && ocupado(m, medidas(vai), c.x, c.z));
    if (motivo) {
      m.evento('recusou', j.x, j.z, { j: j.id, motivo });
      return false;
    }
    m.terreno.tirarPeca(p);
    // o id diz em que chunk a peça mora: mudou de chunk, muda de id
    const chave = chaveDe(c.x, c.z);
    const { v, g: _, ...resto } = p;
    const nova = { ...resto, id: chave === chaveDe(p.x, p.z) ? p.id : `${chave}|c${m.prox++}`, x: c.x, z: c.z };
    if (c.v) nova.v = 1;
    if (g !== undefined && encosta(m, nova, g)) nova.g = g;
    if (PECAS[p.tipo].sobe) abrirVao(m, j, nova);
    assentar(m, nova);
    cairDe(m, pisaEm(p));
    const { w, h } = medidas(nova);
    // quem dormia nela renasce junto da casa, onde ela estiver
    for (const o of Object.values(m.jogadores)) {
      if (o.cama?.id !== p.id) continue;
      o.cama = { id: nova.id, x: o.cama.x + c.x - p.x, z: o.cama.z + c.z - p.z };
      o.v++;
    }
    m.moveuPeca(p, nova);
    m.evento('mudou', c.x + w / 2, c.z + h / 2, { j: j.id, tipo: p.tipo });
    return true;
  },
  escrever(m, j, c) {
    const p = m.terreno.peca(c.id);
    if (!p || !PECAS[p.tipo].escreve || !alcanca(j, p, m.terreno) || typeof c.texto !== 'string') return false;
    p.texto = texto(c.texto, LETRAS).trim();
    m.terreno.pecaMudou(p);
    m.evento('escreveu', p.x + 0.5, p.z + 0.5, { j: j.id });
    return true;
  },
  desmontar(m, j, c) {
    const p = m.terreno.peca(c.id);
    if (!p || !alcanca(naAltura(j, p.z), p)) return false;
    const motivo = p.vila ? 'daVila' : p.pontinhos?.length ? 'comPontinhos' : ehSaida(p) ? 'saidaFica' : ehCarretel(m, p.id) && !manda(m, j) ? 'naoManda' : m.terreno.sustenta(p) ? 'sustenta' : porqueFica(m, p);
    if (motivo) {
      m.evento('recusou', j.x, j.z, { j: j.id, motivo });
      return false;
    }
    m.derrubar(p);
    esquecerBau(m, p);
    devolver(m, j, p);
    m.evento('desmontou', p.x + 0.5, p.z + 0.5, { j: j.id });
    return true;
  },
};

// a tocha só vira para onde há parede; sem ela, fica em pé no chão
const encosta = (m, p, g) => !PECAS[p.tipo].encosta || paredeDoLado(m.terreno, p.x, p.z, g);
// das tochas que havia, a que foi gasta: que parte do tempo dela ainda restava
function parteQueResta(antes, agora) {
  const sobrou = new Set(agora);
  const usada = antes.find((e) => !sobrou.has(e));
  const { dura } = ITENS[antes[0].i];
  return dura && usada?.u ? Math.min(1, usada.u / dura) : 1;
}
function devolver(m, j, p) {
  const { desfaz, luz } = PECAS[p.tipo];
  if (desfaz) {
    const e = novo(desfaz);
    if (e.u) e.u = Math.max(1, (m.terreno.resta(p, m.tempo) / luz.max) * e.u);
    m.dar(j, e);
    return;
  }
  for (const [i, n] of Object.entries(custoDe(p))) {
    const volta = i === 'coracao' ? n : Math.floor(n / 2);
    if (volta) m.dar(j, novo(i, volta));
  }
}
// fora do alcance de quem constrói? Um andar acima ou abaixo conta como a mesma altura
const longe = (j, p) => {
  const de = naAltura(j, p.z);
  return distPeca(p, de.x, de.z) > ALCANCE_OBRA;
};
// a escada fura o chão construído por onde ela sai
function abrirVao(m, j, p) {
  const { w, h } = medidas(p);
  for (let z = p.z; z < p.z + h; z++)
    for (let x = p.x; x < p.x + w; x++) {
      const chao = m.terreno.pisos.get(`${x},${z + ANDAR}`);
      if (!chao) continue;
      m.terreno.tirarPeca(chao);
      devolver(m, j, chao);
    }
}
// a peça nova, ainda fora do chão, com o que ela tem no começo. `resta`: que parte do fogo ela já traz
export function erguer(m, tipo, x, z, g, v, resta = 1) {
  const d = PECAS[tipo];
  const p = { id: `${chaveDe(x, z)}|c${m.prox++}`, tipo, x, z, vida: d.vida };
  if (v) p.v = 1;
  if (g !== undefined && encosta(m, p, g)) p.g = g;
  if (d.luz && !d.luz.sempre) p.fogo = { r: d.luz.nasce * resta, em: m.tempo };
  if (d.guarda) p.itens = Array(d.guarda).fill(null);
  if (d.usos) p.usos = d.usos;
  if (d.colhe || d.minera || d.costura) p.desde = m.tempo;
  return p;
}
// põe a peça no chão; por cima de toco, a árvore não volta mais
export function assentar(m, p) {
  const { w, h } = medidas(p);
  for (let z = p.z; z < p.z + h; z++) for (let x = p.x; x < p.x + w; x++) if (m.terreno.coisaEm(x, z, m.tempo)) m.terreno.tirar(x, z, -1);
  m.terreno.por(p);
}
// para onde `j` vai se esta beirada passar por cima de quem constrói; null se não passa ou se não há lugar
function sairDaLinha(m, j, x, z, g) {
  const longe = MEIA + GENTE.raio + 0.02;
  const [lado, ao] = g ? [j.x - x, j.z - z] : [j.z - z, j.x - x];
  if (Math.abs(lado) >= longe || ao < -GENTE.raio || ao > 1 + GENTE.raio) return null;
  const novo = (lado < 0 ? -1 : 1) * longe;
  const vai = g ? { x: x + novo, z: j.z } : { x: j.x, z: z + novo };
  return m.terreno.solido(vai.x, vai.z, GENTE.raio * 0.9, m.tempo, 'nada') ? null : vai;
}
// `menos`: quem vai sair do lugar não conta
export function ocupado(m, d, x, z, menos = null) {
  const dentro = (c, r) => c.x > x - r && c.x < x + d.w + r && c.z > z - r && c.z < z + d.h + r;
  if ([...m.bichos.values()].some((b) => !b.sumido && dentro(b, 0.2))) return 'bicho';
  return m.presentes.some((j) => j !== menos && !j.morto && dentro(j, 0.25)) && 'gente';
}
