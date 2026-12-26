// Os viajantes: surgem, andam e decidem a cada passo. Só o aliado é salvo. `comViajantes` liga os encontros (o jogo liga; um
// mundo criado sem pedir fica sem eles).
import { passoViajantes, viajantePublico } from '../viajantes.js';
import { limparViajantes } from '../salvo/mundo/viajantes.js';

export const viajantes = {
  nome: 'viajantes',
  iniciar(m, dados) {
    m.comViajantes = !!dados.comViajantes;
    m.viajantes = new Map();
    m.viajanteEm = new Map(); // por pessoa, a hora do próximo encontro
    for (const v of limparViajantes(dados.viajantes)) {
      if (!m.jogadores[v.dono]) continue;
      m.viajantes.set(v.id, { ...v, viajante: true, destino: { x: v.x, z: v.z }, hostil: false, espera: 0, a: 0 });
    }
  },
  passo: passoViajantes,
  cabecalho(m) {
    const aliados = [...m.viajantes.values()].filter((v) => v.dono);
    if (!aliados.length) return {};
    return {
      viajantes: aliados.map((v) => {
        const { id, humor, skin, x, z, vida, arma, dono, ate, ofertas, fala } = v;
        return { id, humor, skin, x, z, vida: Math.ceil(vida), arma, dono, ate, ofertas: viajantePublico(v).ofertas, fala };
      }),
    };
  },
};
