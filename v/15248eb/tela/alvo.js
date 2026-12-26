// Com o que dá para mexer aqui perto, e o que o botão de usar faz com isso.
import { ITENS, PECAS } from '../nucleo/dados/itens.js';
import { COISAS } from '../nucleo/dados/biomas.js';
import { distPeca, medidas } from '../nucleo/terreno.js';
import * as som from './som.js';
import { rotuloDaTrouxa } from './interface/textos.js';
import { app, estado } from './estado.js';

const PEGA = 2.1;
export function acharAlvo() {
  const { terreno: t, tempo, eu } = estado.partida;
  const { corpo } = estado;
  let melhor = null;
  let nota = Infinity;
  const olha = (x, z, d, dados) => {
    const frente = Math.cos(Math.atan2(z - corpo.z, x - corpo.x) - corpo.a);
    // entre coisas de catar vale a mais perto; o lado para onde se olha só pesa no resto
    const n = d - (dados.perto ? 0 : frente * 0.35) + (dados.pena ?? 0);
    if (n < nota) {
      nota = n;
      melhor = { x, z, ...dados };
    }
  };
  const bx = Math.floor(corpo.x);
  const bz = Math.floor(corpo.z);
  const vistas = new Set();
  for (let z = bz - 3; z <= bz + 3; z++) {
    for (let x = bx - 3; x <= bx + 3; x++) {
      const c = t.coisaEm(x, z, tempo);
      if (c && !c.tirado) {
        const f = COISAS[c.tipo];
        const d = Math.hypot(x + 0.5 - corpo.x, z + 0.5 - corpo.z);
        if (d < PEGA && (f.da || f.corta || f.abre)) {
          const pode = !f.corta || ITENS[eu.mao?.i]?.corta;
          olha(x + 0.5, z + 0.5, d, {
            k: 'coisa',
            cx: x,
            cz: z,
            perto: !!f.da,
            pena: f.corta ? (pode ? 0.3 : 1.2) : 0,
            texto: f.corta ? (pode ? 'Cortar' : 'Precisa de machado') : `${f.abre ? 'Abrir' : 'Pegar'} ${f.nome.toLowerCase()}`,
            curto: f.corta ? 'Cortar' : f.abre ? 'Abrir' : 'Pegar',
            alto: f.corta ? 1.9 : 0.9,
          });
        }
      }
      const p = t.celas.get(`${x},${z}`);
      if (p && !vistas.has(p.id)) {
        vistas.add(p.id);
        const d = distPeca(p, corpo.x, corpo.z);
        const f = PECAS[p.tipo];
        if (d < 1.8) {
          const abre = f.luz || f.guarda || f.camas;
          const pronta = f.colhe && tempo - p.desde >= f.colhe.cada;
          const verbo = f.porta
            ? p.aberto
              ? 'Fechar'
              : 'Abrir'
            : p.pegou
              ? 'Recolher'
              : pronta
                ? 'Colher'
                : p.tipo === 'bancada'
                  ? 'Fabricar'
                  : abre
                    ? 'Abrir'
                    : '';
          olha(p.x + medidas(p).w / 2, p.z + medidas(p).h / 2, d + 0.3, {
            k: 'peca',
            id: p.id,
            p,
            verbo,
            pena: verbo ? 0 : 0.9,
            texto: `${verbo ? `${verbo} ${f.nome.toLowerCase()} · ` : ''}segure para desmontar`,
            curto: verbo || 'Desmontar',
            alto: Math.min(2.2, f.h > 1 ? 2.2 : 1.2),
          });
        }
      }
    }
  }
  for (const [dx, dz] of [
    [0, 0],
    [2.5, 0],
    [-2.5, 0],
    [0, 2.5],
    [0, -2.5],
  ]) {
    const k = `${Math.floor((corpo.x + dx) / 32)},${Math.floor((corpo.z + dz) / 32)}`;
    if (vistas.has(k)) continue;
    vistas.add(k);
    for (const s of Object.values(t.registros.get(k)?.soltos ?? {})) {
      const d = Math.hypot(s.x - corpo.x, s.z - corpo.z);
      if (d < PEGA)
        olha(s.x, s.z, d, {
          k: 'solto',
          id: s.id,
          perto: s.i !== 'trouxa',
          pena: s.i === 'trouxa' ? -1.5 : 0,
          texto: s.i === 'trouxa' ? rotuloDaTrouxa(s, eu) : `Pegar ${ITENS[s.i].nome.toLowerCase()}`,
          curto: 'Pegar',
          alto: 0.8,
        });
    }
  }
  return melhor;
}
function usar() {
  const { painel } = app;
  const { alvo, partida } = estado;
  if (!alvo || !partida || partida.eu.morto) return;
  if (alvo.k === 'solto') partida.mandar({ t: 'usar', k: 'solto', id: alvo.id });
  else if (alvo.k === 'coisa') partida.mandar({ t: 'usar', k: 'coisa', x: alvo.cx, z: alvo.cz });
  else {
    const { p } = alvo;
    const f = PECAS[p.tipo];
    if (f.porta || p.pegou || f.colhe) partida.mandar({ t: 'usar', k: 'peca', id: p.id });
    else if (p.tipo === 'bancada') painel.abrirFabrica(true);
    else if (f.luz || f.guarda || f.camas) {
      som.tocar('toque');
      painel.abrirJanela(p);
    }
  }
}

// o botão de usar desceu
export function apertarUso() {
  estado.segura = 0;
  estado.repete = 0;
  estado.apertou = estado.alvo?.id ?? null;
  if (estado.alvo?.k !== 'peca') usar();
}
// soltar numa construção usa; segurar até o fim desmonta (e aí `segura` já voltou a -1)
export function soltarUso() {
  const { alvo, apertou, segura } = estado;
  if (alvo?.k === 'peca' && alvo.id === apertou && segura >= 0) usar();
  estado.segura = -1;
}
export function segurarUso(dt) {
  if (estado.segura < 0) return;
  estado.segura += dt;
  if (estado.alvo?.k === 'peca') {
    if (estado.alvo.id === estado.apertou && estado.segura >= 1) {
      // só desmonta o que já estava na mira ao apertar
      estado.partida.mandar({ t: 'desmontar', id: estado.alvo.id });
      estado.segura = -1;
      app.painel.fecharJanela();
    }
  } else if ((estado.repete += dt) > 0.12) {
    estado.repete = 0;
    if (estado.segura > 0.2) usar();
  }
}
