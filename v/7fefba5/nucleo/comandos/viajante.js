// Falar com um viajante: conversar, trocar, dar comida, chamar junto e dispensar; e responder à cilada: pagar, blefar ou brigar.
import { DIA } from '../dados/regras.js';
import { ITENS } from '../dados/itens.js';
import { AMIZADE, LACO, TROCAS, VIAJANTE, escuta, falasPara } from '../dados/viajantes.js';
import { contar, novo, tirar } from '../bolsa.js';
import { aproximar, ehAmigo } from '../amizade.js';
import { falasDaVez } from '../dados/conversas.js';
import { agradarMorador } from '../cidade/gente.js';
import { anotarFeito, daComFama, temExtra } from '../fama.js';
import { cobrar, podePagar, receber } from '../nivel.js';
import { armarCilada, assalta, blefar, contaDe, encarar, pagar } from '../intencao.js';
import { aliadosDe, soltar, viajantePublico } from '../viajantes.js';
import { blefarComOChefe, brigar as brigarComOBando, pagarAoChefe } from '../cidade/ataque.js';
import { recusarComida } from '../vampiro.js';
import { suspeitosDe } from '../vilas/denuncia.js';
import { perto, vaga } from './comum.js';

// só se fala com quem está ao lado e aceita ouvir (`escuta`, a mesma conta que a tela faz)
export function achar(m, j, c) {
  const v = typeof c.id === 'string' ? m.viajantes.get(c.id) : null;
  return v && escuta(viajantePublico(v), j.id) && perto(j, v.x, v.z, VIAJANTE.conversa) ? v : null;
}
// o amigo que não está bravo: com ele se troca e se viaja
const deBem = (v, j) => !!v && ehAmigo(v, j.id) && !v.bravo[j.id];
// quem assaltava baixa a arma por uns segundos, e nesse tempo diz quanto quer para ir embora
function acalmar(m, v, j, dura) {
  if (!assalta(v) || v.amigos.length) return;
  const ate = m.tempo + dura;
  const conta = v.cobra ?? contaDe(m, j);
  Object.assign(v, { hostil: false, ameaca: 0, golpe: null, tregua: ate, cobra: conta && { ...conta, ate } });
}
// numa cilada armada só há três saídas; no assalto, comida e conversa ainda valem
const encurralado = (v) => !!v.cobra && !assalta(v);
const cobrado = (m, j, c) => {
  const v = achar(m, j, c);
  return v?.cobra ? v : null;
};

export const VIAJANTE_COMANDOS = {
  conversar(m, j, c) {
    const v = achar(m, j, c);
    if (!v) return false;
    if (encurralado(v)) return true; // a janela abre na conta
    v.conversa = m.tempo + 15;
    if (v.mora) {
      v.fala = (v.fala + 1) % 60;
      m.evento('falou', v.x, v.z, { v: v.id, j: j.id });
      agradarMorador(m, v, j, 1);
      return true;
    }
    if (v.vila) {
      v.fala = (v.fala + 1) % falasPara(viajantePublico(v), j.id).length;
      // quem esta pessoa pode entregar só ela fica sabendo
      if (v.papel === 'guarda') {
        j.suspeitos = suspeitosDe(m, j);
        j.v++;
      }
      m.evento('falou', v.x, v.z, { v: v.id, j: j.id });
      return true;
    }
    if (ehAmigo(v, j.id)) v.fala = (v.fala + 1) % falasPara(viajantePublico(v), j.id).length;
    else {
      // só o que ele diria querendo o que quer: é daí que vem a pista
      const diz = falasDaVez(v.humor, v.intencao);
      v.fala = diz[(diz.indexOf(v.fala) + 1) % diz.length];
    }
    m.evento('falou', v.x, v.z, { v: v.id, j: j.id });
    // o bandido para o assalto para ouvir, uma vez só
    if (!v.ouviu) {
      acalmar(m, v, j, AMIZADE.tregua.conversa);
      v.bote = 0;
    }
    v.ouviu = true;
    if (m.tempo >= (v.papo?.[j.id] ?? 0)) {
      (v.papo ??= {})[j.id] = m.tempo + LACO.espera;
      aproximar(m, v, j, LACO.conversa);
    }
    return true;
  },
  negociar(m, j, c) {
    const v = achar(m, j, c);
    if (!v || v.bravo[j.id] || v.deve?.[j.id] || !vaga(v.ofertas, c.k)) return false;
    const [t, resta] = v.ofertas[c.k];
    const { leva } = TROCAS[t];
    const da = daComFama(j, TROCAS[t].da);
    const extra = resta < 1 && temExtra(j, v); // a que ele guarda para quem é bem-visto
    if ((resta < 1 && !extra) || !(da[0] === 'nivel' ? podePagar(j, da[1]) : contar(j.bolsa, da[0]) >= da[1])) return false;
    // aceitou, e era cilada: nada troca de mão
    if (v.intencao === 'cilada') {
      armarCilada(m, v, j);
      return true;
    }
    if (extra) anotarFeito(m, j, v, 'extra');
    else v.ofertas[c.k][1] = resta - 1;
    if (da[0] === 'nivel') cobrar(j, da[1]);
    else tirar(j.bolsa, da[0], da[1]);
    if (leva[0] === 'nivel') receber(m, j, leva[1]);
    else m.dar(j, novo(leva[0], leva[1]));
    j.v++;
    v.conversa = m.tempo + 15;
    m.evento('trocou', v.x, v.z, { v: v.id, j: j.id, i: leva[0], n: leva[1] });
    aproximar(m, v, j, LACO.troca);
    return true;
  },
  presentear(m, j, c) {
    const v = achar(m, j, c);
    const come = v && !encurralado(v) && typeof c.i === 'string' && Object.hasOwn(ITENS, c.i) && ITENS[c.i].come;
    if (!come || m.tempo < v.comeu + 2 || !contar(j.bolsa, c.i)) return false;
    if (v.vampiro) return recusarComida(m, v, j);
    tirar(j.bolsa, c.i, 1);
    j.v++;
    v.comeu = m.tempo;
    v.conversa = m.tempo + 15;
    v.vida = Math.min(VIAJANTE.vida[v.humor], v.vida + come.fome);
    (v.presente ??= {})[j.id] = m.tempo;
    delete v.bravo[j.id]; // comida faz as pazes com o amigo
    acalmar(m, v, j, AMIZADE.tregua.comida);
    m.evento('presenteou', v.x, v.z, { v: v.id, j: j.id, i: c.i });
    aproximar(m, v, j, LACO.comida);
    agradarMorador(m, v, j, 2);
    return true;
  },
  // a conta da cilada, com `com: 'nivel'` ou `com: 'item'`
  pagar(m, j, c) {
    const v = cobrado(m, j, c);
    if (!v || (c.com !== 'nivel' && c.com !== 'item')) return false;
    return v.bando ? pagarAoChefe(m, j, c.com) : pagar(m, v, j, c.com);
  },
  blefar(m, j, c) {
    const v = cobrado(m, j, c);
    if (v?.bando) return blefarComOChefe(m, v, j);
    if (v) blefar(m, v, j);
    return !!v;
  },
  encarar(m, j, c) {
    const v = cobrado(m, j, c);
    if (v?.bando) brigarComOBando(m, m.cidade.ataque, j);
    else if (v) encarar(m, v, j);
    return !!v;
  },
  chamar(m, j, c) {
    const v = achar(m, j, c);
    if (!deBem(v, j) || v.dono || v.indo || aliadosDe(m, j.id).length >= VIAJANTE.aliados) return false;
    // vai junto até o fim do dia seguinte
    Object.assign(v, { dono: j.id, ate: (Math.floor(m.tempo / DIA.total) + 2) * DIA.total, golpe: null, faz: null });
    m.evento('aliou', v.x, v.z, { v: v.id, j: j.id, humor: v.humor, n: 0 });
    return true;
  },
  dispensar(m, j, c) {
    const v = typeof c.id === 'string' ? m.viajantes.get(c.id) : null;
    if (v?.dono !== j.id) return false;
    soltar(m, v);
    return true;
  },
};
