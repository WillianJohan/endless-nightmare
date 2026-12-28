// A porta do áudio do jogo. `tocar(nome, forca, evento)` para efeitos; `ambiente` a cada quadro cuida da trilha, do tempo e
// dos bichos. O que há de arquivo em arte/sons vem de som/motor.js; o que ainda não chegou é sintetizado (som/sintese.js).
import { prefs } from './salvar.js';
import * as sintese from './som/sintese.js';
import { escolher } from './som/escolhas.js';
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
    if (!tocou && i === 0) sintese.tocar(nome, forca, atraso);
  });
}

// o raio perto estala e ronca logo; o de longe só ronca, mais tarde
export function trovao(perto) {
  if (!ligado()) return;
  const atraso = 1.6 * (1 - perto) + 0.12;
  if (!motor.tocar(`trovao_${perto > 0.6 ? 'perto' : 'longe'}`, { atraso, forca: 0.5 + perto * 0.5 })) sintese.trovao(perto);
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
