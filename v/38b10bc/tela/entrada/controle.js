// Controle de Xbox, lido uma vez por quadro. Vale o mapa de docs/v2/DIRECAO.md.
import { VEL_GIRO } from './acoes.js';

const B = { A: 0, B: 1, X: 2, Y: 3, LB: 4, RB: 5, LT: 6, RT: 7, VIEW: 8, MENU: 9, L3: 10, R3: 11, CIMA: 12, BAIXO: 13, ESQ: 14, DIR: 15 };
const ZONA = { esq: 0.18, dir: 0.24 };
const SEGURA_VIEW = 0.45; // segundos
const REPETE = { primeira: 0.35, depois: 0.09, obra: 0.13 };
const SETAS = [[B.CIMA, [0, -1]], [B.BAIXO, [0, 1]], [B.ESQ, [-1, 0]], [B.DIR, [1, 0]]];

// zona morta radial: abaixo de z é zero; dali até 0.95 vai de 0 a 1 numa curva que dá controle no começo
export function zonaMorta(x, y, z) {
  const m = Math.hypot(x, y);
  if (!(m > z)) return [0, 0];
  const k = Math.min(1, ((m - z) / (0.95 - z)) ** 1.3) / m;
  return [x * k, y * k];
}

// O navegador costuma entregar os botões na ordem padrão. No Linux, às vezes entrega na ordem crua do sistema (`mapping` vazio):
// por cabo ou adaptador são até 12 botões; por Bluetooth, mais. Os gatilhos vêm como eixos de -1 a 1, e o direcional também.
const CRUS = {
  cabo: { botoes: { 0: 0, 1: 1, 2: 2, 3: 3, 4: 4, 5: 5, 8: 6, 9: 7, 10: 9, 11: 10 }, eixos: [0, 1, 3, 4], lt: 2, rt: 5 },
  bluetooth: { botoes: { 0: 0, 1: 1, 2: 3, 3: 4, 4: 6, 5: 7, 8: 10, 9: 11, 10: 13, 11: 14 }, eixos: [0, 1, 2, 3], lt: 5, rt: 4 },
};
export function padronizar(p) {
  if (p.mapping === 'standard' || p.axes.length < 8) return p;
  const cru = p.buttons.length <= 12 ? CRUS.cabo : CRUS.bluetooth;
  const liga = (sim, value = sim ? 1 : 0) => ({ pressed: sim, value });
  const buttons = Array.from({ length: 16 }, () => liga(false));
  for (const [de, para] of Object.entries(cru.botoes)) buttons[de] = p.buttons[para] ?? liga(false);
  // antes do primeiro aperto o eixo do gatilho vem zerado, que não é meio apertado
  for (const [i, eixo] of [[B.LT, cru.lt], [B.RT, cru.rt]]) {
    const v = p.axes[eixo] ? (p.axes[eixo] + 1) / 2 : 0;
    buttons[i] = liga(v > 0.35, v);
  }
  const [h, v] = [p.axes[6], p.axes[7]];
  buttons[B.CIMA] = liga(v < -0.5);
  buttons[B.BAIXO] = liga(v > 0.5);
  buttons[B.ESQ] = liga(h < -0.5);
  buttons[B.DIR] = liga(h > 0.5);
  return { index: p.index, id: p.id, buttons, axes: cru.eixos.map((i) => p.axes[i]), vibrationActuator: p.vibrationActuator };
}

export class Gamepad {
  constructor(c) {
    this.c = c;
    this.indice = null;
    this.apertado = [];
    this.soltarDe = new Map(); // o que fazer quando o botão subir, decidido no contexto em que ele desceu
    this.andar = [0, 0];
    this.t = 0;
    this.foco = { dir: null, quando: 0 };
    this.alvoSolto = true;
    this.view = null; // desde quando o View está apertado
    this.repouso = new Map(); // onde estavam os eixos de cada aparelho quando apareceu
  }
  #pad() {
    const lista = [...(navigator.getGamepads?.() ?? [])].filter((p) => p?.connected);
    // Volante, teclado e receptor sem fio também aparecem na lista, às vezes antes do controle: vale o que a pessoa está usando.
    // Um eixo parado fora do meio não conta como uso, só o que se mexeu
    for (const p of lista) if (!this.repouso.has(p.index)) this.repouso.set(p.index, [...p.axes]);
    for (const i of this.repouso.keys()) if (!lista.some((p) => p.index === i)) this.repouso.delete(i);
    const usado = (p) => p.buttons.some((b) => b.pressed) || p.axes.some((v, i) => Math.abs(v - this.repouso.get(p.index)[i]) > 0.5);
    const atual = lista.find((p) => p.index === this.indice);
    const p = (atual && usado(atual) ? atual : lista.find(usado)) ?? atual ?? lista.find((q) => q.mapping === 'standard') ?? lista[0];
    return p ? padronizar(p) : null;
  }
  // para a tela de teste: o que o navegador está entregando agora
  retrato() {
    const p = this.#pad();
    if (!p) return null;
    const nomes = Object.keys(B).filter((n) => p.buttons[B[n]]?.pressed || p.buttons[B[n]]?.value > 0.3);
    return { nome: p.id ?? 'Controle', botoes: nomes, eixos: p.axes.slice(0, 4) };
  }
  get pad() {
    return this.indice === null ? null : this.#pad();
  }
  soltar() {
    for (const f of this.soltarDe.values()) f(true);
    this.soltarDe.clear();
    this.andar = [0, 0];
  }
  vibrar(fraco, forte, ms) {
    const v = this.pad?.vibrationActuator;
    v?.playEffect?.('dual-rumble', { duration: ms, weakMagnitude: fraco, strongMagnitude: forte })?.catch?.(() => {});
  }

  atualizar(dt) {
    this.t += dt;
    const p = this.#pad();
    if (!p) {
      if (this.indice !== null) {
        this.indice = null;
        this.apertado = [];
        this.soltar();
        this.c.aoDesconectar?.();
      }
      return;
    }
    if (this.indice === null) this.c.aoConectar?.();
    else if (this.indice !== p.index) {
      this.apertado = [];
      this.soltar();
    }
    this.indice = p.index;
    const valor = (i) => p.buttons[i]?.value ?? 0;
    const agora = p.buttons.map((b, i) =>
      // gatilho aperta em 0.35 e só solta em 0.2, para não repetir sozinho
      i === B.LT || i === B.RT ? valor(i) >= (this.apertado[i] ? 0.2 : 0.35) : !!b.pressed,
    );
    const eixos = p.axes.map((v) => (Number.isFinite(v) ? v : 0));
    if (agora.some((v, i) => v && !this.apertado[i]) || Math.max(...eixos.map(Math.abs)) > 0.35) this.c.mudarModo('controle');
    const contexto = this.c.contexto();
    const antes = this.apertado;
    this.apertado = agora;
    for (let i = 0; i < agora.length; i++) {
      if (agora[i] && !antes[i]) this.#desce(i, this.c.contexto());
      else if (!agora[i] && antes[i]) {
        this.soltarDe.get(i)?.();
        this.soltarDe.delete(i);
      }
    }
    // View de leve abre o livro; segurado, o mapa
    if (this.view !== null && this.t - this.view >= SEGURA_VIEW) {
      this.view = null;
      if (this.c.contexto() === 'jogo') this.c.aoAgir('mapa');
    }
    this.#analogicos(dt, eixos, contexto, agora);
  }

  #analogicos(dt, [ex = 0, ey = 0, dx = 0, dy = 0], contexto, agora) {
    const zona = this.c.zonaMorta ?? 1;
    const esq = zonaMorta(ex, ey, ZONA.esq * zona);
    const dir = zonaMorta(dx, dy, ZONA.dir * zona);
    const anda = contexto === 'jogo' || contexto === 'obra';
    this.andar = anda || contexto === 'mapa' ? esq : [0, 0];
    if (anda) {
      if (this.c.travado) {
        // com a mira travada o analógico direito troca de alvo, um por empurrão
        if (Math.abs(dx) < 0.35) this.alvoSolto = true;
        else if (this.alvoSolto && Math.abs(dx) > 0.6) {
          this.alvoSolto = false;
          this.c.aoAgir('trocarAlvo', Math.sign(dx));
        }
      } else if (dir[0]) this.c.aoGirar?.(-dir[0] * VEL_GIRO * dt);
      if (dir[1]) this.c.aoZoom?.(1 + dir[1] * dt * 1.2);
    }
    if (contexto === 'roda') {
      const [x, y] = Math.hypot(...dir) > Math.hypot(...esq) ? dir : esq;
      if (Math.hypot(x, y) > 0.35) this.c.aoAgir('apontar', Math.atan2(y, x));
    }
    if (contexto === 'mapa' && (dir[0] || dir[1])) this.c.aoAgir('rolar2', [dir[0] * dt * 900, dir[1] * dt * 900]);
    if (contexto === 'obra') return this.#repetirAjuste(agora);
    if (contexto !== 'janela' && contexto !== 'menu' && contexto !== 'texto') {
      this.foco.dir = null;
      return;
    }
    if (dir[0] || dir[1]) this.c.aoAgir('rolar2', [dir[0] * dt * 700, dir[1] * dt * 700]);
    let d = null;
    if (agora[B.CIMA] || esq[1] < -0.45) d = [0, -1];
    else if (agora[B.BAIXO] || esq[1] > 0.45) d = [0, 1];
    else if (agora[B.ESQ] || esq[0] < -0.45) d = [-1, 0];
    else if (agora[B.DIR] || esq[0] > 0.45) d = [1, 0];
    const nome = d && d.join();
    if (nome !== this.foco.dir) {
      this.foco = { dir: nome, quando: this.t + REPETE.primeira };
      if (d) this.c.aoAgir('mover', d);
    } else if (d && this.t >= this.foco.quando) {
      this.foco.quando = this.t + REPETE.depois;
      this.c.aoAgir('mover', d);
    }
  }

  // construindo, segurar a setinha segue andando com a peça; o primeiro passo é do próprio aperto (`#desce`)
  #repetirAjuste(agora) {
    const d = SETAS.find(([b]) => agora[b])?.[1];
    const nome = d ? `obra:${d}` : null;
    if (nome !== this.foco.dir) this.foco = { dir: nome, quando: this.t + REPETE.primeira };
    else if (d && this.t >= this.foco.quando) {
      this.foco.quando = this.t + REPETE.obra;
      this.c.aoAgir('ajuste', d);
    }
  }

  #desce(i, contexto) {
    const c = this.c;
    const diz = (a, k) => () => c.aoAgir(a, k);
    const segura = (desce, sobe) => () => {
      c.aoAgir(desce);
      return (cancela) => c.aoAgir(sobe, cancela);
    };
    // inverter A e B é um ajuste de quem prefere o outro costume
    const b = c.inverterAB && (i === B.A || i === B.B) ? 1 - i : i;
    const jogo = {
      [B.A]: () => {
        c.usar(true);
        return (cancela) => c.usar(false, cancela);
      },
      [B.B]: segura('rolar', 'rolarSobe'),
      [B.R3]: diz('inclinar'),
      [B.L3]: diz('reforma'),
      [B.X]: () => {
        c.atacando = true;
        return () => {
          c.atacando = false;
        };
      },
      [B.Y]: segura('pesadoDesce', 'pesadoSobe'),
      [B.LB]: segura('rodaDesce', 'rodaSobe'),
      [B.RB]: diz('usarItem'),
      [B.LT]: diz('travar'),
      [B.RT]: diz('magia'),
      [B.VIEW]: () => {
        this.view = this.t;
        return (cancela) => {
          if (this.view === null) return; // já virou mapa
          this.view = null;
          if (!cancela) c.aoAgir('livro');
        };
      },
      [B.MENU]: diz('menu'),
      [B.ESQ]: diz('barra', -1),
      [B.DIR]: diz('barra', 1),
      [B.CIMA]: diz('trocarMagia', -1),
      [B.BAIXO]: diz('trocarMagia', 1),
    };
    const obra = {
      [B.A]: diz('por'),
      [B.B]: diz('cancelar'),
      [B.X]: diz('girar'),
      [B.Y]: diz('desmontar'),
      [B.LB]: diz('outra', -1),
      [B.RB]: diz('outra', 1),
      [B.LT]: diz('virarAba', -1),
      [B.RT]: diz('virarAba', 1),
      [B.L3]: diz('reforma'),
      [B.R3]: diz('trocarAndar'),
      [B.MENU]: diz('cancelar'),
      [B.ESQ]: diz('ajuste', [-1, 0]),
      [B.DIR]: diz('ajuste', [1, 0]),
      [B.CIMA]: diz('ajuste', [0, -1]),
      [B.BAIXO]: diz('ajuste', [0, 1]),
    };
    const janela = {
      [B.A]: diz('confirmar'),
      [B.B]: diz('voltar'),
      [B.X]: diz('usarSlot'),
      [B.Y]: diz('largarSlot'),
      [B.LB]: diz('abaAnterior'),
      [B.RB]: diz('abaProxima'),
      [B.VIEW]: diz('voltar'),
      [B.MENU]: diz('voltar'),
    };
    const naCarta = {
      [B.A]: diz('confirmar'),
      [B.B]: diz('voltar'),
      [B.X]: diz('tirarMarca'),
      [B.LB]: diz('abaAnterior'),
      [B.RB]: diz('abaProxima'),
      [B.LT]: diz('zoomMapa', 0.8),
      [B.RT]: diz('zoomMapa', 1.25),
      // o direcional guarda o destino com um dos quatro símbolos, na ordem da ficha
      [B.ESQ]: diz('simbolo', 0),
      [B.CIMA]: diz('simbolo', 1),
      [B.DIR]: diz('simbolo', 2),
      [B.BAIXO]: diz('simbolo', 3),
      [B.VIEW]: diz('voltar'),
      [B.MENU]: diz('voltar'),
    };
    const texto = { [B.A]: diz('confirmar'), [B.B]: diz('voltar'), [B.X]: diz('apagar'),
      [B.Y]: diz('espacoTexto'), [B.MENU]: diz('pronto') };
    const mapa = { jogo, obra, janela, mapa: naCarta, menu: janela, texto, roda: { [B.B]: diz('voltar'), [B.Y]: diz('trocarEspecial'), [B.A]: segura('usarDesce', 'usarSobe') } };
    const solta = mapa[contexto]?.[b]?.();
    if (typeof solta === 'function') this.soltarDe.set(i, solta);
  }
}
