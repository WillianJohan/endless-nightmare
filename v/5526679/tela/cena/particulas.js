// Pedacinhos soltos: lasca, folha, faísca, fumaça. Só enfeite, não afeta o jogo.
const MAX = 400;
export class Particulas {
  constructor() { this.l = []; }
  limpar() { this.l.length = 0; }
  soltar(nome, n, x, y, z, { forca = 1, espalha = 0.2, sobe = 1.6, vida = 0.7, esc = 1, peso = null, cor = null } = {}) {
    const leve = nome === 'fumaca' || nome === 'faisca' || nome === 'esporo';
    for (let i = 0; i < n && this.l.length < MAX; i++) {
      const a = Math.random() * 7; const v = Math.random() * forca * (nome === 'fumaca' ? 0.9 : 1.8);
      this.l.push({ nome, x: x + (Math.random() - 0.5) * 2 * espalha, y, z: z + (Math.random() - 0.5) * 2 * espalha, vx: Math.cos(a) * v, vz: Math.sin(a) * v, vy: sobe * (0.5 + Math.random() * 0.7), t: 0, vida: vida * (0.7 + Math.random() * 0.6), rot: a, gira: (Math.random() - 0.5) * 9, esc: esc * (0.7 + Math.random() * 0.6), peso: peso ?? (leve ? -0.2 : 6), cor });
    }
  }
  corte(x, y, z, a) { this.l.push({ nome: 'corte', x: x + Math.cos(a) * 0.55, y: y + 0.75, z: z + Math.sin(a) * 0.55, vx: 0, vy: 0, vz: 0, t: 0, vida: 0.15, rot: Math.atan2(-Math.sin(a), Math.cos(a)), gira: 0, esc: 0.9, peso: 0, fixo: true }); }
  desenhar(f, O, dt, altura) {
    for (const p of this.l) {
      p.t += dt; p.vy -= p.peso * dt;
      p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.rot += p.gira * dt;
      if (p.peso > 0) { const c = altura(p.x, p.z) + 0.05; if (p.y < c) { p.y = c; p.vx *= 0.8; p.vz *= 0.8; p.vy = 0; p.gira = 0; } }
      const k = p.t / p.vida;
      if (k >= 1) continue;
      const esc = p.esc * (p.nome === 'fumaca' ? 0.5 + k * 0.9 : 1) * (k > 0.6 ? (1 - k) / 0.4 : 1);
      f.por(p.nome, p.x - O.x, p.y, p.z - O.z, { rot: p.rot, esc, cor: p.cor, brilho: p.nome === 'faisca' || p.nome === 'corte' || p.nome === 'esporo' ? 1 : 0, alfa: p.fixo ? 0.8 : 1 });
    }
    this.l = this.l.filter((p) => p.t < p.vida);
  }
}
