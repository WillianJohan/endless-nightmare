// Os Pontinhos na tela. Chega uma rota com hora de sair e de chegar, e daqui sai o resto: onde está, o jeito de andar de cada um, o que
// carrega na cabeça e o balão do que falta. Só os doze mais perto da câmera mexem as pernas; os outros deslizam quietos.
import { PONTINHO, PONTINHOS } from '../../nucleo/dados/pontinhos.js';
import { dentroDoCesto, lugarDoPontinho } from '../../nucleo/pontinhos/publico.js';
import { noCaminho } from '../../nucleo/pontinhos/rota.js';
import { chaoDe } from './andares.js';
import { tem } from './arte/registro.js';
import { F } from './particulas.js';
import { EMITE } from './pintor.js';

const VAGAS = [[-0.24, 0], [0, 0.03], [0.24, 0], [-0.13, -0.09], [0.13, -0.09], [0, -0.12]]; // onde cada um senta no cestinho
const nomeDoItem = (i) => (tem(`i_${i}`) ? `i_${i}` : 'i_embrulho');

// cada um anda do seu jeito. `f`: { x, z, y, esc, flip, t (o relógio dele), anda, quieto, treme }
const JEITOS = {
  // rola por dentro, quica de leve e deixa um fio atrás
  novelo(p, f) {
    const pula = f.anda ? Math.abs(Math.sin(f.t * 9)) * 0.07 : 0.015 * Math.sin(f.t * 2.4);
    const amassa = f.anda ? 1 - pula * 0.9 : 1 + 0.03 * Math.sin(f.t * 2.4);
    const y = f.y + (0.36 + pula) * f.esc;
    for (const s of [-1, 1]) {
      const passo = f.anda ? Math.sin(f.t * 9 + (s > 0 ? Math.PI : 0)) : 0;
      p.sprite('pt_novelo.pe', f.x + s * 0.13 * f.esc, f.z, { esc: f.esc, y: f.y + Math.max(0, passo) * 0.08, sombra: 0 });
    }
    p.sprite('pt_novelo.bola', f.x, f.z, { esc: f.esc, y, rot: f.anda ? -f.t * 6 * (f.flip ? -1 : 1) : 0.12 * Math.sin(f.t * 0.7), ey: amassa, sombra: f.sombra, extra: 0.001, mira: f.mira });
    p.sprite('pt_novelo.rosto', f.x + (f.anda ? (f.flip ? -0.05 : 0.05) : 0) * f.esc, f.z, { esc: f.esc, y, ey: f.pisca, extra: 0.002 });
    p.sprite('pt_novelo.laco', f.x - 0.02, f.z, { esc: f.esc, y: y + 0.31 * f.esc, rot: 0.1 * Math.sin(f.t * 5), extra: 0.003 });
    return 0.78;
  },
  // dá pulinhos de vela, esticando no alto, com a chama ficando para trás
  pavio(p, f) {
    const q = f.anda ? Math.abs(Math.sin(f.t * 7)) : 0;
    const y = f.y + q * 0.2 * f.esc;
    const rot = f.anda ? 0.1 * Math.sin(f.t * 7) : 0.03 * Math.sin(f.t * 1.8);
    const ey = f.anda ? 0.92 + q * 0.14 : 1 + 0.02 * Math.sin(f.t * 2);
    p.sprite('pt_pavio', f.x, f.z, { esc: f.esc, flip: f.flip, y, rot, ey, sombra: f.sombra, mira: f.mira });
    const arde = f.triste ? 0.45 : 0.9 + 0.14 * Math.sin(f.t * 13) + 0.08 * Math.sin(f.t * 21);
    const tomba = (f.anda ? (f.flip ? -0.35 : 0.35) : 0) + 0.12 * Math.sin(f.t * 6);
    p.sprite('pt_chama', f.x - Math.sin(rot) * 0.8 * f.esc, f.z, { esc: f.esc * arde, y: y + 0.86 * f.esc * ey, rot: tomba, extra: 0.002, flags: EMITE });
    return 1.16;
  },
  // caminha com as lâminas, abrindo e fechando, na pontinha dos pés
  tesourinha(p, f) {
    const abre = f.anda ? 0.2 + 0.26 * Math.abs(Math.sin(f.t * 6)) : 0.24 + 0.02 * Math.sin(f.t * 2);
    const y = f.y + (0.5 * Math.cos(abre) + (f.anda ? 0.04 * Math.abs(Math.cos(f.t * 6)) : 0)) * f.esc;
    p.sprite('pt_tesourinha.lamina', f.x, f.z, { esc: f.esc, y, rot: abre, sombra: f.sombra, mira: f.mira });
    p.sprite('pt_tesourinha.lamina', f.x, f.z, { esc: f.esc, flip: true, y, rot: -abre, extra: 0.001, mira: f.mira });
    p.sprite('pt_tesourinha.rosto', f.x, f.z, { esc: f.esc, y: y + 0.04 * f.esc, ey: f.pisca, rot: f.anda ? 0.08 * Math.sin(f.t * 6) : 0, extra: 0.002 });
    return 1.12;
  },
  // anda aos trancos, batendo a boca no chão como quem bate palma
  dedal(p, f) {
    const bate = f.anda ? Math.abs(Math.sin(f.t * 8)) : Math.max(0, Math.sin(f.t * 3)) ** 6;
    const y = f.y + bate * 0.1 * f.esc;
    p.sprite('pt_dedal', f.x, f.z, { esc: f.esc, flip: f.flip, y, rot: f.anda ? 0.12 * Math.sin(f.t * 8) : 0, ey: 0.94 + bate * 0.1, sombra: f.sombra, mira: f.mira });
    return 0.82;
  },
  // vai na ponta, em pontos de costura: mergulha e sobe
  agulheta(p, f) {
    const ponto = f.anda ? Math.abs(Math.sin(f.t * 6)) : 0.1 + 0.06 * Math.sin(f.t * 2.2);
    p.sprite('pt_agulheta', f.x, f.z, { esc: f.esc, flip: f.flip, y: f.y + ponto * 0.22 * f.esc, rot: f.anda ? 0.24 * Math.cos(f.t * 6) : 0.05 * Math.sin(f.t * 1.6), sombra: f.sombra, mira: f.mira });
    return 1.4;
  },
};
const jeitoDe = (tipo) => JEITOS[tipo] ?? JEITOS.novelo;

export class Pontinhos {
  constructor() {
    this.limpar();
  }
  limpar() {
    this.lista = [];
    this.surgiu = new Map(); // quem acabou de aparecer, para crescer devagar
  }
  passo(vista, dt, camera) {
    this.tempo = vista.tempo;
    this.dt = dt;
    const { x, z } = camera.alvo;
    const visto = this.surgiu;
    this.surgiu = new Map();
    this.lista = (vista.pontinhos ?? []).map((o) => {
      const dentro = dentroDoCesto(o, vista.tempo);
      const q = dentro ? null : lugarDoPontinho(o, vista.tempo);
      this.surgiu.set(o.id, Math.min(1, (visto.get(o.id) ?? 0) + dt * 3));
      const [cx, cz] = dentro ? o.casa : [q.x, q.z];
      return { o, dentro, q, longe: Math.hypot(cx - x, chaoDe(cz) - z) };
    });
    this.lista.sort((a, b) => a.longe - b.longe);
    let n = 0;
    for (const e of this.lista) if (!e.dentro) e.vivo = n++ < PONTINHO.animados;
  }
  luzes() {
    return this.lista
      .filter(({ o, dentro, vivo }) => o.tipo === 'pavio' && !dentro && vivo)
      .map(({ q }) => ({ x: q.x, z: q.z, h: 0.9, r: 2.4, cor: [1, 0.62, 0.28], i: 0.7, halo: true }));
  }
  desenhar(pintor, part, alvo) {
    const { J } = pintor;
    for (const { o, dentro, q, vivo } of this.lista) {
      const semente = [...o.id].reduce((s, l) => s + l.charCodeAt(0), 0) * 1.7;
      const t = J.t + semente;
      if (dentro) {
        const [cx, cz, k = 0] = o.casa;
        const [dx, dz] = VAGAS[k % VAGAS.length];
        const [x, z] = [cx + 0.5 + dx, cz + 0.68 + dz];
        if (!pintor.visivel(x, z)) continue;
        const y = 0.5 - dz * 0.9;
        let alto = 0.34;
        if (o.desc) pintor.sprite(`pt_solto.${o.tipo}`, x, z, { esc: 0.8, y, sombra: 0 });
        else {
          alto = jeitoDe(o.tipo)(pintor, { x, z, y: y - 0.16, esc: 0.62, flip: false, t: t * 0.6, anda: false, pisca: o.quer ? 1 : 0.35, triste: !!o.quer, sombra: 0 }) * 0.62;
        }
        if (o.desc || o.quer) this.#balao(pintor, o, x, z, y + alto, t);
        continue;
      }
      if (!pintor.visivel(q.x, q.z)) continue;
      const treme = o.quer === 'medo' ? 0.03 * Math.sin(J.t * 40) : 0;
      const x = q.x + treme;
      const anda = q.anda && vivo;
      const esc = 0.4 + 0.6 * this.surgiu.get(o.id);
      const flip = Math.cos(q.a) * J.camera.R.x + Math.sin(q.a) * J.camera.R.z < 0;
      const pisca = (t % 3.7) < 0.13 ? 0.15 : 1;
      pintor.contato(x, q.z, 0.62 * esc, 0.7);
      const mira = alvo?.k === 'pontinho' && alvo.id === o.id;
      const alto = jeitoDe(o.tipo)(pintor, { x, z: q.z, y: 0, esc, flip, t, anda, pisca, triste: !!o.quer, sombra: vivo ? 1 : 0, mira });
      this.#carga(pintor, o, x, q.z, alto * esc, anda ? 0.04 * Math.abs(Math.sin(t * 8)) : 0);
      if (o.quer) this.#balao(pintor, o, x, q.z, alto * esc + (o.carga ? 0.42 : 0.04), t);
      // o fio que o Novelo vai soltando, só no pedacinho de trás
      if (anda && o.tipo === 'novelo') {
        const dura = o.e - o.s;
        for (let k = 1; k <= 3; k++) {
          const f = (this.tempo - k * 0.16 - o.s) / dura;
          if (f <= 0) break;
          const b = noCaminho(o.r, f);
          pintor.sprite('pt_fio', b.x, b.z, { chato: true, esc: 0.9, rot: k * 1.3, tint: [1, 1, 1, 1 - k * 0.25] });
        }
      }
      if (o.solto && vivo && Math.random() < this.dt * 1.6)
        part.criar({ forma: F.estrela, x: x + Math.random() * 0.8 - 0.4, y: 0.3 + Math.random() * 0.7, z: q.z, vy: 0.5, tam: 0.13, cresce: -0.1, vida: 0.9, cor: [1, 0.88, 0.5], add: 1 });
    }
  }
  // na cabeça, até dois tipos de coisa, balançando com o passo
  #carga(pintor, o, x, z, alto, balanco) {
    (o.carga ?? []).slice(0, 2).forEach(([i, n], k, l) => {
      const lado = (k - (l.length - 1) / 2) * 0.26;
      pintor.sprite(nomeDoItem(i), x + lado, z, { esc: n > 4 ? 0.56 : 0.46, y: alto + balanco + k * 0.02, rot: balanco * (k ? -2 : 2), extra: 0.004 + k * 0.001 });
    });
  }
  #balao(pintor, o, x, z, alto, t) {
    const y = alto + 0.05 + 0.03 * Math.sin(t * 2.6);
    pintor.sprite('pt_balao', x, z, { esc: 0.8, y, extra: 0.01, flags: EMITE });
    const falta = o.desc ? Object.keys(PONTINHO.refaz)[0] : o.quer === 'fome' ? PONTINHOS[o.tipo].come : null;
    if (falta) pintor.sprite(nomeDoItem(falta), x, z, { esc: 0.4, y: y + 0.15, extra: 0.011, flags: EMITE });
    else pintor.sprite(`pt_sinal.${o.quer === 'perdeu' ? 'caminho' : o.quer}`, x, z, { esc: 0.8, y, extra: 0.011, flags: EMITE });
  }
}

const faiscas = (c, e, n, cor, forma = F.estrela) =>
  c.part.varias(n, () => {
    const a = Math.random() * 6.283;
    const v = 0.4 + Math.random() * 1.6;
    return { forma, x: e.x, y: 0.4, z: e.z, vx: Math.cos(a) * v, vz: Math.sin(a) * v, vy: 1 + Math.random() * 1.8, g: 3.4, atrito: 1.4, tam: 0.13 + Math.random() * 0.13, giro: Math.random() * 8 - 4, vida: 0.8 + Math.random() * 0.5, cor, add: forma === F.estrela ? 1 : 0, entra: 0 };
  });
export const REACOES_DE_PONTINHO = {
  pontinhoConsertou: (c, e) => faiscas(c, e, 6, [0.85, 0.7, 1]),
  pontinhoSurgiu: (c, e) => faiscas(c, e, 12, [1, 0.88, 0.5]),
  pontinhoSumiu: (c, e) => faiscas(c, e, 8, [0.97, 0.93, 0.86], F.algodao),
  conquistou: (c, e) => (faiscas(c, e, 22, [1, 0.82, 0.45]), faiscas(c, e, 10, [1, 0.62, 0.72], F.retalho)),
  costurou: (c, e) => faiscas(c, e, 16, [0.6, 1, 0.86]),
  descosturou: (c, e) => (faiscas(c, e, 14, [0.97, 0.93, 0.86], F.algodao), faiscas(c, e, 8, [1, 0.27, 0.38], F.retalho)),
};
