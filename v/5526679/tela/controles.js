// Teclado, mouse e toque viram a mesma coisa: uma direção, um ângulo de mira e ações com nome.
export class Controles {
  constructor(tela, { aoAgir, aoTocarChao, aoZoom, aoTrocar }) {
    Object.assign(this, { aoAgir, aoTocarChao, aoZoom, aoTrocar });
    this.teclas = new Set(); this.mouse = { x: innerWidth / 2, y: innerHeight / 2 }; this.atacando = false; this.clicou = false; this.usando = false;
    this.alavanca = null; this.toque = null; this.ligado = false;
    this.modo(matchMedia('(pointer: coarse)').matches && !matchMedia('(any-pointer: fine)').matches);

    const acoes = { KeyC: 'fabricar', KeyI: 'bolsa', Tab: 'bolsa', Escape: 'sair', KeyR: 'girar' };
    addEventListener('keydown', (e) => {
      if (e.target.closest?.('input, textarea, select')) return;
      if (!this.ligado) { if (e.code === 'Escape' && !e.repeat) aoAgir('sair'); return; }
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      this.modo(false);
      if (['Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
      if (e.repeat) return;
      this.teclas.add(e.code);
      if (e.code === 'KeyE') this.usar(true);
      if (e.code === 'Space') this.atacando = true;
      if (acoes[e.code]) aoAgir(acoes[e.code]);
      if (/^Digit[1-8]$/.test(e.code)) aoAgir('espaco', Number(e.code[5]) - 1);
    });
    addEventListener('keyup', (e) => { this.teclas.delete(e.code); if (e.code === 'KeyE') this.usar(false); if (e.code === 'Space') this.atacando = false; });
    addEventListener('blur', () => this.soltar());

    addEventListener('mousemove', (e) => { this.mouse = { x: e.clientX, y: e.clientY }; });
    tela.addEventListener('contextmenu', (e) => { e.preventDefault(); aoAgir('cancelar'); });
    tela.addEventListener('wheel', (e) => { e.preventDefault(); aoZoom(e.deltaY > 0 ? 1.1 : 0.91); }, { passive: false });
    tela.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse') {
        this.modo(false); this.mouse = { x: e.clientX, y: e.clientY };
        if (e.button === 0 && !aoTocarChao(e.clientX, e.clientY, true)) this.atacando = true;
        return;
      }
      this.modo(true);
      if (this.construindo && e.clientX > innerWidth * 0.4) { this.arrasta = e.pointerId; aoTocarChao(e.clientX, e.clientY, false); return; }
      if (!this.alavanca && e.clientX < innerWidth * 0.5) { this.alavanca = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 }; tela.setPointerCapture(e.pointerId); this.aoAlavanca?.(this.alavanca); return; }
      this.dedos ??= new Map(); this.dedos.set(e.pointerId, [e.clientX, e.clientY]);
    });
    tela.addEventListener('pointermove', (e) => {
      if (e.pointerId === this.arrasta) { aoTocarChao(e.clientX, e.clientY, false); return; }
      const a = this.alavanca;
      if (a?.id === e.pointerId) {
        const dx = e.clientX - a.x; const dy = e.clientY - a.y; const d = Math.hypot(dx, dy); const k = Math.min(1, d / 52) / (d || 1);
        a.dx = dx * k; a.dy = dy * k; this.aoAlavanca?.(a); return;
      }
      if (this.dedos?.has(e.pointerId)) { // dois dedos no lado direito: pinça
        const abre = () => { const [p, q] = [...this.dedos.values()]; return q ? Math.hypot(p[0] - q[0], p[1] - q[1]) : 0; };
        const antes = abre(); this.dedos.set(e.pointerId, [e.clientX, e.clientY]); const depois = abre();
        if (antes > 20 && depois > 20) aoZoom(antes / depois);
      }
    });
    const solta = (e) => {
      if (e.pointerType === 'mouse') { if (e.button === 0) this.atacando = false; return; }
      this.dedos?.delete(e.pointerId);
      if (e.pointerId === this.arrasta) this.arrasta = null;
      if (this.alavanca?.id === e.pointerId) { this.alavanca = null; this.aoAlavanca?.(null); }
    };
    addEventListener('pointerup', solta); addEventListener('pointercancel', solta);
  }
  modo(toque) { if (toque === this.toque) return; this.toque = toque; document.body.classList.toggle('toque', toque); this.aoTrocar?.(toque); }
  // um clique mais curto que um quadro também conta como golpe
  get atacando() { return this.segurando || this.clicou; }
  set atacando(sim) { this.segurando = sim; if (sim) this.clicou = true; }
  soltar() { this.teclas.clear(); this.atacando = false; this.clicou = false; if (this.usando) this.usar(false, true); this.alavanca = null; this.aoAlavanca?.(null); }
  usar(sim, cancela = false) { this.usando = sim; this.aoAgir(sim ? 'usarDesce' : cancela ? 'usarCancela' : 'usarSobe'); }
  // botão de tela que fica apertado
  botao(el, desce, sobe) {
    el.addEventListener('pointerdown', (e) => { e.preventDefault(); el.setPointerCapture(e.pointerId); el.classList.add('ativo'); desce(); });
    const s = () => { if (el.classList.contains('ativo')) { el.classList.remove('ativo'); sobe(); } };
    el.addEventListener('pointerup', s); el.addEventListener('pointercancel', s);
    el.addEventListener('contextmenu', (e) => e.preventDefault());
  }
  direcao() {
    if (this.alavanca) { const { dx, dy } = this.alavanca; return Math.hypot(dx, dy) < 0.18 ? [0, 0] : [dx, dy]; }
    const t = this.teclas; const tem = (...c) => (c.some((x) => t.has(x)) ? 1 : 0);
    const x = tem('KeyD', 'ArrowRight') - tem('KeyA', 'ArrowLeft'); const z = tem('KeyS', 'ArrowDown') - tem('KeyW', 'ArrowUp');
    const d = Math.hypot(x, z) || 1;
    return [x / d, z / d];
  }
}
