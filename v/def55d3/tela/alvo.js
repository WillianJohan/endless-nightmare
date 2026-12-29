// Com o que dá para mexer aqui perto, e o que o botão de usar faz com isso.
import { ferramentaNaBolsa, pede, serveNa, trancada } from '../nucleo/corte.js';
import { receitaDoFogo, temPronto } from '../nucleo/forno.js';
import { ITENS, PECAS } from '../nucleo/dados/itens.js';
import { BICHOS } from '../nucleo/dados/bichos.js';
import { COISAS } from '../nucleo/dados/biomas.js';
import { distPeca, medidas } from '../nucleo/terreno.js';
import { chaveBeira } from '../nucleo/casa.js';
import { VIAJANTE, amigoDe, escuta } from '../nucleo/dados/viajantes.js';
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
        const bate = pede(f);
        if (d < PEGA && f.passagem) {
          const sai = c.tipo === 'saidaCaverna';
          olha(x + 0.5, z + 0.5, d, {
            k: 'coisa', cx: x, cz: z, pena: -0.5, texto: sai ? 'Sair da caverna' : 'Entrar na caverna', curto: sai ? 'Sair' : 'Entrar', alto: 1.8,
          });
        } else if (d < PEGA && trancada(t, c))
          olha(x + 0.5, z + 0.5, d, { k: 'coisa', cx: x, cz: z, pena: 1.2, texto: 'Selado até o guardião cair', curto: 'Selado', alto: 1.3 });
        else if (d < PEGA && (f.da || bate || f.abre)) {
          // com a ferramenta na bolsa ela vem para a mão sozinha
          const pode = !bate || serveNa(eu.mao, f) || ferramentaNaBolsa(eu.bolsa, f) >= 0;
          // a rocha está por todo lado: só entra na conta com picareta ou minério, e quase só a que está bem na frente
          const deLado = f.rocha ? 1 - Math.cos(Math.atan2(z + 0.5 - corpo.z, x + 0.5 - corpo.x) - corpo.a) : 0;
          if (f.rocha && (deLado > 0.6 || (!pode && f.mole))) continue;
          olha(x + 0.5, z + 0.5, d, {
            k: 'coisa',
            cx: x,
            cz: z,
            perto: !!f.da,
            pena: (bate ? (pode ? 0.3 : 1.2) : 0) + deLado + (f.rocha ? 0.3 : 0),
            texto: bate ? (f.mina ? (pode ? (f.rocha ? 'Cavar' : 'Quebrar') : f.raro ? 'Precisa de picareta de sílex' : 'Precisa de picareta') : pode ? 'Cortar' : 'Cortar com a mão (demora)') : `${f.abre ? 'Abrir' : 'Pegar'} ${f.nome.toLowerCase()}`,
            curto: f.corta ? 'Cortar' : f.rocha ? 'Cavar' : f.mina ? 'Quebrar' : f.abre ? 'Abrir' : 'Pegar',
            alto: f.corta ? 1.9 : f.mina ? 1.3 : 0.9,
          });
        }
      }
      // da casa montada, só a porta se usa com as mãos: parede e janela saem no modo construção
      const portas = [0, 1].map((g) => t.beiras.get(chaveBeira(x, z, g))).filter((q) => q && PECAS[q.tipo].porta);
      for (const p of [t.celas.get(`${x},${z}`), ...portas]) {
        if (!p || vistas.has(p.id)) continue;
        vistas.add(p.id);
        const d = distPeca(p, corpo.x, corpo.z);
        const f = PECAS[p.tipo];
        if (d < 1.8) {
          const abre = f.luz || f.guarda || f.camas;
          const pronta = f.colhe && tempo - p.desde >= f.colhe.cada;
          const pronto = temPronto(p);
          const verbo = pronto
            ? 'Pegar'
            : f.porta
            ? p.aberto
              ? 'Fechar'
              : 'Abrir'
            : p.pegou
              ? 'Recolher'
              : pronta
                ? 'Colher'
                : p.tipo === 'bancada'
                  ? 'Fabricar'
                  : f.imbui
                    ? 'Usar'
                  : f.escreve
                    ? 'Escrever'
                    : p.tipo === 'cama'
                    ? 'Usar'
                    : abre
                    ? 'Abrir'
                    : '';
          olha(p.x + medidas(p).w / 2, p.z + medidas(p).h / 2, d + 0.3, {
            k: 'peca',
            id: p.id,
            p,
            verbo,
            pena: verbo ? 0 : 0.9,
            texto: pronto ? `Pegar ${prontos(p)}` : `${f.sobe ? 'Suba andando · ' : ''}${verbo ? `${verbo} ${f.nome.toLowerCase()} · ` : ''}segure para desmontar`,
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
  for (const b of estado.partida.bichos) {
    if (b.sumido || !BICHOS[b.tipo]?.pega) continue;
    const d = Math.hypot(b.x - corpo.x, b.z - corpo.z);
    if (d < PEGA) olha(b.x, b.z, d, { k: 'bicho', id: b.id, perto: true, texto: `Pegar ${BICHOS[b.tipo].dia.nome.toLowerCase()}`, curto: 'Pegar', alto: 1.1 });
  }
  for (const v of estado.partida.viajantes) {
    if (!escuta(v, eu.id)) continue;
    const d = Math.hypot(v.x - corpo.x, v.z - corpo.z);
    if (d < VIAJANTE.conversa - 0.4)
      // o aliado anda sempre ao lado: só é o alvo quando não há mais nada ali
      olha(v.x, v.z, d, {
        k: 'viajante',
        id: v.id,
        pena: v.dono ? 3 : -0.5,
        texto: `Falar com o ${v.dono ? 'aliado' : amigoDe(v, eu.id) ? 'amigo' : v.humor === 'bandido' ? 'bandido' : 'viajante'}`,
        curto: 'Falar',
        alto: amigoDe(v, eu.id) ? 2.75 : 2.3, // acima do nome dele
      });
  }
  return melhor;
}
const prontos = (p) =>
  [...new Set(p.forno.filter((l) => l?.feito).map((l) => ITENS[receitaDoFogo(p.tipo, l.i).da].nome.toLowerCase()))].slice(0, 2).join(' e ');
function usar() {
  const { painel } = app;
  const { alvo, partida } = estado;
  if (!alvo || !partida || partida.eu.morto) return;
  if (alvo.k === 'solto') partida.mandar({ t: 'usar', k: 'solto', id: alvo.id });
  else if (alvo.k === 'bicho') partida.mandar({ t: 'usar', k: 'bicho', id: alvo.id });
  else if (alvo.k === 'viajante') {
    som.tocar('toque');
    painel.abrirViajante(alvo.id);
  } else if (alvo.k === 'coisa') partida.mandar({ t: 'usar', k: 'coisa', x: alvo.cx, z: alvo.cz });
  else {
    const { p } = alvo;
    const f = PECAS[p.tipo];
    if (temPronto(p)) partida.mandar({ t: 'tirarDoFogo', id: p.id });
    else if (f.porta || f.sobe || p.pegou || f.colhe) partida.mandar({ t: 'usar', k: 'peca', id: p.id });
    else if (p.tipo === 'bancada') painel.abrirFabrica(true);
    else if (f.luz || f.guarda || f.camas || f.escreve || f.imbui) {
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
  } else if (estado.alvo?.k !== 'viajante' && (estado.repete += dt) > 0.12) {
    estado.repete = 0;
    if (estado.segura > 0.2) usar();
  }
}
