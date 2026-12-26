// Construir: escolher a peça, mirar o lugar e pedir para pôr.
import { PECAS } from '../nucleo/dados/itens.js';
import { contar } from '../nucleo/bolsa.js';
import { bausPerto, tudoDe } from '../nucleo/comandos.js';
import { distPeca, medidas } from '../nucleo/terreno.js';
import * as som from './som.js';
import { MONTADA, DIRS, LIGA } from './cena/cercas.js';
import { app, estado } from './estado.js';

// construída uma, já fica outra na mão enquanto houver material
const REPETE = new Set(['cerca', 'muroPedra']);

export function construir(o) {
  const { controles, painel } = app;
  if (o === null) {
    estado.obra = null;
    return;
  }
  if (o === 'girar') {
    const o = estado.obra;
    if (!o) return;
    // cerca e portão viram um quarto de volta; o resto espelha
    if (MONTADA.has(o.tipo)) o.g = ((o.g ?? 0) + 1) & 3;
    else o.v = !o.v;
    return;
  }
  if (o === 'por') {
    if (!estado.obra) return;
    mirarObra();
    if (!estado.obra.cabe) {
      som.tocar('nega');
      painel.aviso(estado.obra.motivo ?? 'Não cabe aqui.');
      return;
    }
    const { tipo, x, z, v, g } = estado.obra;
    estado.partida.mandar({ t: 'construir', p: tipo, x, z, v, g });
    const { eu, terreno } = estado.partida;
    const material = tudoDe(eu, bausPerto(terreno, eu));
    const tem = (i, n) => contar(material, i) >= n * (estado.partida.visita ? 2 : 1);
    if (!REPETE.has(tipo) || !Object.entries(PECAS[tipo].receita).every(([i, n]) => tem(i, n))) {
      estado.obra = null;
      return;
    }
    // a próxima se liga nesta, e no toque já aparece no bloco seguinte da fila
    estado.obra.g = undefined;
    if (estado.obra.mira && controles.toque) estado.obra.mira = seguinte(x, z, g);
    return;
  }
  const d = PECAS[o];
  estado.obra = {
    ajuste: [0, 0], // o quanto o direcional afastou a peça, na tela

    tipo: o,
    v: false,
    mira: controles.toque
      ? { x: estado.corpo.x + Math.cos(estado.corpo.a) * (1.4 + d.w / 2), z: estado.corpo.z + Math.sin(estado.corpo.a) * (1.4 + d.h / 2) }
      : null,
  };
  mirarObra();
  if (controles.toque) painel.aviso('Toque onde quer construir e confirme.');
}
// o centro do bloco que continua a fila: do lado oposto à vizinha, ou para onde a peça aponta
function seguinte(x, z, g) {
  const { terreno } = estado.partida;
  const ha = ([dx, dz]) => LIGA.has(terreno.celas.get(`${x + dx},${z + dz}`)?.tipo);
  const k = DIRS.findIndex(ha);
  const [dx, dz] = DIRS[k >= 0 ? (k + 2) & 3 : (g ?? 0)];
  return { x: x + dx + 0.5, z: z + dz + 0.5 };
}
export function mirarObra() {
  const { cena, controles } = app;
  const d = medidas(estado.obra);
  let m;
  if (controles.modo === 'toque') m = estado.obra.mira ?? estado.corpo;
  else if (controles.peloMouse) m = cena.noChao(controles.mouse.x, controles.mouse.y);
  else {
    // no controle e só no teclado, a peça vai na frente da pessoa e o direcional ajusta
    const [ax, ay] = estado.obra.ajuste;
    const t = cena.angulo;
    m = {
      x: estado.corpo.x + Math.cos(estado.corpo.a) * (1 + d.w / 2) + ax * Math.cos(t) + ay * Math.sin(t),
      z: estado.corpo.z + Math.sin(estado.corpo.a) * (1 + d.h / 2) - ax * Math.sin(t) + ay * Math.cos(t),
    };
  }
  let dx = m.x - estado.corpo.x;
  let dz = m.z - estado.corpo.z;
  const q = Math.hypot(dx, dz);
  const max = 4 + Math.max(d.w, d.h) / 2;
  if (q > max) {
    dx *= max / q;
    dz *= max / q;
  }
  estado.obra.x = Math.round(estado.corpo.x + dx - d.w / 2);
  estado.obra.z = Math.round(estado.corpo.z + dz - d.h / 2);
  const dentro = (j) =>
    j.x > estado.obra.x - 0.25 && j.x < estado.obra.x + d.w + 0.25 && j.z > estado.obra.z - 0.25 && j.z < estado.obra.z + d.h + 0.25;
  const bicho = !PECAS[estado.obra.tipo].passa && estado.partida.bichos.some((b) => !b.sumido && dentro(b));
  const emCima = (j) => j.on && !j.morto && j.id !== estado.partida.eu.id && dentro(j);
  const gente = !PECAS[estado.obra.tipo].passa && (dentro(estado.corpo) || estado.partida.jogadores.some(emCima));
  estado.obra.motivo = bicho ? 'Tem um bicho no lugar da obra.' : gente ? 'Tem gente no lugar da obra.' : null;
  estado.obra.cabe =
    !bicho &&
    !gente &&
    distPeca(estado.obra, estado.corpo.x, estado.corpo.z) <= 5 &&
    estado.partida.terreno.cabe(estado.obra.tipo, estado.obra.x, estado.obra.z, estado.partida.tempo, estado.obra.g);
}
