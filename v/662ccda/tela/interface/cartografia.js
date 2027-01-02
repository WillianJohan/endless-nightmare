// O chão do mapa e do minimapa: guarda os quadros já pintados, pede os que faltam ao cartógrafo e os põe na tela. O que ainda não
// foi visto fica transparente, com a beirada macia.
import { CHUNK } from '../../nucleo/dados/regras.js';
import { naCaverna } from '../../nucleo/cavernas.js';
import { blocosDe } from '../../nucleo/rocha.js';
import { LADO, RASCUNHO } from './arte/pintura.js';
import { CELA } from './explorado.js';

const LIMITE = 500; // quadros guardados
const PARADO = 60; // desenhos sem aparecer até um quadro poder dar lugar a outro
const POR_QUADRO = CHUNK / CELA; // celas de chão visto em cada lado de um quadro
const N = POR_QUADRO + 2; // com uma em volta, para a beirada emendar

export class Cartografia {
  constructor(explorado) {
    this.explorado = explorado;
    this.quadros = new Map(); // 'cx,cz' -> { fino, tela, pontos, lugares, nevoa, vez, cavou }
    this.pedido = null; // um de cada vez: o próximo sai do que faltava no último desenho
    this.falta = [];
    this.n = 0;
    this.vez = 0; // conta os desenhos, para saber que quadro está sem uso
    this.versao = 0; // sobe a cada quadro que chega
  }
  trocarTerreno(terreno) {
    if (this.terreno === terreno) return;
    this.terreno = terreno;
    this.quadros.clear();
    this.pedido = null;
    this.falta = [];
    this.versao++;
  }

  // ---- pedir e receber
  // primeiro o rascunho de tudo, depois o de verdade, do meio para fora
  #proximo() {
    if (this.pedido || !this.falta.length) return;
    const quer = this.falta.reduce((a, b) => (b.ordem < a.ordem ? b : a));
    if (!this.#temLugar(quer.chave)) return;
    this.falta = this.falta.filter((f) => f !== quer);
    this.#pedir(quer);
  }
  #pedir({ chave, cx, cz, fino }) {
    const { semente, versaoGerador: versao } = this.terreno;
    this.pedido = { n: ++this.n, chave, fino, cavou: this.#cavou(chave) };
    // quais vilas não existem neste mundo só o terreno do jogo sabe
    const vetadas = [...(this.terreno.vilas?.vetadas ?? [])];
    this.#oficina().postMessage({ n: this.n, semente, versao, cx, cz, fino, vetadas, cavados: this.#cavados(cx, cz) });
  }
  // quantas vezes se cavou neste chunk: mudou, o quadro dele é pintado de novo
  #cavou(chave) {
    return this.terreno.rocha.vezes.get(chave) ?? 0;
  }
  // os túneis daqui e dos vizinhos, que a semente não conta
  #cavados(cx, cz) {
    if (!naCaverna(cz * CHUNK)) return [];
    const lista = [];
    for (let b = -1; b <= 1; b++)
      for (let a = -1; a <= 1; a++) {
        const chave = `${cx + a},${cz + b}`;
        lista.push(...blocosDe(chave, this.terreno.registros.get(chave)?.cavado));
      }
    return lista;
  }
  #oficina() {
    if (this.oficina) return this.oficina;
    const receber = ({ data }) => this.#receber(data);
    try {
      this.oficina = new Worker(new URL('./cartografo.js', import.meta.url), { type: 'module' });
      this.oficina.addEventListener('message', receber);
      // navegador que não abre módulo em outra thread: pinta aqui mesmo
      this.oficina.addEventListener('error', () => this.#semOficina());
    } catch {
      this.#semOficina();
    }
    return this.oficina;
  }
  #semOficina() {
    const pintura = import('./arte/pintura.js');
    this.oficina = {
      postMessage: async (pedido) => {
        const { fazerQuadro } = await pintura;
        setTimeout(() => pedido.n === this.pedido?.n && this.#receber({ n: pedido.n, ...fazerQuadro(this.terreno, pedido) }), 30);
      },
    };
    this.pedido = null;
  }
  #receber({ n, pontos, lugares }) {
    if (n !== this.pedido?.n) return; // de um mundo que já ficou para trás
    const { chave, fino, cavou } = this.pedido;
    this.pedido = null;
    const antes = this.quadros.get(chave);
    this.quadros.set(chave, { fino, pontos, lugares: lugares ?? antes?.lugares ?? [], tela: null, nevoa: null, vez: this.vez, cavou });
    this.versao++;
    this.#proximo();
  }
  // cheio, sai o que não aparece há mais tempo; se tudo está à vista, não cabe mais nenhum
  #temLugar(chave) {
    if (this.quadros.has(chave) || this.quadros.size < LIMITE) return true;
    const [velho, q] = [...this.quadros].reduce((a, b) => (b[1].vez < a[1].vez ? b : a));
    return this.vez - q.vez > PARADO && this.quadros.delete(velho);
  }

  // ---- a névoa: quais celas em volta do quadro já foram vistas
  #vistas(cx, cz) {
    let s = '';
    for (let j = -1; j <= POR_QUADRO; j++)
      for (let i = -1; i <= POR_QUADRO; i++) s += this.explorado.vistos.has(`${cx * POR_QUADRO + i},${cz * POR_QUADRO + j}`) ? '1' : '0';
    return s;
  }
  #revelar(q, vistas) {
    if (q.nevoa === vistas) return;
    q.nevoa = vistas;
    const lado = q.fino ? LADO : RASCUNHO;
    q.tela ??= Object.assign(document.createElement('canvas'), { width: lado, height: lado });
    const imagem = new ImageData(new Uint8ClampedArray(q.pontos), lado, lado);
    if (vistas.includes('0'))
      for (let j = 0; j < lado; j++)
        for (let i = 0; i < lado; i++) {
          // entre os meios das quatro celas mais perto
          const a = ((i + 0.5) / lado) * POR_QUADRO + 0.5;
          const b = ((j + 0.5) / lado) * POR_QUADRO + 0.5;
          const k = Math.floor(b) * N + Math.floor(a);
          const [p, r] = [a % 1, b % 1];
          const v = (vistas[k] * (1 - p) + vistas[k + 1] * p) * (1 - r) + (vistas[k + N] * (1 - p) + vistas[k + N + 1] * p) * r;
          const t = Math.max(0, Math.min(1, (v - 0.15) / 0.6));
          imagem.data[(j * lado + i) * 4 + 3] = 255 * t * t * (3 - 2 * t);
        }
    // tudo à vista: não muda mais, e os pontos podem ir embora
    else q.pontos = null;
    q.tela.getContext('2d').putImageData(imagem, 0, 0);
  }

  // desenha o que cabe em `largura` x `altura`, com `meio` no centro e `escala` pontos por bloco, sem girar; devolve os lugares dos
  // quadros que apareceram
  desenhar(g, { meio, escala, largura, altura }) {
    const X = (cx) => Math.round(largura / 2 + (cx * CHUNK - meio.x) * escala);
    const Z = (cz) => Math.round(altura / 2 + (cz * CHUNK - meio.z) * escala);
    const [mx, mz] = [largura / 2 / escala, altura / 2 / escala];
    this.falta = [];
    const lugares = [];
    this.vez++;
    g.imageSmoothingEnabled = true;
    g.imageSmoothingQuality = 'high';
    for (let cz = Math.floor((meio.z - mz) / CHUNK); cz <= Math.floor((meio.z + mz) / CHUNK); cz++)
      for (let cx = Math.floor((meio.x - mx) / CHUNK); cx <= Math.floor((meio.x + mx) / CHUNK); cx++) {
        const vistas = this.#vistas(cx, cz);
        if (!vistas.includes('1')) continue;
        const chave = `${cx},${cz}`;
        const q = this.quadros.get(chave);
        const longe = Math.hypot((cx + 0.5) * CHUNK - meio.x, (cz + 0.5) * CHUNK - meio.z);
        const velho = q && q.cavou !== this.#cavou(chave);
        if ((!q?.fino || velho) && chave !== this.pedido?.chave) this.falta.push({ chave, cx, cz, fino: !!q, ordem: longe + (q && !velho ? 1e6 : 0) });
        if (!q) continue;
        q.vez = this.vez;
        lugares.push(...q.lugares);
        if (q.pontos) this.#revelar(q, vistas);
        const [x, z] = [X(cx), Z(cz)];
        g.drawImage(q.tela, x, z, X(cx + 1) - x, Z(cz + 1) - z);
      }
    this.#proximo();
    return lugares;
  }
}
