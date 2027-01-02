// Põe recortes, sombras e bonecos por peça nos lotes de um quadro. Recebe posições do mundo e desconta a origem.
import { PX } from './arte/atlas.js';
import { uni } from './luz.js';
import { OCULTA, EMITE, DEITADO, MOLHADO, CHAMA } from './lotes.js';
import { Tampas } from './tampa.js';
import { desenho, tem } from './arte/registro.js';
import { forma, K } from './arte/traco.js';
import { ANDAR } from '../../nucleo/andares.js';
import { ALTO, alturaEm, andarDe, chaoDe } from './andares.js';

export { OCULTA, EMITE, DEITADO, MOLHADO };
export const BRANCO = [1, 1, 1, 1];
export const NADA = [0, 0, 0, 0];
const ESCURO = [0, 0, 0, 1];
const TINTA = [0.082, 0.059, 0.114, 1];
export const CONTORNO_MIRA = [1, 0.9, 0.55, 1];
const v = new Float32Array(28);
const s = new Float32Array(20);
const TUDO = { u: 0, v: 0, du: 1, dv: 1 }; // a chama não usa o atlas: recebe o retângulo inteiro
const VAZIO = Object.freeze({});
const CHATO = -1e7; // o que é deitado no chão vem antes de tudo
// cada andar vem depois do de baixo. O piso dele, depois das paredes que o seguram e antes do que está em cima
const POR_ANDAR = 1.05;
const PISO = 0.51;

// a mancha redonda da sombra de contato
if (!tem('sombra_contato')) {
  desenho(
    'sombra_contato',
    (g) => forma(g, Array.from({ length: 8 }, (_, i) => [Math.cos((i / 8) * 6.283) * 40, Math.sin((i / 8) * 6.283) * 16]), K),
    { contorno: 0 }
  );
}

// o aro de água em volta de quem nada, com um bloco de largura
if (!tem('anel_agua')) {
  desenho(
    'anel_agua',
    (g) => {
      for (const [k, w, a] of [[1, 3.4, 0.95], [0.78, 2, 0.5]]) {
        g.beginPath();
        g.ellipse(0, 0, 32 * k, 24 * k, 0, 0.25 * k, 5.9);
        g.strokeStyle = `rgba(214,240,238,${a})`;
        g.lineWidth = w;
        g.lineCap = 'round';
        g.stroke();
      }
    },
    { contorno: 0 }
  );
}

// o anel em volta do que está na mira, nos andares de cima: lá o piso é recorte, e o de efeitos.js ficaria por baixo dele
if (!tem('anel_mira')) {
  desenho(
    'anel_mira',
    (g) => {
      g.strokeStyle = '#ffe08a';
      g.lineWidth = 4;
      for (let k = 0; k < 8; k++) {
        g.beginPath();
        g.arc(0, 0, 29, k * 0.7854, k * 0.7854 + 0.45);
        g.stroke();
      }
    },
    { contorno: 0 }
  );
}

export class Pintor {
  constructor(J) {
    this.J = J;
    this.luzesSombra = [];
    this.tampas = new Tampas();
    this.guardados = new WeakMap(); // peça -> os recortes dela no último quadro em que foi montada
    this.geral = 0; // muda quando nada do que está guardado serve mais
    this.firme = false;
    this.fazendo = null;
  }
  // Parede e telhado são muitos recortes e quase nunca mudam: ficam guardados prontos enquanto a câmera não gira e nada se constrói
  quadro() {
    const { camera: c, origem: o, atlas, terreno } = this.J;
    const chave = `${c.angulo}|${c.seno}|${o.x}|${o.z}|${atlas.versao}|${terreno?.obras}`;
    this.firme = chave === this.chaveGeral && terreno === this.deQuem;
    if (this.firme) return;
    this.chaveGeral = chave;
    this.deQuem = terreno;
    this.geral++;
  }
  guardado(dono) {
    const g = this.guardados.get(dono);
    return g?.geral === this.geral ? g : null;
  }
  // põe o que estava guardado e diz se serviu; senão, o que vier até `guardar` fica para a próxima. `a` a `d`: o que muda sozinho
  repor(dono, a, b = 0, c = 0, d = 0, mais = null) {
    const g = this.guardado(dono);
    const { lote, sombras } = this.J;
    if (g && g.a === a && g.b === b && g.c === c && g.d === d) {
      lote.repor(g.recortes);
      sombras.repor(g.sombras);
      if (g.acende) this.J.acende = true;
      return true;
    }
    // com a câmera girando nada dura até o próximo quadro
    this.fazendo = this.firme ? { dono, geral: this.geral, a, b, c, d, mais, de: lote.n, sombra: sombras.n } : null;
    return false;
  }
  guardar() {
    const g = this.fazendo;
    if (!g) return;
    this.fazendo = null;
    g.recortes = this.J.lote.copiar(g.de);
    g.sombras = this.J.sombras.copiar(g.sombra);
    g.acende = g.recortes.n > 0 && g.recortes.dados[22] > 0;
    this.guardados.set(g.dono, g);
  }
  // alguma luz de fogo faz esta peça ter sombra que se mexe?
  sombraViva(x, z) {
    for (const l of this.luzesSombra) if (Math.hypot(x - l.x, z - l.z) < l.r * 0.9 + 1) return true;
    return false;
  }
  chave(x, z, extra = 0) {
    const F = this.J.camera.F;
    const n = andarDe(z);
    return -((x - this.J.origem.x) * F.x + (z - n * ANDAR - this.J.origem.z) * F.z) + extra + n * POR_ANDAR;
  }
  // a altura do andar no mundo da câmera, onde o que sobe encolhe com a inclinação
  piso(n) {
    return (n * ALTO) / this.J.camera.Up.y;
  }
  // dentro da tela, com folga para o que é alto
  visivel(x, z, folga = 3) {
    const c = this.J.camera;
    const n = andarDe(z);
    const ax = x - c.alvo.x;
    const az = z - n * ANDAR - c.alvo.z;
    const lado = ax * c.R.x + az * c.R.z;
    const frente = ax * c.F.x + az * c.F.z + (n * ALTO - c.alvo.sobe) / c.seno;
    return Math.abs(lado) < c.meiaL + folga && frente > -c.meiaA / c.seno - 5.5 && frente < c.meiaA / c.seno + 2.5;
  }
  // um recorte: U, V e O são os eixos e o canto, em blocos, no plano da tela; `some`: quanto já sumiu por tampar quem joga
  recorte(chave, av, r, x, y, z, U, V, O, tint, add, vento, dobra, flags, some = 0) {
    const n = andarDe(z);
    const resta = n ? 1 - this.J.andares.some(x, z) : 1;
    if (resta <= 0) return;
    if (av || (flags & (EMITE | CHAMA) && add !== CONTORNO_MIRA)) this.J.acende = true;
    v[0] = x - this.J.origem.x;
    v[1] = y + (n && this.piso(n));
    v[2] = z - n * ANDAR - this.J.origem.z;
    v[3] = some;
    v[4] = U[0];
    v[5] = U[1];
    v[6] = V[0];
    v[7] = V[1];
    v[8] = O[0];
    v[9] = O[1];
    v[10] = r.u;
    v[11] = r.v;
    v[12] = r.du;
    v[13] = r.dv;
    for (let i = 0; i < 4; i++) {
      v[14 + i] = tint[i];
      v[18 + i] = add[i];
    }
    v[17] *= resta;
    v[22] = av;
    v[23] = vento;
    v[24] = dobra;
    v[25] = flags;
    this.J.lote.add(chave, v.subarray(0, this.J.lote.passo));
  }
  // sombra deitada: D é para onde a altura cai, S é a largura; com `eixo`, a largura corre nessa direção do mundo
  sombra(av, r, x, z, D, U, V, O, sol, lampada, eixo = null) {
    const andar = andarDe(z);
    if (andar) {
      // de cima só a parede faz sombra no chão, lá onde ela cai
      if (!eixo || lampada) return;
      x += D[0] * andar * ALTO;
      z += D[1] * andar * ALTO - andar * ANDAR;
    }
    const R = this.J.camera.R;
    let sx = eixo ? eixo[0] : R.x;
    let sz = eixo ? eixo[1] : R.z;
    const n = Math.hypot(D[0], D[1]) || 1;
    const ux = D[0] / n;
    const uz = D[1] / n;
    if (!eixo && Math.abs(ux * R.x + uz * R.z) > 0.6) {
      let px = -uz;
      let pz = ux;
      if (px * R.x + pz * R.z < 0) {
        px = -px;
        pz = -pz;
      }
      sx = sx * 0.35 + px * 0.65;
      sz = sz * 0.35 + pz * 0.65;
      const m = Math.hypot(sx, sz) || 1;
      sx /= m;
      sz /= m;
    }
    s[0] = x - this.J.origem.x;
    s[1] = 0;
    s[2] = z - this.J.origem.z;
    s[3] = sx;
    s[4] = sz;
    s[5] = D[0];
    s[6] = D[1];
    s[7] = U[0];
    s[8] = U[1];
    s[9] = V[0];
    s[10] = V[1];
    s[11] = O[0];
    s[12] = O[1];
    s[13] = r.u;
    s[14] = r.v;
    s[15] = r.du;
    s[16] = r.dv;
    s[17] = av;
    s[18] = sol;
    s[19] = lampada;
    this.J.sombras.add(0, s);
  }
  // a água abrindo em volta de quem nada: um aro que respira, e outro que se afasta quando a pessoa anda
  anel(x, z, larg, vel = 0) {
    const { t } = this.J;
    const claro = this.J.avesso(x, z) ? 0.4 : 1;
    const poe = (l, k, extra) => {
      const a = k * claro;
      this.sprite('anel_agua', x, z, { chato: true, esc: l, extra, tint: [a, a, a, a], flags: EMITE });
    };
    poe(larg * (1.25 + 0.06 * Math.sin(t * 3 + x * 2)), 0.7, 9);
    const q = (t * 0.9 + x * 0.37) % 1;
    poe(larg * (1.3 + q * (0.8 + Math.min(1, vel / 3) * 0.6)), 0.5 * (1 - q), 8);
  }
  contato(x, z, larg, forca) {
    const r = this.J.atlas.pega('sombra_contato', 0);
    if (!r) return;
    if (andarDe(z)) {
      this.#deitado(r, 0, x, z, [larg, 0], [0, -larg * 0.4], [-larg / 2, larg * 0.2], [0, 0, 0, 0.4 * forca], NADA, 0, 5);
      return;
    }
    const c = this.J.camera;
    s[0] = x - this.J.origem.x;
    s[1] = 0;
    s[2] = z - this.J.origem.z;
    s[3] = c.R.x;
    s[4] = c.R.z;
    s[5] = -c.F.x;
    s[6] = -c.F.z;
    s[7] = larg;
    s[8] = 0;
    s[9] = 0;
    s[10] = -larg * 0.5;
    s[11] = -larg / 2;
    s[12] = larg * 0.25;
    s[13] = r.u;
    s[14] = r.v;
    s[15] = r.du;
    s[16] = r.dv;
    s[17] = 0;
    s[18] = forca;
    s[19] = 0;
    this.J.sombras.add(0, s);
  }
  todasSombras(av, r, x, z, U, V, O, forca, alcance = 1, eixo = null) {
    // sol de dia, lua fraca no avesso
    this.sombra(av, r, x, z, [-0.72 * alcance, -0.5 * alcance], U, V, O, (av ? 0.5 : 0.92) * forca, 0, eixo);
    for (const l of this.luzesSombra) {
      const dx = x - l.x;
      const dz = z - l.z;
      const d = Math.hypot(dx, dz);
      if (d > l.r * 0.9 || d < 0.25) continue;
      const q = 1 - d / (l.r * 0.9);
      const compr = 0.55 + (1.25 * d) / l.r;
      this.sombra(
        av,
        r,
        x,
        z,
        [(dx / d) * compr, (dz / d) * compr],
        U,
        V,
        O,
        0,
        Math.min(1, q * 1.7) * forca * (av ? 1 : 0.6) * Math.min(1, l.i),
        eixo
      );
    }
  }
  // um desenho parado (ou quase): esc multiplica o tamanho de desenho; y sobe o pé
  sprite(nome, x, z, op = VAZIO) {
    const J = this.J;
    const av = op.av ?? J.avesso(x, z);
    const r = J.atlas.pega(nome, av);
    if (!r) return null;
    const {
      esc = 1,
      flip = false,
      y = 0,
      rot = 0,
      tint = BRANCO,
      add = NADA,
      vento = 0,
      dobra = 0,
      sombra = 0,
      chato = false,
      extra = 0
    } = op;
    let e = esc * J.salto(x, z);
    const sx = (flip ? -e : e) * (op.ex ?? 1);
    e *= op.ey ?? 1;
    let U = [(r.w * sx) / PX, 0];
    let V = [0, (-r.h * e) / PX];
    let O = [(-r.ax * sx) / PX, (r.ay * e) / PX];
    if (rot) {
      // gira em volta do pé do desenho
      const c = Math.cos(rot);
      const sn = Math.sin(rot);
      const g = (p) => [p[0] * c - p[1] * sn, p[0] * sn + p[1] * c];
      U = g(U);
      V = g(V);
      O = g(O);
    }
    let flags = op.flags ?? 0;
    if (chato) flags |= DEITADO;
    if (chato && andarDe(z) && !rot) {
      this.#deitado(r, av, x, z, U, V, O, tint, add, flags, extra, y);
      return r;
    }
    const chave = this.chave(x, z, chato ? CHATO + extra : extra);
    let some = 0;
    if (flags & OCULTA && !chato) {
      const caixa = { esq: Math.min(O[0], O[0] + U[0]), dir: Math.max(O[0], O[0] + U[0]), topo: O[1] + y };
      const sobe = this.quem ? andarDe(z) - andarDe(this.quem.z) : 0;
      caixa.topo += sobe * ALTO;
      some = this.tampas.quanto(caixa, x, z, J.camera, sobe ? { x: this.quem.x, z: this.quem.z + sobe * ANDAR } : this.quem, J.t);
    }
    if (op.mira) {
      // contorno claro em volta do que está na mira: a própria figura, deslocada e chapada
      const d = 0.045;
      for (const [ox, oy] of [[d, 0], [-d, 0], [0, d], [0, -d]]) this.recorte(
        chave - 0.001, av, r, x, y, z, U, V, [O[0] + ox, O[1] + oy], tint, CONTORNO_MIRA, vento, dobra, flags | EMITE, some
      );
    }
    this.recorte(chave, av, r, x, y, z, U, V, O, tint, add, vento, dobra, flags, some);
    if (sombra && !chato) {
      this.todasSombras(av, r, x, z, U, V, O, sombra, op.planta ? 0.75 : 1);
      this.contato(x, z, Math.min(3, ((r.w * esc) / PX) * 0.9), op.planta ? 0.55 : 0.85);
    }
    return r;
  }
  // O que é deitado num andar de cima, cortado nos quadrados do piso: cada pedaço entra na ordem do seu, e o que está de pé em
  // cima dele continua aparecendo
  #deitado(r, av, x, z, U, V, O, tint, add, flags, extra, y = 0) {
    const n = andarDe(z);
    const F = this.J.camera.F;
    const c = z - n * ANDAR;
    const [xa, za] = [x + O[0], c - O[1] * 1.25];
    const [lx, lz] = [U[0], -V[1] * 1.25]; // para onde o desenho corre no mundo
    const cortes = (a, l) => {
      const [de, ate] = l > 0 ? [a, a + l] : [a + l, a];
      const q = [de];
      for (let k = Math.floor(de) + 1; k < ate; k++) q.push(k);
      return [...q, ate];
    };
    const [cx, cz] = [cortes(xa, lx), cortes(za, lz)];
    const nivel = (n - 1) * POR_ANDAR + PISO + (extra < -1000 ? 0 : 0.02 + Math.min(extra, 10) * 0.001);
    for (let i = 1; i < cx.length; i++)
      for (let j = 1; j < cz.length; j++) {
        const [x0, x1, z0, z1] = [cx[i - 1], cx[i], cz[j - 1], cz[j]];
        if (x1 - x0 < 1e-4 || z1 - z0 < 1e-4) continue;
        const [q, k] = [(x0 - xa) / lx, (z0 - za) / lz];
        const [dq, dk] = [(x1 - x0) / lx, (z1 - z0) / lz];
        const rec = { u: r.u + q * r.du, v: r.v + k * r.dv, du: dq * r.du, dv: dk * r.dv };
        const chave = -((Math.floor((x0 + x1) / 2) + 0.5 - this.J.origem.x) * F.x + (Math.floor((z0 + z1) / 2) + 0.5 - this.J.origem.z) * F.z) + nivel;
        this.recorte(chave, av, rec, x0, y, z0 + n * ANDAR, [x1 - x0, 0], [0, -(z1 - z0) / 1.25], [0, 0], tint, add, 0, 0, flags | DEITADO);
      }
  }
  // a chama viva: o pé em (x, y, z), com `larg` e `alto` em blocos
  chama(x, y, z, larg, alto, semente, forca, extra = 0) {
    const k = this.J.salto(x, z);
    this.recorte(
      this.chave(x, z, extra), 0, TUDO, x, y, z, [larg * k, 0], [0, alto * k], [(-larg / 2) * k, 0], [semente % 50, forca, 0, 1], NADA, 0, 0, CHAMA
    );
  }
  // boneco ou bicho por peças: contorno de todas primeiro, miolo depois. Peça: { nome, m: matriz, inteira }
  figura(pose, x, y, z, espelho, av, { tint = BRANCO, add = NADA, sombra = 1, flags = 0, escala = 1, extra = 0, mira = false } = VAZIO) {
    const atlas = this.J.atlas;
    const chave = this.chave(x, z, extra);
    const esc = escala * this.J.salto(x, z);
    const poe = (p, contorno, somb, desloca = null, cor = CONTORNO_MIRA) => {
      const r = (contorno && !p.inteira ? atlas.pega(p.c ?? `${p.nome}:c`, av) : null) ?? atlas.pega(p.nome, av);
      if (!r) return;
      const [a, b, c, d, tx, ty] = p.m;
      const e = r.e;
      const k = esc / PX;
      const m = espelho * k;
      const U = [a * r.w * m, -b * r.w * k];
      const V = [c * r.h * m, -d * r.h * k];
      const O = [(-a * r.ax - c * r.ay + e * tx) * m, -(-b * r.ax - d * r.ay + e * ty) * k];
      if (desloca) {
        this.recorte(chave - 0.001, av, r, x, y, z, U, V, [O[0] + desloca[0], O[1] + desloca[1]], tint, cor, 0, 0, flags | EMITE);
        return;
      }
      const tinta = contorno && !p.inteira;
      // o contorno das peças de trás sai todo na cor da linha
      this.recorte(
        chave,
        av,
        r,
        x,
        y,
        z,
        U,
        V,
        O,
        tinta ? [ESCURO[0], ESCURO[1], ESCURO[2], tint[3]] : tint,
        tinta ? [TINTA[0], TINTA[1], TINTA[2], 1] : add,
        0,
        0,
        flags
      );
      if (somb) this.todasSombras(av, r, x, z, U, V, O, sombra);
    };
    if (mira) for (const d of [[0.05, 0], [-0.05, 0], [0, 0.05], [0, -0.05]]) for (const p of pose.silhueta) poe(p, true, false, d);
    for (const p of pose.silhueta) poe(p, true, sombra > 0);
    for (const p of pose.cheio) {
      // a arma encantada tem um contorno aceso, que pulsa
      if (p.aura) {
        const k = 0.05 + 0.02 * Math.sin(this.J.t * 5);
        for (const d of [[k, 0], [-k, 0], [0, k], [0, -k]]) poe(p, false, false, d, [...p.aura, 1]);
      }
      poe(p, false, false);
    }
  }
  // um ponto na tela para o sombreador saber o que tampa quem joga
  foco(x, z, sobe = 0) {
    this.quem = { x, z: z + sobe * ANDAR }; // construindo noutro andar, o que some é o que tampa de lá
    const c = this.J.camera;
    const alto = alturaEm(this.J.terreno, x, z);
    const [nx, ny] = c.naTela(x, chaoDe(z), alto + 0.75);
    const [, pe] = c.naTela(x, chaoDe(z), alto + 0.05);
    const { x: w, y: h } = uni.uRes.value;
    uni.uJog.value.set((nx * 0.5 + 0.5) * w, (ny * 0.5 + 0.5) * h, h * 0.3, (pe * 0.5 + 0.5) * h);
  }
}
