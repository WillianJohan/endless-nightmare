// Os personagens do mundo. `maisCampos` são os limpadores que outros assuntos registram para o personagem.
import { CAMPOS, GENTE, VESTE } from '../../dados/regras.js';
import { ITENS } from '../../dados/itens.js';
import { espacosCom, porNaBolsa } from '../../bolsa.js';
import { cabeNo, desalojar } from '../../maos.js';
import { fomeMaxDe, pilhaDe, saldoDe, vidaMaxDe } from '../../nivel.js';
import { LONGE, num, texto, limparItem, limparItemAte, lista } from '../comum.js';

export const jogadores = {
  campo: 'jogadores',
  limpar(valor, maisCampos) {
    const jogadores = {};
    let donos = 0;
    for (const [id, j] of Object.entries(valor).slice(0, 200)) {
      if (!/^p\d+$/.test(id)) continue;
      const mochila = limparItem(j.mochila);
      const cresceu = { evolui: saldoDe(j).evolui };
      const ate = (i) => pilhaDe(cresceu, i); // com a força salva, e não a pilha comum
      const limpo = {
        id,
        nome: texto(j.nome, 14) || 'Alguém',
        cor: num(j.cor, 0, 5, 0),
        chave: null,
        dono: !!j.dono && !donos++,
        x: num(j.x, -LONGE, LONGE),
        z: num(j.z, -LONGE, LONGE),
        a: 0,
        // o que passa do máximo é cortado: quem salvou quando se começava com cinco corações não perde o resto
        vida: Math.min(vidaMaxDe(cresceu), num(j.vida, 0, 1000, GENTE.vida)),
        fome: Math.min(fomeMaxDe(cresceu), num(j.fome, 0, 1000, GENTE.fome)),
        fomeMax: fomeMaxDe(cresceu),
        bolsa: lista(j.bolsa, espacosCom(mochila?.i && ITENS[mochila.i].mochila ? mochila : null), ate),
        // num mundo de antes das duas mãos só `mao` vem preenchida, e fica como estava
        ...Object.fromEntries(CAMPOS.map((l) => [l, limparItemAte(j[l], ate)])),
        ...Object.fromEntries(VESTE.map((l) => [l, limparItem(j[l])])),
        mochila,
        cama: j.cama ? { id: texto(j.cama.id, 60), x: num(j.cama.x, -LONGE, LONGE), z: num(j.cama.z, -LONGE, LONGE) } : null,
        trouxas: (Array.isArray(j.trouxas) ? j.trouxas : [])
          .slice(0, 50)
          .map((t) => ({ id: texto(t.id, 60), x: num(t.x, -LONGE, LONGE), z: num(t.z, -LONGE, LONGE) })),
        morto: num(j.morto, 0, GENTE.renasce, 0),
      };
      // arquivo mexido, ou regra de mãos que mudou: o que não cabe no campo vai para a bolsa e, sem lugar nela, a mão esquerda fica como estava
      for (const e of desalojar(limpo)) {
        const sobra = porNaBolsa({ ...cresceu, bolsa: limpo.bolsa }, e);
        if (sobra && cabeNo('esquerda', e.i)) limpo.esquerda ??= sobra;
      }
      for (const { campo, limpar } of maisCampos) limpo[campo] = limpar(j[campo], j);
      jogadores[id] = limpo;
    }
    return jogadores;
  },
};
