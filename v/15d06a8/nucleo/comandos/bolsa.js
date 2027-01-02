// Mexer na própria bolsa: usar, vestir, tirar, trocar, largar e dividir.
import { pilhaDe, vidaMaxDe } from '../nivel.js';
import { GENTE, CHEIO, CAMPOS, LUGARES } from '../dados/regras.js';
import { ITENS } from '../dados/itens.js';
import { COMIDA_DE_BICHO, REBANHO, gosta } from '../dados/criacao.js';
import { vaga, perto } from './comum.js';
import { espacosCom } from '../bolsa.js';
import { cabeNo, equipar, inverterMaos, lugarDe } from '../maos.js';

// comida de bicho se segura: capim e semente sempre, e a que gente também come só com quem a queira por perto
const daNaMao = (m, j, i) =>
  COMIDA_DE_BICHO.has(i) &&
  (!ITENS[i].come || [...m.bichos.values()].some((b) => gosta(b.tipo, i) && !b.virou && !b.sumido && perto(j, b.x, b.z, REBANHO.cheira)));

function vestir(m, j, k, l) {
  if (!equipar(j, k, l)) {
    m.evento('recusou', j.x, j.z, { j: j.id, motivo: 'maosCheias' });
    return false;
  }
  j.v++;
  m.evento('vestiu', j.x, j.z, { j: j.id });
  return true;
}

export const BOLSA = {
  // usar o que está num espaço da bolsa: come, veste ou põe no campo certo. `m` é o lugar, quando a pessoa o escolheu
  item(m, j, c) {
    if (!vaga(j.bolsa, c.k) || !j.bolsa[c.k]) return false;
    const e = j.bolsa[c.k];
    const d = ITENS[e.i];
    if (c.m !== undefined) {
      if (c.m !== 'mochila') return typeof c.m === 'string' && cabeNo(c.m, e.i) && vestir(m, j, c.k, c.m);
      if (!d.mochila) return false;
    } else if (daNaMao(m, j, e.i)) return vestir(m, j, c.k, 'mao');
    if (d.come) {
      if (j.recarga > 0.05) return false;
      const serve =
        (d.come.fome > 0 && j.fome <= j.fomeMax - CHEIO.fome) || (d.come.vida > 0 && Math.ceil(j.vida) < vidaMaxDe(j));
      if (!serve) {
        m.evento('recusou', j.x, j.z, { j: j.id, motivo: 'cheio' });
        return false;
      }
      j.recarga = 0.4;
      const antes = { vida: Math.ceil(j.vida), fome: Math.ceil(j.fome) };
      j.fome = Math.min(j.fomeMax, j.fome + d.come.fome);
      j.vida = Math.min(vidaMaxDe(j), j.vida + d.come.vida);
      if (--e.n <= 0) j.bolsa[c.k] = null;
      j.v++;
      // o que rendeu de verdade, nos números que a tela mostra: o que passou do cheio não conta
      m.evento('comeu', j.x, j.z, { j: j.id, i: e.i, vida: Math.ceil(j.vida) - antes.vida, fome: Math.ceil(j.fome) - antes.fome });
      if (j.vida <= 0) m.matar(j, 'comida');
      return true;
    }
    if (d.forca) {
      if (j.recarga > 0.05) return false;
      j.recarga = 0.4;
      j.forca = { t: d.forca.dura, dano: d.forca.dano };
      if (--e.n <= 0) j.bolsa[c.k] = null;
      j.v++;
      m.evento('ganhouForca', j.x, j.z, { j: j.id, s: d.forca.dura });
      return true;
    }
    const lugar = lugarDe(e.i);
    if (!lugar) return false;
    if (lugar !== 'mochila') return vestir(m, j, c.k, lugar);
    // só troca por uma maior; a antiga fica no espaço de onde a nova saiu
    if (j.mochila && espacosCom(e) <= espacosCom(j.mochila)) return false;
    j.bolsa[c.k] = j.mochila;
    j.mochila = e;
    while (j.bolsa.length < espacosCom(e)) j.bolsa.push(null);
    j.v++;
    m.evento('vestiu', j.x, j.z, { j: j.id });
    return true;
  },
  // a arma da direita vai para a esquerda e o contrário, sem passar pela bolsa
  trocarMaos(m, j) {
    if (!inverterMaos(j)) return false;
    j.v++;
    m.evento('vestiu', j.x, j.z, { j: j.id });
    return true;
  },
  // `k` é o espaço onde guardar, se a pessoa o escolheu: o que estiver nele troca de lugar, quando serve no campo
  tirar(m, j, c) {
    if (!LUGARES.includes(c.m) || !j[c.m]) return false;
    const la = CAMPOS.includes(c.m) && vaga(j.bolsa, c.k) ? j.bolsa[c.k] : null;
    if (la && cabeNo(c.m, la.i)) return vestir(m, j, c.k, c.m);
    if (c.m === 'mochila') {
      const usados = j.bolsa.filter(Boolean);
      if (usados.length > GENTE.espacos - 1) {
        m.evento('cheia', j.x, j.z, { j: j.id });
        return false;
      }
      j.bolsa = [...usados, j.mochila];
      while (j.bolsa.length < GENTE.espacos) j.bolsa.push(null);
      j.mochila = null;
    } else {
      const livre = vaga(j.bolsa, c.k) && !j.bolsa[c.k] ? c.k : j.bolsa.indexOf(null);
      if (livre < 0) {
        m.evento('cheia', j.x, j.z, { j: j.id });
        return false;
      }
      j.bolsa[livre] = j[c.m];
      j[c.m] = null;
    }
    j.v++;
    return true;
  },
  trocar(m, j, c) {
    if (!vaga(j.bolsa, c.a) || !vaga(j.bolsa, c.b) || c.a === c.b) return false;
    const a = j.bolsa[c.a];
    const b = j.bolsa[c.b];
    if (!a) return false;
    if (b?.i === a.i && ITENS[a.i].pilha > 1) {
      const n = Math.max(0, Math.min(a.n, pilhaDe(j, a.i) - b.n));
      a.n -= n;
      b.n += n;
      if (!a.n) j.bolsa[c.a] = null;
    } else {
      j.bolsa[c.a] = b;
      j.bolsa[c.b] = a;
    }
    j.v++;
    return true;
  },
  largar(m, j, c) {
    if (!vaga(j.bolsa, c.k) || !j.bolsa[c.k]) return false;
    m.largar(j.bolsa[c.k], j.x, j.z, 0.7);
    j.bolsa[c.k] = null;
    j.v++;
    return true;
  },
  dividir(m, j, c) {
    const e = vaga(j.bolsa, c.k) && j.bolsa[c.k];
    const livre = j.bolsa.indexOf(null);
    if (!e || e.n < 2 || livre < 0) return false;
    const metade = Math.floor(e.n / 2);
    e.n -= metade;
    j.bolsa[livre] = { ...e, n: metade };
    j.v++;
    return true;
  },
};
