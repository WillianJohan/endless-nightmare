// A estamina de quem joga: um anel costurado, deitado no chão, nos pés do boneco. Aparece ao gastar e ao golpear, e some depois de
// encher. São pontos de linha no lote dos recortes, sem desenho a mais por quadro: a metade de trás entra antes do boneco e a da
// frente depois dele e do capim em que ele pisa.
import { ESTAMINA } from '../../nucleo/dados/combate.js';
import { desenho, tem } from './arte/registro.js';
import { DEITADO, EMITE } from './lotes.js';

const FICA = 0.7; // segundos do anel cheio à vista antes de sumir
const APAGA = 0.25;
const TREME = 0.45;
const RAIO = 0.8;
const PONTOS = 24;
const LARGO = 0.17; // a linha, em blocos; o pano escuro sobra em volta dela
const PANO = 0.32;
const NADA = [0, 0, 0, 0];
const CORES = { pano: '#1a1020', cheia: '#7ed957', falta: '#f0a035', cansado: '#ff6a4a', nega: '#b5242c' };

for (const [nome, cor] of Object.entries(CORES))
  if (!tem(`folego_${nome}`))
    desenho(`folego_${nome}`, (g) => {
      g.fillStyle = cor;
      g.beginPath();
      if (nome === 'pano' || nome === 'nega') g.rect(-16, -8, 32, 16);
      else g.roundRect(-16, -8, 32, 16, 5);
      g.fill();
    }, { contorno: 0 });

export class Folego {
  constructor() {
    this.some = 0; // segundos que faltam para apagar
    this.treme = 0;
  }
  get aVista() {
    return this.some > 0;
  }
  mostrar(s = FICA) {
    this.some = Math.max(this.some, s + APAGA);
  }
  // sem estamina para o que se pediu: aparece e treme
  negar() {
    this.treme = TREME;
    this.mostrar(FICA * 2);
  }
  // `c`: o corpo desenhado (gente.js)
  desenhar(pintor, c, eu, dt) {
    this.some -= dt;
    this.treme -= dt;
    if (eu.morto || eu.dorme || !c) return void (this.some = 0);
    const max = eu.estaminaMax ?? ESTAMINA.max;
    const tem = eu.estamina ?? max;
    if (tem < max - 0.5 || c.anim === 'golpe') this.mostrar();
    if (eu.cansado && !this.cansado) this.negar();
    this.cansado = !!eu.cansado;
    if (this.some <= 0) return;
    const { camera, atlas } = pintor.J;
    const alfa = Math.min(1, this.some / APAGA);
    const parte = tem / max;
    const cor = eu.cansado ? 'cansado' : tem < ESTAMINA.dash ? 'falta' : 'cheia';
    const nega = this.treme > 0;
    const x = c.x + (nega ? Math.sin(this.treme * 70) * 0.07 : 0);
    const { R, F } = camera;
    const passo = (Math.PI * 2) / PONTOS;
    const poe = (nome, a, larg, alto, forca) => {
      const r = atlas.pega(nome, 0);
      if (!r) return;
      // `a` conta da frente do boneco: 0 é o ponto mais perto da câmera. O chão deitado tem x para o leste e y para o norte
      const [s, k] = [Math.sin(a), Math.cos(a)];
      const [px, pz] = [R.x * s - F.x * k, R.z * s - F.z * k]; // para fora
      const [tx, tz] = [-pz, px]; // ao longo da linha
      const eixo = (ex, ez, n) => [ex * n, (-ez * n) / 1.25];
      const U = eixo(tx, tz, (larg * r.w) / 32); // o recorte traz uma beirada vazia em volta
      const V = eixo(px, pz, (alto * r.h) / 16);
      const [cx, cy] = eixo(px, pz, RAIO);
      const frente = Math.cos(a) > 0;
      pintor.recorte(
        pintor.chave(c.x, c.z, frente ? 0.8 : -0.002), 0, r, x, 0.01, c.z, U, V, [cx - (U[0] + V[0]) / 2, cy - (U[1] + V[1]) / 2],
        [1, 1, 1, alfa * forca], NADA, 0, 0, DEITADO | EMITE,
      );
    };
    const cheio = parte * PONTOS;
    for (let k = 0; k < PONTOS; k++) poe(nega ? 'folego_nega' : 'folego_pano', (k + 0.5) * passo, RAIO * passo * 1.24, PANO, 1);
    // esvazia de trás para a frente, pelos dois lados
    for (let k = 0; k < PONTOS; k++) {
      const daFrente = (k >> 1) * 2; // os dois lados andam juntos
      const forca = Math.max(0, Math.min(1, (cheio - daFrente) / 2));
      if (forca > 0) poe(`folego_${cor}`, (k & 1 ? -1 : 1) * ((k >> 1) + 0.5) * passo, RAIO * passo * 0.8, LARGO, forca);
    }
  }
}
