// Usar o que está no mundo: catar, cortar, abrir portão, recolher armadilha e pegar a trouxa.
import { GENTE, VESTE } from '../dados/regras.js';
import { ITENS, PECAS } from '../dados/itens.js';
import { BICHOS } from '../dados/bichos.js';
import { COISAS } from '../dados/biomas.js';
import { distPeca } from '../terreno.js';
import { novo, por, espacosCom } from '../bolsa.js';
import { saquear } from '../lugares/saque.js';
import { campoPara, cortar, ferramentaPara, pede, selada } from '../corte.js';
import { atravessar } from '../cavernas.js';
import { escadaLeva } from '../andares.js';
import { passarPela } from '../descida.js';
import { parDaPorta } from '../casa.js';
import { ligar, temFio } from '../circuito.js';
import { podeAbrir } from '../vilas/portas.js';
import { CRIACAO, gosta } from '../dados/criacao.js';
import { alimentarBicho, querComida, tirarProduto } from '../rebanho.js';
import { voltaDe } from '../volta.js';
import { num, perto, alcanca } from './comum.js';

export const USAR = {
  // catar, cortar, abrir portão, recolher armadilha
  usar(m, j, c) {
    if (j.recarga > 0.05) return false;
    if (c.k === 'solto') {
      const s = m.solto(c.id);
      if (!s || !perto(j, s.x, s.z)) return false;
      j.recarga = 0.15;
      if (s.i === 'trouxa') return abrirTrouxa(m, j, s);
      const { id, x, z, ...coisa } = s;
      const sobra = por(j.bolsa, coisa);
      if (sobra && sobra.n === s.n) {
        m.evento('cheia', j.x, j.z, { j: j.id });
        return false;
      }
      m.tirarSolto(s);
      if (sobra) m.largar(sobra, s.x, s.z, 0);
      j.v++;
      m.evento('pegou', s.x, s.z, { j: j.id, i: s.i, n: s.n - (sobra?.n ?? 0) });
      return true;
    }
    // inseto se pega com a mão; o da fazenda come nela, ou dá o que tem
    if (c.k === 'bicho') {
      const b = m.bichos.get(c.id);
      if (b && CRIACAO[b.tipo]) {
        if (!perto(j, b.x, b.z)) return false;
        const come = gosta(b.tipo, j.mao?.i) && querComida(m, b);
        if (!(come ? alimentarBicho : tirarProduto)(m, j, b)) return false;
        j.recarga = 0.4;
        return true;
      }
      const i = b && BICHOS[b.tipo].pega;
      if (!i || b.sumido || b.morreu || !perto(j, b.x, b.z)) return false;
      j.recarga = 0.25;
      b.morreu = true;
      m.dar(j, novo(i));
      m.evento('pegou', b.x, b.z, { j: j.id, i, n: 1 });
      return true;
    }
    if (c.k === 'coisa') {
      if (!num(c.x) || !num(c.z) || !perto(j, c.x + 0.5, c.z + 0.5)) return false;
      const o = m.terreno.coisaEm(c.x, c.z, m.tempo);
      if (!o || o.tirado) return false;
      const d = COISAS[o.tipo];
      if (d.passagem) return atravessar(m, j, o.x, o.z);
      if (selada(m, j, o)) return false;
      if (d.abre) return abrir(m, j, o, d);
      if (d.da) {
        j.recarga = 0.25;
        for (const [i, n] of Object.entries(d.da)) m.dar(j, novo(i, n));
        m.terreno.tirar(o.x, o.z, m.tempo + voltaDe(o.tipo));
        const [i, n] = Object.entries(d.da)[0];
        m.evento('pegou', o.x + 0.5, o.z + 0.5, { j: j.id, i, n });
        return true;
      }
      if (pede(d)) {
        // a arma não sai da mão. A ferramenta guardada vai para o campo dela, se ele está vago; senão trabalha de dentro da bolsa
        let onde = ferramentaPara(j, d);
        const campo = campoPara(d);
        if (typeof onde === 'number' && !j[campo]) {
          j[campo] = j.bolsa[onde];
          j.bolsa[onde] = null;
          onde = campo;
          j.v++;
          m.evento('vestiu', j.x, j.z, { j: j.id });
        }
        if (onde === null && !d.corta) {
          m.evento(d.raro ? 'picaretaFraca' : 'semPicareta', j.x, j.z, { j: j.id, ...(d.duro && { duro: 1 }) });
          return false;
        }
        j.recarga = 0.5;
        cortar(m, j, o, d, onde);
        return true;
      }
      return false;
    }
    if (c.k === 'peca') {
      const p = m.terreno.peca(c.id);
      if (!p || !alcanca(j, p)) return false;
      if (PECAS[p.tipo].sobe) {
        // sobe-se andando; usar só responde por que ela ainda não leva a lugar nenhum
        if (!escadaLeva(m.terreno, p)) m.evento('recusou', j.x, j.z, { j: j.id, motivo: 'escadaSemSubida' });
        return false;
      }
      if (PECAS[p.tipo].desce) return passarPela(m, j, p);
      const colhe = PECAS[p.tipo].colhe;
      if (colhe && m.tempo - p.desde >= colhe.cada) {
        for (const [i, n] of Object.entries(colhe.da)) {
          m.dar(j, novo(i, n));
          m.evento('pegou', j.x, j.z, { j: j.id, i, n });
        }
        p.desde = m.tempo;
        j.recarga = 0.3;
        m.terreno.pecaMudou(p);
        return true;
      }
      if (PECAS[p.tipo].aciona === 'mao') {
        ligar(m.terreno, p, !p.on);
        j.recarga = 0.3;
        m.evento('alavanca', p.x + 0.5, p.z + 0.5, { j: j.id, on: !!p.on });
        return true;
      }
      if (PECAS[p.tipo].modos) {
        const { modos } = PECAS[p.tipo];
        p.k = ((p.k ?? 0) + 1) % modos.length;
        if (!p.k) delete p.k;
        j.recarga = 0.3;
        m.terreno.pecaMudou(p);
        m.evento('ajustou', p.x + 0.5, p.z + 0.5, { j: j.id, tipo: p.tipo, k: p.k ?? 0 });
        return true;
      }
      // o nó queimado volta a trabalhar
      if (p.queimou) {
        delete p.queimou;
        m.nos.delete(p.id);
        j.recarga = 0.3;
        m.terreno.pecaMudou(p);
        m.evento('rearmou', p.x + 0.5, p.z + 0.5, { j: j.id });
        return true;
      }
      if (PECAS[p.tipo].porta) {
        if (temFio(m.terreno, p)) {
          m.evento('recusou', j.x, j.z, { j: j.id, motivo: 'comFio' });
          return false;
        }
        if (!podeAbrir(m, j, p)) {
          m.evento('recusou', j.x, j.z, { j: j.id, motivo: 'vilaFechada' });
          return false;
        }
        const { par } = parDaPorta(m.terreno, p);
        const folhas = par ? [p, par] : [p];
        const abre = !p.aberto;
        if (!abre && folhas.some((f) => m.vivos.some((o) => distPeca(f, o.x, o.z) < GENTE.raio))) return false;
        for (const f of folhas) f.aberto = abre;
        if (par) m.terreno.pecaMudou(par);
        j.recarga = 0.3;
        m.terreno.pecaMudou(p);
        m.evento('portao', p.x + 0.5, p.z + 0.5);
        return true;
      }
      if (p.tipo === 'armadilha' && p.pegou) {
        for (const [i, n] of Object.entries(p.pegou)) {
          m.dar(j, novo(i, n));
          m.evento('pegou', j.x, j.z, { j: j.id, i, n });
        }
        p.pegou = null;
        p.usos -= 1;
        if (p.usos <= 0) m.terreno.tirarPeca(p);
        else m.terreno.pecaMudou(p);
        return true;
      }
    }
    return false;
  },
};

// o que sai é sorteado pela semente, e o recipiente aberto não volta
function abrir(m, j, o, d) {
  j.recarga = 0.4;
  m.terreno.tirar(o.x, o.z, -1);
  const saque = saquear(d.saque, (sal) => m.terreno.sorte(o.x, o.z, 1100 + sal));
  const itens = saque.map((e) => [e.i, e.n]);
  let caiu = false;
  for (const e of saque) {
    const { i, n } = e;
    if (m.dar(j, e, true)) caiu = true;
    m.evento('pegou', o.x + 0.5, o.z + 0.5, { j: j.id, i, n, saque: true });
  }
  // o aviso de quem abriu mostra tudo junto; `caiu` diz que algo não coube e ficou no chão
  m.evento('abriu', o.x + 0.5, o.z + 0.5, { j: j.id, tipo: o.tipo, itens, caiu });
  return true;
}

function abrirTrouxa(m, j, s) {
  const resto = [];
  for (const e of s.itens) {
    // o que se veste volta para o lugar se ele estiver vago
    const d = ITENS[e.i];
    if (d.mochila && !j.mochila) {
      j.mochila = e;
      while (j.bolsa.length < espacosCom(e)) j.bolsa.push(null);
      continue;
    }
    const lugar = VESTE.find((l) => d[l]);
    if (lugar && !j[lugar]) {
      j[lugar] = e;
      continue;
    }
    resto.push(e);
  }
  const sobra = resto.map((e) => por(j.bolsa, e)).filter(Boolean);
  j.v++;
  m.evento('trouxa', s.x, s.z, { j: j.id });
  if (sobra.length) {
    s.itens = sobra;
    m.terreno.mudou(s.id.split('|')[0]);
    return true;
  }
  m.tirarSolto(s);
  for (const o of Object.values(m.jogadores)) o.trouxas = o.trouxas.filter((t) => t.id !== s.id);
  return true;
}
