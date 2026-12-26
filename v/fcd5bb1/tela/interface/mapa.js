// O mapa dos lugares já visitados. O que foi visto fica guardado neste aparelho, por mundo.
import { el } from './base.js';
import { retratoBoneco } from './arte/boneco.js';
import { iconeDe } from './arte/icones.js';
import { arrumar, juntarMarcas, enquadrar, rumos, ESCALA } from './arranjo.js';
import { ladoDeCa, naCaverna } from '../../nucleo/cavernas.js';
import { PECAS } from '../../nucleo/dados/itens.js';

const CELA = 8; // blocos por quadradinho visto
const VE = 18; // até onde se enxerga em volta, em blocos
export const CORES = {
  floresta: '#5f8058', pinheiral: '#3f6a62', campina: '#94a05a', brejo: '#5e7a6a', outonal: '#a8743c', rochedo: '#8c8a80',
  nevado: '#cdd5dd', cogumelal: '#7d6a98', cinzas: '#645e5c', costa: '#cdb680', caverna: '#6d6684', vazio: '#2a1d2e',
};
export const AGUA = '#2f7480';
const LARGURA = 880;
const ALTURA = 405; // a mesma proporção da moldura: o desenho não estica
// das construções de quem joga, o que vale achar de novo
const MARCAVEL = (tipo) => !!(PECAS[tipo] && (PECAS[tipo].cozinha || PECAS[tipo].camas || tipo === 'bancada' || tipo.startsWith('bau')));

export class Mapa {
  constructor() {
    this.tela = el('canvas.cartografia', { width: LARGURA, height: ALTURA, 'data-teste': 'mapa' });
    // um botão por marca, por cima do desenho: o nome aparece com o ponteiro ou o foco
    this.alvos = el('.marcas');
    this.balao = el('.nome-mapa', { hidden: true, 'data-teste': 'nome-mapa' });
    // o que está fora do papel: uma seta por direção
    this.fora = el('.rumos');
    const bt = (nome, rotulo, texto, fn) =>
      el('button', { ariaLabel: rotulo, title: rotulo, 'data-foco': `mapa:${nome}`, 'data-teste': nome, onclick: fn }, texto);
    this.aumento = el('.aumento', {}, bt('aproximar', 'Aproximar', '+', () => this.zoom(1.4)),
      bt('afastar', 'Afastar', '−', () => this.zoom(1 / 1.4)), bt('ver-tudo', 'Ver tudo', 'Ver tudo', () => this.enquadrar()));
    // os botões ficam embaixo do desenho, para não taparem lugar nem seta
    this.moldura = el('.moldura', {}, this.tela, this.alvos, this.fora, this.balao);
    this.raiz = el('.cartaz', {}, this.moldura, this.aumento);
    this.obras = new Map(); // chunk -> [[id, tipo, x, z]] do que quem joga construiu
    this.conta = 0;
    this.vistos = new Set();
    this.onde = null;
    this.nome = null;
    this.escala = ESCALA.normal; // pixels do desenho por bloco
    this.centro = null; // o meio do papel no mundo; null enquadra tudo sozinho
    this.meio = { x: 0, z: 0 };
    this.#gestos();
  }
  // um dedo ou o mouse arrasta; a roda e a pinça aproximam. O toque curto continua chegando no botão.
  #gestos() {
    const dedos = new Map();
    const distancia = () => {
      const [a, b] = [...dedos.values()];
      return b ? Math.hypot(a.x - b.x, a.y - b.y) : 0;
    };
    this.moldura.addEventListener('wheel', (e) => this.zoom(e.deltaY > 0 ? 0.8 : 1.25), { passive: true });
    this.moldura.addEventListener('pointerdown', (e) => {
      dedos.set(e.pointerId, { x: e.clientX, y: e.clientY, andou: 0 });
    });
    this.moldura.addEventListener('pointermove', (e) => {
      const d = dedos.get(e.pointerId);
      if (!d) return;
      if (!e.buttons) {
        dedos.delete(e.pointerId); // soltou fora do mapa
        return;
      }
      const antes = distancia();
      const [dx, dy] = [e.clientX - d.x, e.clientY - d.y];
      Object.assign(d, { x: e.clientX, y: e.clientY, andou: d.andou + Math.hypot(dx, dy) });
      if (d.andou < 6) return;
      if (!this.moldura.hasPointerCapture(e.pointerId)) this.moldura.setPointerCapture(e.pointerId);
      if (dedos.size > 1) {
        if (antes > 20) this.zoom(distancia() / antes);
      } else {
        const k = LARGURA / (this.tela.clientWidth || LARGURA);
        this.arrastar(-dx * k, -dy * k);
      }
    });
    for (const fim of ['pointerup', 'pointercancel']) this.moldura.addEventListener(fim, (e) => dedos.delete(e.pointerId));
  }
  // volta à vista que mostra tudo
  enquadrar() {
    this.centro = null;
    this.visto = null;
  }
  // nome identifica o mundo neste aparelho; null não guarda (mundo de teste)
  trocarMundo(nome) {
    this.nome = nome && `en-mapa-${nome}`;
    this.vistos = new Set();
    this.onde = null;
    this.centro = null;
    this.obras = new Map();
    this.visto = null;
    try {
      if (this.nome) this.vistos = new Set(JSON.parse(localStorage.getItem(this.nome) ?? '[]'));
      if (this.nome) this.obras = new Map(JSON.parse(localStorage.getItem(`${this.nome}-obras`) ?? '[]'));
    } catch {
      /* sem acesso: vale só nesta visita */
    }
  }
  marcar(x, z) {
    const onde = `${Math.floor(x / 4)},${Math.floor(z / 4)}`;
    if (onde === this.onde) return;
    this.onde = onde;
    let novo = false;
    for (let cz = Math.floor((z - VE) / CELA); cz <= Math.floor((z + VE) / CELA); cz++)
      for (let cx = Math.floor((x - VE) / CELA); cx <= Math.floor((x + VE) / CELA); cx++) {
        const k = `${cx},${cz}`;
        if (this.vistos.has(k) || Math.hypot((cx + 0.5) * CELA - x, (cz + 0.5) * CELA - z) > VE + 3) continue;
        this.vistos.add(k);
        novo = true;
      }
    if (!novo || !this.nome) return;
    try {
      localStorage.setItem(this.nome, JSON.stringify([...this.vistos].slice(-12000)));
    } catch {
      /* sem espaço: o mapa só não é lembrado */
    }
  }
  // guarda o que há construído nos pedaços do mundo que este aparelho conhece: o visitante esquece o que fica longe
  anotar(terreno, ja = false) {
    if (!ja && this.conta++ % 90) return;
    let mudou = false;
    for (const [chave, r] of terreno.registros ?? []) {
      const lista = Object.values(r.pecas)
        .filter((p) => MARCAVEL(p.tipo))
        .map((p) => [p.id, p.tipo, p.x, p.z]);
      if (JSON.stringify(this.obras.get(chave) ?? []) === JSON.stringify(lista)) continue;
      if (lista.length) this.obras.set(chave, lista);
      else this.obras.delete(chave);
      mudou = true;
    }
    if (!mudou) return;
    this.visto = null;
    if (!this.nome) return;
    try {
      localStorage.setItem(`${this.nome}-obras`, JSON.stringify([...this.obras]));
    } catch {
      /* sem espaço: as marcas só não são lembradas */
    }
  }
  viu(x, z) {
    return this.vistos.has(`${Math.floor(x / CELA)},${Math.floor(z / CELA)}`);
  }
  // mexendo no mapa, ele para de se enquadrar sozinho
  #soltar() {
    this.centro ??= { ...this.meio };
    this.visto = null;
  }
  zoom(k) {
    this.#soltar();
    this.escala = Math.max(ESCALA.menor, Math.min(ESCALA.maior, this.escala * k));
  }
  // em pixels do desenho
  arrastar(dx, dy) {
    this.#soltar();
    this.centro.x += dx / this.escala;
    this.centro.z += dy / this.escala;
  }
  desenhar(v) {
    const { eu, terreno } = v;
    const onde = `${Math.floor(eu.x)},${Math.floor(eu.z)}`;
    const vista = this.centro ? `${this.centro.x},${this.centro.z},${this.escala}` : '';
    const chave = `${onde}|${this.vistos.size}|${vista}|${eu.trouxas.length}|${eu.cama?.id}`;
    const amigos = v.jogadores.filter((j) => j.id !== eu.id && j.on && !j.morto);
    const junto = chave + amigos.map((j) => `${Math.floor(j.x)},${Math.floor(j.z)}`).join();
    this.anotar(terreno);
    if (this.visto === junto) return;
    this.anotar(terreno, true);
    this.visto = junto;
    const g = this.tela.getContext('2d');
    const { width: w, height: h } = this.tela;
    const marcas = this.#oQueMarcar(v, amigos);
    if (this.centro) this.meio = { ...this.centro };
    else {
      const tudo = enquadrar(marcas, { largura: w, altura: h });
      this.meio = { x: tudo.x, z: tudo.z };
      this.escala = tudo.escala;
    }
    const e = this.escala;
    const px = (x) => w / 2 + (x - this.meio.x) * e;
    const pz = (z) => h / 2 + (z - this.meio.z) * e;
    g.fillStyle = '#d9bb85';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#c4a06c';
    g.lineWidth = 2;
    for (let x = -h; x < w; x += 16) {
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x + h, h);
      g.stroke();
    }
    // de longe, uma amostra por quadradinho basta
    const meio = CELA * e < 10 ? CELA : CELA / 2;
    const passos = meio === CELA ? [[0, 0]] : [[0, 0], [meio, 0], [0, meio], [meio, meio]];
    for (const k of this.vistos) {
      const [cx, cz] = k.split(',').map(Number);
      const x = cx * CELA;
      const z = cz * CELA;
      if (px(x + CELA) < 0 || px(x) > w || pz(z + CELA) < 0 || pz(z) > h) continue;
      for (const [dx, dz] of passos) {
        const mx = x + dx + meio / 2;
        const mz = z + dz + meio / 2;
        g.fillStyle = terreno.margem(mx, mz) < 0 ? AGUA : (CORES[terreno.bioma(mx, mz)] ?? CORES.campina);
        g.fillRect(Math.floor(px(x + dx)), Math.floor(pz(z + dz)), Math.ceil(meio * e) + 1, Math.ceil(meio * e) + 1);
      }
    }
    const dentro = [];
    const fora = [];
    for (const m of marcas) {
      const p = { ...m, x: px(m.x), y: pz(m.z), d: Math.round(Math.hypot(m.x - eu.x, m.z - eu.z)) };
      (p.x < 0 || p.x > w || p.y < 0 || p.y > h ? fora : dentro).push(p);
    }
    this.#marcas(g, dentro, this.#setas(g, rumos(fora, { largura: w, altura: h })));
  }
  // em ordem de importância: quem vem antes fica no lugar certo e ganha o nome primeiro
  #oQueMarcar(v, amigos) {
    const { eu, terreno } = v;
    const marcas = [];
    // o que está do outro lado de uma caverna aparece na boca dela
    const marca = (chave, x, z, src, lado, nome, tipo) => marcas.push({ chave, ...ladoDeCa(terreno, eu, { x, z }), src, lado, nome, tipo });
    marca('eu', eu.x, eu.z, retratoBoneco(eu.skin, 64, true), 52, 'Você');
    eu.trouxas.forEach((t, k) => marca(`trouxa${k}`, t.x, t.z, iconeDe('trouxa'), 40, 'Trouxa'));
    const obras = [...this.obras.values()].flat();
    const cama = eu.cama && obras.find(([id]) => id === eu.cama.id);
    if (eu.cama) marca('cama', eu.cama.x, eu.cama.z, iconeDe(cama?.[1] ?? 'barraca'), 44, 'Sua cama');
    for (const j of amigos) marca(`amigo${j.id}`, j.x, j.z, retratoBoneco(j.skin, 64, true), 48, j.nome);
    for (const [id, tipo, x, z] of obras)
      if (id !== eu.cama?.id && naCaverna(z) === naCaverna(eu.z))
        marca(id, x + PECAS[tipo].w / 2, z + PECAS[tipo].h / 2, iconeDe(tipo), 34, PECAS[tipo].nome, tipo);
    // lugares descobertos, quando o terreno souber contá-los
    for (const l of terreno.lugaresPerto?.(eu.x, eu.z, 600) ?? [])
      if (this.viu(l.x, l.z)) marca(`lugar${l.id}`, l.x, l.z, iconeDe('mapa'), 36, l.nome);
    return marcas;
  }
  // as setas da beirada, reaproveitadas como as marcas; devolve o espaço que cada uma toma no papel
  #setas(g, lista) {
    g.font = '20px Londrina';
    const antes = new Map([...this.fora.children].map((b) => [b.dataset.foco, b]));
    const tapados = lista.map((r) => {
      const [m] = r.marcas;
      const mais = r.marcas.length - 1;
      const texto = `${m.nome} · ${m.d} m${mais ? ` · +${mais}` : ''}`;
      const chave = `rumo:${r.lado}`;
      let b = antes.get(chave);
      antes.delete(chave);
      if (!b) {
        b = el('button.rumo', { 'data-foco': chave, 'data-teste': 'rumo' }, el('i'), el('span'));
        // apertar a seta leva o mapa até o primeiro da fila
        b.addEventListener('click', () => this.#irAte(b));
        this.fora.append(b);
      }
      b.ariaLabel = r.marcas.map((o) => `${o.nome}, ${o.d} m`).join('; ');
      b.title = b.ariaLabel;
      b.lastChild.textContent = texto;
      b.firstChild.style.rotate = `${r.a}rad`;
      Object.assign(b.dataset, { x: m.x, y: m.y });
      Object.assign(b.style, {
        left: `${(r.x / LARGURA) * 100}%`,
        top: `${(r.y / ALTURA) * 100}%`,
        translate: `-${(r.x / LARGURA) * 100}% -${(r.y / ALTURA) * 100}%`,
      });
      const larg = g.measureText(texto).width + 40;
      const esq = r.x * (1 - larg / LARGURA);
      return { left: esq, right: esq + larg, top: r.y * (1 - 34 / ALTURA), bottom: r.y * (1 - 34 / ALTURA) + 34 };
    });
    for (const b of antes.values()) b.remove();
    return tapados;
  }
  #irAte(b) {
    const x = this.meio.x + (Number(b.dataset.x) - LARGURA / 2) / this.escala;
    const z = this.meio.z + (Number(b.dataset.y) - ALTURA / 2) / this.escala;
    this.centro = { x, z };
    this.visto = null;
  }
  #marcas(g, marcas, tapados) {
    g.font = '20px Londrina';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    const juntas = juntarMarcas(marcas).map((m) => ({ ...m, largura: g.measureText(m.nome).width }));
    const postas = arrumar(juntas, { largura: LARGURA, altura: ALTURA }, tapados);
    this.postas = postas;
    g.strokeStyle = '#17101c';
    g.lineWidth = 3;
    for (const m of postas) {
      if (Math.hypot(m.x - m.em.x, m.y - m.em.y) < 4) continue;
      g.beginPath();
      g.moveTo(m.em.x, m.em.y);
      g.lineTo(m.x, m.y);
      g.stroke();
      g.fillStyle = '#17101c';
      g.fillRect(m.em.x - 3, m.em.y - 3, 6, 6);
    }
    // de trás para a frente: o mais importante fica por cima
    for (const m of [...postas].reverse()) {
      let img = IMAGENS.get(m.src);
      if (!img) {
        img = Object.assign(new Image(), { src: m.src, onload: () => (this.visto = null) });
        IMAGENS.set(m.src, img);
      }
      if (img.complete) g.drawImage(img, m.x - m.lado / 2, m.y - m.lado / 2, m.lado, m.lado);
    }
    g.lineWidth = 5;
    g.lineJoin = 'round';
    g.fillStyle = '#fff6e2';
    for (const { rotulo, nome } of postas) {
      if (!rotulo) continue;
      g.strokeText(nome, rotulo.x, rotulo.y);
      g.fillText(nome, rotulo.x, rotulo.y);
    }
    this.#botoes(postas);
  }
  // os botões são reaproveitados, para o foco do controle não se perder a cada redesenho
  #botoes(postas) {
    const antes = new Map([...this.alvos.children].map((b) => [b.dataset.foco, b]));
    for (const m of postas) {
      const nome = `mapa:${m.chave}`;
      let b = antes.get(nome);
      antes.delete(nome);
      if (!b) {
        const some = () => (this.balao.hidden = true);
        b = el('button.marca-mapa', {
          'data-foco': nome,
          'data-teste': 'marca',
          onpointerenter: () => this.#dizer(b),
          onpointerleave: some,
          onfocus: () => this.#dizer(b),
          onblur: some,
        });
        this.alvos.append(b);
      }
      b.ariaLabel = m.nome;
      Object.assign(b.dataset, { x: m.x, y: m.y, lado: m.lado });
      Object.assign(b.style, {
        left: `${((m.x - m.lado / 2) / LARGURA) * 100}%`,
        top: `${((m.y - m.lado / 2) / ALTURA) * 100}%`,
        width: `${(m.lado / LARGURA) * 100}%`,
        height: `${(m.lado / ALTURA) * 100}%`,
      });
    }
    for (const b of antes.values()) b.remove();
  }
  // o nome por inteiro, junto da marca e sem sair da moldura
  #dizer(b) {
    const { balao } = this;
    balao.textContent = b.ariaLabel;
    balao.hidden = false;
    const w = this.tela.clientWidth;
    const k = w / LARGURA;
    const x = Number(b.dataset.x) * k;
    const y = Number(b.dataset.y) * k;
    const meia = (Number(b.dataset.lado) * k) / 2;
    const acima = y - meia - balao.offsetHeight - 2;
    balao.style.left = `${Math.max(2, Math.min(w - balao.offsetWidth - 2, x - balao.offsetWidth / 2))}px`;
    balao.style.top = `${acima >= 2 ? acima : y + meia + 2}px`;
  }
}
const IMAGENS = new Map();
