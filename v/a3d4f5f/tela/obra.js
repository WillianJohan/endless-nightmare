// Construir: escolher a peça, mirar o lugar e pedir para pôr.
import { PECAS } from '../nucleo/dados/itens.js';
import { distPeca } from '../nucleo/terreno.js';
import * as som from './som.js';
import { app, estado } from './estado.js';

export function construir(o) {
  const { controles, painel } = app;
  if (o === null) {
    estado.obra = null;
    return;
  }
  if (o === 'girar') {
    if (estado.obra) estado.obra.v = !estado.obra.v;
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
    estado.partida.mandar({ t: 'construir', p: estado.obra.tipo, x: estado.obra.x, z: estado.obra.z, v: estado.obra.v });
    if (estado.obra.tipo !== 'cerca') estado.obra = null;
    else if (
      !Object.entries(PECAS.cerca.receita).every(
        ([i, n]) => estado.partida.eu.bolsa.reduce((s, e) => s + (e?.i === i ? e.n : 0), 0) >= n * (estado.partida.visita ? 2 : 1),
      )
    )
      estado.obra = null;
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
export function mirarObra() {
  const { cena, controles } = app;
  const d = PECAS[estado.obra.tipo];
  let m;
  if (controles.modo === 'toque') m = estado.obra.mira ?? estado.corpo;
  else if (controles.modo === 'teclado') m = cena.noChao(controles.mouse.x, controles.mouse.y);
  else {
    // no controle a peça vai na frente da pessoa e o direcional ajusta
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
  const bicho = !d.passa && estado.partida.bichos.some((b) => !b.sumido && dentro(b));
  const emCima = (j) => j.on && !j.morto && j.id !== estado.partida.eu.id && dentro(j);
  const gente = !d.passa && (dentro(estado.corpo) || estado.partida.jogadores.some(emCima));
  estado.obra.motivo = bicho ? 'Tem um bicho no lugar da obra.' : gente ? 'Tem gente no lugar da obra.' : null;
  estado.obra.cabe =
    !bicho &&
    !gente &&
    distPeca({ tipo: estado.obra.tipo, x: estado.obra.x, z: estado.obra.z }, estado.corpo.x, estado.corpo.z) <= 5 &&
    estado.partida.terreno.cabe(estado.obra.tipo, estado.obra.x, estado.obra.z, estado.partida.tempo);
}
