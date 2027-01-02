// O mapa em tela cheia: onde se está, o destino, os lugares guardados e o que já foi descoberto. Um toque escolhe o destino; o norte
// é sempre para cima. O chão vem da Cartografia, o que foi visto do Explorado e os pinos dos Marcadores.
import { lugaresDasMissoes } from './missoesTextos.js';
import { el, icone, svg } from './base.js';
import { retratoBoneco } from './arte/boneco.js';
import { iconeDe } from './arte/icones.js';
import { arrumar, enquadrar, juntarMarcas, naBeirada, ESCALA } from './arranjo.js';
import { Explorado } from './explorado.js';
import { Cartografia } from './cartografia.js';
import { Marcadores, SIMBOLOS, pino, setaDeQuemJoga } from './marcadores.js';
import { glifo } from '../entrada/glifos.js';
import { ladoDeCa, noTerreo } from '../../nucleo/andares.js';
import { nivelDe } from '../../nucleo/cavernas.js';
import { marcaDaArea } from '../../nucleo/cidade/area.js';
import { pintarCidade } from './areaDaCidade.js';
import { PECAS } from '../../nucleo/dados/itens.js';

const DE_PERTO = 5; // pontos por bloco: daqui para cima aparecem os nomes dos lugares
const MOSTRA_OBRAS = 3.5; // e daqui, as construções
const FOLGA = { cima: 70, baixo: 90, lado: 34 }; // o que os botões tapam em volta
const VELOCIDADE = 620; // pontos por segundo, andando pelo mapa sem o mouse
const TINTA = '#17101c';
const CREME = '#fff6e2';

export class Mapa {
  constructor(painel) {
    this.p = painel;
    this.explorado = new Explorado();
    this.marcadores = new Marcadores();
    this.cartografia = new Cartografia(this.explorado);
    this.filtros = { lugares: true, obras: true };
    this.escala = ESCALA.normal; // pontos da tela por bloco
    this.meio = { x: 0, z: 0 };
    this.alvos = []; // o que dá para tocar: { x, y, raio, nome, em, marcador? }
    this.escolhido = null; // o marcador guardado que a ficha mostra
    this.tela = el('canvas.cartografia', { 'data-teste': 'mapa' });
    this.balao = el('.nome-mapa', { hidden: true, 'data-teste': 'nome-mapa' });
    this.ficha = el('.ficha-mapa', { 'data-teste': 'ficha-mapa' });
    const bt = (nome, rotulo, texto, fn) => el('button', { ariaLabel: rotulo, title: rotulo, 'data-teste': nome, onclick: fn }, texto);
    const filtro = (nome, texto) =>
      el('button.ligado', {
        ariaPressed: 'true',
        'data-teste': `filtro-${nome}`,
        onclick: ({ currentTarget: b }) => {
          this.filtros[nome] = !this.filtros[nome];
          b.ariaPressed = String(this.filtros[nome]);
          b.classList.toggle('ligado', this.filtros[nome]);
          this.visto = null;
        },
      }, texto);
    this.raiz = el('.atlas', { hidden: true, 'data-teste': 'atlas', role: 'dialog', ariaLabel: 'Mapa' },
      this.tela,
      el('i.mira-mapa'),
      el('.filtros-mapa', {}, filtro('lugares', 'Lugares'), filtro('obras', 'Construções')),
      el('.rosa', { role: 'img', ariaLabel: 'O norte é para cima' }, el('i'), el('b', {}, 'N'),
        ...['S', 'L', 'O'].map((t) => el('span', {}, t))),
      el('.lupas-mapa', {},
        bt('aproximar', 'Aproximar', '+', () => this.zoom(1.4)),
        bt('afastar', 'Afastar', '−', () => this.zoom(1 / 1.4)),
        bt('onde-estou', 'Onde estou', 'Eu', () => this.acharQuemJoga()), bt('ver-tudo', 'Ver tudo', 'Tudo', () => this.verTudo())),
      bt('fechar-mapa', 'Fechar', icone('fecha'), () => this.fechar()),
      this.ficha,
      this.balao,
    );
    this.#gestos();
  }
  // nome identifica o mundo neste aparelho; null não guarda (mundo de teste)
  trocarMundo(nome) {
    const chave = nome && `en-mapa-${nome}`;
    this.explorado.trocarMundo(chave);
    this.marcadores.trocarMundo(chave);
    this.escolhido = null;
    this.visto = null;
    this.fechar();
  }

  // ---- abrir, fechar e andar pelo mapa
  get aberto() {
    return !this.raiz.hidden;
  }
  abrir() {
    this.raiz.hidden = false;
    this.escolhido = null;
    this.visto = null;
    this.acharQuemJoga();
  }
  fechar() {
    this.raiz.hidden = true;
    this.balao.hidden = true;
  }
  acharQuemJoga() {
    const { eu } = this.p;
    if (eu) this.meio = { x: eu.x, z: noTerreo(eu.z) };
  }
  verTudo() {
    if (!this.v) return;
    const [largura, altura] = this.#medidas();
    const { x, z, escala } = enquadrar(this.#importantes(this.v), { largura, altura }, { x: 80, y: 110 });
    Object.assign(this, { meio: { x, z }, escala });
  }
  // `em` é o ponto da tela que fica parado; sem ele, o meio
  zoom(k, em) {
    const antes = this.escala;
    this.escala = Math.max(ESCALA.menor, Math.min(ESCALA.maior, antes * k));
    if (!em) return;
    const [w, h] = this.#medidas();
    this.meio.x += (em.x - w / 2) * (1 / antes - 1 / this.escala);
    this.meio.z += (em.y - h / 2) * (1 / antes - 1 / this.escala);
  }
  // em pontos da tela
  arrastar(dx, dy) {
    this.meio.x += dx / this.escala;
    this.meio.z += dy / this.escala;
  }
  // teclado e controle: a direção anda pelo mapa e a mira do meio escolhe
  andar([x, y], dt) {
    if (x || y) this.arrastar(x * VELOCIDADE * dt, y * VELOCIDADE * dt);
  }
  confirmar() {
    const [w, h] = this.#medidas();
    this.escolher(w / 2, h / 2);
  }
  // tira o que a ficha mostra: o marcador escolhido ou, sem nenhum, o destino
  tirar() {
    if (this.escolhido) this.marcadores.tirar(this.escolhido);
    else this.marcadores.desistir();
    this.escolhido = null;
    this.cheio = false;
  }
  guardarComo(simbolo) {
    if (!simbolo || !this.marcadores.destino) return;
    this.escolhido = this.marcadores.guardar(simbolo);
    this.cheio = !this.escolhido;
  }
  // tocou no mapa: um marcador guardado abre a ficha dele; qualquer outro ponto vira o destino
  escolher(x, y) {
    const alvo = this.#noPonto(x, y);
    this.cheio = false;
    this.escolhido = alvo?.marcador ?? null;
    if (this.escolhido) return;
    const [w, h] = this.#medidas();
    const em = alvo?.em ?? { x: this.meio.x + (x - w / 2) / this.escala, z: this.meio.z + (y - h / 2) / this.escala };
    if (alvo?.destino) return;
    this.marcadores.irPara(em.x, em.z, alvo?.nome);
  }
  #noPonto(x, y) {
    const perto = this.alvos.map((a) => ({ a, d: Math.hypot(a.x - x, a.y - y) - a.raio })).filter(({ d }) => d < 6);
    return perto.sort((p, q) => p.d - q.d)[0]?.a ?? null;
  }
  #medidas() {
    return [this.tela.clientWidth || innerWidth, this.tela.clientHeight || innerHeight];
  }

  // um dedo ou o mouse arrasta, a roda e a pinça aproximam, e o toque curto escolhe
  #gestos() {
    const { tela } = this;
    const dedos = new Map();
    let gesto = 0; // quanto se andou desde que o primeiro dedo encostou
    const ponto = (e) => {
      const r = tela.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const vao = () => {
      const [a, b] = [...dedos.values()];
      return b ? { d: Math.hypot(a.x - b.x, a.y - b.y), em: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 } } : null;
    };
    tela.addEventListener('contextmenu', (e) => e.preventDefault());
    tela.addEventListener('wheel', (e) => {
      e.preventDefault();
      this.zoom(e.deltaY > 0 ? 0.85 : 1.18, ponto(e));
    }, { passive: false });
    tela.addEventListener('pointerdown', (e) => {
      if (e.button) return;
      if (!dedos.size) gesto = 0;
      dedos.set(e.pointerId, ponto(e));
      if (dedos.size > 1) gesto = Infinity; // pinça nunca vira toque
      tela.setPointerCapture(e.pointerId);
    });
    tela.addEventListener('pointermove', (e) => {
      const agora = ponto(e);
      const de = dedos.get(e.pointerId);
      if (!de) {
        if (e.pointerType === 'mouse') this.#dizer(this.#noPonto(agora.x, agora.y));
        return;
      }
      const antes = vao();
      const [dx, dy] = [agora.x - de.x, agora.y - de.y];
      dedos.set(e.pointerId, agora);
      gesto += Math.hypot(dx, dy);
      if (gesto < 8) return;
      this.#dizer(null);
      this.arrastar(-dx / dedos.size, -dy / dedos.size);
      if (antes?.d > 20) this.zoom(vao().d / antes.d, antes.em);
    });
    tela.addEventListener('pointerup', (e) => {
      if (dedos.delete(e.pointerId) && gesto < 8) this.escolher(...Object.values(ponto(e)));
    });
    tela.addEventListener('pointercancel', (e) => dedos.delete(e.pointerId));
    tela.addEventListener('pointerleave', () => this.#dizer(null));
  }
  // o nome de um ponto sem rótulo, junto dele e sem sair da tela
  #dizer(alvo) {
    const { balao } = this;
    this.tela.classList.toggle('sobre', !!alvo);
    balao.hidden = !alvo?.nome;
    if (balao.hidden) return;
    balao.textContent = alvo.nome;
    const [w] = this.#medidas();
    const acima = alvo.y - alvo.raio - balao.offsetHeight - 4;
    balao.style.left = `${Math.max(4, Math.min(w - balao.offsetWidth - 4, alvo.x - balao.offsetWidth / 2))}px`;
    balao.style.top = `${acima > 4 ? acima : alvo.y + alvo.raio + 4}px`;
  }

  // ---- o que aparece
  // quem joga primeiro; depois, em ordem, o que nunca some do mapa: fora do papel, vai para a beirada
  #importantes(v) {
    const { eu, terreno } = v;
    const cama = eu.cama && [...this.explorado.obras.values()].flat().find(([id]) => id === eu.cama.id);
    const { destino } = this.marcadores;
    return [
      { eu: true, x: eu.x, z: eu.z, nome: 'Você', lado: 44 },
      destino && { destino: true, x: destino.x, z: destino.z, nome: destino.nome ?? 'Destino', lado: 44 },
      ...eu.trouxas.map((t) => ({ x: t.x, z: t.z, src: iconeDe('trouxa'), nome: 'Trouxa', lado: 40 })),
      ...this.marcadores.sinos().map((s) => ({ x: s.x, z: s.z, src: iconeDe('sino'), nome: 'Sino tocando', lado: 44 })),
      eu.cama && { x: eu.cama.x, z: eu.cama.z, src: iconeDe(cama?.[1] ?? 'barraca'), nome: 'Sua cama', lado: 42 },
      v.cidade && { x: v.cidade.x + 0.5, z: v.cidade.z + 0.5, src: iconeDe('carretelMestre'), nome: v.cidade.nome, lado: 42 },
      ...lugaresDasMissoes(v).map((o) => ({ x: o.x, z: o.z, src: iconeDe(o.ic), nome: o.nome, lado: 42 })),
      ...v.jogadores.filter((j) => j.id !== eu.id && j.on && !j.morto)
        .map((j) => ({ x: j.x, z: j.z, src: retratoBoneco(j.skin, 64, true), nome: j.nome, lado: 46 })),
    ].filter(Boolean).map((m) => ({ ...m, ...ladoDeCa(terreno, eu, { x: m.x, z: m.z }) }));
  }
  #obras({ eu }) {
    if (!this.filtros.obras || this.escala < MOSTRA_OBRAS) return [];
    return [...this.explorado.obras.values()].flat()
      .filter(([id, , , z]) => id !== eu.cama?.id && nivelDe(z) === nivelDe(eu.z))
      .map(([, tipo, x, z]) => {
        const { w, h, nome } = PECAS[tipo];
        return { tipo, x: x + w / 2, z: noTerreo(z) + h / 2, src: iconeDe(tipo), nome, lado: 32 };
      });
  }
  desenhar(v) {
    this.v = v;
    const { eu, terreno } = v;
    const [w, h] = this.#medidas();
    this.cartografia.trocarTerreno(terreno);
    const gente = v.jogadores.filter((j) => j.on).map((j) => `${Math.floor(j.x * 2)},${Math.floor(j.z * 2)}`).join();
    const chave = [w, h, this.meio.x, this.meio.z, this.escala, gente, eu.a, eu.trouxas.length, eu.cama?.id, this.explorado.vistos.size,
      this.explorado.versao, this.marcadores.versao, this.marcadores.sinos().length, this.marcadores.lista.indexOf(this.escolhido), this.cartografia.versao,
      this.prontas, v.cidade && [v.cidade.nome, marcaDaArea(v.cidade)], lugaresDasMissoes(v).map((o) => o.id).join()].join('|');
    this.#ficha(eu, terreno);
    if (this.visto === chave) return;
    this.visto = chave;
    const nitidez = Math.min(2, devicePixelRatio || 1);
    if (this.tela.width !== Math.round(w * nitidez) || this.tela.height !== Math.round(h * nitidez))
      Object.assign(this.tela, { width: Math.round(w * nitidez), height: Math.round(h * nitidez) });
    const g = this.tela.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0);
    this.#papel(g, this.tela.width, this.tela.height, nitidez);
    const { width: largura, height: altura } = this.tela;
    const lugares = this.cartografia.desenhar(g, { meio: this.meio, escala: this.escala * nitidez, largura, altura });
    g.setTransform(nitidez, 0, 0, nitidez, 0, 0);
    this.#marcas(g, v, w, h, this.filtros.lugares ? lugares.filter((l) => this.explorado.viu(l.x, l.z)) : []);
  }
  #papel(g, w, h, nitidez) {
    g.fillStyle = '#d9bb85';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#cfae78';
    g.lineWidth = 1.5 * nitidez;
    g.beginPath();
    for (let x = -h; x < w; x += 18 * nitidez) {
      g.moveTo(x, 0);
      g.lineTo(x + h, h);
    }
    g.stroke();
  }
  #marcas(g, v, w, h, descobertos) {
    const e = this.escala;
    const tela = { largura: w, altura: h };
    const em = (m) => ({ x: w / 2 + (m.x - this.meio.x) * e, y: h / 2 + (m.z - this.meio.z) * e });
    const cabe = ({ x, y }) => x > -20 && y > -20 && x < w + 20 && y < h + 40;
    Object.assign(g, { font: '20px Londrina', textAlign: 'center', textBaseline: 'middle', lineJoin: 'round' });
    const medir = (m) => ({ ...m, largura: g.measureText(m.nome).width });
    this.alvos = [];
    const alvo = (p, raio, mais) => this.alvos.push({ ...p, raio, ...mais });

    if (v.cidade && !nivelDe(this.meio.z)) pintarCidade(g, v.cidade, (x, z) => em({ x, z }), e);
    const lugares = descobertos.map((l) => ({ nome: l.nome, em: { x: l.x, z: l.z }, ...em(l) })).filter(cabe);
    g.fillStyle = CREME;
    g.strokeStyle = TINTA;
    g.lineWidth = 3;
    for (const l of lugares) {
      g.beginPath();
      g.arc(l.x, l.y, e < 1.5 ? 3.5 : 5.5, 0, 7);
      g.stroke();
      g.fill();
      alvo({ x: l.x, y: l.y }, 7, { nome: l.nome, em: l.em });
    }

    const guardados = this.marcadores.lista.map((m) => ({ marcador: m, ...em(ladoDeCa(v.terreno, v.eu, m)) })).filter(cabe);
    const importantes = this.#importantes(v).map((m) => {
      const p = em(m);
      return { ...m, em: { x: m.x, z: m.z }, ...p, ...naBeirada(p, tela, FOLGA) };
    });
    // as construções saem de cima umas das outras; o que importa mais e os pinos ficam onde estão
    const pinos = guardados.map((m) => ({ left: m.x - 16, right: m.x + 16, top: m.y - 40, bottom: m.y }));
    const eu = importantes[0];
    const obras = juntarMarcas(this.#obras(v).map((o) => ({ ...o, em: { x: o.x, z: o.z }, ...em(o) })).filter(cabe));
    const postas = arrumar([...importantes, ...obras].map((m) => ({ ...medir(m), ponto: m.em })), tela, pinos);
    const rotulos = (l) => l.filter((m) => m.rotulo).map((m) => ({ nome: m.nome, x: m.rotulo.x, y: m.rotulo.y }));
    const escritos = rotulos(postas);
    if (e >= DE_PERTO) {
      const corpo = ({ x, y, lado }) => ({ left: x - lado / 2, right: x + lado / 2, top: y - lado / 2, bottom: y + lado / 2 });
      const ocupado = [...pinos, ...postas.flatMap((m) => [corpo(m), m.rotulo]).filter(Boolean)];
      escritos.push(...rotulos(arrumar(lugares.map((l) => ({ ...medir(l), lado: 14 })), tela, ocupado)));
    }

    const destino = importantes.find((m) => m.destino);
    if (destino) {
      g.strokeStyle = '#c04bd8';
      g.lineWidth = 5;
      g.lineCap = 'round';
      g.setLineDash([2, 10]);
      g.beginPath();
      g.moveTo(...Object.values(em(v.eu)));
      g.lineTo(destino.x, destino.y);
      g.stroke();
      g.setLineDash([]);
    }
    for (const m of [...postas].reverse()) {
      if (m.eu || m.destino) continue;
      this.#desenho(g, m.src, m.x, m.y, m.fora ? m.lado * 0.8 : m.lado);
      alvo({ x: m.x, y: m.y }, m.lado * 0.4, { nome: m.nome, em: m.ponto });
    }
    for (const m of guardados) {
      if (m.marcador === this.escolhido) {
        g.fillStyle = '#fff6e299';
        g.beginPath();
        g.arc(m.x, m.y - 22, 27, 0, 7);
        g.fill();
      }
      pino(g, m.x, m.y, m.marcador.simbolo);
      alvo({ x: m.x, y: m.y - 22 }, 18, { nome: SIMBOLOS[m.marcador.simbolo].nome, marcador: m.marcador });
    }
    setaDeQuemJoga(g, eu.x, eu.y, v.eu.a ?? 0, eu.fora ? 0.9 : 1.15);
    if (destino) {
      pino(g, destino.x, destino.y, null, 1.15);
      alvo({ x: destino.x, y: destino.y - 25 }, 20, { nome: destino.nome, destino: true });
    }
    g.lineWidth = 5;
    g.strokeStyle = TINTA;
    g.fillStyle = CREME;
    for (const { nome, x, y } of escritos) {
      g.strokeText(nome, x, y);
      g.fillText(nome, x, y);
    }
  }
  #desenho(g, src, x, y, lado) {
    let img = IMAGENS.get(src);
    if (!img) {
      img = Object.assign(new Image(), { src, onload: () => (this.prontas = (this.prontas ?? 0) + 1) });
      IMAGENS.set(src, img);
    }
    if (img.complete && img.naturalWidth) g.drawImage(img, x - lado / 2, y - lado / 2, lado, lado);
  }

  // ---- a ficha de baixo: o destino ou o marcador escolhido, e o que dá para fazer com ele
  #ficha(eu, terreno) {
    const { modo } = this.p.controles;
    const { destino } = this.marcadores;
    const m = this.escolhido ?? destino;
    const onde = m && ladoDeCa(terreno, eu, m);
    const d = m && Math.round(Math.hypot(onde.x - eu.x, onde.z - eu.z));
    const chave = `${modo}|${this.escolhido ? 'guardado' : destino ? 'destino' : ''}|${m?.simbolo ?? m?.nome}|${d}|${this.cheio}`;
    this.raiz.classList.toggle('com-mira', modo === 'controle' || (modo === 'teclado' && !this.p.controles.miraMouse));
    if (this.fichaVista === chave && this.fichaDe === m) return;
    // a distância muda a cada passo: trocar só o texto não tira o botão de baixo do dedo
    const mesma = this.fichaDe === m && this.fichaModo === modo;
    Object.assign(this, { fichaVista: chave, fichaDe: m, fichaModo: modo });
    const nome = this.escolhido ? SIMBOLOS[m.simbolo].nome : (m?.nome ?? 'Destino');
    const convite = modo === 'toque' ? 'Toque no mapa para escolher o destino' : 'Escolha no mapa para onde ir';
    const texto = this.cheio ? 'Já há marcadores demais: tire algum antes' : m ? `${nome} · ${d} m` : convite;
    if (mesma) {
      this.ficha.firstChild.textContent = texto;
      return;
    }
    const bt = (teste, rotulo, fn, dentro) => el('button', { 'data-teste': teste, ariaLabel: rotulo, title: rotulo, onclick: fn }, dentro);
    const dica = (acao, t) => modo !== 'toque' && el('span.dica-mapa', {}, ...glifo(acao, modo), t);
    this.ficha.replaceChildren(...[
      el('b', {}, texto),
      this.escolhido && bt('ir-ate', 'Ir até aqui', () => {
        const { x, z, simbolo } = this.escolhido;
        this.escolhido = null;
        this.marcadores.irPara(x, z, SIMBOLOS[simbolo].nome);
      }, 'Ir até aqui'),
      !this.escolhido && destino && el('span.guardar-mapa', {}, 'Guardar:', ...Object.entries(SIMBOLOS).map(([id, s]) =>
        bt(`guardar-${id}`, `Guardar como ${s.nome}`, () => this.guardarComo(id),
          svg('svg', { viewBox: '-10 -10 20 20', 'aria-hidden': 'true' }, svg('path', { d: s.risco, fill: s.cor }))))),
      m && bt('tirar-marca', 'Tirar', () => this.tirar(), 'Tirar'),
      dica('marcar', 'Marcar'),
      !this.escolhido && destino && dica('guardar', 'Guardar'),
      m && dica('tirarMarca', 'Tirar'),
      dica('voltar', 'Fechar'),
    ].filter(Boolean));
  }
}
const IMAGENS = new Map();
