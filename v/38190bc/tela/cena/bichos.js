// Os bichos: posição mostrada, o gesto do momento e a pose por peças, a partir da ficha de cada um.
import { BICHOS } from '../../nucleo/dados/bichos.js';
import { GOLEM } from '../../nucleo/dados/golem.js';
import { ENCANTOS } from '../../nucleo/dados/encantos.js';
import { fichaBicho } from './arte/bichos/registro.js';
import { junta, mover, girar, esticar, emTorno, limita, suave, dispara } from './matriz.js';
import { F } from './particulas.js';
import { desenharEstados, tomDoEstado } from './elementos.js';
import { NADA, BRANCO, MOLHADO } from './pintor.js';

// quanto duram, em segundos, o tombo de quem foi abatido, o tranco de quem apanhou e o estouro de quem virou do avesso
const CAI = 0.46;
export const DOR = 0.34;
export const VIRADA = 0.7;

export class Bichos {
  constructor() {
    this.corpos = new Map();
    // quem saiu da vista há um instante (o aviso de que foi abatido pode chegar depois) e quem está tombando
    this.idos = new Map();
    this.caidos = new Map();
  }
  limpar() {
    this.corpos.clear();
    this.idos.clear();
    this.caidos.clear();
  }
  get(id) {
    return this.corpos.get(id);
  }
  passo(vista, dt, camera, t) {
    for (const b of vista.bichos) {
      if (this.caidos.has(b.id)) continue;
      let c = this.corpos.get(b.id);
      if (!c) {
        c = {
          x: b.x,
          z: b.z,
          fase: Math.abs(b.x * 3 + b.z) % 6,
          vel: 0,
          lado: 1,
          pisca: 0,
          kx: 0,
          kz: 0,
          ox: 0,
          oz: 0,
          preparo: 0,
          bote: 0,
          tonto: 0,
          uivo: 0,
          salto: 0,
          medo: 0,
          nasce: 0,
          dor: 0,
          virada: 0,
          passinho: 0,
          corrida: 0,
          gira: 0,
          gesto: null,
          // nunca negativa: o piscar de olhos conta o tempo a partir dela
          semente: Math.abs(b.x * 1.7 + b.z) % 7
        };
        this.corpos.set(b.id, c);
      }
      c.visto = true;
      const d = Math.hypot(b.x - c.x, b.z - c.z);
      const k = d > 5 ? 1 : 1 - Math.exp(-dt * 14);
      const dx = (b.x - c.x) * k;
      const dz = (b.z - c.z) * k;
      c.x += dx;
      c.z += dz;
      const vel = d > 5 ? 0 : Math.hypot(dx, dz) / Math.max(dt, 0.001);
      c.vel += (vel - c.vel) * Math.min(1, dt * 10);
      // quem pesa dá passada mais lenta
      if (c.vel > 0.15) c.fase += dt * (4 + Math.min(10, c.vel * 3)) * (1 - 0.3 * (fichaBicho(b.roupa ?? b.tipo, !!b.virou).peso ?? 0));
      c.dir = [Math.cos(b.a ?? 0), Math.sin(b.a ?? 0)];
      const lado = c.dir[0] * camera.R.x + c.dir[1] * camera.R.z;
      if (lado > 0.2) c.lado = 1;
      else if (lado < -0.2) c.lado = -1;
      // o empurrão do golpe é só na figura: recua e volta
      c.ox += c.kx * dt;
      c.oz += c.kz * dt;
      const e = Math.exp(-dt * 9);
      c.kx *= e;
      c.kz *= e;
      c.ox *= Math.exp(-dt * 6);
      c.oz *= Math.exp(-dt * 6);
      for (const n of ['pisca', 'bote', 'tonto', 'uivo', 'medo', 'nasce', 'salto', 'dor', 'virada', 'passinho', 'corrida', 'gira']) c[n] = Math.max(0, c[n] - dt);
      // a altura do voo chega aos saltos pela rede: aqui ela desliza. O avesso voa baixo, à altura do golpe
      const alt = b.virou ? 0.45 : (b.alt ?? 0);
      c.alt ??= alt;
      c.desce = !b.virou && !b.garra && alt < c.alt - 0.05 && c.vel > 5;
      c.alt += (alt - c.alt) * Math.min(1, dt * 9);
      c.preparo = b.golpe ? c.preparo + dt : 0;
      c.b = b;
      if (!b.estados?.includes('congelado')) c.t = t; // preso no gelo, nem respira
    }
    for (const [id, c] of this.corpos) {
      if (c.visto) c.visto = false;
      else {
        this.corpos.delete(id);
        c.foi = t;
        this.idos.set(id, c);
      }
    }
    for (const [id, c] of this.idos) if (t - c.foi > 0.5) this.idos.delete(id);
    for (const [id, c] of this.caidos) {
      c.cai -= dt;
      c.t = t;
      c.ox += c.kx * dt;
      c.oz += c.kz * dt;
      c.kx *= Math.exp(-dt * 9);
      c.kz *= Math.exp(-dt * 9);
      c.pisca = Math.max(0, c.pisca - dt);
      if (c.cai <= 0) this.caidos.delete(id);
    }
  }
  // o bicho abatido: o corpo fica um instante, tomba e some, em vez de sumir no golpe
  morrer(id) {
    const c = this.corpos.get(id) ?? this.idos.get(id);
    if (!c?.b) return false;
    this.corpos.delete(id);
    this.idos.delete(id);
    Object.assign(c, { cai: CAI, preparo: 0, bote: 0, medo: 0, salto: 0, tonto: 0, dor: 0, virada: 0, nasce: 0, passinho: 0, corrida: 0, gira: 0, vel: 0, b: { ...c.b, golpe: null, est: null, garra: null } });
    this.caidos.set(id, c);
    return true;
  }
  pose(c, ficha) {
    const t = c.t + c.semente;
    const s = Math.sin(c.fase);
    const peso = ficha.peso ?? 0;
    let sx = 1;
    let sy = 1;
    let x = 0;
    let y = 0;
    let rot = 0;
    let treme = 0;
    let boca = 0.7 + 0.15 * Math.sin(t * 4);
    // quanto a mandíbula está aberta (0 a 1), o giro e o sobe-e-desce a mais da cabeça, as orelhas caídas
    let abre = 0.1 + 0.08 * Math.sin(t * 2.1);
    let cab = 0;
    let cabY = 0;
    let murcha = 0;
    let fecha = false;
    let voa = 0;
    const anda = c.vel > 0.25;
    // de quem nada: quanto já pegou velocidade (0 a 1) e a força do impulso, que sai de uma vez e se perde aos poucos
    const nada = ficha.anda === 'nado' ? limita(c.vel / 0.9) : 0;
    const ciclo = (c.fase * 0.13) % 1;
    const jorro = ciclo < 0.22 ? suave(ciclo / 0.22) : 1 - suave((ciclo - 0.22) / 0.78);
    const alt = c.alt ?? 0;
    // no galho está no alto, mas de asa fechada
    const noGalho = c.b.est === 'galho' || c.b.est === 'bica';
    const noAr = alt > 0.04 && !noGalho;
    if (ficha.anda === 'rapina') {
      voa = alt * 112 + (noAr ? Math.sin(t * 2.4) * 5 : 0);
      // plana de asa quase parada; mergulhando, embica
      rot = noAr ? (c.desce ? 0.5 : 0.04 * Math.sin(t * 1.7)) : 0;
      if (!noAr) sy = 1 + 0.02 * Math.sin(t * 3);
    } else if (ficha.anda === 'inseto') {
      voa = 46 + Math.sin(t * 2.6) * 16 + Math.sin(t * 7) * 4;
      rot = 0.18 * Math.sin(t * 3.1);
    } else if (ficha.anda === 'nado') {
      // boiando, só balança com a água; nadando, quem tem rabo ondula e quem é de jato vai aos impulsos
      y = 3 * Math.sin(t * 2);
      rot = 0.05 * Math.sin(t * 1.6) * (1 - nada);
      sy = 1 + 0.025 * Math.sin(t * 2.2) * (1 - nada);
      if (ficha.jato) {
        sy -= 0.17 * nada * (jorro - 0.35);
        x = 9 * nada * jorro;
        y += 5 * nada * jorro;
      } else {
        rot += (0.085 - 0.03 * peso) * Math.sin(c.fase) * nada;
        sy += 0.045 * Math.sin(c.fase * 2) * nada;
        y += 3 * Math.cos(c.fase) * nada;
        cabY = 2 * Math.sin(c.fase - 0.8) * nada;
      }
      sx = 2 - sy;
    } else if (ficha.anda === 'voo') {
      voa = 44 + Math.sin(t * 3) * 8;
      rot = 0.05 * Math.sin(t * 2);
    } else if (anda) {
      const a = Math.abs(s);
      // 1 no instante em que a pata bate no chão: é aí que o corpo pesa e achata
      const pisa = (1 - a) ** 3;
      if (ficha.anda === 'pulo') {
        y = a * (ficha.pulo ?? 18);
        sy = 1 + 0.12 * a - 0.16 * pisa;
        sx = 2 - sy;
        rot = 0.07 * Math.cos(c.fase);
        cabY = 3 * pisa;
        abre += 0.15 * a;
      } else {
        y = a * (5 + 3 * peso);
        sy = 1 + 0.035 * a - 0.02 - 0.06 * peso * pisa;
        sx = 2 - sy;
        rot = (0.025 + 0.04 * peso) * Math.cos(c.fase);
        cabY = (2 + 3 * peso) * pisa;
      }
    } else {
      // parado, respira: o peito enche e a cabeça acompanha um instante depois
      const r = Math.sin(t * 2.4);
      sy = 1 + 0.028 * r;
      sx = 2 - sy;
      cabY = -1.6 * Math.sin(t * 2.4 - 0.9);
    }
    // plantado, fingindo ser cogumelo: nem respira
    const disfarce = c.b.est === 'disfarce';
    // fechado no casco ou em bolinha
    const casca = c.b.est === 'casca';
    const falta = (p) => (disfarce || casca ? p.some : p.casca);
    if (disfarce || casca) {
      sx = sy = 1;
      cabY = 0;
    }
    // o que a fome mostra: come de cabeça baixa, dorme de barriga cheia, fareja inquieto
    const est = c.b.virou ? null : c.b.est;
    if (est === 'come') {
      rot = 0.16 + 0.07 * Math.sin(t * 11);
      boca = 0.6 + 0.5 * Math.abs(Math.sin(t * 9));
      abre = 0.5 * Math.abs(Math.sin(t * 9));
    } else if (est === 'bica') {
      // três batidas no tronco e uma pausa
      const k = (t * 0.8) % 1;
      rot = k < 0.5 ? 0.22 * Math.abs(Math.sin(k * Math.PI * 12)) - 0.12 : -0.12;
    } else if (est === 'farto' && !anda && !noAr) {
      sy = 0.84 + 0.025 * Math.sin(t * 1.6);
      sx = 1.09;
      fecha = true;
    } else if (est === 'faminto' && !anda) rot = 0.05 + 0.04 * Math.sin(t * 6);
    else if (est === 'espreita') {
      // o duende de fininho: agachado, esticando o pescoço para a bolsa; parado, balança disfarçando
      sy *= 0.86;
      sx *= 1.07;
      rot += anda ? 0.12 : 0.09 * Math.sin(t * 3.4);
    }
    if (c.cai > 0) {
      // abatido: leva o tranco esticado, tomba de costas e murcha
      const k = 1 - c.cai / CAI;
      const tomba = suave((k - 0.22) / 0.5);
      const some = 1 - suave((k - 0.72) / 0.28);
      rot = -0.3 * dispara(k / 0.2) - 1.15 * tomba;
      y = 20 * Math.sin(Math.PI * limita(k / 0.6));
      x = -18 * dispara(k / 0.5);
      sx = (0.86 + 0.34 * tomba) * some;
      sy = (1.2 - 0.5 * tomba) * some;
      treme = 3 * (1 - k);
      boca = 1.3;
      abre = 0.9;
      cab = -0.35;
      murcha = 1;
      fecha = true;
      voa *= some;
    } else if (c.salto > 0) {
      y = (c.saltoAlto ?? 150) * Math.sin(Math.PI * limita(1 - c.salto / c.saltoDe));
      sx = 0.92;
      sy = 1.1;
      boca = 1.3;
      abre = 1;
    } else if (c.preparo > 0) {
      // o aviso: entra depressa na pose (recua, agacha, joga a cabeça para trás e abre a boca) e treme cada vez mais até soltar
      const k = dispara(c.preparo / 0.26);
      const q = limita(c.preparo / (c.preparoDe || 0.6));
      sx = 1 + 0.22 * k;
      sy = 1 - 0.2 * k;
      rot = -0.14 * k - 0.05 * q;
      x = -10 * k - 5 * q;
      treme = 1.2 * k + 3.6 * q * q;
      boca = 0.3 + 1.1 * k;
      abre = k;
      cab = -0.2 * k;
      cabY = 0;
      y = 0;
      // cada ataque tem o seu gesto, para dar para ler antes de olhar o chão
      if (c.gesto === 'dash') {
        // abaixa a frente, puxa o corpo para trás e raspa o chão
        sx = 1 + 0.3 * k;
        sy = 1 - 0.26 * k;
        rot = 0.1 * k;
        x = -16 * k - 7 * q + 5 * Math.sin(c.preparo * 26) * k;
        treme = 1.5 * q;
        cab = 0.16 * k;
        boca = 0.6;
        abre = 0.25 * k;
      } else if (c.gesto === 'salto') {
        // encolhe feito mola, com dois quiques cada vez mais fundos
        const mola = Math.abs(Math.sin(q * Math.PI * 2)) * 0.12;
        sy = 1 - 0.3 * k - 0.12 * q + mola;
        sx = 2 - sy;
        rot = -0.06 * k;
        x = 0;
        treme = 2 * q * q;
        cab = -0.32 * k;
        abre = 0.3 * k;
      } else if (c.gesto === 'giro') {
        // torce o corpo para um lado e segura
        sx = 1 - 0.34 * k - 0.08 * q;
        sy = 1 + 0.08 * k;
        rot = -0.24 * k - 0.1 * q;
        x = -5 * k;
        treme = 1 + 2 * q * q;
        cab = -0.4 * k;
      } else if (c.gesto === 'leque') {
        // enche o peito e joga a cabeça para trás
        const enche = 0.2 * k * q + 0.05 * Math.sin(c.preparo * 18) * k;
        sx = 1 + enche;
        sy = 1 + enche;
        rot = -0.2 * k;
        x = -4 * k;
        cab = -0.45 * k;
        treme = 1.5 * q * q;
      }
    } else if (c.gira > 0) {
      // a volta inteira: a figura é chata, então vira de perfil em perfil
      const p = 1 - c.gira / c.giraDe;
      const v = Math.cos(p * Math.PI * 4);
      sx = Math.sign(v || 1) * Math.max(0.25, Math.abs(v)) * 1.12;
      sy = 0.94;
      y = 12 * Math.sin(Math.PI * p);
      rot = 0;
      boca = 1.2;
      abre = 0.6;
    } else if (c.corrida > 0) {
      // o dash: estica no arranque e empina na freada
      const p = 1 - c.corrida / c.corridaDe;
      const freia = suave((p - 0.6) / 0.4);
      sx = 1.34 - 0.42 * freia;
      sy = 0.78 + 0.32 * freia;
      rot = 0.14 - 0.36 * freia;
      y = 6 * Math.abs(Math.sin(p * 12)) * (1 - freia);
      boca = 1.3;
      abre = 0.8 * (1 - freia);
    } else if (c.passinho > 0) {
      const p = 1 - c.passinho / c.passinhoDe;
      y = 26 * Math.sin(Math.PI * p);
      sy = 1 + 0.12 * Math.sin(Math.PI * p);
      sx = 2 - sy;
      rot = -0.12;
    } else if (c.medo > 0) {
      sx = 1.1;
      sy = 0.88;
      rot = -0.1 + 0.04 * Math.sin(t * 5);
      treme = 1.8;
      boca = 0.9;
      murcha = 0.6;
      y = 0;
    } else if (c.bote > 0) {
      // o golpe: dispara para a frente esticado, a boca fecha na mordida e o corpo volta
      const p = limita(1 - c.bote / (c.boteDe || 0.3));
      const vai = Math.sin(Math.PI * Math.min(1, p * 1.1) ** 0.55);
      x = (24 + 10 * peso) * vai;
      y = 22 * Math.sin(Math.PI * p);
      sx = 1 + 0.2 * vai;
      sy = 1 - 0.13 * vai;
      rot = (0.26 - 0.14 * peso) * vai;
      cab = 0.16 * vai;
      boca = 1.35;
      abre = 1 - dispara((p - 0.3) / 0.14);
    }
    if (c.tonto > 0 && !c.salto) {
      const k = limita(c.tonto / 0.6);
      rot = -0.3 * k + Math.sin(t * 14) * 0.06 * k;
      sy = 1 - 0.1 * k;
      boca = 1.1;
      abre = 0.5;
      cab = 0.12 * Math.sin(t * 6) * k;
      murcha = k;
    }
    if (c.uivo > 0) {
      const k = Math.sin(Math.PI * limita(c.uivo / 0.9));
      rot = -0.3 * k;
      cab = -0.35 * k;
      boca = 1.3;
      abre = k;
    }
    if (c.dor > 0) {
      // levou: a figura dobra para trás, balança feito mola e fecha os olhos
      const p = 1 - c.dor / DOR;
      const k = (1 - p) ** 2;
      const mola = k * Math.cos(p * 15);
      sx *= 1 - 0.2 * mola;
      sy *= 1 + 0.2 * mola;
      rot -= 0.34 * k;
      cab -= 0.3 * k;
      treme += 3 * k;
      boca = 1.2;
      abre = Math.max(abre, 0.7 * k);
      murcha = Math.max(murcha, k);
      fecha = p < 0.7;
    } else if (c.pisca > 0) {
      const k = limita(c.pisca / 0.16);
      sx *= 1 - 0.18 * k;
      sy *= 1 + 0.14 * k;
      rot -= 0.28 * k;
    }
    // prestes a virar do avesso: encolhe e estremece cada vez mais
    if (!c.b.virou && c.b.vira > 0.3 && !(c.cai > 0)) {
      const k = limita(c.b.vira / 2);
      treme += 1 + 3.5 * k;
      sy *= 1 - 0.1 * k + 0.06 * k * Math.sin(t * 31);
      sx *= 1 + 0.08 * k;
      rot += 0.09 * k * Math.sin(t * 23);
      murcha = Math.max(murcha, k);
    }
    // virou: estoura para fora do tamanho antigo, passa do ponto e assenta
    if (c.virada > 0) {
      const p = 1 - c.virada / VIRADA;
      const e = 0.45 + 0.55 * (1 - 2 ** (-9 * p) * Math.cos(p * 13));
      sx *= e * (1 + 0.14 * (1 - p) * Math.sin(p * 26));
      sy *= e * (1 - 0.14 * (1 - p) * Math.sin(p * 26));
      treme += 4 * (1 - p);
      abre = Math.max(abre, 1 - p);
      boca = Math.max(boca, 1.3 - 0.5 * p);
    }
    if (c.nasce > 0) {
      const k = c.nasce / 0.45;
      sy *= 1 - 0.5 * k * Math.cos(k * 8);
      sx *= 1 + 0.4 * k * Math.cos(k * 8);
    }
    // a cria é o adulto em miniatura
    if (c.b.filhote) {
      sx *= 0.6;
      sy *= 0.6;
    }
    const raiz = junta(mover(x + (treme ? Math.sin(t * 80) * treme : 0), -y - voa), girar(rot), esticar(sx, sy));
    const k0 = c.preparo ? limita(c.preparo / 0.3) : 0;
    const balanco = 0.09 * Math.sin(c.fase * 2 - 1) + (c.preparo ? -0.25 * k0 : 0.04 * Math.sin(t * 2.3));
    const olho = fecha || ((t * 0.6) % 2.7 < 0.1 && !c.preparo) ? 0.12 : 1;
    const bateu = c.bote > 0 ? limita(1 - c.bote / (c.boteDe || 0.3)) : -1;
    // como cada papel mexe a sua peça em cima da base (o corpo, ou a peça em que ela está presa)
    const mexe = (p, base, par) => {
      const [px, py] = p.pivo ?? [0, 0];
      switch (p.papel) {
        case 'perna': {
          const f = c.fase + (par % 2) * Math.PI;
          if (anda && ficha.anda === 'passo') return junta(base, mover(Math.cos(f) * (ficha.passada ?? 5), -Math.max(0, Math.sin(f)) * (9 + 4 * peso)));
          // a nadadeira rema
          if (ficha.anda === 'nado') return junta(base, emTorno(px, py, 0.5 * Math.sin(f) * nada + 0.12 * Math.sin(t * 1.8 + par) * (1 - nada) + 0.5 * k0));
          if (anda) return junta(base, mover(0, -Math.max(0, Math.sin(f)) * 8));
          return base;
        }
        case 'orelha':
          // braço de polvo: abre devagar e fecha de uma vez no impulso; no aviso, ergue
          if (ficha.jato) return junta(base, emTorno(px, py, (0.14 * Math.sin(t * 2.1 + par * 1.4) + (0.42 * jorro - 0.16) * nada - 0.35 * k0 + 0.3 * murcha) * (px < 0 ? -1 : 1)));
          return junta(base, emTorno(px, py, (balanco - 0.5 * murcha) * (par % 2 ? -1 : 1) - 0.25 * murcha));
        case 'rabo':
          if (ficha.anda === 'nado' && !c.preparo) {
            // o rabo vai e vem para o fundo da tela, por isso também encurta; a ponta (`fase`) chega depois
            const at = (p.fase ?? 0) * 0.9;
            const bate = Math.sin(c.fase - 0.6 - at) * nada;
            if (ficha.jato) return junta(base, emTorno(px, py, (0.12 * Math.sin(t * 2.4 - at * 2) + 0.1 * bate) * (p.fase ? -1 : 1)), mover(px, py), esticar(1 + 0.22 * (jorro - 0.3) * nada, 1 - 0.4 * jorro * nada), mover(-px, -py));
            return junta(base, emTorno(px, py, 0.12 * Math.sin(t * 2.2 - at) * (1 - nada) + 0.24 * bate - 0.3 * murcha), mover(px, py), esticar(1 - 0.32 * (0.5 + 0.5 * Math.cos(c.fase - at)) * nada, 1), mover(-px, -py));
          }
          return junta(base, emTorno(px, py, c.preparo ? 0.3 * k0 + 0.05 * Math.sin(t * 40) : 0.18 * Math.sin(t * (anda ? 9 : 3.2)) - 0.3 * murcha));
        case 'cabeca':
          return junta(base, mover(0, cabY), emTorno(px, py, (anda ? 0.05 * Math.sin(c.fase * 2 - 0.8) : 0.04 * Math.sin(t * 1.7)) + cab));
        // de quem anda em pé: balança ao andar, a arma sobe no aviso e desce no golpe
        case 'braco': {
          let a = anda ? 0.35 * Math.sin(c.fase + (par % 2) * Math.PI) : 0.05 * Math.sin(t * 2.3 + par);
          if (p.arma && c.preparo > 0) a = -1.5 * dispara(c.preparo / 0.3) - 0.12 * Math.sin(t * 30) * k0;
          else if (p.arma && bateu >= 0) a = -1.5 + 2.7 * dispara(bateu * 3);
          else if (c.cai > 0) a = -1.1;
          return junta(base, emTorno(px, py, a));
        }
        case 'boca':
          return junta(base, mover(px, py), esticar(1, boca), mover(-px, -py));
        // a bocarra: a mandíbula gira no pivô; `abre` é o giro com ela toda aberta (negativo para a de cima) e `resto`, quanto
        // dela (0 a 1) já fica aberta com o bicho parado
        case 'mandibula': {
          const r = p.resto ?? 0;
          return junta(base, emTorno(px, py, (p.abre ?? 0.5) * (r + (1 - r) * abre)));
        }
        // o papo que enche e esvazia
        case 'infla': {
          const k = 1 + (c.preparo ? 0.22 * k0 : 0.09 * Math.sin(t * 2.2) + 0.05 * Math.sin(t * 5.1));
          return junta(base, mover(px, py), esticar(k, k), mover(-px, -py));
        }
        case 'olhos':
          return junta(base, mover(px, py), esticar(1, olho), mover(-px, -py));
        // a ave de rapina: uma asa pousada, duas no ar
        case 'fechada':
          return noAr ? null : base;
        case 'aberta':
          if (!noAr) return null;
          return junta(base, emTorno(px, py, c.desce ? -0.75 : -0.35 + Math.sin(t * (c.vel > 4.4 ? 13 : 3.2) + par * 0.35) * (c.vel > 4.4 ? 0.55 : 0.16)));
        case 'garra':
          return noAr && !c.b.garra ? junta(base, mover(-6, 9)) : base;
        case 'bate':
          return junta(base, mover(px, py), esticar(0.35 + 0.65 * Math.abs(Math.sin(t * (ficha.tipo === 'vagalume' ? 30 : 11) + par * 0.3)), 1), mover(-px, -py));
        case 'asa':
          return junta(base, emTorno(px, py, Math.sin(t * 13 + par * 0.4) * 0.5));
        default:
          return base;
      }
    };
    // primeiro as peças soltas no corpo; depois as presas em outra (`na`), que herdam o movimento dela
    let n = 0;
    const ms = new Array(ficha.pecas.length);
    const porNome = new Map();
    const pares = ficha.pecas.map((p) => {
      const par = p.fase ?? n;
      if (p.papel === 'perna' || p.papel === 'orelha') n++;
      return par;
    });
    // a lã crescida e o úbere cheio somem quando se tira; o filhote é sempre peludo
    const colhida = (p) => p.produto && !c.b.da && (!c.b.filhote || p.n === 'ubere');
    ficha.pecas.forEach((p, i) => {
      if (p.na || falta(p) || colhida(p)) return;
      ms[i] = mexe(p, raiz, pares[i]);
      porNome.set(p.n, ms[i]);
    });
    ficha.pecas.forEach((p, i) => {
      if (!p.na || falta(p) || colhida(p)) return;
      const base = porNome.get(p.na);
      ms[i] = base ? mexe(p, base, pares[i]) : null;
    });
    const silhueta = [];
    const cheio = [];
    ficha.pecas.forEach((p, i) => {
      if (!ms[i]) return;
      const peca = { nome: p.nome, m: ms[i], inteira: p.solta };
      if (!p.solta) silhueta.push(peca);
      cheio.push(peca);
    });
    // a presa pendurada na garra
    if (c.b.garra) {
      const preso = junta(raiz, mover(6, 24), girar(0.25 + 0.1 * Math.sin(t * 5)), esticar(0.8, 0.8));
      for (const p of fichaBicho(c.b.garra, false).pecas) {
        const peca = { nome: p.nome, m: preso, inteira: p.solta };
        if (!p.solta) silhueta.push(peca);
        cheio.push(peca);
      }
    }
    return { silhueta, cheio };
  }
  desenhar(pintor, mira) {
    const J = pintor.J;
    for (const c of [...this.corpos.values(), ...this.caidos.values()]) {
      const b = c.b;
      if (b.sumido || !pintor.visivel(c.x, c.z)) continue;
      const caindo = c.cai > 0;
      const ficha = fichaBicho(b.roupa ?? b.tipo, !!b.virou);
      const av = b.virou ? 1 : J.avesso(c.x, c.z);
      // o golem só pisca de perigo para a pessoa que ele persegue
      const amigo = !!b.golem && !b.contra;
      let add = NADA;
      // o aviso pisca em vermelho cada vez mais depressa e, no último instante antes do golpe, estala em branco
      const q = c.preparo / (c.preparoDe || 0.6);
      if (caindo) add = [1, 0.95, 0.88, 0.85 * (c.cai / CAI) ** 2];
      else if (c.pisca > 0) add = [1, 0.95, 0.88, Math.min(0.8, c.pisca * 6)];
      else if (c.virada > 0) add = [1, 0.12, 0.22, 0.85 * (c.virada / VIRADA) ** 2];
      else if (c.preparo && !c.salto && !amigo) add = q > 0.84 && q < 1.2 ? [1, 0.92, 0.86, 0.7] : [1, 0.18, 0.28, 0.16 + 0.34 * (0.5 + 0.5 * Math.sin(c.preparo * (20 + 26 * q)))];
      if (add === NADA && b.estados) add = tomDoEstado(b.estados, J.t) ?? NADA;
      // prestes a virar: o bicho falha, piscando para o avesso
      const virando = !caindo && !b.virou && b.vira > 0.3 && Math.sin(J.t * (12 + b.vira * 14)) > 0.4;
      const x = c.x + c.ox;
      const z = c.z + c.oz;
      // de susto ou no bote, quem nada sobe à tona
      // quem é da margem afunda aos poucos ao entrar na água; o jacaré de tocaia deixa só os olhos de fora
      const imerso = ficha.nada && !(c.alt > 0.04 && ficha.anda === 'rapina') && J.terreno?.naAgua?.(c.x, c.z) ? ficha.nada * (!b.virou && b.est === 'embosca' ? 1.6 : 1) : 0;
      c.imerso = (c.imerso ?? imerso) + (imerso - (c.imerso ?? imerso)) * 0.18;
      const fundo = (ficha.nada ? (c.imerso > 0.03 ? c.imerso : 0) : ficha.afunda) * (c.preparo || c.bote > 0 ? 0.55 : 1);
      pintor.figura(
        this.pose(c, virando ? fichaBicho(b.tipo, true) : ficha),
        x,
        -fundo,
        z,
        c.lado,
        virando ? 1 : av,
        { add, tint: caindo && c.cai < 0.12 ? [1, 1, 1, c.cai / 0.12] : BRANCO, mira: mira === b.id, ...(fundo && { sombra: 0, flags: MOLHADO }) }
      );
      if (caindo) continue;
      const raio = (b.virou && BICHOS[b.tipo]?.avesso.raio) || (BICHOS[b.tipo]?.raio ?? (b.golem ? GOLEM.raio : 0.35));
      if (fundo) pintor.anel(x, z, raio * 2.6, c.vel);
      else pintor.contato(x, z, raio * (b.virou ? 3.8 : b.filhote ? 2 : 3.2), ficha.anda === 'voo' || ficha.anda === 'inseto' ? 0.45 : 0.95 - 0.5 * (ficha.anda === 'rapina' ? c.alt : 0));
      if (c.redeAte > J.t) {
        pintor.sprite('rede_presa', x, z, { esc: 0.5 + raio * 1.5, extra: 0.02, sombra: 0 });
      }
      desenharEstados(pintor, b.estados, x, z, { alto: ficha.alto / 64 - fundo, raio });
      // envenenado: bolhas verdes sobem do corpo
      if (b.veneno && Math.random() < 0.25)
        J.part.criar({ forma: F.bola, x: x + (Math.random() - 0.5) * raio * 2, y: 0.5 + Math.random() * 0.8, z: z + 0.05, vy: 0.8, tam: 0.14, vida: 0.7, cor: ENCANTOS.esporo.cor, add: 1, entra: 0 });
      if (BICHOS[b.tipo]?.fada && !b.virou) {
        // o pozinho que ela larga, da cor das asas
        const y = 1.35 + Math.sin((c.t + c.semente) * 2.6) * 0.2;
        const cor = b.tipo === 'fada' ? [1, 0.86, 0.42] : [0.86, 0.55, 1];
        J.part.desenhar(F.halo, x, y, z, 1.9, 1.9, 0, cor, 0.38, 1);
        for (let k = 0; k < 4; k++) {
          const q = (c.t * 0.7 + k * 0.25 + c.semente) % 1;
          J.part.desenhar(F.halo, x - c.lado * 0.25 * q + Math.sin(k * 2.4 + c.semente) * 0.3, y - q * 1.1, z, 0.2, 0.2, 0, cor, 1 - q, 1);
        }
      }
      if (b.tipo === 'vagalume') {
        // o piscar lento de cada um, fora de passo com os outros
        const k = 0.35 + 0.65 * Math.max(0, Math.sin((c.t + c.semente) * 1.9)) ** 0.7;
        const y = (46 + Math.sin((c.t + c.semente) * 2.6) * 16) / 64 + 0.1;
        J.part.desenhar(F.halo, x, y, z, 1.5, 1.5, 0, [0.72, 1, 0.35], 0.6 * k, 1);
        J.part.desenhar(F.halo, x, y, z, 0.45, 0.45, 0, [0.95, 1, 0.7], k, 1);
      }
      if (c.preparo && !c.salto && !amigo) {
        const k = Math.min(1, c.preparo * 9);
        J.part.desenhar(
          F.alerta,
          x,
          (ficha.alto / 64) - fundo + 0.7 + 0.1 * Math.sin(c.preparo * 22),
          z,
          0.7 * k,
          0.7 * (2 - k),
          0,
          [1, 1, 1],
          1,
          0,
          1
        );
      }
      if (c.tonto > 0) for (let i = 0; i < 3; i++) J.part.desenhar(
        F.estrela,
        x + Math.cos(J.t * 7 + i * 2.1) * 0.45,
        ficha.alto / 64 + 0.3,
        z + Math.sin(J.t * 7 + i * 2.1) * 0.2,
        0.3,
        0.3,
        J.t * 5,
        [1, 0.9, 0.45],
        1,
        1
      );
    }
  }
}
