// Lutar: golpe do combo, golpe pesado, especial, rolamento e magia. Cada um confere o seu tempo aqui.
import { ESTAMINA, MAGIAS } from '../dados/combate.js';
import { carregar, cargaValida, esperaDe, golpeDeCombo, golpePesado, naHora, rolar, soltarMagia } from '../combate.js';
import { golpeEspecial, porQueNaoEspecial } from '../especiais.js';
import { temEstamina } from '../estamina.js';
import { num } from './comum.js';

// o pedido guardado leva a arma, para não sair com outra
const naMao = (j) => j.mao?.i ?? null;

export const LUTAR = {
  atacar(m, j, c) {
    if (!num(c.a)) return false;
    return naHora(j, esperaDe(j, 'atacar'), () => golpeDeCombo(m, j, c.a), { t: 'atacar', a: c.a, arma: naMao(j) });
  },
  carregar(m, j) {
    return carregar(m, j);
  },
  pesado(m, j, c) {
    if (!num(c.a) || !num(c.c) || c.c < 0 || c.c > 1) return false;
    // soltar sem carga nenhuma é desistir: larga o que estava carregando
    if (c.c === 0) {
      Object.assign(j, { carga: 0, carregaEm: null });
      return false;
    }
    const carga = cargaValida(m, j, c.c);
    if (carga === null) return false;
    const vale = naHora(j, esperaDe(j, 'pesado'), () => golpePesado(m, j, c.a, carga), { t: 'pesado', a: c.a, c: carga, arma: naMao(j) });
    if (vale) {
      j.carga = 0;
      j.carregaEm = null;
    }
    return vale;
  },
  // a habilidade da arma num toque, com recarga
  especial(m, j, c) {
    if (!num(c.a)) return false;
    // o que passa em instantes fica guardado; o resto nem entra na fila
    if (porQueNaoEspecial(m, j, false)) return false;
    return naHora(j, esperaDe(j, 'especial'), () => golpeEspecial(m, j, c.a), { t: 'especial', a: c.a, arma: naMao(j) });
  },
  rolar(m, j, c) {
    if (!num(c.a) || !temEstamina(j, ESTAMINA.dash)) return false;
    return naHora(j, j.rolaEspera, () => rolar(m, j, c.a), { t: 'rolar', a: c.a });
  },
  magia(m, j, c) {
    if (!num(c.a) || !Object.hasOwn(MAGIAS, c.m) || !j.magias.includes(c.m) || j.linha < MAGIAS[c.m].custo) return false;
    return naHora(j, esperaDe(j, 'magia'), () => soltarMagia(m, j, c.a, c.m), { t: 'magia', a: c.a, m: c.m });
  },
};
