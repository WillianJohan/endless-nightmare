// A porta do áudio do jogo. `tocar(nome, forca, evento)` para efeitos; `ambiente` a cada quadro cuida da trilha, do tempo e
// dos bichos. O que há de arquivo em arte/sons vem de som/motor.js; o que ainda não chegou é sintetizado (som/sintese.js).
import { prefs } from './salvar.js';
import * as sintese from './som/sintese.js';
import { COM_CAMADA, escolher } from './som/escolhas.js';
import { criarMotor } from './som/motor.js';
import { criarMundo } from './som/mundo.js';

let ctx = null;
let saida = null;
let motor = null;
let mundo = null;
const volume = () => (prefs.get('mudo') ? 0 : prefs.get('volume'));
const volumeMusica = () => prefs.get('musica') ?? 0.7;
// o que se pede logo depois do primeiro toque, para não sair sintetizado
const LOGO = 'ui_toque ui_foco ui_confirma ui_volta passo_terra passo_capim passo_folhas golpe_mao golpe_final dash ferido pegou_planta pegou_madeira musica_morte'.split(' ');

export function acordar() {
  // o navegador só deixa tocar depois de um toque
  if (!ctx) {
    const A = globalThis.AudioContext ?? globalThis.webkitAudioContext;
    if (!A) return;
    ctx = new A();
    saida = ctx.createGain();
    saida.gain.value = volume();
    // só o pico é contido: abaixo de -3 dB nada mexe
    const limite = ctx.createDynamicsCompressor();
    limite.threshold.value = -3;
    limite.knee.value = 0;
    limite.ratio.value = 20;
    limite.attack.value = 0.002;
    limite.release.value = 0.1;
    // o compressor do navegador soma um ganho de compensação por conta própria; este desfaz
    const volta = ctx.createGain();
    volta.gain.value = 10 ** (-1.7 / 20);
    saida.connect(limite).connect(volta).connect(ctx.destination);
    sintese.ligar(ctx, saida);
    motor = criarMotor(ctx, saida);
    mundo = criarMundo(ctx, motor);
    motor.pedirManifesto();
    // um som vazio dentro do toque é o que destrava o iPhone
    const s = ctx.createBufferSource();
    s.buffer = ctx.createBuffer(1, 1, 22050);
    s.connect(ctx.destination);
    s.start();
  }
  if (ctx.state !== 'running') ctx.resume().catch(() => {});
}
export const ajustar = () => {
  if (saida) saida.gain.setTargetAtTime(volume(), ctx.currentTime, 0.05);
};
export const calar = (sim) => {
  if (ctx) (sim ? ctx.suspend() : ctx.resume()).catch(() => {});
};
const ligado = () => ctx?.state === 'running' && volume() > 0;

// `e` é o evento do jogo, quando há: com x e z o som vem do lado e da distância certos
export function tocar(nome, forca = 1, e) {
  if (ctx?.state !== 'running') return;
  mundo.sinal(e); // a trilha ouve o que acontece, mesmo o que não se escuta, até com o volume no zero
  // o baque do efeito espera o da música
  const atraso = nome === 'noite' ? mundo.anoitecer() : 0;
  if (!volume() || !(forca > 0.03)) return;
  if (e?.t === 'golpe') mundo.armas.set(e.j, e.arma);
  const nomes = escolher(nome, e, mundo);
  const onde = e?.x === undefined ? {} : mundo.posicao(e.x, e.z);
  if (nome === 'passo') nomes[0] = mundo.passo();
  nomes.forEach((n, i) => {
    // a morte é da trilha: sem arquivo, silêncio
    if (n === 'musica_morte') return volumeMusica() && motor.tocar(n);
    const bicho = /_(dia|avesso)_/.test(n);
    const tocou = motor.tocar(n, { ...onde, atraso, forca: forca ** 1.3, fora: bicho && e?.x !== undefined && mundo.fora(e.x, e.z) });
    if (!tocou && i === 0 && !COM_CAMADA.has(nome)) sintese.tocar(nome, forca, atraso);
  });
  if (COM_CAMADA.has(nome)) sintese.tocar(nome, forca, atraso);
}

// o raio perto estala e ronca logo; o de longe só ronca, mais tarde
// `forca` (0 a 1) dá o volume, o estalo e o grave; o de `area` larga ainda rola depois do estalo
export function trovao(perto, forca = 0.6, area = 1.7) {
  if (!ligado()) return;
  const atraso = 1.6 * (1 - perto) + 0.12;
  const estala = perto > 0.84 - 0.4 * forca;
  const som = { forca: (0.5 + perto * 0.5) * (0.52 + 0.8 * forca), tom: (0.6 - forca) * 9 };
  if (!motor.tocar(`trovao_${estala ? 'perto' : 'longe'}`, { ...som, atraso })) return sintese.trovao(perto, forca);
  if (estala && area > 2) motor.tocar('trovao_longe', { ...som, atraso: atraso + 0.35 });
}

let adiantado = false;
let tela = { livro: false, roda: false };
function janelas() {
  for (const [nome, abre, fecha] of [
    ['livro', 'ui_livro_abre', 'ui_livro_fecha'],
    ['roda', 'ui_roda_abre', 'ui_roda_fecha'],
  ]) {
    const el = globalThis.document?.querySelector(`[data-teste="${nome}"]`);
    const aberta = !!el && !el.hidden;
    if (aberta !== tela[nome]) motor.tocar(aberta ? abre : fecha);
    tela[nome] = aberta;
  }
}

// `estado`: { noite, fogo, chuva, vento } e, jogando, `v` (o retrato do mundo) e `angulo` (da câmera)
export function ambiente(dt, estado) {
  if (ctx?.state !== 'running') return;
  if (cinema) {
    // no filme só o filme toca: trilha e camas descem a zero
    mundo.quadro(dt, { noite: 0 }, 0, true);
    if (cinema.fecha && ctx.currentTime > cinema.fecha) cinema = null;
    return;
  }
  const mudo = !volume();
  if (!mudo) janelas();
  const tem = mundo.quadro(dt, estado, mudo ? 0 : volumeMusica(), mudo);
  if (mudo) return;
  if (!adiantado && motor.pronto) {
    adiantado = true;
    // na frente de tudo o que já está na fila, na ordem da lista
    for (const n of [...LOGO].reverse()) motor.obter(n, { urgente: true });
  }
  sintese.ambiente(dt, estado, tem);
}

// ---- o filme da abertura. A música é o relógio; sem ela (volume no zero, arquivo que não veio), o filme anda pelo tempo da tela
let cinema = null;
const MUSICA_DO_FILME = 'musica_abertura';
// efeitos por cima da música: [segundo, nome, força]
const EFEITOS = [
  [1.65, 'peca_batida', 0.8], [9.65, 'coelho_dia_percebe', 0.5], [15, 'costurou', 0.7], [22.5, 'abriu_pano', 0.6], [25, 'anoiteceu', 0.5],
  [26, 'coelho_avesso_encara', 0.7], [38.35, 'armou', 0.4], [39.15, 'armou', 0.4], [40, 'acendeu', 0.9], [45.05, 'roubou', 0.9],
];
// o navegador guarda o arquivo, e no primeiro toque ele já está aqui
export const adiantarFilme = () => {
  for (const a of ['manifesto.json', 'musica/abertura.mp3']) fetch(new URL(`../arte/sons/${a}`, import.meta.url)).catch(() => {});
};
export function filme() {
  acordar();
  const este = (cinema = {});
  let voz = null; // { fonte, ganho, zero }: zero é a hora do áudio em que o filme estaria em 0
  let feitos = 0;
  const obter = () => {
    if (!motor) return null;
    motor.pedirManifesto();
    for (const n of new Set(EFEITOS.map((e) => e[1]))) motor.obter(n);
    return motor.obter(MUSICA_DO_FILME, { urgente: true });
  };
  const largar = (t) => {
    if (!voz) return;
    voz.ganho.gain.setTargetAtTime(0, ctx.currentTime, t / 4);
    voz.fonte.stop(ctx.currentTime + t);
    voz = null;
  };
  function entrar(t) {
    const x = ctx?.state === 'running' && volumeMusica() > 0 && obter();
    if (!x) return;
    const fonte = ctx.createBufferSource();
    const ganho = ctx.createGain();
    fonte.buffer = x.prontos[0];
    ganho.gain.value = 10 ** (x.ficha.ganho / 20) * 1.2 * volumeMusica();
    fonte.connect(ganho).connect(saida);
    fonte.start(0, t);
    voz = { fonte, ganho, zero: ctx.currentTime - t };
  }
  return {
    pronta: () => !!obter() || (!!ctx && !volumeMusica()),
    // de t, depois de dt segundos de tela, para onde o filme vai
    andar(t, dt) {
      if (!voz) entrar(t);
      let novo = t + dt;
      if (voz && ctx.state === 'running') {
        // o som sai um pouco depois de pedido; a imagem espera por ele
        const certo = ctx.currentTime - voz.zero - (ctx.outputLatency || 0);
        novo = Math.abs(certo - novo) > 0.12 ? Math.max(certo, 0) : novo + (certo - novo) * 0.1;
      }
      for (; feitos < EFEITOS.length && EFEITOS[feitos][0] <= novo; feitos++) {
        const [hora, nome, forca] = EFEITOS[feitos];
        if (novo - hora < 0.5 && ligado()) motor.tocar(nome, { forca });
      }
      return novo;
    },
    ir(t) {
      largar(0.05);
      feitos = EFEITOS.filter((e) => e[0] < t).length;
    },
    tocando: () => !!voz,
    atraso: (t) => ctx.currentTime - voz.zero - t,
    parar() {
      const cauda = voz ? 1.6 : 0;
      largar(cauda);
      if (cinema !== este) return;
      if (ctx && cauda) este.fecha = ctx.currentTime + cauda * 0.7;
      else cinema = null;
    },
  };
}

// a interface se ouve daqui, sem cada botão precisar pedir
let clicou = 0;
if (globalThis.document) {
  // no iPhone só o fim do toque vale como gesto
  for (const e of ['touchend', 'pointerup', 'click']) addEventListener(e, acordar, { capture: true, passive: true });
  addEventListener(
    'click',
    (e) => {
      const b = e.target.closest?.('button, summary, input[type="checkbox"]');
      if (!b) return;
      clicou = performance.now();
      if (b.closest('.abas')) tocar('pagina');
      else if (b.closest('[data-k]')) tocar('barra');
      else if (b.matches('.fecha') || /^(Voltar|Cancelar|Sair)/.test(b.textContent)) tocar('volta');
      else tocar(b.matches('.grande') ? 'confirma' : 'toque');
    },
    true,
  );
  addEventListener('focusin', (e) => {
    if (performance.now() - clicou > 200 && e.target.matches?.('button, [data-foco]')) tocar('foco');
  });
}

// só para a prova no navegador olhar por dentro
export const sonda = () => ({ ctx, saida, motor, mundo });
