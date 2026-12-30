// Com o que dá para mexer aqui perto, e o que o botão de usar faz com isso.
import { ferramentaNaBolsa, pede, serveNa, trancada } from '../nucleo/corte.js';
import { receitaDoFogo, temPronto } from '../nucleo/forno.js';
import { ITENS, PECAS } from '../nucleo/dados/itens.js';
import { BICHOS } from '../nucleo/dados/bichos.js';
import { CRIACAO, gosta } from '../nucleo/dados/criacao.js';
import { COISAS } from '../nucleo/dados/biomas.js';
import { distPeca, medidas } from '../nucleo/terreno.js';
import { chaveBeira } from '../nucleo/casa.js';
import { temFio } from '../nucleo/circuito.js';
import { ehSaida } from '../nucleo/descida.js';
import { VIAJANTE, amigoDe, escuta } from '../nucleo/dados/viajantes.js';
import { GOLEM } from '../nucleo/dados/golem.js';
import { TIPOS } from '../nucleo/dados/gente.js';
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
          const abre = (f.luz && !f.luz.fio) || f.guarda || f.camas;
          const comFio = f.porta && temFio(t, p); // quem abre é o fio
          const pronta = f.colhe && tempo - p.desde >= f.colhe.cada;
          const pronto = temPronto(p);
          const verbo = f.desce
            ? ehSaida(p) ? 'Subir' : 'Descer'
            : pronto
            ? 'Pegar'
            : comFio
            ? ''
            : f.aciona === 'mao'
            ? p.on
              ? 'Desligar'
              : 'Ligar'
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
                  : f.feira
                    ? 'Negociar'
                  : f.escreve
                    ? 'Escrever'
                    : p.tipo === 'cama'
                    ? 'Usar'
                    : abre
                    ? 'Abrir'
                    : '';
          if (p.vila && !verbo && !pronto) continue; // da vila, o que não se usa não vira alvo
          olha(p.x + medidas(p).w / 2, p.z + medidas(p).h / 2, d + 0.3, {
            k: 'peca',
            id: p.id,
            p,
            verbo,
            // na vila, quem trabalha ali vem antes da horta e do balcão
            pena: (verbo ? 0 : 0.9) + (p.vila && !f.feira ? 0.6 : 0),
            texto: f.desce ? (ehSaida(p) ? 'Subir' : 'Descer · segure para desmontar') : pronto ? `Pegar ${prontos(p)}` : f.feira ? 'Negociar na banca' : p.vila
              ? `${verbo} ${f.nome.toLowerCase()}`
              : `${f.sobe ? 'Suba andando · ' : comFio ? 'Abre pelo fio · ' : ''}${verbo ? `${verbo} ${f.nome.toLowerCase()} · ` : ''}segure para desmontar`,
            curto: verbo || (comFio ? 'No fio' : 'Desmontar'),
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
    // o da fazenda: a comida dele na mão alimenta; sem ela, tira-se o que ele tem para dar
    const cria = !b.sumido && !b.virou && CRIACAO[b.tipo];
    const faz = cria && (b.quer && gosta(b.tipo, eu.mao?.i) ? 'Alimentar' : b.da ? cria.verbo : null);
    if (faz) {
      const d = Math.hypot(b.x - corpo.x, b.z - corpo.z);
      const texto = `${faz}${faz === 'Pegar ovo' ? ' da' : ''} ${BICHOS[b.tipo].dia.nome.toLowerCase()}`;
      if (d < PEGA) olha(b.x, b.z, d, { k: 'bicho', id: b.id, perto: true, texto, curto: faz, alto: 1.7 });
      continue;
    }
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
        texto: `Falar com o ${v.dono ? 'aliado' : amigoDe(v, eu.id) ? 'amigo' : v.vila ? (v.oficio ?? v.papel) : TIPOS[v.humor]?.chama ?? 'viajante'}`,
        curto: 'Falar',
        alto: amigoDe(v, eu.id) ? 2.75 : 2.3, // acima do nome dele
      });
  }
  // o golem machucado se conserta, menos por quem ele persegue
  for (const g of estado.partida.golens) {
    if (g.vida >= 100 || g.contra === eu.id) continue;
    const d = Math.hypot(g.x - corpo.x, g.z - corpo.z);
    if (d < 2.7) olha(g.x, g.z, d, { k: 'golem', id: g.id, pena: 0.6, texto: `Consertar golem (${g.vida}%) · ${CUSTO_DO_CONSERTO}`, curto: 'Consertar', alto: 2.7 });
  }
  return melhor;
}
const CUSTO_DO_CONSERTO = Object.entries(GOLEM.conserto.custo).map(([i, n]) => `${n} ${ITENS[i].nome.toLowerCase()}`).join(', ');
const prontos = (p) =>
  [...new Set(p.forno.filter((l) => l?.feito).map((l) => ITENS[receitaDoFogo(p.tipo, l.i).da].nome.toLowerCase()))].slice(0, 2).join(' e ');
function usar() {
  const { painel } = app;
  const { alvo, partida } = estado;
  if (!alvo || !partida || partida.eu.morto) return;
  if (alvo.k === 'solto') partida.mandar({ t: 'usar', k: 'solto', id: alvo.id });
  else if (alvo.k === 'bicho') partida.mandar({ t: 'usar', k: 'bicho', id: alvo.id });
  else if (alvo.k === 'golem') partida.mandar({ t: 'consertar', id: alvo.id });
  else if (alvo.k === 'viajante') {
    som.tocar('toque');
    painel.abrirViajante(alvo.id);
  } else if (alvo.k === 'coisa') partida.mandar({ t: 'usar', k: 'coisa', x: alvo.cx, z: alvo.cz });
  else {
    const { p } = alvo;
    const f = PECAS[p.tipo];
    if (temPronto(p)) partida.mandar({ t: 'tirarDoFogo', id: p.id });
    else if (f.porta || f.aciona === 'mao' || f.sobe || f.desce || p.pegou || f.colhe) partida.mandar({ t: 'usar', k: 'peca', id: p.id });
    else if (p.tipo === 'bancada') painel.abrirFabrica(true);
    else if (f.feira) {
      som.tocar('toque');
      painel.abrirBanca(p.id);
    } else if ((f.luz && !f.luz.fio) || f.guarda || f.camas || f.escreve || f.imbui) {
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
  } else if (!['viajante', 'golem'].includes(estado.alvo?.k) && (estado.repete += dt) > 0.12) {
    estado.repete = 0;
    if (estado.segura > 0.2) usar();
  }
}
