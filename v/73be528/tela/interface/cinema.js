// O filme da abertura rodando: a capa, a legenda que entra junto com a fala e o fim. O desenho é de arte/filme.js; o som e o relógio,
// de som.js. `criarCinema({ skin, capa, fim })` devolve o que vai na tela e `parar()`, que serve a qualquer hora.
import { el } from './base.js';
import { CENAS, FIM, criarFilme } from './arte/filme.js';
import { ABERTURA } from '../../nucleo/dados/historia.js';
import * as som from '../som.js';

// a hora em que cada pedaço da frase começa, pela palavra: a legenda anda com o que se vê
const FALAS = [
  { 0: 1, 5: 1.9, 7: 3 },
  { 0: 7.9, 4: 8.9, 6: 9.9, 8: 13.2 },
  { 0: 17.8, 4: 19.8, 8: 24.4 },
  { 0: 27.7, 6: 29, 11: 32.4 },
  { 0: 36, 4: 40.6 },
];
const PASSO = 0.2; // s entre uma palavra e outra do mesmo pedaço
const LARGURA = 1280;
const ESPERA = 2.5; // s que o filme espera a música chegar; depois começa, e ela entra no ponto certo

export function criarCinema({ skin, capa, calmo, fim }) {
  const dpr = Math.min(2, devicePixelRatio || 1);
  const lado = Math.max(640, Math.min(LARGURA, Math.ceil(Math.min(innerWidth, (innerHeight * 16) / 9) * dpr)));
  const canvas = el('canvas.cena', { width: lado, height: Math.round((lado * 9) / 16) });
  const filme = criarFilme(canvas, skin, { calmo });
  const texto = el('p.conto', { 'data-teste': 'conto', role: 'status' });
  const pontos = el('.pontos', { ariaHidden: 'true' }, ABERTURA.map(() => el('i')));
  const tocar = el('button.grande.comeca-filme', { 'data-teste': 'comecar-filme', 'data-foco': 'filme', 'data-foco-inicial': true, onclick: () => comecar() }, 'Toque para começar');
  const palco = el('.palco', {}, canvas, capa && tocar);
  let trilha = null;
  let pedido = 0;
  let cena = -1;
  let desde = null; // começou a esperar a música
  let antes = performance.now();
  const c = { palco, texto, pontos, t: null, rodando: false };

  function comecar() {
    if (trilha) return;
    trilha = som.filme();
    tocar.remove();
    desde = 0;
    c.rodando = true;
  }
  function legenda(n) {
    cena = n;
    let hora = 0;
    texto.replaceChildren(
      el('span', {}, ABERTURA[n].split(' ').flatMap((p, i) => {
        hora = FALAS[n][i] ?? hora + PASSO;
        return [el('span.palavra', { 'data-hora': hora }, p), ' '];
      })),
    );
    [...pontos.children].forEach((p, i) => p.classList.toggle('foi', i <= n));
  }
  function quadro(agora) {
    pedido = requestAnimationFrame(quadro);
    const dt = Math.min(0.1, Math.max(0, (agora - antes) / 1000));
    antes = agora;
    if (document.hidden) return;
    if (c.t === null) {
      // enquanto ninguém toca, ou a música vem, os recortes das cenas vão ficando prontos por trás da capa
      const pronto = !filme.aquecer();
      filme.capa(agora / 1000);
      if (!trilha) return;
      desde += dt;
      if (!(pronto && trilha.pronta()) && desde < ESPERA) return;
      c.t = 0;
    }
    c.t = trilha.andar(c.t, dt);
    const n = CENAS.findLastIndex((x) => c.t >= x);
    if (n !== cena) legenda(n);
    for (const p of texto.querySelectorAll('.palavra:not(.dita)')) if (c.t >= Number(p.dataset.hora)) p.classList.add('dita');
    filme.desenhar(c.t);
    if (c.t >= FIM) fim();
  }
  c.parar = () => {
    cancelAnimationFrame(pedido);
    trilha?.parar();
    c.rodando = false;
  };
  Object.defineProperty(c, 'trilha', { get: () => trilha });
  c.ir = (t) => {
    c.t = t; // para a prova: a música vai junto
    trilha?.ir(t);
  };
  if (capa) {
    som.adiantarFilme();
    [...pontos.children].forEach((p) => p.classList.remove('foi'));
  } else comecar();
  pedido = requestAnimationFrame(quadro);
  return c;
}
