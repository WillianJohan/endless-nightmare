// Junta teclado e mouse, controle e toque: uma direção na tela, um ângulo de mira e ações com nome (tela/entrada/acoes.js).
// Não sabe nada de mundo, bicho ou item.
import { VEL_GIRO } from './entrada/acoes.js';
import { Gamepad } from './entrada/controle.js';
import { ligarTeclado } from './entrada/teclado.js';
import { ligarToque } from './entrada/toque.js';

export class Controles {
  constructor(tela, opcoes) {
    // aoAgir, aoTocarChao, aoZoom, aoGirar, aoTrocar, aoDigitar, aoEscrever, aoConectar, aoDesconectar, contexto
    Object.assign(this, { contexto: () => 'jogo' }, opcoes);
    this.teclas = new Set();
    this.mouse = { x: innerWidth / 2, y: innerHeight / 2 };
    this.segurando = false;
    this.clicou = false;
    this.usando = false;
    this.correndo = false; // o botão do dash continua apertado
    this.miraMouse = true; // quem joga só no teclado mira como no controle: no inimigo à frente
    this.alavanca = null;
    this.arrasta = null;
    this.ligado = false;
    this.travado = false;
    this.zonaMorta = 1; // ajuste: multiplica a zona morta dos analógicos
    this.inverterAB = false;
    this.vibra = true;
    this.modo = null;
    this.gamepad = new Gamepad(this);
    this.mudarModo(matchMedia('(pointer: coarse)').matches && !matchMedia('(any-pointer: fine)').matches ? 'toque' : 'teclado');
    ligarTeclado(this, tela);
    ligarToque(this, tela);
    addEventListener('blur', () => this.soltar());
  }
  mudarModo(modo) {
    if (modo === this.modo) return;
    this.modo = modo;
    for (const m of ['teclado', 'controle', 'toque']) document.body.classList.toggle(m, m === modo);
    this.aoTrocar?.(modo);
  }
  // o ponteiro diz para onde vai o golpe e onde fica a obra
  get peloMouse() {
    return this.modo === 'teclado' && this.miraMouse;
  }
  get toque() {
    return this.modo === 'toque';
  }
  // um clique mais curto que um quadro também conta como golpe
  get atacando() {
    return this.segurando || this.clicou;
  }
  set atacando(sim) {
    this.segurando = sim;
    if (sim) this.clicou = true;
  }
  // uma vez por quadro
  atualizar(dt) {
    this.gamepad.atualizar(dt);
    if (this.ligado) {
      const gira = (this.teclas.has('KeyZ') ? 1 : 0) - (this.teclas.has('KeyX') ? 1 : 0);
      if (gira) this.aoGirar?.(gira * VEL_GIRO * dt);
    }
  }
  soltar() {
    if (this.teclas.has('KeyJ')) this.aoAgir('cliqueSobe');
    if (this.teclas.has('KeyK')) this.aoAgir('pesadoSobe', true);
    this.correndo = false;
    this.teclas.clear();
    this.atacando = false;
    this.clicou = false;
    this.gamepad.soltar();
    if (this.usando) this.usar(false, true);
    this.alavanca = null;
    this.aoAlavanca?.(null);
  }
  usar(sim, cancela = false) {
    this.usando = sim;
    this.aoAgir(sim ? 'usarDesce' : cancela ? 'usarCancela' : 'usarSobe');
  }
  vibrar(fraco, forte, ms) {
    if (!this.vibra) return;
    if (this.modo === 'controle') this.gamepad.vibrar(fraco, forte, ms);
    // o motor do celular não tem força, só duração: toques curtos, mais longos quando a pancada é maior
    else if (this.modo === 'toque') navigator.vibrate?.(Math.round(Math.min(70, 8 + ms * 0.35 * Math.max(fraco, forte))));
  }
  // botão de tela que fica apertado
  botao(el, desce, sobe) {
    el.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      el.setPointerCapture(e.pointerId);
      el.classList.add('ativo');
      desce();
    });
    const s = () => {
      if (el.classList.contains('ativo')) {
        el.classList.remove('ativo');
        sobe?.();
      }
    };
    el.addEventListener('pointerup', s);
    el.addEventListener('pointercancel', s);
    el.addEventListener('contextmenu', (e) => e.preventDefault());
  }
  // o retrato da entrada agora: direção de andar na tela, ângulo de mira na tela (ou null) e o aparelho em uso
  ler() {
    let andar;
    if (this.alavanca) {
      const { dx, dy } = this.alavanca;
      andar = Math.hypot(dx, dy) < 0.18 ? [0, 0] : [dx, dy];
    } else {
      const t = this.teclas;
      const tem = (...c) => (c.some((x) => t.has(x)) ? 1 : 0);
      const x = tem('KeyD', 'ArrowRight') - tem('KeyA', 'ArrowLeft');
      const z = tem('KeyS', 'ArrowDown') - tem('KeyW', 'ArrowUp');
      const d = Math.hypot(x, z) || 1;
      andar = x || z ? [x / d, z / d] : this.gamepad.andar;
    }
    const mira = !this.peloMouse && Math.hypot(andar[0], andar[1]) > 0.01 ? Math.atan2(andar[1], andar[0]) : null;
    return { andar, mira, modo: this.modo };
  }
  direcao() {
    return this.ler().andar;
  }
}
