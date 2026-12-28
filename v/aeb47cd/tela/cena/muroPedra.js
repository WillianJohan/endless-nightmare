// O muro de pedra que se constrói: a mesma montagem da parede das casas, ligado à cerca, ao portão e a outro muro. Baixa só o
// trecho que tampa quem joga, porque um muro nem sempre fecha uma casa.
import { DIRS, bracos, ligador } from './cercas.js';
import { alturaAgora, andar, cobre } from './casas.js';
import { montarMuro } from './muros.js';
import { PEDRA_ALTO } from './arte/desenhos/muros.js';

const MEIA = 0.23;
const LADO = [1.05, 1.25]; // o vão aberto é mais largo que a pessoa

// o que está baixo ou andando, por peça. Pelo id, porque a visita recebe a peça nova a cada mudança
const terrenos = new WeakMap();
export function alturaDaPedra(J, quem, p) {
  let de = terrenos.get(J.terreno);
  if (!de) terrenos.set(J.terreno, (de = new Map()));
  const bloco = { x: p.x, z: p.z, alto: PEDRA_ALTO };
  let s = de.get(p.id);
  if (!s) {
    if (!quem || !cobre(bloco, { baixo: false }, J.camera, quem, LADO)) return PEDRA_ALTO;
    de.set(p.id, (s = { baixo: false, k: 0, t: J.t }));
  }
  if (s.t !== J.t) {
    s.baixo = !!quem && cobre(bloco, s, J.camera, quem, LADO);
    andar(s, Math.max(0, J.t - s.t));
    s.t = J.t;
    if (!s.k && !s.baixo) de.delete(p.id);
  }
  return alturaAgora({ alto: PEDRA_ALTO, partes: [s] });
}

// a altura do que há em cada lado, no formato de `caixas`: outro muro emenda, e cerca, portão ou nada encostam na ponta (0)
export function vizinhosDaPedra(J, quem, p) {
  const lados = bracos(ligador(J), p.x, p.z, p.g);
  const o = J.obraLiga;
  return DIRS.map(([dx, dz], k) => {
    if (!lados.includes(k)) return null;
    const x = p.x + dx;
    const z = p.z + dz;
    const v = J.terreno.celas.get(`${x},${z}`);
    if (v?.tipo === 'muroPedra') return alturaDaPedra(J, quem, v);
    return o?.tipo === 'muroPedra' && o.x === x && o.z === z ? PEDRA_ALTO : 0;
  });
}

// `p` é a peça, ou a prévia da obra (sem id: fica sempre inteira)
export function desenharPedra(pintor, p, op = {}) {
  const { J, quem } = pintor;
  montarMuro(
    pintor,
    {
      x: p.x,
      z: p.z,
      alto: p.id ? alturaDaPedra(J, quem, p) : PEDRA_ALTO,
      viz: vizinhosDaPedra(J, quem, p),
      cheio: PEDRA_ALTO,
      folha: 'muro.pedra',
      meia: MEIA,
      afunda: true,
    },
    op
  );
}
