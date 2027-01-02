// O círculo que fica na tela: onde você está, para que lado é o norte, e a direção do destino, dos marcadores, da cama, da trouxa e
// dos amigos. O chão é o mesmo do mapa grande (cartografia.js). Ele gira com a câmera, ou fica com o norte em cima (Ajustes).
import { el } from './base.js';
import { retratoBoneco } from './arte/boneco.js';
import { iconeDe } from './arte/icones.js';
import { pino, setaDeQuemJoga } from './marcadores.js';
import { pintarCidade } from './areaDaCidade.js';
import { camadaDe, ladoDeCa, noTerreo } from '../../nucleo/andares.js';
import { lugaresDasMissoes } from './missoesTextos.js';

const LADO = 200; // medida do desenho
const NITIDEZ = 2; // pixels por medida: o mapa grande não fica borrado
const RAIO = 87; // do meio até o aro; fora dele sobra lugar para o N
const ALCANCE = 40; // blocos do meio até o aro
const ESCALA = RAIO / ALCANCE;
const NA_BEIRADA = 4; // marcadores guardados que a beirada mostra
const PAPEL = '#d9bb85';
const TINTA = '#17101c';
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
// um ponto do mundo, visto de quem joga, nas medidas do círculo. R é a direita da tela e F a frente, no chão
export const naTelaGirada = (dx, dz, { R, F }) => ({ x: dx * R.x + dz * R.z, y: -(dx * F.x + dz * F.z) });
const NORTE_EM_CIMA = { R: { x: 1, z: 0 }, F: { x: 0, z: -1 } };

// onde ele pode ficar; no toque, os cantos de baixo são dos polegares
export const LUGARES = { 'baixo-esq': 'Embaixo, à esquerda', 'baixo-dir': 'Embaixo, à direita', 'alto-esq': 'No alto, à esquerda', 'alto-dir': 'No alto, à direita' };
export const lugaresPara = (modo) => Object.keys(LUGARES).filter((l) => modo !== 'toque' || l.startsWith('alto'));

export class Minimapa {
  constructor(mapa, abrir) {
    this.mapa = mapa;
    this.norteFixo = false;
    this.tela = el('canvas', { width: LADO * NITIDEZ, height: LADO * NITIDEZ });
    this.raiz = el('button.minimapa', { ariaLabel: 'Abrir o mapa', 'data-teste': 'minimapa', tabIndex: -1, onclick: abrir }, this.tela);
    // o chão é montado sem girar, para os quadros não mostrarem a emenda, e só depois gira inteiro
    const lado = Math.ceil(RAIO * 2 * NITIDEZ * 1.02);
    this.chao = el('canvas', { width: lado, height: lado });
    this.espera = 0;
  }
  // `cada`: de quantos em quantos segundos se refaz; quem sabe o que o aparelho aguenta é a qualidade
  atualizar(v, camera, noite, cada = 0.08) {
    const agora = performance.now();
    if (agora < this.espera) return;
    this.espera = agora + cada * 1000 - 4;
    const { eu, terreno } = v;
    const { cartografia, marcadores } = this.mapa;
    const giro = this.norteFixo ? NORTE_EM_CIMA : camera;
    const { R, F } = giro;
    const lado = this.chao.width;
    const chao = this.chao.getContext('2d');
    chao.clearRect(0, 0, lado, lado);
    cartografia.trocarTerreno(terreno);
    cartografia.desenhar(chao, { meio: eu, escala: ESCALA * NITIDEZ, largura: lado, altura: lado });

    const g = this.tela.getContext('2d');
    const [c, k] = [LADO / 2, NITIDEZ];
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, LADO * k, LADO * k);
    g.save();
    g.setTransform(k, 0, 0, k, k * c, k * c);
    g.beginPath();
    g.arc(0, 0, RAIO, 0, 7);
    g.fillStyle = PAPEL;
    g.fill();
    g.clip();
    g.transform(R.x, -F.x, R.z, -F.z, 0, 0);
    g.drawImage(this.chao, -lado / 2 / k, -lado / 2 / k, lado / k, lado / k);
    if (v.cidade && camadaDe(eu.z) !== 'caverna') pintarCidade(g, v.cidade, (x, z) => ({ x: (x - eu.x) * ESCALA, y: (z - noTerreo(eu.z)) * ESCALA }), ESCALA);
    g.restore();
    g.setTransform(k, 0, 0, k, k * c, k * c);
    g.beginPath();
    g.arc(0, 0, RAIO, 0, 7);
    if (noite > 0) {
      g.fillStyle = `rgba(22, 14, 52, ${0.45 * noite})`;
      g.fill();
    }
    g.strokeStyle = TINTA;
    g.lineWidth = 6;
    g.stroke();

    const onde = (m, folga) => {
      const q = ladoDeCa(terreno, eu, { x: m.x, z: m.z });
      const p = naTelaGirada(q.x - eu.x, q.z - eu.z, giro);
      return noCirculo(p.x * ESCALA, p.y * ESCALA, RAIO - folga);
    };
    const medalha = (m, src) => {
      const p = onde(m, 10);
      const img = imagem(src);
      if (!img.complete || !img.naturalWidth) return;
      g.fillStyle = '#f4e2bd';
      g.lineWidth = 3;
      g.beginPath();
      g.arc(p.x, p.y, 13, 0, 7);
      g.fill();
      g.stroke();
      g.drawImage(img, p.x - 11, p.y - 11, 22, 22);
    };
    // os guardados que estão à vista e, na beirada, só os mais próximos: com muitos ela viraria um colar
    const longe = (m) => Math.hypot(m.x - eu.x, m.z - eu.z);
    const guardados = [...marcadores.lista].sort((a, b) => longe(a) - longe(b)).map((m) => ({ m, p: onde(m, 12) }));
    guardados.filter(({ p }, i) => !p.fora || i < NA_BEIRADA).forEach(({ m, p }) => pino(g, p.x, p.y + (p.fora ? 10 : 0), m.simbolo, 0.6));
    if (eu.cama) medalha(eu.cama, iconeDe('barraca'));
    for (const s of marcadores.sinos()) medalha(s, iconeDe('sino'));
    for (const t of eu.trouxas) medalha(t, iconeDe('trouxa'));
    for (const o of lugaresDasMissoes(v)) medalha(o, iconeDe(o.ic));
    for (const j of v.jogadores) if (j.id !== eu.id && j.on && !j.morto) medalha(j, retratoBoneco(j.skin, 64, true));
    const { x: nx, y: ny } = naTelaGirada(0, -RAIO, giro);
    g.fillStyle = '#c8323a';
    g.strokeStyle = TINTA;
    g.lineWidth = 3;
    g.beginPath();
    g.arc(nx, ny, 11, 0, 7);
    g.fill();
    g.stroke();
    Object.assign(g, { fillStyle: '#fff6e2', font: '17px Londrina', textAlign: 'center', textBaseline: 'middle' });
    g.fillText('N', nx, ny + 1);
    if (marcadores.destino) {
      const p = onde(marcadores.destino, 12);
      pino(g, p.x, p.y + (p.fora ? 12 : 0), null, 0.8);
    }
    const frente = naTelaGirada(Math.cos(eu.a ?? 0), Math.sin(eu.a ?? 0), giro);
    setaDeQuemJoga(g, 0, 0, Math.atan2(frente.y, frente.x), 0.85);
  }
}
