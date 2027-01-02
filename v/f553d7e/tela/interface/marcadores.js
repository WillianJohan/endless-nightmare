// Os marcadores de quem joga: um destino por vez, como o do GTA, e os lugares guardados com um símbolo. Ficam neste aparelho, por mundo.
import { guardar, lerGuardado } from './explorado.js';

const LIMITE = 80;
const CHEGOU = 4; // a esta distância do destino, em blocos, ele já cumpriu o papel
// o símbolo é um caminho num quadro de 20x20 com o zero no meio
export const SIMBOLOS = {
  estrela: { nome: 'Estrela', cor: '#e0a526', risco: 'M0-9L2.6-3 9-2.8 4 1.6 5.6 8 0 4.4-5.6 8-4 1.6-9-2.8-2.6-3Z' },
  bau: { nome: 'Recurso', cor: '#8a5a34', risco: 'M-8-6H8V-1H2V2H-2V-1H-8ZM-8 1H-4V4H4V1H8V7H-8Z' },
  perigo: { nome: 'Perigo', cor: '#c8323a', risco: 'M-2.2-9H2.2L1.5 2.5H-1.5ZM-2 5H2V9H-2Z' },
  coracao: { nome: 'Favorito', cor: '#d4588a', risco: 'M0 8C-13-1-8-9-3.5-8-1.5-7.6 0-5 0-5S1.5-7.6 3.5-8C8-9 13-1 0 8Z' },
};
const DESTINO = { cor: '#c04bd8', risco: 'M-4 0A4 4 0 1 1 4 0A4 4 0 1 1-4 0Z' };
const SINO_DURA = 20000; // milissegundos que o sino que tocou fica no mapa
const numero = (n) => Number.isFinite(n);
const serve = (m) => m && numero(m.x) && numero(m.z);

export class Marcadores {
  constructor() {
    this.trocarMundo(null);
  }
  trocarMundo(chave) {
    const v = chave ? lerGuardado(`${chave}-marcadores`, {}) : {};
    this.chave = chave;
    this.lista = (Array.isArray(v.lista) ? v.lista : []).filter((m) => serve(m) && Object.hasOwn(SIMBOLOS, m.simbolo));
    this.destino = serve(v.destino) ? v.destino : null; // { x, z, nome? }
    this.tocados = []; // sinos que tocaram há pouco: { x, z, ate }. Não se guardam
    this.versao = (this.versao ?? 0) + 1; // sobe a cada mudança: quem desenha olha para isto
  }
  #mudou() {
    this.versao++;
    if (this.chave) guardar(`${this.chave}-marcadores`, { lista: this.lista, destino: this.destino });
  }
  tocou(x, z, agora = Date.now()) {
    this.tocados = [...this.sinos(agora).filter((s) => s.x !== x || s.z !== z), { x, z, ate: agora + SINO_DURA }];
    this.versao++;
  }
  sinos(agora = Date.now()) {
    return this.tocados.filter((s) => s.ate > agora);
  }
  irPara(x, z, nome) {
    this.destino = { x, z, nome };
    this.#mudou();
  }
  desistir() {
    if (!this.destino) return;
    this.destino = null;
    this.#mudou();
  }
  // o destino vira um lugar guardado; devolve o marcador, ou null se não cabe mais nenhum
  guardar(simbolo) {
    if (!this.destino || this.lista.length >= LIMITE) return null;
    const { x, z } = this.destino;
    const m = { x, z, simbolo };
    this.lista.push(m);
    this.destino = null;
    this.#mudou();
    return m;
  }
  tirar(m) {
    this.lista = this.lista.filter((o) => o !== m);
    this.#mudou();
  }
  // quem chegou não precisa mais da seta; `onde` é o destino visto do lado de cá da caverna
  chegou(eu, onde) {
    if (!this.destino || onde.x !== this.destino.x || Math.hypot(onde.x - eu.x, onde.z - eu.z) > CHEGOU) return false;
    this.desistir();
    return true;
  }
}

// o pino com a ponta em (x, y); sem símbolo é o destino. `k` é o tamanho: 1 tem uns 40 pontos de altura
export function pino(g, x, y, simbolo, k = 1) {
  const { cor, risco } = SIMBOLOS[simbolo] ?? DESTINO;
  g.save();
  g.translate(x, y);
  g.scale(k, k);
  g.beginPath();
  g.arc(0, -24, 15, Math.PI * 0.8, Math.PI * 0.2);
  g.lineTo(0, 0);
  g.closePath();
  Object.assign(g, { fillStyle: cor, strokeStyle: '#17101c', lineWidth: 5, lineJoin: 'round' });
  g.stroke();
  g.fill();
  g.translate(0, -24);
  g.fillStyle = '#fff6e2';
  g.fill(new Path2D(risco));
  g.restore();
}
// a seta de quem joga, virada para `a`
export function setaDeQuemJoga(g, x, y, a, k = 1) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.scale(k, k);
  g.beginPath();
  for (const p of [[17, 0], [-12, -13], [-5, 0], [-12, 13]]) g.lineTo(...p);
  g.closePath();
  Object.assign(g, { fillStyle: '#fff', strokeStyle: '#17101c', lineWidth: 7, lineJoin: 'round' });
  g.stroke();
  g.fill();
  g.restore();
}
let retrato = null;
// o pino do destino como imagem, para a seta na beirada da tela
export function imagemDoDestino() {
  if (!retrato) {
    const c = Object.assign(document.createElement('canvas'), { width: 88, height: 88 });
    pino(c.getContext('2d'), 44, 84, null, 1.9);
    retrato = c.toDataURL();
  }
  return retrato;
}
