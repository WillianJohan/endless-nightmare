// Os serviços da cidade: consertar e melhorar na ferraria, e pagar a cama da taverna. `com` diz com que se paga: 'nivel' ou o índice
// do conjunto de itens no preço (../vilas/oficios.js).
import { VIAJANTE, escuta } from '../dados/viajantes.js';
import { novo, tirar, usosMax } from '../bolsa.js';
import { herdar } from '../armas.js';
import { desalojar } from '../maos.js';
import { devido } from '../lado.js';
import { ehQuerido, ehTemido, precoComFama } from '../fama.js';
import { cobrar } from '../nivel.js';
import { viajantePublico } from '../viajantes.js';
import { LUGARES_DE_FERRO, PRECO_DO_QUARTO, ateAmanhecer, atende, noLugar, podeCom, precoDaMelhora, precoDoConserto, proximaDe, temQuarto } from '../vilas/oficios.js';
import { perto } from './comum.js';

// quem tem esse ofício, está no ponto dele e aceita atender esta pessoa
function achar(m, j, c, oficio) {
  const v = typeof c.id === 'string' ? m.viajantes.get(c.id) : null;
  const serve = v?.oficio === oficio && atende(v) && !devido(m, v.vila, j.id);
  return serve && escuta(viajantePublico(v), j.id) && perto(j, v.x, v.z, VIAJANTE.conversa) ? v : null;
}
function pagar(j, preco, com) {
  if (!preco || (com !== 'nivel' && !Number.isInteger(com)) || !podeCom(j, preco, com)) return false;
  if (com === 'nivel') return cobrar(j, preco.nivel);
  for (const [i, n] of Object.entries(preco.ou[com])) tirar(j.bolsa, i, n);
  j.v++;
  return true;
}
// `k` é o lugar da coisa, e `i` confere que ainda é a que a pessoa viu
const coisaDe = (j, c) => {
  const e = noLugar(j, c.k);
  return e && e.i === c.i ? e : null;
};
const pronto = (m, v, j, t, mais) => {
  j.v++;
  v.conversa = m.tempo + 15;
  m.evento(t, v.x, v.z, { v: v.id, j: j.id, ...mais });
  return true;
};

export const CIDADE_COMANDOS = {
  reparar(m, j, c) {
    const v = achar(m, j, c, 'ferreiro');
    const e = v && coisaDe(j, c);
    if (!e || !pagar(j, precoComFama(j, precoDoConserto(e)), c.com)) return false;
    e.u = usosMax(e);
    return pronto(m, v, j, 'forjou', { i: e.i });
  },
  melhorar(m, j, c) {
    const v = achar(m, j, c, 'ferreiro');
    const e = v && coisaDe(j, c);
    if (!e || !pagar(j, precoComFama(j, precoDaMelhora(e)), c.com)) return false;
    const nova = herdar(novo(proximaDe(e)), e);
    if (LUGARES_DE_FERRO.includes(c.k)) j[c.k] = nova;
    else j.bolsa[c.k] = nova;
    for (const o of desalojar(j)) m.dar(j, o); // a clava vira machado de duas mãos: o que estava na outra vai para a bolsa
    return pronto(m, v, j, 'forjou', { i: nova.i, nova: 1 });
  },
  hospedar(m, j, c) {
    const v = achar(m, j, c, 'taverneiro');
    if (!v || temQuarto(j, v.vila, m.tempo)) return false;
    if (ehTemido(j)) {
      m.evento('recusou', j.x, j.z, { j: j.id, motivo: 'semHospedagem' });
      return false;
    }
    // de quem é querido a taverna não cobra
    if (!ehQuerido(j) && !pagar(j, precoComFama(j, PRECO_DO_QUARTO), c.com)) return false;
    j.quarto = { vila: v.vila, ate: ateAmanhecer(m.tempo) };
    return pronto(m, v, j, 'hospedou');
  },
};
