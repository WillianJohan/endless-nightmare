// A casa que se monta: paredes finas nas beiradas, o telhado de duas águas e a cama. Por dentro se vê tudo: com quem joga dentro do
// cômodo (ou tampado pela casa), a parede do lado da câmera desce até o rodapé e o telhado some. É só desenho.
import { MEIA, celasDo, chaveBeira, comodo, parDaPorta } from '../../nucleo/casa.js';
import { PECAS } from '../../nucleo/dados/itens.js';
import { medidas } from '../../nucleo/terreno.js';
import { DIRS } from './cercas.js';
import { ALTO, andarDe } from './andares.js';
import { alturaAgora, andar, cobre } from './casas.js';
import { TRACO, montarCaixas, pedaco, volta } from './muros.js';
import { BRANCO, NADA } from './pintor.js';
import { FOLHA } from './arte/desenhos/muros.js';

export { ALTO };
export const LEITO = 0.42; // altura do colchão
const LADO = [0.8, 1.05]; // o quanto a parede conta para os lados ao tampar
const VIRA = 0.25; // quanto o lado de fora olha para a câmera para a parede descer
const DURA = 0.25;
const BEIRAL = 0.22;
const material = (tipo) => PECAS[tipo].pano ?? (tipo.endsWith('Pedra') ? 'pedra' : 'madeira');

// O cômodo de quem joga e o que está baixo ou sumido por causa dele, neste aparelho
export class Interior {
  constructor() {
    this.limpar();
  }
  limpar() {
    this.celas = new Set();
    this.estados = new Map(); // id -> { baixo, k, t }
    this.tetos = new Map(); // id -> quanto o telhado já sumiu
    this.visto = null;
    this.alturas = new Map(); // id -> altura neste quadro: cada parede é perguntada também pelas duas vizinhas
  }
  passo(terreno, quem, obra, dt) {
    this.alturas.clear();
    this.dt = dt;
    this.obra = obra;
    const [x, z] = [Math.floor(quem.x), Math.floor(quem.z)];
    const chave = `${terreno.obras}|${x},${z}`;
    if (chave === this.visto) return;
    this.visto = chave;
    // com um rombo na parede o cômodo deixa de fechar, mas o telhado ainda diz o que é dentro
    const teto = terreno.tetos?.get(`${x},${z}`);
    const celas = teto ? celasDo(teto) : terreno.beiras?.size ? comodo(terreno, x, z) : null;
    this.celas = new Set((celas ?? []).map(String));
    for (const id of [...this.estados.keys(), ...this.tetos.keys()]) if (!terreno.peca(id)) this.estados.delete(id) || this.tetos.delete(id);
  }
  // a parede está entre o cômodo e a câmera?
  frente(p, F) {
    const g = p.g & 1;
    const dentro = this.celas.has(`${p.x},${p.z}`);
    if (dentro === this.celas.has(g ? `${p.x - 1},${p.z}` : `${p.x},${p.z - 1}`)) return false;
    const s = dentro ? -1 : 1; // para que lado fica o de fora
    return -(g ? s * F.x : s * F.z) > VIRA;
  }
}

export function alturaDaParede(J, quem, p) {
  if (!p.id) return ALTO;
  const { alturas } = J.interior;
  let a = alturas.get(p.id);
  if (a === undefined) alturas.set(p.id, (a = medirParede(J, quem, p)));
  return a;
}
function medirParede(J, quem, p) {
  const { estados } = J.interior;
  const g = p.g & 1;
  const bloco = { x: p.x + (g ? -0.5 : 0), z: p.z + (g ? 0 : -0.5), alto: ALTO };
  let s = estados.get(p.id);
  const baixa = !!quem && (J.interior.frente(p, J.camera.F) || cobre(bloco, s ?? { baixo: false }, J.camera, quem, LADO));
  if (!s) {
    if (!baixa) return ALTO;
    estados.set(p.id, (s = { baixo: false, k: 0, t: J.t }));
  }
  if (s.t !== J.t) {
    s.baixo = baixa;
    andar(s, Math.max(0, J.t - s.t));
    s.t = J.t;
    if (!s.k && !s.baixo) estados.delete(p.id);
  }
  return alturaAgora({ alto: ALTO, partes: [s] });
}

// ---- parede, janela e porta
function parede(pintor, p, op) {
  const { J, quem } = pintor;
  const g = p.g & 1;
  const alto = alturaDaParede(J, quem, p);
  // passa um tico da ponta só onde não segue reta: assim o canto fecha
  const segue = (d) => J.terreno.beiras?.get(g ? chaveBeira(p.x, p.z + d, 1) : chaveBeira(p.x + d, p.z, 0));
  const [antes, depois] = pintor.guardado(p)?.mais ?? [segue(-1), segue(1)];
  const cai = (v) => (!v ? 0 : v.aberto ? 0 : alturaDaParede(J, quem, v));
  const pontas = [cai(antes), cai(depois)];
  const guarda = p.id && !op.mira && !op.add && !op.tint && !andarDe(p.z) && !pintor.sombraViva(p.x + 0.5, p.z + 0.5);
  if (guarda && pintor.repor(p, alto, pontas[0], pontas[1], (op.av ?? J.avesso(p.x + 0.5, p.z + 0.5)) + (p.aberto ? 2 : 0), [antes, depois])) return;
  const tipo = p.tipo.startsWith('porta') ? 'porta' : p.tipo.startsWith('janela') ? 'janela' : 'parede';
  const { par, segunda } = tipo === 'porta' ? parDaPorta(J.terreno, p) : {};
  const folha = `casa.${tipo}${par && !p.aberto ? (segunda ? 'Dupla2' : 'Dupla1') : ''}.${material(p.tipo)}`;
  let caixa;
  if (p.aberto) {
    // a folha aberta gira na dobradiça e fica atravessada, para dentro da casa
    const t = J.terreno;
    const s = t.coberto(p.x + 0.5, p.z + 0.5) ? 1 : t.coberto(p.x + (g ? -0.5 : 0.5), p.z + (g ? 0.5 : -0.5)) || p.v ? -1 : 1;
    const [a, b] = [0.06, 0.94].map((q) => q * s).sort((q, r) => q - r);
    // na porta dupla cada folha gira na ponta de fora
    const d = par && segunda ? 1 - 2 * MEIA : 0;
    caixa = g
      ? { x0: p.x + a, x1: p.x + b, z0: p.z + d, z1: p.z + d + 2 * MEIA }
      : { x0: p.x + d, x1: p.x + d + 2 * MEIA, z0: p.z + a, z1: p.z + b };
  } else {
    const [a, b] = [antes ? 0 : -MEIA, 1 + (depois ? 0 : MEIA)];
    caixa = g ? { x0: p.x - MEIA, x1: p.x + MEIA, z0: p.z + a, z1: p.z + b } : { x0: p.x + a, x1: p.x + b, z0: p.z - MEIA, z1: p.z + MEIA };
    caixa.segue = [!!antes, !!depois];
    caixa.pontas = pontas;
  }
  const faces = DIRS.map(([dx, dz], k) => {
    const ponta = !p.aberto && (g ? dz : dx); // -1, 0 ou 1: a face do fim da parede
    return { k, de: ponta ? caixa.pontas[ponta > 0 ? 1 : 0] : 0 };
  }).filter((f) => f.de < alto - 0.004);
  // o traço em pé só onde a parede acaba, ou no degrau para a vizinha mais baixa
  const quina = (c, f, [px, pz]) => {
    if (f.de) return f.de;
    if (!c.pontas || (DIRS[f.k][g ? 1 : 0] !== 0)) return 0;
    return c.pontas[(g ? pz > p.z + 0.5 : px > p.x + 0.5) ? 1 : 0];
  };
  montarCaixas(
    pintor,
    [{ ...caixa, alto, faces }],
    { x: p.x + 0.5, z: p.z + 0.5, cheio: ALTO, folha, quina, corre: (c, ux) => (c.x1 - c.x0 > c.z1 - c.z0 ? ux === 1 : ux === 0) },
    op
  );
  if (guarda) pintor.guardar();
}

// ---- telhado
const inclina = (s) => Math.min(0.62, 1.7 / (s / 2));
function sumico(J, quem, p) {
  const { tetos, obra, dt } = J.interior;
  let quer = 0;
  // longe assim não tampa ninguém
  if (quem && Math.hypot(p.x + p.w / 2 - quem.x, p.z + p.h / 2 - quem.z) > p.w + p.h + 14) quer = obra ? 0.65 : 0;
  else if (quem) {
    const dentro = J.terreno.tetos.get(`${Math.floor(quem.x)},${Math.floor(quem.z)}`)?.id === p.id;
    const { F, R, seno } = J.camera;
    const tampa = dentro || celasDo(p).some(([x, z]) => {
      const [dx, dz] = [x + 0.5 - quem.x, z + 0.5 - quem.z];
      const d = -(dx * F.x + dz * F.z);
      return d > -0.5 && Math.abs(dx * R.x + dz * R.z) < 1.1 && ALTO + 0.6 - d * seno > 0.2;
    });
    quer = tampa ? 1 : obra ? 0.65 : 0;
  }
  const k = tetos.get(p.id) ?? quer;
  const agora = k < quer ? Math.min(quer, k + dt / DURA) : Math.max(quer, k - dt / DURA);
  tetos.set(p.id, agora);
  return agora;
}
function telhado(pintor, p, op) {
  const J = pintor.J;
  if (J.andares.pisos.has(`${p.x + p.celas[0][0]},${p.z + p.celas[0][1]}`)) return; // é o piso do andar de cima (mundo.js)
  const some = sumico(J, pintor.quem, p);
  if (some >= 1) return;
  const av = op.av ?? J.avesso(p.x + p.w / 2, p.z + p.h / 2);
  const guarda = p.id && !op.mira && !op.add && !op.tint && !andarDe(p.z);
  if (guarda && pintor.repor(p, some, av)) return;
  const r = J.atlas.pega(`casa.telhado.${material(p.tipo)}`, av);
  const parede = J.atlas.pega(`casa.parede.${PECAS[p.tipo].oitao ?? material(p.tipo)}`, av);
  const tinta = J.atlas.pega('muro.tinta', av);
  if (!r || !parede || !tinta) return;
  const { R, F, seno } = J.camera;
  // `a` corre na cumeeira, pelo lado mais comprido; `t` atravessa as duas águas
  const emX = p.w >= p.h;
  const s = emX ? p.h : p.w;
  const sobe = inclina(s) * (PECAS[p.tipo].ingreme ?? 1);
  const alto = (t) => ALTO + 0.02 + sobe * Math.min(t, s - t);
  const mundo = (a, t) => (emX ? [p.x + a, p.z + t] : [p.x + t, p.z + a]);
  const celas = p.celas.map(([x, z]) => (emX ? [x, z] : [z, x]));
  const tem = new Set(celas.map(String));
  const ha = (a, t) => tem.has(`${a},${t}`);
  const nanquim = pedaco(tinta, 0.4, 0.6, 0.2, 0.2);
  for (const [a, t] of celas) {
    const [mx, mz] = mundo(a + 0.5, t + 0.5);
    const naTela = (q, u, y = alto(u)) => {
      const [x, z] = mundo(q, u);
      return [(x - mx) * R.x + (z - mz) * R.z, ((x - mx) * F.x + (z - mz) * F.z) * seno + y];
    };
    const chave = pintor.chave(mx, mz);
    const poe = (rec, U, V, O, luz, extra) =>
      pintor.recorte(chave + extra, av, rec, mx, 0, mz, U, V, O, [luz, luz, luz, 1 - some], NADA, 0, 0, op.flags ?? 0);
    const menos = (b, c) => [b[0] - c[0], b[1] - c[1]];
    const traco = (b, c, extra) => {
      const d = menos(c, b);
      const n = Math.hypot(...d);
      if (n < 0.01) return;
      const u = [(d[0] / n) * TRACO, (d[1] / n) * TRACO];
      poe(nanquim, [d[0] + u[0], d[1] + u[1]], [-u[1], u[0]], [b[0] - u[0] / 2 + u[1] / 2, b[1] - u[1] / 2 - u[0] / 2], 1, extra);
    };
    const [a0, a1] = [a - (ha(a - 1, t) ? 0 : BEIRAL), a + 1 + (ha(a + 1, t) ? 0 : BEIRAL)];
    const [t0, t1] = [t - (ha(a, t - 1) ? 0 : BEIRAL), t + 1 + (ha(a, t + 1) ? 0 : BEIRAL)];
    const meio = s / 2;
    const partes = t0 < meio && t1 > meio ? [[t0, meio], [meio, t1]] : [[t0, t1]];
    // o oitão: a parede sobe até o telhado onde ele acaba
    for (const d of [-1, 1]) {
      const lado = (emX ? d * F.x : d * F.z) < -0.02;
      if (lado && !ha(a + d, t)) for (const [b, c] of [[t, Math.min(t + 1, Math.max(t, meio))], [Math.min(t + 1, Math.max(t, meio)), t + 1]]) {
        if (c - b < 0.01) continue;
        const q = a + (d > 0 ? 1 + MEIA : -MEIA);
        const h = Math.max(alto(b), alto(c)) - ALTO + 0.03;
        const [A, B] = [naTela(q, b), naTela(q, c)];
        poe(pedaco(parede, FOLHA.folga + volta(b, 1), FOLHA.folga + 1.7, c - b, Math.min(1.5, h)), menos(B, A), [0, -h], A, 0.9, 0.3);
      }
      const fora = (emX ? d * F.z : d * F.x) < -0.02;
      const u = d > 0 ? t + 1 : t;
      const h = alto(u) - ALTO;
      if (fora && !ha(a, t + d) && h > 0.06) {
        const [A, B] = [naTela(a, u), naTela(a + 1, u)];
        poe(pedaco(parede, FOLHA.folga + volta(a, 1), FOLHA.folga + 1.7, 1, Math.min(1.5, h)), menos(B, A), [0, -h], A, 0.85, 0.3);
      }
    }
    for (const [b, c] of partes) {
      const cedo = (b + c) / 2 < meio; // a água do lado de `t` pequeno
      const [cume, pe] = cedo ? [c, b] : [b, c];
      const [A, B, D] = [naTela(a0, cume), naTela(a1, cume), naTela(a0, pe)];
      const olha = -(emX ? F.z : F.x) * (cedo ? -1 : 1);
      const luz = 0.94 + 0.1 * olha + (cedo ? 0.04 : -0.04);
      const len = Math.abs(cume - pe);
      const y = cedo ? volta(-pe, 1) : volta(pe, 1);
      poe(pedaco(r, FOLHA.folga + volta(a0, FOLHA.largo), FOLHA.folga + y + len, a1 - a0, len), menos(B, A), menos(D, A), A, luz, 0.62);
      if (cume === meio) traco(A, B, 0.64);
      if (cedo ? !ha(a, t - 1) && b === t0 : !ha(a, t + 1) && c === t1) traco(D, naTela(a1, pe), 0.64);
      if (!ha(a - 1, t)) traco(A, D, 0.64);
      if (!ha(a + 1, t)) traco(B, naTela(a1, pe), 0.64);
    }
  }
  if (guarda) pintor.guardar();
}

// ---- escada: degraus que sobem para onde ela aponta. g 0 norte, 1 oeste, 2 sul, 3 leste
const RUMO = [[0, -1], [-1, 0], [0, 1], [1, 0]];
const DEGRAUS = 6;
// o pedaço da escada de `a` a `b` (0 é o pé, 1 é o alto), com `f` de folga dos lados: { x0, z0, x1, z1 }
function trecho(p, a, b, f) {
  const { w, h } = medidas(p);
  const [dx, dz] = RUMO[(p.g ?? 0) & 3];
  const corre = (n, d, k) => n + (d > 0 ? k : 1 - k) * 2;
  if (dx) {
    const [q, r] = [corre(p.x, dx, a), corre(p.x, dx, b)].sort((m, n) => m - n);
    return { x0: q, x1: r, z0: p.z + f, z1: p.z + h - f };
  }
  const [q, r] = [corre(p.z, dz, a), corre(p.z, dz, b)].sort((m, n) => m - n);
  return { x0: p.x + f, x1: p.x + w - f, z0: q, z1: r };
}
function escada(pintor, p, op) {
  const { w, h } = medidas(p);
  const faces = [0, 1, 2, 3].map((k) => ({ k, de: 0 }));
  const lista = Array.from({ length: DEGRAUS }, (_, k) => ({
    ...trecho(p, k / DEGRAUS + (k ? 0 : 0.03), (k + 1) / DEGRAUS - (k < DEGRAUS - 1 ? 0 : 0.03), 0.1), alto: (ALTO * (k + 1)) / (DEGRAUS + 0.4), faces,
  }));
  montarCaixas(pintor, lista, { x: p.x + w / 2, z: p.z + h / 2, cheio: 0.9, folha: 'casa.parede.madeira', quina: () => 0, corre: (c, ux) => ux === (w > h ? 0 : 1) }, op);
}
// o corrimão em volta da boca da escada, no andar de cima, dos três lados por onde não se passa
export function desenharVao(pintor, p) {
  const { w, h } = medidas(p);
  const [mx, mz] = [p.x + w / 2, p.z + h / 2];
  const [dx, dz] = RUMO[(p.g ?? 0) & 3];
  const e = 0.05;
  // onde já há parede ela faz as vezes do corrimão
  const lados = DIRS.filter(([a, b]) => a !== dx || b !== dz).flatMap(([a, b]) => {
    const deLado = a * dx + b * dz === 0;
    const g = a ? 1 : 0;
    const linha = a ? (a > 0 ? p.x + w : p.x) : b > 0 ? p.z + h : p.z;
    return Array.from({ length: a ? h : w }, (_, i) => i)
      // a metade do alto fica aberta: por ali se sai também pelos lados
      .filter((i) => !deLado || (dx + dz > 0 ? i === 0 : i === 1))
      .filter((i) => !pintor.J.terreno.beiras.has(a ? chaveBeira(linha, p.z + i, g) : chaveBeira(p.x + i, linha, g)))
      .map((i) => (a ? { x0: linha - e, x1: linha + e, z0: p.z + i, z1: p.z + i + 1 } : { x0: p.x + i, x1: p.x + i + 1, z0: linha - e, z1: linha + e }));
  });
  const faces = [0, 1, 2, 3].map((k) => ({ k, de: 0 }));
  montarCaixas(pintor, lados.map((c) => ({ ...c, alto: 0.55, faces })), { x: mx, z: mz, cheio: 0.55, folha: 'casa.parede.madeira', quina: () => 0, corre: (c, ux) => (c.x1 - c.x0 > c.z1 - c.z0 ? ux === 1 : ux === 0) }, { sombra: 0 });
}

// A cama tem dois quadrados e entra na ordem do que está mais longe da câmera: a parede encostada nela, na frente, a cobre
export function chaveDaCama(pintor, p) {
  const { w, h } = medidas(p);
  return Math.min(pintor.chave(p.x + 0.5, p.z + 0.5), pintor.chave(p.x + w - 0.5, p.z + h - 0.5));
}
// ---- cama: um estrado baixo com a colcha por cima
function cama(pintor, p, op) {
  const J = pintor.J;
  const { w, h } = medidas(p);
  const f = 0.08;
  const caixa = { x0: p.x + f, z0: p.z + f, x1: p.x + w - f, z1: p.z + h - f, alto: LEITO, faces: [0, 1, 2, 3].map((k) => ({ k, de: 0 })) };
  const [mx, mz] = [p.x + w / 2, p.z + h / 2];
  const chave = chaveDaCama(pintor, p);
  montarCaixas(pintor, [caixa], { x: mx, z: mz, cheio: LEITO, folha: 'casa.parede.madeira', quina: () => 0, corre: (c, ux) => ux === (w > h ? 1 : 0) }, { ...op, chave });
  const av = op.av ?? J.avesso(mx, mz);
  const r = J.atlas.pega('casa.colcha', av);
  if (!r) return;
  const { R, F, seno } = J.camera;
  // o travesseiro fica do lado para onde a peça aponta: g 0 norte, 1 oeste, 2 sul, 3 leste
  const [ux, uz] = [[0, -1], [-1, 0], [0, 1], [1, 0]][(p.g ?? 0) & 3];
  const tela = (a, b) => {
    const [dx, dz] = [-uz * a + ux * b, ux * a + uz * b]; // `a` para o lado, `b` para a cabeceira
    return [dx * R.x + dz * R.z, (dx * F.x + dz * F.z) * seno + LEITO + 0.02];
  };
  const [A, B, D] = [tela(-0.4, 0.9), tela(0.4, 0.9), tela(-0.4, -0.9)];
  pintor.recorte(
    chave + 0.001, av, r, mx, 0, mz, [B[0] - A[0], B[1] - A[1]], [D[0] - A[0], D[1] - A[1]], A, op.tint ?? BRANCO, op.add ?? NADA, 0, 0, op.flags ?? 0
  );
}

export function desenharCasa(pintor, p, op = {}) {
  (PECAS[p.tipo].teto ? telhado : p.tipo === 'cama' ? cama : p.tipo === 'escada' ? escada : parede)(pintor, p, op);
}
