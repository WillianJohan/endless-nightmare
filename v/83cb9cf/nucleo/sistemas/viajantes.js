// Os viajantes: surgem, andam e decidem a cada passo. Só quem é amigo ou inimigo jurado de alguém é salvo. `comViajantes` liga os encontros (o jogo
// liga; um mundo criado sem pedir fica sem eles).
import { passoViajantes } from '../viajantes.js';
import { lembranca, nascer } from '../amizade.js';
import { limparViajantes } from '../salvo/mundo/viajantes.js';

export const viajantes = {
  nome: 'viajantes',
  iniciar(m, dados) {
    m.comViajantes = !!dados.comViajantes;
    m.viajantes = new Map();
    m.amigosFora = new Map(); // os amigos que foram cuidar da vida: não estão no mundo, e voltam na hora `volta`
    m.viajanteEm = new Map(); // por pessoa, a hora do próximo encontro
    for (const v of limparViajantes(dados.viajantes)) {
      v.amigos = v.amigos.filter((id) => Object.hasOwn(m.jogadores, id));
      if (!v.amigos.length && !v.jurado) continue;
      if (!v.amigos.length) v.volta ||= m.tempo + 1; // reaparece longe da vista, já como inimigo
      if (!v.amigos.includes(v.dono)) v.dono = null;
      if (v.volta) m.amigosFora.set(v.id, v);
      else m.viajantes.set(v.id, nascer(v));
    }
  },
  passo: passoViajantes,
  cabecalho(m) {
    const amigos = [...m.viajantes.values(), ...m.amigosFora.values()].filter((v) => !v.mora && (v.amigos.length || v.jurado)) // quem mora na cidade é salvo com ela;
    return amigos.length ? { viajantes: amigos.map(lembranca) } : {};
  },
};
