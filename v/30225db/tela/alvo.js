// Com o que dá para mexer aqui perto, e o que o botão de usar faz com isso.
import { ferramentaPara, pede, trancada } from '../nucleo/corte.js';
import { ferramentaDoToco } from '../nucleo/tocos.js';
import { VOLTA } from '../nucleo/dados/regras.js';
import { ARVORE_NOVA } from './cena/fichas/coisas.js';
import { noEspaco } from '../nucleo/maos.js';
import { receitaDoFogo, temPronto } from '../nucleo/forno.js';
import { ITENS, PECAS } from '../nucleo/dados/itens.js';
import { BICHOS } from '../nucleo/dados/bichos.js';
import { CRIACAO, gosta } from '../nucleo/dados/criacao.js';
import { COISAS } from '../nucleo/dados/biomas.js';
import { distPeca, medidas } from '../nucleo/terreno.js';
import { chaveBeira, paredeNoMeio } from '../nucleo/casa.js';
import { temFio } from '../nucleo/circuito.js';
import { ehSaida } from '../nucleo/descida.js';
import { VIAJANTE, amigoDe, escuta } from '../nucleo/dados/viajantes.js';
import { CAIDO } from '../nucleo/dados/ataque.js';
import { GOLEM } from '../nucleo/dados/golem.js';
import { pessoaDaCidade } from './interface/cidadeTextos.js';
import { podeAtitude } from './interface/atitudes.js';
import { TIPOS } from '../nucleo/dados/gente.js';
import { PONTINHOS } from '../nucleo/dados/pontinhos.js';
import { dentroDoCesto, lugarDoPontinho } from '../nucleo/pontinhos/publico.js';
import { comecarOrdem, escolherNaOrdem } from './ordem.js';
import { contar } from '../nucleo/bolsa.js';
import { tudoDe } from '../nucleo/comandos.js';
import * as som from './som.js';
import { contados, rotuloDaTrouxa } from './interface/textos.js';
import { app, estado } from './estado.js';

const PEGA = 2.1;
// Quem ganha o botão é o que está mais perto e na frente. Quanto pesa, em blocos, estar bem atrás: na construção pesa mais que o alcance da
// mão inteiro, então janela nenhuma às costas vence o que está no chão
const ATRAS = { peca: 2.4, catar: 0.6, resto: 0.7 };
export function acharAlvo() {
  const { terreno: t, tempo, eu } = estado.partida;
  const { corpo } = estado;
  let melhor = null;
  let nota = Infinity;
  let catar = null; // entre coisas de catar vale só a mais perto; o lado entra depois, contra o resto
  const olha = (x, z, d, dados) => {
    const atras = (1 - Math.cos(Math.atan2(z - corpo.z, x - corpo.x) - corpo.a)) / 2; // de 0, bem na frente, a 1
    const n = d + (dados.pena ?? 0);
    if (dados.perto) {
      if (!catar || n < catar.n) catar = { n, atras, alvo: { x, z, ...dados } };
      return;
    }
    disputa(n + (dados.k === 'peca' ? atras * ATRAS.peca : atras * ATRAS.resto - 0.35), { x, z, ...dados });
  };
  const disputa = (n, alvo) => {
    if (n < nota) {
      nota = n;
      melhor = alvo;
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
          // a do campo, a da mão ou a melhor da bolsa: trabalha sozinha, e a arma não sai da mão
          const com = bate ? ferramentaPara(eu, f) : null;
          const pode = !bate || com !== null;
          // a rocha está por todo lado: só entra na conta com picareta ou minério, e quase só a que está bem na frente
          const deLado = f.rocha ? 1 - Math.cos(Math.atan2(z + 0.5 - corpo.z, x + 0.5 - corpo.x) - corpo.a) : 0;
          if (f.rocha && (deLado > 0.6 || (!pode && f.mole))) continue;
          olha(x + 0.5, z + 0.5, d, {
            k: 'coisa',
            cx: x,
            cz: z,
            perto: !!f.da,
            com: noEspaco(eu, com)?.i,
            pena: (bate ? (pode ? 0.3 : 1.2) : 0) + deLado + (f.rocha ? 0.3 : 0),
            texto: bate ? (f.mina ? (pode ? (f.rocha ? 'Cavar' : 'Quebrar') : f.duro ? 'Precisa de picareta de ferro' : f.raro ? 'Precisa de picareta de sílex' : 'Precisa de picareta') : pode ? 'Cortar' : 'Cortar com a mão (demora)') : `${f.abre ? 'Abrir' : 'Pegar'} ${f.nome.toLowerCase()}`,
            curto: f.corta ? 'Cortar' : f.rocha ? 'Cavar' : f.mina ? 'Quebrar' : f.abre ? 'Abrir' : 'Pegar',
            alto: f.corta ? 1.9 : f.mina ? 1.3 : 0.9,
          });
        }
      }
      const toco = c?.tirado && t.tocoEm(x, z);
      if (toco) {
        const d = Math.hypot(x + 0.5 - corpo.x, z + 0.5 - corpo.z);
        if (d < PEGA) olha(x + 0.5, z + 0.5, d, alvoDoToco(toco, eu, tempo));
      }
      // da casa montada, só a porta se usa com as mãos: parede e janela saem no modo construção
      const portas = [0, 1].map((g) => t.beiras.get(chaveBeira(x, z, g))).filter((q) => q && PECAS[q.tipo].porta);
      for (const p of [t.celas.get(`${x},${z}`), ...portas]) {
        if (!p || vistas.has(p.id)) continue;
        vistas.add(p.id);
        const d = distPeca(p, corpo.x, corpo.z);
        const f = PECAS[p.tipo];
        if (d < 1.8 && !paredeNoMeio(t, corpo, p)) {
          const abre = (f.luz && !f.luz.fio && !f.luz.fraca) || f.guarda || f.camas || f.cesto;
          const comFio = f.porta && temFio(t, p); // quem abre é o fio
          const pronta = f.colhe && tempo - p.desde >= f.colhe.cada;
          const pronto = temPronto(p);
          const verbo = f.desce
            ? ehSaida(p) ? 'Subir' : 'Descer'
            : pronto
            ? 'Pegar'
            : comFio
            ? ''
            : p.queimou
            ? 'Rearmar'
            : f.modos
            ? 'Ajustar'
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
                  : f.funda
                    ? 'Ver'
                  : f.feira
                    ? 'Negociar'
                  : f.quadro
                    ? 'Ler'
                  : f.escreve
                    ? 'Escrever'
                    : p.tipo === 'cama'
                    ? 'Usar'
                    : abre
                    ? 'Abrir'
                    : f.evolui
                    ? 'Evoluir'
                    : '';
          if (p.vila && (!verbo || verbo === 'Evoluir') && !pronto) continue; // da vila, o que não se usa não vira alvo
          olha(p.x + medidas(p).w / 2, p.z + medidas(p).h / 2, d + 0.3, {
            k: 'peca',
            id: p.id,
            p,
            verbo,
            // na vila, quem trabalha ali vem antes da horta e do balcão
            pena: (verbo && verbo !== 'Evoluir' ? 0 : 0.9) + (p.vila && !f.feira && !f.quadro ? 0.6 : 0),
            texto: f.funda ? 'Ver a cidade · segure para desmontar' : f.desce ? (ehSaida(p) ? 'Subir' : 'Descer · segure para desmontar') : pronto ? `Pegar ${prontos(p)}` : f.feira ? 'Negociar na banca' : f.quadro ? `Ler o quadro de avisos${p.vila ? '' : ' · segure para desmontar'}` : p.vila
              ? `${verbo} ${f.nome.toLowerCase()}`
              : `${f.sobe ? 'Suba andando · ' : comFio ? 'Abre pelo fio · ' : ''}${verbo ? `${verbo} ${f.nome.toLowerCase()}${f.modos ? ` (${f.modos[p.k ?? 0]})` : ''} · ` : `${f.nome} · `}segure para desmontar`,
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
    if (v.caido) {
      const d = Math.hypot(v.x - corpo.x, v.z - corpo.z);
      const cura = CAIDO.cura.some((i) => contar(eu.bolsa, i));
      if (d < CAIDO.perto - 0.4) olha(v.x, v.z, d, { k: 'caido', id: v.id, pena: -1.5, texto: `Levantar ${pessoaDaCidade(estado.partida, v.id)?.nome ?? 'o morador'} · ${cura ? 'gasta um curativo' : 'falta um curativo'}`, curto: 'Levantar', alto: 1.3 });
      continue;
    }
    if (!escuta(v, eu.id)) continue;
    const d = Math.hypot(v.x - corpo.x, v.z - corpo.z);
    // com a turma em volta, só o nome diz qual deles é
    const nome = v.mora ? pessoaDaCidade(estado.partida, v.id)?.nome : v.dono && v.nome;
    if (d < VIAJANTE.conversa - 0.4)
      // o aliado anda sempre ao lado: só é o alvo quando não há mais nada ali
      olha(v.x, v.z, d, {
        k: 'viajante',
        id: v.id,
        pena: v.dono ? 6 : -0.5,
        texto: nome ? `Falar com ${nome}` : `Falar com o ${v.dono ? 'aliado' : amigoDe(v, eu.id) ? 'amigo' : v.vila ? (v.oficio ?? v.papel) : v.mora ? 'morador' : TIPOS[v.humor]?.chama ?? 'viajante'}`,
        gente: podeAtitude(v, eu.id), // segurar abre a roda de atitudes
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
  // o Pontinho solto quer um presente; o que já é de casa espera uma ordem
  for (const o of estado.partida.pontinhos) {
    if (dentroDoCesto(o, tempo)) continue;
    const q = lugarDoPontinho(o, tempo);
    const d = Math.hypot(q.x - corpo.x, q.z - corpo.z);
    if (d < PEGA + 0.4) olha(q.x, q.z, d, { k: 'pontinho', id: o.id, o, pena: o.solto ? -0.6 : 0.4, texto: o.solto ? presente(o.tipo, eu) : `Dar ordem: ${o.nome}`, curto: o.solto ? 'Dar' : 'Ordem', alto: 1.5 });
  }
  if (catar) disputa(catar.n + catar.atras * ATRAS.catar, catar.alvo);
  return melhor;
}
// o toco perde para quase tudo em volta. O `id` diz se o botão começou a ser apertado nele (`segurarUso`)
function alvoDoToco({ x, z, volta, muda }, eu, tempo) {
  const com = muda ? null : ferramentaDoToco(eu);
  const nova = volta > 0 && 1 - (volta - tempo) / VOLTA.arvore >= ARVORE_NOVA;
  return {
    k: 'toco', id: `${muda ? 'muda' : 'toco'}:${x},${z}`, cx: x, cz: z, com: noEspaco(eu, com)?.i, pena: 0.9,
    texto: `Arrancar ${muda ? 'a muda' : nova ? 'a árvore nova' : 'o toco'}${muda || com !== null ? '' : ' com a mão (demora)'}`, curto: 'Arrancar', alto: nova ? 1.5 : 0.9,
  };
}
function presente(tipo, eu) {
  const f = PONTINHOS[tipo];
  const [[i, n]] = Object.entries(f.quer);
  const falta = n - contar(tudoDe(eu), i);
  return `Dar ${contados(i, n)} · ${f.nome}${falta > 0 ? ` (${falta > 1 ? 'faltam' : 'falta'} ${falta})` : ''}`;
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
  else if (alvo.k === 'ordem') escolherNaOrdem(alvo.id);
  else if (alvo.k === 'pontinho') alvo.o.solto ? partida.mandar({ t: 'conquistar', id: alvo.id }) : comecarOrdem(alvo.o);
  else if (alvo.k === 'caido') partida.mandar({ t: 'levantar', id: alvo.id });
  else if (alvo.k === 'golem') partida.mandar({ t: 'consertar', id: alvo.id });
  else if (alvo.k === 'viajante') {
    som.tocar('toque');
    painel.abrirViajante(alvo.id);
  } else if (alvo.k === 'toco') partida.mandar({ t: 'usar', k: 'toco', x: alvo.cx, z: alvo.cz });
  else if (alvo.k === 'coisa') partida.mandar({ t: 'usar', k: 'coisa', x: alvo.cx, z: alvo.cz });
  else {
    const { p } = alvo;
    const f = PECAS[p.tipo];
    if (temPronto(p)) partida.mandar({ t: 'tirarDoFogo', id: p.id });
    else if (f.porta || f.aciona === 'mao' || f.modos || p.queimou || f.sobe || f.desce || p.pegou || f.colhe) partida.mandar({ t: 'usar', k: 'peca', id: p.id });
    else if (p.tipo === 'bancada') painel.abrirBancada();
    else if (f.funda) {
      som.tocar('toque');
      painel.abrirCidade();
    } else if (f.feira) {
      som.tocar('toque');
      painel.abrirBanca(p.id);
    } else if (f.quadro) {
      som.tocar('toque');
      painel.abrirQuadro(p.id);
    } else if ((f.luz && !f.luz.fio && !f.luz.fraca) || f.guarda || f.camas || f.cesto || f.escreve || f.imbui || f.evolui) {
      som.tocar('toque');
      painel.abrirJanela(p);
    }
  }
}

const SEGURA_GENTE = 0.4; // segundos até a roda de atitudes abrir
// construção e gente se usam ao soltar, porque segurar é outra coisa: desmontar, ou a roda de atitudes
const aoSoltar = (alvo) => alvo?.k === 'peca' || alvo?.k === 'viajante';
// segurando, passa de um toco ao outro; da árvore para o toco dela, e para a muda, não
const deTocoEmToco = (alvo) => alvo.id.startsWith('toco:') && !!estado.apertou?.startsWith('toco:');
// quanto do segurar já foi, de 0 a 1, para a barra do rótulo
export function segurando() {
  const { alvo, apertou, segura } = estado;
  if (!alvo || alvo.id !== apertou) return 0;
  if (alvo.k === 'viajante') return alvo.gente && segura > 0.12 ? Math.min(1, segura / SEGURA_GENTE) : 0;
  return alvo.k === 'peca' && segura > 0.35 ? segura : 0;
}

// o botão de usar desceu
export function apertarUso() {
  if (app.painel.roda.aberta) return;
  estado.segura = 0;
  estado.repete = 0;
  estado.apertou = estado.alvo?.id ?? null;
  if (!aoSoltar(estado.alvo)) usar();
}
// soltar numa construção ou em alguém usa; segurar até o fim desmonta (e aí `segura` já voltou a -1)
export function soltarUso() {
  const { alvo, apertou, segura } = estado;
  const { painel, controles } = app;
  const { roda } = painel;
  if (roda.aberta) {
    estado.segura = -1;
    if (!roda.com) return;
    // com nada apontado, no toque ela fica aberta para o dedo escolher; aberta pelo botão da conversa, também
    if (roda.sel >= 0) painel.aplicarRoda(roda.fechar());
    else if (roda.segurada && !controles.toque) roda.fechar(false);
    else roda.segurada = false;
    return;
  }
  if (aoSoltar(alvo) && alvo.id === apertou && segura >= 0) usar();
  estado.segura = -1;
}
export function segurarUso(dt) {
  if (estado.segura < 0) return;
  estado.segura += dt;
  if (estado.alvo?.k === 'viajante') {
    if (estado.alvo.gente && estado.alvo.id === estado.apertou && estado.segura >= SEGURA_GENTE) {
      estado.segura = -1;
      if (app.painel.abrirAtitudes(estado.alvo.id, true)) som.tocar('toque');
    }
  } else if (estado.alvo?.k === 'peca') {
    if (estado.alvo.id === estado.apertou && estado.segura >= 1) {
      // só desmonta o que já estava na mira ao apertar
      estado.partida.mandar({ t: 'desmontar', id: estado.alvo.id });
      estado.segura = -1;
      app.painel.fecharJanela();
    }
  } else if (estado.alvo?.k === 'toco' && !deTocoEmToco(estado.alvo)) {
    // a árvore caiu com o botão apertado: o toco fica, até apertar de novo
  } else if (!['golem', 'caido', 'pontinho', 'ordem'].includes(estado.alvo?.k) && (estado.repete += dt) > 0.12) {
    estado.repete = 0;
    if (estado.segura > 0.2) usar();
  }
}
