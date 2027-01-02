// O que se faz com alguém do mundo sem abrir a conversa: cumprimentar, elogiar, pedir desculpa, zombar, ameaçar e roubar. Cada uma mexe na
// confiança de quem recebe (a de sempre: `conf` do morador da cidade, `lacos` de quem anda por aí) e na fama (./fama.js). Os efeitos valem
// uma vez por dia com cada pessoa. Cada uma dá um evento `atitude { v, j, qual, r, n }`, e `r` diz o que aconteceu.
import { AMEACA_DE_PERTO, ATITUDES, BOLSO, ELOGIOS, NA_ESTRADA, RESPOSTAS, ROUBO, ZOMBA } from './dados/fama.js';
import { fezSujeira } from './missoes/missoes.js';
import { AMIZADE } from './dados/viajantes.js';
import { ehNoite } from './dados/regras.js';
import { aproximar, brigou, ehAmigo } from './amizade.js';
import { novo } from './bolsa.js';
import { confiarMorador, moradorDe, pedidoDe } from './cidade/gente.js';
import { confDe } from './cidade/humor.js';
import { anotarFeito, calar, deveCalar, doDia, ehMalfeitor, ehQuerido, famaDe, fezBem, fezMal, jaFez } from './fama.js';
import { chanceDeBlefe } from './intencao.js';
import { agrediu, dever } from './lado.js';
import { receber } from './nivel.js';
import { ESTRAGO } from './dados/vilas/povo.js';
import { hostilizar, rumo, um } from './viajantes.js';
import { revelar } from './vampiro.js';
import { FAMA } from './dados/fama.js';

// dá para tomar uma atitude com ele agora? `o` é o retrato público. Quem está cobrando ou brigando só conversa
export const aceitaAtitude = (o, id) => !o.cobra && !o.bando && !o.caido && !o.hostil && !o.foge && (!o.dono || o.dono === id);
// pelas costas é bem mais fácil. `o` só precisa de x, z e a
export const pelasCostas = (o, j) => Math.cos(rumo(o, j) - o.a) < -0.2;
export const chanceDeRoubo = (o, j, tempo) => Math.min(ROUBO.max, (pelasCostas(o, j) ? ROUBO.costas : ROUBO.frente) + (ehNoite(tempo) ? ROUBO.noite : 0));

const fichaDe = (m, v) => (v.mora ? moradorDe(m, v.id) ?? pedidoDe(m, v.id) : null);
const conta = (m, v, j, qual, r, mais) => {
  m.evento('atitude', v.x, v.z, { v: v.id, j: j.id, qual, r, n: Math.floor(m.sorte() * (RESPOSTAS[r]?.length ?? 1)), ...mais });
  return true;
};
// a confiança: o que se perdeu fica em `magoa`, e é o que a desculpa conserta
function mexerConfianca(m, v, j, n) {
  const g = fichaDe(m, v);
  if (g) {
    const era = confDe(g, j.id);
    confiarMorador(m, v, j, n);
    if (n < 0) (g.magoa ??= {})[j.id] = Math.min(100, (g.magoa[j.id] ?? 0) + era - confDe(g, j.id));
    return;
  }
  if (n < 0) (v.magoa ??= {})[j.id] = (v.magoa[j.id] ?? 0) - n;
  if (ehAmigo(v, j.id)) {
    if (n < 0) {
      (v.pancadas ??= {})[j.id] ??= 0;
      v.bravo[j.id] = m.tempo + AMIZADE.bravo;
    }
  } else aproximar(m, v, j, n / (n < 0 ? NA_ESTRADA.mal : NA_ESTRADA.bem));
}
// parte para cima. Gente de vila e da cidade não ataca por isso, e o vampiro mostra quem é
function partirParaCima(m, v, j) {
  if (v.vampiro) revelar(m, v, j);
  else hostilizar(v, j);
}
function assustar(m, v, j) {
  if (v.vila || v.mora) v.susto = { id: j.id, ate: m.tempo + 5 };
  else if (v.vampiro) v.indo = true;
  else {
    v.foge = true;
    brigou(v, j);
  }
}
const naRua = (v) => !v.vila && !v.mora;

const FAZ = {
  cumprimentar(m, v, j, nova) {
    if (nova) {
      const dia = doDia(m, j);
      mexerConfianca(m, v, j, ATITUDES.cumprimentar.conf);
      if (dia.saudou < FAMA.saudacoes) {
        dia.saudou++;
        fezBem(m, j, 'cumprimentar');
      }
      // um presente por dia para quem é querido
      if (ehQuerido(j) && !jaFez(j, { id: 'todos' }, 'presente')) {
        anotarFeito(m, j, { id: 'todos' }, 'presente');
        const i = um(m, BOLSO[v.humor]);
        m.dar(j, novo(i, 1));
        return conta(m, v, j, 'cumprimentar', 'presente', { i, q: 1 });
      }
    }
    return conta(m, v, j, 'cumprimentar', famaDe(j) <= -25 ? 'acenaFrio' : 'acena');
  },
  elogiar(m, v, j, nova) {
    if (!nova) return conta(m, v, j, 'elogiar', 'deNovo');
    const jeito = moradorDe(m, v.id)?.jeitos[0]; // a segunda tendência só a confiança mostra
    if (jeito !== 'resmungao') mexerConfianca(m, v, j, ATITUDES.elogiar.conf);
    return conta(m, v, j, 'elogiar', 'gosta', ELOGIOS[jeito] && { jeito });
  },
  desculpar(m, v, j, nova) {
    const onde = fichaDe(m, v) ?? v;
    const falta = onde.magoa?.[j.id] ?? 0;
    if (!falta && !(v.bravo[j.id] > 0)) return conta(m, v, j, 'desculpar', 'doQue');
    if (!nova) return conta(m, v, j, 'desculpar', 'deNovo');
    const deu = m.tempo - (v.presente?.[j.id] ?? -Infinity) < 600 || ((fichaDe(m, v)?.hoje[j.id] ?? 0) & 2) > 0;
    const n = Math.min(falta, ATITUDES.desculpar.conf * (deu ? 2 : 1));
    if (n) mexerConfianca(m, v, j, n);
    if (falta) onde.magoa[j.id] = falta - n;
    if (ehAmigo(v, j.id)) delete v.bravo[j.id];
    return conta(m, v, j, 'desculpar', 'aceita');
  },
  zombar(m, v, j, nova) {
    const g = moradorDe(m, v.id);
    const valente = g?.jeitos.includes('valente');
    if (nova) {
      mexerConfianca(m, v, j, ATITUDES.zombar.conf);
      if (!ehMalfeitor(v)) fezMal(m, j, 'zombar', v);
      if ((valente || (v.humor === 'capanga' && naRua(v))) && !ehAmigo(v, j.id) && m.sorte() < ZOMBA.briga) {
        conta(m, v, j, 'zombar', 'briga');
        // o morador valente não vira inimigo: dá um tapa, e só em quem aguenta
        if (!v.mora) partirParaCima(m, v, j);
        else if (j.vida > ZOMBA.tapa * 4) m.ferir(j, ZOMBA.tapa, 'viajante', false, v);
        return true;
      }
    }
    const r = g?.jeitos.includes('medroso') ? 'chora' : g?.jeitos.includes('resmungao') ? 'irrita' : um(m, ['ri', 'ri', 'irrita', 'irrita', 'chora']);
    return conta(m, v, j, 'zombar', r);
  },
  ameacar(m, v, j, nova) {
    // com quem viu e ia contar, a ameaça é para ficar quieto
    if (deveCalar(m, v, j)) {
      calar(m, v, j, 'ameaca');
      return true;
    }
    if (!nova) return conta(m, v, j, 'ameacar', 'nada');
    mexerConfianca(m, v, j, ATITUDES.ameacar.conf);
    if (!ehMalfeitor(v)) fezMal(m, j, 'ameacar', v);
    if (v.vila) agrediu(m, v.vila, j); // conta como uma pancada
    if (ehAmigo(v, j.id) && naRua(v)) return conta(m, v, j, 'ameacar', 'magoa');
    if (m.sorte() < chanceDeBlefe(m, v, j) - (v.papel === 'guarda' ? AMEACA_DE_PERTO.guarda : 0)) {
      if (!v.mora) fezSujeira(m, j, 'cobrar'); // o bilhete da Corta-Linha (./missoes/)
      if (m.sorte() < AMEACA_DE_PERTO.chance && receber(m, j, AMEACA_DE_PERTO.fio)) return conta(m, v, j, 'ameacar', 'entrega', { i: 'fio', q: AMEACA_DE_PERTO.fio });
      const i = um(m, BOLSO[v.humor]);
      m.dar(j, novo(i, 1));
      return conta(m, v, j, 'ameacar', 'entrega', { i, q: 1 });
    }
    const briga = v.papel === 'guarda' || v.humor === 'capanga' || m.sorte() < 0.5;
    conta(m, v, j, 'ameacar', briga ? 'enfrenta' : 'foge');
    if (briga && naRua(v)) partirParaCima(m, v, j);
    else if (!briga) assustar(m, v, j);
    return true;
  },
  roubar(m, v, j, nova) {
    if (!nova) return conta(m, v, j, 'roubar', 'nada');
    const deu = m.sorte() < chanceDeRoubo(v, j, m.tempo);
    // a vítima só sabe se percebeu; quem está olhando vê de qualquer jeito
    if (!ehMalfeitor(v)) fezMal(m, j, 'roubar', v);
    if (deu) {
      const [de, ate] = ROUBO.leva;
      const q = de + Math.floor(m.sorte() * (ate - de + 1));
      if (!v.mora) fezSujeira(m, j, 'cobrar');
      const i = um(m, BOLSO[v.humor]);
      m.dar(j, novo(i, q));
      return conta(m, v, j, 'roubar', 'levou', { i, q });
    }
    mexerConfianca(m, v, j, ATITUDES.roubar.conf);
    conta(m, v, j, 'roubar', ehAmigo(v, j.id) && naRua(v) ? 'magoa' : 'percebeu');
    if (v.vila) {
      // a mesma conta de quem mexe no baú da vila
      dever(m, v.vila, j, ESTRAGO.roubo);
      agrediu(m, v.vila, j);
    } else if (v.mora || ehAmigo(v, j.id)) v.susto = { id: j.id, ate: m.tempo + 3 };
    else if (v.humor === 'capanga' || m.sorte() < 0.5) partirParaCima(m, v, j);
    else assustar(m, v, j);
    return true;
  },
};
export function tomarAtitude(m, v, j, qual) {
  const nova = (doDia(m, j), !jaFez(j, v, qual));
  // calar quem viu não gasta a ameaça do dia; e a desculpa só se gasta quando havia do que pedir
  const gasta = nova && !(qual === 'ameacar' && deveCalar(m, v, j)) && !(qual === 'desculpar' && !((fichaDe(m, v) ?? v).magoa?.[j.id] > 0) && !(v.bravo[j.id] > 0));
  if (gasta) anotarFeito(m, j, v, qual);
  v.conversa = Math.max(v.conversa ?? 0, m.tempo + 2); // para um instante para ouvir
  return FAZ[qual](m, v, j, nova);
}
