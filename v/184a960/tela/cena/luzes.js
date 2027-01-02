// Quem ilumina: as peças acesas, a tocha na mão, o que brilha no mundo e os clarões passageiros. A borda que vale para a
// regra (só as peças) vai à parte, para o chão desenhar a costura exata.
import { FOGO } from '../../nucleo/dados/regras.js';
import { PECAS } from '../../nucleo/dados/itens.js';
import { luzDe, nasMaos } from '../../nucleo/maos.js';
import { uni, MAX_LUZ } from './luz.js';
import { MAX_FORTES } from './borda.js';
import { andarDe, chaoDe } from './andares.js';

// cor, altura e força de cada peça que dá luz; a que não estiver aqui usa a comum
export const LUZ_DE_PECA = {
  fogueira: { cor: [1, 0.46, 0.15], h: 0.9, i: 1.55 },
  fogueiraPedra: { cor: [1, 0.46, 0.15], h: 0.9, i: 1.75 },
  fogueiraGigante: { cor: [1, 0.46, 0.15], h: 1.5, i: 1.8 },
  lampiao: { cor: [1, 0.68, 0.3], h: 1.8, i: 1 },
  farol: { cor: [1, 0.86, 0.52], h: 2.4, i: 1.15 },
  posteCristal: { cor: [0.45, 0.85, 1], h: 2.2, i: 1 },
  luzRedstone: { cor: [1, 0.44, 0.32], h: 1.3, i: 1.1 },
  luzRua: { cor: [1, 0.72, 0.36], h: 2.1, i: 1.1 },
  tochaPosta: { cor: [1, 0.56, 0.24], h: 1.1, i: 1 },
  tochaResistentePosta: { cor: [1, 0.6, 0.3], h: 1.1, i: 1.05 },
  lanterninha: { cor: [1, 0.62, 0.34], h: 1, i: 0.95 },
};
const COMUM = { cor: [1, 0.66, 0.3], h: 1.2, i: 1 };

// a cor da luz que se leva na mão
const CLARAO = { tocha: [1, 0.56, 0.24], tochaResistente: [1, 0.6, 0.3], lanterna: [1, 0.84, 0.55], poteVagalume: [0.72, 1, 0.42] };

// as peças acesas perto do meio da tela
export function luzesDePecas(c, terreno, tempo) {
  const l = [];
  const a = c.camera.alvo;
  for (const p of [...terreno.luzes.values(), ...terreno.fracas.values()]) {
    if (Math.hypot(p.x - a.x, chaoDe(p.z) - a.z) > 40 + c.camera.alcance / 2 || !terreno.acesa(p, tempo)) continue;
    const d = PECAS[p.tipo];
    const f = LUZ_DE_PECA[p.tipo] ?? COMUM;
    const fraco = !d.luz.sempre && terreno.resta(p, tempo) <= FOGO.fraco;
    l.push(
      {
        x: p.x + d.w / 2,
        z: p.z + d.h / 2,
        h: f.h,
        r: d.luz.raio * 1.6 * (fraco ? 0.92 + 0.06 * Math.sin(c.t * 13) : 1),
        cor: f.cor,
        i: f.i * (fraco ? 0.7 : 1),
        peso: d.luz.fraca ? 0 : 4, // quando são muitas, a tocha cede o lugar à luz que protege
        fogo: d.cozinha,
        id: p.id,
        halo: true
      }
    );
  }
  return l;
}

export function outrasLuzes(c, vista, itens) {
  const l = [];
  for (const j of vista.jogadores) {
    if (!j.on || j.morto) continue;
    // com uma luz em cada mão vale a que alcança mais
    const [i] = nasMaos(j).map((e) => e.i).filter((k) => CLARAO[k]).sort((a, b) => luzDe(b) - luzDe(a));
    if (!i) continue;
    const q = c.gente.corpos.get(j.id) ?? j;
    l.push({ x: q.x, z: q.z, h: 1.3, r: luzDe(i) * 1.9, cor: CLARAO[i], i: 1.15, peso: 8, halo: true });
  }
  for (const o of itens) if (o.luz && (!o.luz.noite || c.noite > 0.5)) l.push({ x: o.x, z: o.z, ...o.luz, halo: true });
  for (const t of c.temps) l.push(t);
  return l;
}

// escolhe as mais importantes perto da câmera e manda para os sombreadores
export function ligarLuzes(c, luzes) {
  const a = c.camera.alvo;
  const O = c.origem;
  for (const l of luzes) l.d = Math.hypot(l.x - a.x, chaoDe(l.z) - a.z) - l.r - (l.peso ?? 0);
  luzes = luzes.filter((l) => c.andares.some(l.x, l.z) < 1);
  luzes.sort((m, n) => m.d - n.d);
  const n = Math.min(MAX_LUZ, luzes.length);
  for (let i = 0; i < MAX_LUZ; i++) {
    if (i >= n) {
      uni.uL.value[i].set(0, -50, 0, 0.001);
      uni.uLC.value[i].set(0, 0, 0);
      continue;
    }
    const l = luzes[i];
    const s = (l.x + l.z) * 1.7;
    const tremor = l.firme ? 1 : 1 + (l.r > 6 ? 1 : 0.6) * (
      0.07 * Math.sin(c.t * 11 + s) + 0.05 * Math.sin(c.t * 23.3 + s * 3) + 0.03 * Math.sin(c.t * 5.1 + s)
    );
    uni.uL.value[i].set(l.x - O.x, l.h + c.pintor.piso(andarDe(l.z)), chaoDe(l.z) - O.z, l.r * (0.96 + 0.04 * tremor));
    uni.uLC.value[i].set(...l.cor).multiplyScalar(l.i * tremor * (1 - c.andares.some(l.x, l.z)));
  }
  uni.uN.value = n;
  return luzes.slice(0, n);
}

export function ligarFortes(c, todas) {
  const fortes = todas.filter((l) => !andarDe(l.z)); // a costura se desenha no chão: a de um andar de cima não chega nele
  const n = Math.min(MAX_FORTES, fortes.length);
  for (let i = 0; i < n; i++) {
    const { x, z, r, fraco } = fortes[i];
    uni.uForte.value[i].set(x - c.origem.x, z - c.origem.z, r, fraco ? 1 : 0);
  }
  uni.uNF.value = n;
}
