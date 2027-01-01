// O muro de pedra que se constrói e o da cidade: a mesma montagem da parede das casas, ligado à cerca, ao portão e a outro muro.
// Baixa só o trecho que tampa quem joga, porque um muro nem sempre fecha uma casa.
import { DIRS, bracos, ligador } from './cercas.js';
import { alturaAgora, andar, cobre } from './casas.js';
import { montarCaixas, montarMuro } from './muros.js';
import { PX } from './arte/atlas.js';
import { BRANCO, NADA } from './pintor.js';
import { CIDADE_ALTO, PEDRA_ALTO, TORRE_ALTO } from './arte/desenhos/muros.js';

// de cada muro: a altura, a folha e a metade da espessura
export const MUROS = {
  muroPedra: { alto: PEDRA_ALTO, folha: 'muro.pedra', meia: 0.23 },
  muroCidade: { alto: CIDADE_ALTO, folha: 'muro.cidade', meia: 0.34 },
  torreCidade: { alto: TORRE_ALTO, folha: 'muro.cidade', meia: 0.62 },
};
const LADO = [1.05, 1.25]; // o vão aberto é mais largo que a pessoa
const PORTAO_ALTO = 1.55;

// o que está baixo ou andando, por peça. Pelo id, porque a visita recebe a peça nova a cada mudança
const terrenos = new WeakMap();
export function alturaDaPedra(J, quem, p) {
  let de = terrenos.get(J.terreno);
  if (!de) terrenos.set(J.terreno, (de = new Map()));
  const { alto } = MUROS[p.tipo];
  const bloco = { x: p.x, z: p.z, alto };
  let s = de.get(p.id);
  if (!s) {
    if (!quem || !cobre(bloco, { baixo: false }, J.camera, quem, LADO)) return alto;
    de.set(p.id, (s = { baixo: false, k: 0, t: J.t }));
  }
  if (s.t !== J.t) {
    s.baixo = !!quem && cobre(bloco, s, J.camera, quem, LADO);
    andar(s, Math.max(0, J.t - s.t));
    s.t = J.t;
    if (!s.k && !s.baixo) de.delete(p.id);
  }
  return alturaAgora({ alto, partes: [s] });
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
    if (MUROS[v?.tipo]) return alturaDaPedra(J, quem, v);
    return o?.tipo === 'muroPedra' && o.x === x && o.z === z ? PEDRA_ALTO : 0;
  });
}

// `p` é a peça, ou a prévia da obra (sem id: fica sempre inteira)
export function desenharPedra(pintor, p, op = {}) {
  const { J, quem } = pintor;
  const { alto: cheio, folha, meia } = MUROS[p.tipo];
  const alto = p.id ? alturaDaPedra(J, quem, p) : cheio;
  montarMuro(pintor, { x: p.x, z: p.z, alto, viz: vizinhosDaPedra(J, quem, p), cheio, folha, meia, afunda: true }, op);
  // as ameias, bloco sim, bloco não; somem junto quando o muro baixa
  if (p.tipo === 'muroCidade' && alto === cheio && (p.x + p.z) & 1)
    caixaDePedra(pintor, p.x + 0.5, p.z + 0.5, 0.3, cheio + 0.34, cheio, { ...op, sombra: 0 });
}

const QUATRO = [0, 1, 2, 3];
// um bloco de pedra de lado `2 * meia`, do chão (ou de `de`) até `alto`
function caixaDePedra(pintor, x, z, meia, alto, de, op) {
  const caixa = { x0: x - meia, z0: z - meia, x1: x + meia, z1: z + meia, alto, faces: QUATRO.map((k) => ({ k, de })) };
  montarCaixas(pintor, [caixa], { x, z, cheio: alto, folha: 'muro.cidade', afunda: true, quina: () => de, corre: () => true }, op);
}

// a torre do muro: o corpo de pedra e o chapéu de pano com a bandeirola
export function desenharTorre(pintor, p, op = {}) {
  const { J, quem } = pintor;
  const [x, z] = [p.x + 0.5, p.z + 0.5];
  const alto = alturaDaPedra(J, quem, p);
  caixaDePedra(pintor, x, z, MUROS.torreCidade.meia, alto, 0, op);
  if (alto < TORRE_ALTO) return;
  const av = op.av ?? J.avesso(x, z);
  const r = J.atlas.pega('cidade.cone', av);
  if (!r) return;
  // o chapéu fica no alto da caixa: sobe na tela, não no mundo, como o tampo dela
  pintor.recorte(
    pintor.chave(x, z, 0.01), av, r, x, 0, z, [r.w / PX, 0], [0, -r.h / PX], [-r.ax / PX, r.ay / PX + alto - 0.05], BRANCO, NADA, 0, 0, 0
  );
}

// o portão da cidade: fechado, a folha atravessa o vão; aberto, as duas folhas das pontas ficam atravessadas junto das torres
export function desenharPortaoCidade(pintor, p, op = {}) {
  const emZ = p.g & 1; // a linha do muro corre em z
  const torre = (d) => pintor.J.terreno.celas.get(emZ ? `${p.x},${p.z + d}` : `${p.x + d},${p.z}`)?.tipo === 'torreCidade';
  const caixa = (a0, a1, b0, b1) => ({
    ...(emZ ? { x0: p.x + b0, x1: p.x + b1, z0: p.z + a0, z1: p.z + a1 } : { x0: p.x + a0, x1: p.x + a1, z0: p.z + b0, z1: p.z + b1 }),
    alto: PORTAO_ALTO,
    faces: QUATRO.map((k) => ({ k, de: 0 })),
  });
  // `a` corre na linha do muro, `b` atravessa
  const folhas = !p.aberto ? [caixa(0, 1, 0.38, 0.62)] : [torre(-1) && caixa(0.14, 0.28, 0.5, 1.3), torre(1) && caixa(0.72, 0.86, 0.5, 1.3)].filter(Boolean);
  if (!folhas.length) return;
  montarCaixas(
    pintor,
    folhas,
    { x: p.x + 0.5, z: p.z + 0.5, cheio: PORTAO_ALTO, folha: 'casa.porta.pedra', quina: () => 0, corre: (c, ux) => (c.x1 - c.x0 > c.z1 - c.z0 ? ux === 1 : ux === 0) },
    op
  );
}
