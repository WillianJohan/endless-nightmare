// O modo construção: enquanto está ligado, clicar ou tocar numa construção a pega, arrastar leva e soltar põe. Também se
// escolhe uma nova na faixa de baixo, se vira e se desmonta. Quem confere tudo é o núcleo (`mover`, `construir`, `desmontar`).
import { PECAS } from '../nucleo/dados/itens.js';
import { ALCANCE_OBRA } from '../nucleo/dados/regras.js';
import { pecasPerto } from '../nucleo/comandos.js';
import { distPeca, medidas } from '../nucleo/terreno.js';
import { ANDAR, camadaDe, naAltura, noAlto, noTerreo } from '../nucleo/andares.js';
import { ALTO } from './cena/andares.js';
import { MONTADA } from './cena/cercas.js';
import { proximoLado, temLado } from './lados.js';
import { construir, mirarObra, oQueFalta, pisoAVista, vaiNoPisoDeCima } from './obra.js';
import { TODAS_AS_PECAS, abaDe, abasAbertas, pecasDaAba, vizinha } from './interface/abasObra.js';
import { recentes } from './recentes.js';
import { alturaDaParede } from './cena/paredes.js';
import * as som from './som.js';
import { deOndeSeConstroi, escolheuAndar, trocarAndar } from './andarDaObra.js';
import { app, estado } from './estado.js';

const MEXEU = 10; // pixels: menos que isto foi um toque, e a peça continua na mão até o próximo

export function reformar(sim = !estado.reforma) {
  if (!!estado.reforma === sim) return;
  if (sim && (!estado.partida || estado.partida.eu.morto)) return;
  construir(null);
  estado.ordem = null;
  // `abas`, `aba`, `lista` e `falta` são da barra de peças (interface/faixa.js); a aba volta na que estava
  estado.reforma = sim ? { mira: null, inicio: null, falta: oQueFalta(TODAS_AS_PECAS), olhouEm: estado.partida.tempo } : null;
  if (sim) abrirAba(aba ?? abasAbertas(recentes())[0]);
  if (sim) app.painel.fecharTudo();
  som.tocar('toque');
}
let aba = null;
function abrirAba(qual) {
  estado.reforma.aba = aba = qual;
  arrumar();
}
// a ordem da aba aberta. Só se refaz ao abrir a aba ou de mãos vazias: com a peça na mão a lista não pula
function arrumar() {
  const r = estado.reforma;
  const novas = recentes();
  Object.assign(r, { recentes: novas, abas: abasAbertas(novas), lista: pecasDaAba(r.aba, novas, r.falta), mudou: false });
}
function escolher(tipo) {
  if (tipo && !estado.reforma.lista.includes(tipo)) abrirAba(abaDe(tipo));
  construir(tipo);
}
// a peça escolhida no livro: entra no modo construção com ela na mão, e cancelar sai de uma vez
export function construirDoLivro(tipo) {
  reformar(true);
  if (!estado.reforma) return;
  estado.reforma.doLivro = true;
  escolher(tipo);
}

// ---- achar a peça
// a construção desenhada no ponto da tela: o desenho é em pé, então vale a caixa dele, e a mais perto da câmera ganha
function pecaNaTela(x, y) {
  const { cena } = app;
  const { partida } = estado;
  const corpo = deOndeSeConstroi(); // com o andar escolhido, só se pega o que é dele
  let melhor = null;
  let base = -Infinity;
  // a parede posta em cima de outra e o móvel no piso de cima também se pegam cá de baixo, se dá para vê-los
  const emCima = !escolheuAndar() && noAlto(corpo.z + ANDAR) ? pecasPerto(partida.terreno, { x: corpo.x, z: corpo.z + ANDAR }, ALCANCE_OBRA) : [];
  const altas = emCima.filter((p) => (PECAS[p.tipo].beira ? cena.andares.some(p.x, p.z) < 1 : vaiNoPisoDeCima(p) && pisoAVista(p.x + 0.5, p.z + 0.5)));
  const umAndar = cena.naTela(corpo.x, corpo.z).y - cena.naTela(corpo.x, corpo.z, ALTO).y;
  for (const p of [...pecasPerto(partida.terreno, corpo, ALCANCE_OBRA), ...altas]) {
    if (PECAS[p.tipo].teto) continue; // o telhado se tira escolhendo telhado outra vez
    const { w, h } = medidas(p);
    const chao = [[0, 0], [w, 0], [0, h], [w, h]].map(([a, b]) => cena.naTela(p.x + a, p.z + b));
    const alto = PECAS[p.tipo].beira ? alturaDaParede(cena, corpo, p) : p.tipo === 'cama' ? 0.5 : p.tipo === 'escada' ? 1.8 : w > 1 ? 2.4 : 1.4;
    const topo = PECAS[p.tipo].passa ? 0 : cena.naTela(p.x + w / 2, p.z + h / 2).y - cena.naTela(p.x + w / 2, p.z + h / 2, alto).y;
    const xs = chao.map((c) => c.x);
    const ys = chao.map((c) => c.y);
    // o fio e o chão construído só se pegam onde não há nada em cima deles
    // quem está mais para a frente ganha, e o andar de cima conta pelo lugar dele no térreo
    const pe = Math.max(...ys) + (altas.includes(p) ? umAndar : 0) - (PECAS[p.tipo].piso ? 1e5 : PECAS[p.tipo].fio ? 5e4 : 0);
    if (x < Math.min(...xs) - 4 || x > Math.max(...xs) + 4 || y > Math.max(...ys) + 4 || y < Math.min(...ys) - topo) continue;
    if (pe > base) {
      base = pe;
      melhor = p;
    }
  }
  return melhor;
}
// sem ponteiro, vale a que está à frente
function pecaAFrente() {
  const { partida } = estado;
  const corpo = deOndeSeConstroi();
  let melhor = null;
  let nota = Infinity;
  for (const p of pecasPerto(partida.terreno, corpo, 5)) {
    if (PECAS[p.tipo].teto) continue;
    const { w, h } = medidas(p);
    const a = Math.atan2(p.z + h / 2 - corpo.z, p.x + w / 2 - corpo.x) - corpo.a;
    const n = distPeca(p, corpo.x, corpo.z) - Math.cos(a) * 2 + (PECAS[p.tipo].piso ? 100 : PECAS[p.tipo].fio ? 50 : 0);
    if (n < nota) {
      nota = n;
      melhor = p;
    }
  }
  return melhor;
}
export const alvoDaReforma = (p) => {
  const { w, h } = medidas(p);
  return { k: 'peca', id: p.id, p, x: p.x + w / 2, z: p.z + h / 2, texto: PECAS[p.tipo].nome, curto: 'Pegar', alto: 1.2 };
};
// uma vez por quadro: o que está sob o ponteiro e o que há material para fazer
export function seguirReforma() {
  const r = estado.reforma;
  if (!r) return;
  const { controles } = app;
  const { corpo, partida } = estado;
  if (!estado.obra && controles.modo !== 'toque') r.mira = controles.peloMouse ? pecaNaTela(controles.mouse.x, controles.mouse.y)?.id : pecaAFrente()?.id;
  // a bolsa e os baús em volta mudam: o que dá para fazer se refaz de meio em meio segundo, e logo que a pessoa gasta
  if (partida.tempo - r.olhouEm > 0.5 || partida.tempo < r.olhouEm || r.v !== partida.eu.v) {
    Object.assign(r, { olhouEm: partida.tempo, v: partida.eu.v, falta: oQueFalta(TODAS_AS_PECAS), mudou: true });
    if (estado.obra && !estado.obra.move) estado.obra.falta = r.falta[estado.obra.tipo] ?? null;
  }
  if (!estado.obra && (r.mudou || r.recentes !== recentes())) arrumar();
}
const naMira = () => (estado.reforma.mira ? estado.partida.terreno.peca(estado.reforma.mira) : null);

// ---- pegar, levar e soltar
function pegar(p, ponto) {
  const { w, h } = medidas(p);
  const centro = { x: p.x + w / 2, z: p.z + h / 2 };
  estado.obra = {
    alvo: null,
    tipo: p.tipo,
    cor: p.cor,
    v: !!p.v,
    g: p.g,
    trava: PECAS[p.tipo].beira ? p.g : undefined,
    move: p,
    // o ponto em que se pegou continua debaixo do dedo
    folga: ponto ? [centro.x - ponto.x, centro.z - ponto.z] : [0, 0],
    fixa: ponto ? null : centro,
    mira: app.controles.toque ? centro : null,
  };
  estado.reforma.mira = p.id;
  som.tocar('toque');
  mirarObra();
}
// o ponteiro desceu no mundo. Devolve se a peça ficou com ele
export function pegarNaTela(x, y) {
  const p = pecaNaTela(x, y);
  if (!p) {
    if (app.controles.toque) estado.reforma.mira = null;
    return false;
  }
  estado.reforma.inicio = [x, y];
  pegar(p, app.cena.noChao(x, y, camadaDe(p.z) === 'caverna' ? 0 : camadaDe(p.z) - camadaDe(estado.corpo.z)));
  return true;
}
// o ponteiro subiu: se arrastou, põe; se foi só um toque, a peça segue na mão
export function soltarNaTela(x, y) {
  const r = estado.reforma;
  const ini = r?.inicio;
  if (!ini) return;
  r.inicio = null;
  if (estado.obra?.move && Math.hypot(x - ini[0], y - ini[1]) > MEXEU) construir('por');
}
export function agirNaReforma(acao, k) {
  const r = estado.reforma;
  const p = estado.obra?.move ?? (estado.obra ? null : naMira());
  if (acao === 'por') {
    if (estado.obra) construir('por'); // acabou o material: a mão fica vazia e o modo continua aberto
    else if (p) pegar(p);
    else app.painel.aviso('Chegue perto de uma construção.');
  } else if (acao === 'cancelar') {
    if (estado.obra && (estado.obra.move || !r.doLivro)) construir(null);
    else reformar(false);
  } else if (acao === 'girar') {
    if (estado.obra) construir('girar');
    else if (p) {
      const vira = temLado(p.tipo);
      const g = vira ? proximoLado(estado.partida.terreno, p) : MONTADA.has(p.tipo) ? ((p.g ?? 0) + 1) & 3 : p.g;
      estado.partida.mandar({ t: 'mover', id: p.id, x: p.x, z: p.z, g, v: vira || MONTADA.has(p.tipo) ? !!p.v : !p.v });
    }
  } else if (acao === 'desmontar') {
    if (!p) return;
    const de = naAltura(estado.corpo, p.z);
    if (distPeca(p, de.x, de.z) > 1.7) return app.painel.aviso('Chegue mais perto para desmontar.');
    construir(null);
    estado.partida.mandar({ t: 'desmontar', id: p.id });
  } else if (acao === 'trocarAndar') {
    const o = estado.obra;
    const antes = o && { x: o.x, z: noTerreo(o.z), g: o.g };
    if (!trocarAndar()) return app.painel.aviso('Aqui embaixo não há outro andar.');
    som.tocar('toque');
    if (!o) return;
    mirarObra();
    // só a altura muda: se a mira sozinha escolheria outro quadrado, a peça se prende ao de antes, como pelas setinhas
    if (app.controles.modo === 'toque' || app.controles.peloMouse || (o.x === antes.x && noTerreo(o.z) === antes.z && o.g === antes.g)) return;
    o.alvo = antes;
    mirarObra();
  } else if (acao === 'nova') {
    const tipo = typeof k === 'number' ? r.lista[k] : k; // o número do teclado, ou a peça tocada
    r.doLivro = false;
    if (tipo) escolher(estado.obra?.tipo === tipo && !estado.obra.move ? null : tipo); // tocar na que está na mão a larga
  } else if (acao === 'abaObra') {
    if (k !== r.aba) abrirAba(k);
  } else if (acao === 'virarAba') {
    abrirAba(r.abas[(r.abas.indexOf(r.aba) + k + r.abas.length) % r.abas.length]);
    som.tocar('toque');
  }
  else if (acao === 'outra') {
    // anda só na aba aberta: primeiro as que dá para fazer, depois as que dizem o que falta
    r.doLivro = false;
    escolher(vizinha(r.lista, estado.obra && !estado.obra.move ? estado.obra.tipo : null, k));
  }
}
