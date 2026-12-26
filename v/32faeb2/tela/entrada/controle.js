// Controle de Xbox (mapeamento padrão do navegador), lido uma vez por quadro. Vale o mapa de docs/v2/DIRECAO.md.
import { VEL_GIRO } from './acoes.js';

const B = { A: 0, B: 1, X: 2, Y: 3, LB: 4, RB: 5, LT: 6, RT: 7, VIEW: 8, MENU: 9, CIMA: 12, BAIXO: 13, ESQ: 14, DIR: 15 };
const ZONA = { esq: 0.18, dir: 0.24 };
const REPETE = { primeira: 0.35, depois: 0.09 };

// zona morta radial: abaixo de z é zero; dali até 0.95 vai de 0 a 1 numa curva que dá controle no começo
export function zonaMorta(x, y, z) {
  const m = Math.hypot(x, y);
  if (!(m > z)) return [0, 0];
  const k = Math.min(1, ((m - z) / (0.95 - z)) ** 1.3) / m;
  return [x * k, y * k];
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
  }
  #pad() {
    const lista = [...(navigator.getGamepads?.() ?? [])].filter((p) => p?.connected);
    return lista.find((p) => p.index === this.indice) ?? lista[0] ?? null;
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
    if (this.indice === null) {
      this.indice = p.index;
      this.c.aoConectar?.();
    }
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
    this.#analogicos(dt, eixos, contexto, agora);
  }

  #analogicos(dt, [ex = 0, ey = 0, dx = 0, dy = 0], contexto, agora) {
    const zona = this.c.zonaMorta ?? 1;
    const esq = zonaMorta(ex, ey, ZONA.esq * zona);
    const dir = zonaMorta(dx, dy, ZONA.dir * zona);
    const anda = contexto === 'jogo' || contexto === 'obra';
    this.andar = anda ? esq : [0, 0];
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
      [B.B]: diz('rolar'),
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
      [B.VIEW]: diz('livro'),
      [B.MENU]: diz('menu'),
      [B.ESQ]: diz('barra', -1),
      [B.DIR]: diz('barra', 1),
      [B.CIMA]: diz('barra', -1),
      [B.BAIXO]: diz('barra', 1),
    };
    const obra = {
      [B.A]: diz('por'),
      [B.B]: diz('cancelar'),
      [B.X]: diz('girar'),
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
      [B.LT]: diz('zoomMapa', 0.8),
      [B.RT]: diz('zoomMapa', 1.25),
      [B.VIEW]: diz('voltar'),
      [B.MENU]: diz('voltar'),
    };
    const texto = { [B.A]: diz('confirmar'), [B.B]: diz('voltar'), [B.X]: diz('apagar'),
      [B.Y]: diz('espacoTexto'), [B.MENU]: diz('pronto') };
    const mapa = { jogo, obra, janela, menu: janela, texto, roda: { [B.B]: diz('voltar') } };
    const solta = mapa[contexto]?.[b]?.();
    if (typeof solta === 'function') this.soltarDe.set(i, solta);
  }
}
