// Construir: escolher a peça, mirar o lugar e pedir para pôr.
import { PECAS } from '../nucleo/dados/itens.js';
import { BICHOS } from '../nucleo/dados/bichos.js';
import { contar } from '../nucleo/bolsa.js';
import { bausPerto, tudoDe } from '../nucleo/comandos.js';
import { ALCANCE_OBRA } from '../nucleo/dados/regras.js';
import { distPeca, medidas } from '../nucleo/terreno.js';
import * as som from './som.js';
import { MONTADA, DIRS, LIGA } from './cena/cercas.js';
import { app, estado } from './estado.js';

// construída uma, já fica outra na mão enquanto houver material
const repete = (tipo) => PECAS[tipo].piso || ['cerca', 'muroPedra'].includes(tipo);
// o que o núcleo responde quando a peça não cabe: [na faixa da obra, ao confirmar]
const EMPECILHOS = {
  agua: ['tem água aqui', 'Tem água aqui. Ponha chão antes: está na aba Chão do livro.'],
  peca: ['já tem algo aqui', 'Já tem uma construção aqui.'],
  coisa: ['tem algo no caminho', 'Tire antes o que está no lugar da obra.'],
};

export function construir(o) {
  const { controles, painel } = app;
  if (o === null) {
    estado.obra = null;
    return;
  }
  if (o === 'girar') {
    const o = estado.obra;
    if (!o) return;
    // cerca, portão e muro viram um quarto de volta; o resto espelha
    if (MONTADA.has(o.tipo)) o.g = ((o.g ?? 0) + 1) & 3;
    else o.v = !o.v;
    return;
  }
  if (o === 'por') {
    if (!estado.obra) return;
    mirarObra();
    if (!estado.obra.cabe) {
      som.tocar('nega');
      painel.aviso(estado.obra.motivo ?? EMPECILHOS[estado.obra.empecilho]?.[1] ?? 'Não cabe aqui.');
      return;
    }
    const { tipo, x, z, v, g, move } = estado.obra;
    if (move) {
      if (x !== move.x || z !== move.z || v !== !!move.v || g !== move.g) estado.partida.mandar({ t: 'mover', id: move.id, x, z, v, g });
      estado.obra = null;
      return;
    }
    estado.partida.mandar({ t: 'construir', p: tipo, x, z, v, g });
    const { eu, terreno } = estado.partida;
    const material = tudoDe(eu, bausPerto(terreno, eu));
    const tem = (i, n) => contar(material, i) >= n * (estado.partida.visita ? 2 : 1);
    if ((!repete(tipo) && !estado.reforma) || !Object.entries(PECAS[tipo].receita).every(([i, n]) => tem(i, n))) {
      estado.obra = null;
      return;
    }
    // a próxima se liga nesta, e no toque já aparece no bloco seguinte da fila
    estado.obra.g = undefined;
    if (estado.obra.mira && controles.toque) estado.obra.mira = PECAS[tipo].piso ? adiante(x, z) : seguinte(x, z, g);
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
  if (controles.toque && !estado.reforma) painel.aviso('Toque onde quer construir e confirme.');
}
// o centro do bloco que continua a fila: do lado oposto à vizinha, ou para onde a peça aponta
function seguinte(x, z, g) {
  const { terreno } = estado.partida;
  const ha = ([dx, dz]) => LIGA.has(terreno.celas.get(`${x + dx},${z + dz}`)?.tipo);
  const k = DIRS.findIndex(ha);
  const [dx, dz] = DIRS[k >= 0 ? (k + 2) & 3 : (g ?? 0)];
  return { x: x + dx + 0.5, z: z + dz + 0.5 };
}
// o chão segue para longe de quem constrói, para a ponte crescer sozinha
function adiante(x, z) {
  const [dx, dz] = [x + 0.5 - estado.corpo.x, z + 0.5 - estado.corpo.z];
  const deLado = Math.abs(dx) > Math.abs(dz);
  return { x: x + 0.5 + (deLado ? Math.sign(dx) : 0), z: z + 0.5 + (deLado ? 0 : Math.sign(dz)) };
}
export function mirarObra() {
  const { cena, controles } = app;
  const d = medidas(estado.obra);
  const { folga = [0, 0], fixa } = estado.obra;
  let m;
  if (controles.modo === 'toque') m = estado.obra.mira ?? estado.corpo;
  else if (controles.peloMouse) {
    m = cena.noChao(controles.mouse.x, controles.mouse.y);
    m = { x: m.x + folga[0], z: m.z + folga[1] };
  }
  else {
    // no controle e só no teclado, a peça vai na frente da pessoa e o direcional ajusta
    const [ax, ay] = estado.obra.ajuste;
    const t = cena.angulo;
    // a que já estava de pé sai de onde está
    const de = fixa ?? {
      x: estado.corpo.x + Math.cos(estado.corpo.a) * (1 + d.w / 2),
      z: estado.corpo.z + Math.sin(estado.corpo.a) * (1 + d.h / 2),
    };
    m = { x: de.x + ax * Math.cos(t) + ay * Math.sin(t), z: de.z - ax * Math.sin(t) + ay * Math.cos(t) };
  }
  let dx = m.x - estado.corpo.x;
  let dz = m.z - estado.corpo.z;
  const q = Math.hypot(dx, dz);
  const alcance = estado.reforma ? ALCANCE_OBRA : 5;
  const max = alcance - 1 + Math.max(d.w, d.h) / 2;
  if (q > max) {
    dx *= max / q;
    dz *= max / q;
  }
  estado.obra.x = Math.round(estado.corpo.x + dx - d.w / 2);
  estado.obra.z = Math.round(estado.corpo.z + dz - d.h / 2);
  const dentro = (j) =>
    j.x > estado.obra.x - 0.25 && j.x < estado.obra.x + d.w + 0.25 && j.z > estado.obra.z - 0.25 && j.z < estado.obra.z + d.h + 0.25;
  const bicho = !PECAS[estado.obra.tipo].passa && estado.partida.bichos.some((b) => !b.sumido && !BICHOS[b.tipo]?.voa && dentro(b));
  const emCima = (j) => j.on && !j.morto && j.id !== estado.partida.eu.id && dentro(j);
  const gente = !PECAS[estado.obra.tipo].passa && (dentro(estado.corpo) || estado.partida.jogadores.some(emCima));
  estado.obra.motivo = bicho ? 'Tem um bicho no lugar da obra.' : gente ? 'Tem gente no lugar da obra.' : null;
  const { tipo, x, z, g, move } = estado.obra;
  estado.obra.empecilho = estado.partida.terreno.empecilho(tipo, x, z, estado.partida.tempo, g, move);
  estado.obra.cabe = !bicho && !gente && distPeca(estado.obra, estado.corpo.x, estado.corpo.z) <= alcance && !estado.obra.empecilho;
  estado.obra.porque = bicho || gente ? 'tem alguém aqui' : (EMPECILHOS[estado.obra.empecilho]?.[0] ?? 'não cabe aqui');
}
