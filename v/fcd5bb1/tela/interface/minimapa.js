// O círculo que fica na tela: onde você está, o chão já visto em volta e a direção da cama, da trouxa e dos amigos.
// O que foi visto e as construções vêm do mapa do livro (mapa.js). Ele gira com a câmera: em cima é sempre o alto da tela.
import { el } from './base.js';
import { retratoBoneco } from './arte/boneco.js';
import { iconeDe } from './arte/icones.js';
import { ladoDeCa } from '../../nucleo/cavernas.js';
import { PECAS } from '../../nucleo/dados/itens.js';
import { CORES, AGUA } from './mapa.js';

const LADO = 200; // pixels do desenho
const ALCANCE = 44; // blocos do meio até a beirada
const CELA = 3; // blocos por amostra do chão
const N = Math.ceil((ALCANCE * 2) / CELA) + 6; // com folga para andar sem refazer
const TERRA = '#9a6a4c';
const ESCURO = '#2a1d2e';
const imagens = new Map();
const imagem = (src) => {
  if (!imagens.has(src)) imagens.set(src, Object.assign(new Image(), { src }));
  return imagens.get(src);
};

// põe a marca no lugar, ou na beirada se ela estiver além do alcance
export function noCirculo(x, y, raio) {
  const d = Math.hypot(x, y);
  return d <= raio ? { x, y, fora: false } : { x: (x / d) * raio, y: (y / d) * raio, fora: true };
}

export class Minimapa {
  constructor(mapa, abrir) {
    this.mapa = mapa;
    this.tela = el('canvas', { width: LADO, height: LADO });
    this.raiz = el('button.minimapa', { ariaLabel: 'Abrir o mapa', 'data-teste': 'minimapa', tabIndex: -1, onclick: abrir }, this.tela);
    this.chao = el('canvas', { width: N, height: N });
    this.espera = 0;
    this.de = null;
  }
  #refazer(terreno, x, z) {
    const cx = Math.round(x / CELA) - N / 2;
    const cz = Math.round(z / CELA) - N / 2;
    const chave = `${cx},${cz},${this.mapa.vistos.size}`;
    // anda uma cela inteira antes de amostrar de novo
    if (this.de?.terreno === terreno && this.de.chave === chave) return;
    this.de = { terreno, chave, x: cx * CELA, z: cz * CELA };
    const g = this.chao.getContext('2d');
    for (let j = 0; j < N; j++)
      for (let i = 0; i < N; i++) {
        const wx = (cx + i + 0.5) * CELA;
        const wz = (cz + j + 0.5) * CELA;
        g.fillStyle = !this.mapa.viu(wx, wz)
          ? ESCURO
          : terreno.margem(wx, wz) < 0
            ? AGUA
            : (terreno.trilha?.(wx, wz) ?? 0) > 0.5
              ? TERRA
              : (CORES[terreno.bioma(wx, wz)] ?? CORES.campina);
        g.fillRect(i, j, 1, 1);
      }
  }
  atualizar(v, camera, noite, dt = 0.05) {
    if ((this.espera -= dt) > 0) return;
    this.espera = 0.08;
    const { eu, terreno } = v;
    this.#refazer(terreno, eu.x, eu.z);
    const { R, F } = camera;
    const g = this.tela.getContext('2d');
    const c = LADO / 2;
    const e = c / ALCANCE;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = ESCURO;
    g.fillRect(0, 0, LADO, LADO);
    g.setTransform(e * R.x, -e * F.x, e * R.z, -e * F.z, c, c);
    g.imageSmoothingEnabled = false;
    g.drawImage(this.chao, this.de.x - eu.x, this.de.z - eu.z, N * CELA, N * CELA);
    g.setTransform(1, 0, 0, 1, c, c);
    if (noite > 0) {
      g.fillStyle = `rgba(22, 14, 52, ${0.5 * noite})`;
      g.fillRect(-c, -c, LADO, LADO);
    }
    const marca = (x, z, src, lado, sempre) => {
      const onde = sempre ? ladoDeCa(terreno, eu, { x, z }) : { x, z };
      const [dx, dz] = [onde.x - eu.x, onde.z - eu.z];
      const p = noCirculo((dx * R.x + dz * R.z) * e, -(dx * F.x + dz * F.z) * e, c - 20);
      const img = imagem(src);
      if ((p.fora && !sempre) || !img.complete || !img.naturalWidth) return;
      const k = p.fora ? lado * 0.8 : lado;
      if (sempre) {
        g.fillStyle = '#f4e2bd';
        g.strokeStyle = '#17101c';
        g.lineWidth = 3;
        g.beginPath();
        g.arc(p.x, p.y, k * 0.6, 0, 7);
        g.fill();
        g.stroke();
      }
      g.drawImage(img, p.x - k / 2, p.y - k / 2, k, k);
    };
    // construções e lugares só quando estão por perto; cama, trouxa e amigos ficam na beirada, mostrando para que lado
    for (const l of terreno.lugaresPerto?.(eu.x, eu.z, ALCANCE) ?? []) if (this.mapa.viu(l.x, l.z)) marca(l.x, l.z, iconeDe('mapa'), 26);
    for (const lista of this.mapa.obras.values())
      for (const [id, tipo, x, z] of lista)
        if (id !== eu.cama?.id) marca(x + PECAS[tipo].w / 2, z + PECAS[tipo].h / 2, iconeDe(tipo), 26);
    if (eu.cama) marca(eu.cama.x, eu.cama.z, iconeDe('barraca'), 28, true);
    for (const t of eu.trouxas) marca(t.x, t.z, iconeDe('trouxa'), 28, true);
    for (const j of v.jogadores) if (j.id !== eu.id && j.on && !j.morto) marca(j.x, j.z, retratoBoneco(j.skin, 64, true), 30, true);
    // você: uma seta no meio, virada para onde olha
    const [ax, az] = [Math.cos(eu.a ?? 0), Math.sin(eu.a ?? 0)];
    g.rotate(Math.atan2(-(ax * F.x + az * F.z), ax * R.x + az * R.z));
    g.beginPath();
    g.moveTo(15, 0);
    g.lineTo(-10, -11);
    g.lineTo(-4, 0);
    g.lineTo(-10, 11);
    g.closePath();
    g.fillStyle = '#fff6e2';
    g.strokeStyle = '#17101c';
    g.lineWidth = 5;
    g.lineJoin = 'round';
    g.stroke();
    g.fill();
    g.setTransform(1, 0, 0, 1, 0, 0);
  }
}
