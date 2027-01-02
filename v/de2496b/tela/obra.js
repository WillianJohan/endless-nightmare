// Construir: escolher a peça, mirar o lugar e pedir para pôr.
import { CIDADE_SUA } from '../nucleo/dados/cidade.js';
import { ITENS, PECAS } from '../nucleo/dados/itens.js';
import { MAQUINAS_POR_REGIAO } from '../nucleo/dados/pontinhos.js';
import { FIO_MAX } from '../nucleo/dados/pecas/circuito.js';
import { BICHOS } from '../nucleo/dados/bichos.js';
import { contar, temTudo } from '../nucleo/bolsa.js';
import { bausPerto, obraLivre, oficinaDe, oficinasPerto, tudoDe } from '../nucleo/comandos.js';
import { ALCANCE_OBRA } from '../nucleo/dados/regras.js';
import { distPeca, medidas } from '../nucleo/terreno.js';
import { ALTO_DA_OBRA, ANDAR, altoDemais, camadaDe, lugarDoTelhado, naAltura, noAlto, quartoSemTelhado, temChao } from '../nucleo/andares.js';
import { beirasDe, aCobrir, celasDo, chaveBeira, custoDe, telhadoDe } from '../nucleo/casa.js';
import { construiu } from './recentes.js';
import * as som from './som.js';
import { MONTADA, DIRS, LIGA } from './cena/cercas.js';
import { andarPeca } from './passo.js';
import { ladoSozinho, proximoLado, temLado } from './lados.js';
import { andarDaObra, deOndeSeConstroi, escolheuAndar, noAndarDaObra, sobeDaObra } from './andarDaObra.js';
import { app, estado } from './estado.js';

const UMA = { bancada: 'uma bancada', fornalha: 'uma fornalha', bigorna: 'uma bigorna' };
const emFrase = (itens) => itens.map((i) => (ITENS[i]?.nome ?? i).toLowerCase()).join(' e ').replace(/ e (?=.* e )/g, ', ');
// { tipo: { texto, quais } } do que não dá para fazer agora, e por quê: a oficina que a pessoa nunca fez ou o material
export function oQueFalta(tipos) {
  const { eu, terreno, tempo } = estado.partida;
  const quem = { ...eu, x: estado.corpo.x, z: estado.corpo.z };
  const tudo = tudoDe(eu, bausPerto(terreno, quem));
  let perto = null;
  const falta = {};
  for (const t of tipos) {
    const d = PECAS[t];
    const q = oficinaDe(d);
    if (!obraLivre(eu, d)) {
      perto ??= oficinasPerto(terreno, quem, Object.keys(UMA), tempo);
      if (perto[q] !== 'perto') {
        falta[t] = { texto: perto[q] ? `${PECAS[q].nome.toLowerCase()} apagada` : `falta ${UMA[q]}`, quais: [] };
        continue;
      }
    }
    const quais = Object.entries(d.receita).filter(([i, n]) => contar(tudo, i) < n).map(([i]) => i);
    if (quais.length) falta[t] = { texto: `falta ${emFrase(quais)}`, quais };
  }
  return falta;
}
// o que o núcleo responde quando a peça não cabe: [na faixa da obra, ao confirmar]
const EMPECILHOS = {
  agua: ['tem água aqui', 'Tem água aqui. Ponha chão antes: está na aba Construção do livro.'],
  peca: ['já tem algo aqui', 'Já tem uma construção aqui.'],
  coberto: ['já está coberto', 'Aqui já tem telhado.'],
  alto: ['a casa não sobe mais', 'A casa vai só até o 1º andar. Em cima dele, só o telhado.'],
  emCima: ['tem algo no andar de cima', 'A escada sai no andar de cima. Tire antes o móvel que está ali.'],
  material: ['falta material', 'Falta material para cobrir o cômodo inteiro.'],
  golemPerto: ['já há um golem por perto', 'Já há um golem guardando este lugar. O próximo só a 30 blocos dele.'],
  golemAlto: ['só no chão', 'O golem é pesado demais: construa no chão, fora do andar de cima.'],
  firme: ['só em chão firme', 'A descida só abre em terra firme: fora da água, do chão construído e do andar de cima.'],
  ultimo: ['não há nada mais fundo', 'Este já é o nível mais fundo.'],
  fioLongo: ['fio comprido demais', `Um caminho de fio vai até ${FIO_MAX} pedaços. Deixe um quadrado de folga e comece outro.`],
  maquinas: ['máquinas demais nesta região', `Cabem ${MAQUINAS_POR_REGIAO} mineradores, fornalhas, costuradeiras e torres por região. Faça a próxima mais longe.`],
  soTerreo: ['só no chão', 'O Carretel se finca no chão, fora das cavernas e do andar de cima.'],
  cidadeLonge: ['longe da sua cidade', `O novo Carretel vai a até ${CIDADE_SUA.raio} blocos de onde o outro estava.`],
  cidadeSolta: ['longe da sua cidade', `Este Carretel aumenta a cidade, e o círculo dele precisa encostar nela: a até ${CIDADE_SUA.raio * 2} blocos de outro Carretel.`],
  cidadeCheia: ['Carretéis demais', `Cabem ${CIDADE_SUA.max.carreteis} Carretéis na cidade. Dá para mudar um deles de lugar no modo construção.`],
  cidadeComprida: ['cidade comprida demais', `De ponta a ponta, a cidade vai até ${CIDADE_SUA.comprida} blocos. Ponha este mais para o meio.`],
  vilaPerto: ['vila perto demais', `Muito perto de uma vila. Afaste-se uns ${CIDADE_SUA.longeDeVila} blocos da cerca dela.`],
  semTerra: ['só na terra', 'A muda só pega em chão de terra, a céu aberto: fora da caverna, do chão construído e de debaixo de telhado.'],
  terraDaVila: ['terra da vila', 'Aqui é da vila. Plante do lado de fora dela.'],
  temMuda: ['já tem uma muda aqui', 'Já tem uma muda aqui. Plante no quadrado do lado.'],
  toco: ['tem um toco aqui', 'Arranque o toco antes: chegue perto e use o machado nele.'],
  coisa: ['árvore, pedra ou planta no lugar', 'Tire antes a árvore, a pedra ou a planta que está no lugar da obra, mesmo a que encosta pelo lado de fora.'],
};

// ---- apontar, do chão, para o piso de cima
// móvel vai para o piso que se vê debaixo do ponteiro; parede, telhado e chão têm o jeito deles, e o resto só fica no térreo
export const vaiNoPisoDeCima = ({ tipo }) => !['beira', 'teto', 'piso', 'sobe', 'desce', 'golem', 'funda'].some((k) => PECAS[tipo][k]);
// dá para ver e usar o piso deste ponto do andar de cima? Debaixo de telhado, ou com o andar escondido, não
export function pisoAVista(x, z) {
  const { terreno } = estado.partida;
  const c = `${Math.floor(x)},${Math.floor(z)}`;
  if (!noAlto(z) || altoDemais(z) || terreno.tetos.has(c)) return false;
  const piso = terreno.pisos.has(c) || app.cena.andares.pisos.has(`${Math.floor(x)},${Math.floor(z) - ANDAR}`);
  return piso && app.cena.andares.some(x, z) < 1;
}
// o telhado se mira no piso ou no alto das paredes, onde ele vai ficar: lá em cima, o ponto que passa por trás do quarto ainda é dele
function pontoDoTelhado(em) {
  const sobe = sobeDaObra();
  const { terreno } = estado.partida;
  const alto = em(sobe + 1); // o alto das paredes deste andar é a altura do piso seguinte
  const [piso, topo] = [em(sobe), { x: alto.x, z: alto.z - ANDAR }].map(noAndarDaObra);
  if (!noAlto(piso.z) || temChao(terreno, piso.x, piso.z)) return piso;
  const { x, z } = lugarDoTelhado(terreno, Math.floor(topo.x), Math.floor(topo.z));
  return noAlto(z) && quartoSemTelhado(terreno, x, z) ? { x: x + 0.5, z: z + 0.5 } : piso;
}
// o ponto do mundo debaixo do ponteiro para a peça que está na mão, já com a folga de onde ela foi pega
export function pontoDaObra(px, py) {
  const { cena } = app;
  const { folga = [0, 0], move } = estado.obra;
  const em = (sobe) => {
    const p = cena.noChao(px, py, sobe);
    return { x: p.x + folga[0], z: p.z + folga[1] };
  };
  if (camadaDe(estado.corpo.z) === 'caverna') return em(0);
  if (PECAS[estado.obra.tipo].teto) return pontoDoTelhado(em);
  if (escolheuAndar()) return em(sobeDaObra());
  const acima = em(1);
  if (vaiNoPisoDeCima(estado.obra) && pisoAVista(acima.x, acima.z)) return acima;
  // a parede de cima, pega cá de baixo, anda no andar dela
  return move && PECAS[move.tipo].beira && camadaDe(move.z) > camadaDe(estado.corpo.z) ? acima : em(0);
}

// no andar de cima o chão começa colado em quem está lá: o primeiro quadrado sem chão na direção do olhar, ou null.
// O telhado não atravessa parede: de dentro do quarto, ele vai em cima de quem constrói
function semChaoAdiante(tipo) {
  const { corpo, partida } = estado;
  if (!(PECAS[tipo].piso || PECAS[tipo].teto) || !noAlto(corpo.z) || andarDaObra() !== camadaDe(corpo.z)) return null;
  const { beiras } = partida.terreno;
  let [ax, az] = [Math.floor(corpo.x), Math.floor(corpo.z)];
  for (let d = 0.5; d < 4.5; d += 0.5) {
    const [x, z] = [Math.floor(corpo.x + Math.cos(corpo.a) * d), Math.floor(corpo.z + Math.sin(corpo.a) * d)];
    const parede = (x !== ax && beiras.has(chaveBeira(Math.max(x, ax), az, 1))) || (z !== az && beiras.has(chaveBeira(x, Math.max(z, az), 0)));
    if (PECAS[tipo].teto && parede) return null;
    [ax, az] = [x, z];
    if (!temChao(partida.terreno, x, z)) return { x: x + 0.5, z: z + 0.5 };
  }
  return null;
}
// no toque a peça nasce à frente de quem constrói; onde a barra de peças a esconderia, à direita
function aoLado(d) {
  const { corpo } = estado;
  const { camera } = app.cena;
  const em = (dx, dz) => ({ x: corpo.x + dx * (1.4 + d.w / 2), z: corpo.z + dz * (1.4 + d.h / 2) });
  const frente = em(Math.cos(corpo.a), Math.sin(corpo.a));
  return app.cena.naTela(frente.x, frente.z + d.h / 2).y < innerHeight - 125 ? frente : em(camera.R.x, camera.R.z);
}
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
    // na beirada, virar escolhe a outra linha do quadrado e a prende
    o.virou = true;
    if (PECAS[o.tipo].beira) {
      o.trava = 1 - ((o.g ?? 0) & 1);
      o.segura = !o.subiu; // virar não manda a peça para o andar de cima: quem quer empilhar confirma
      mirarObra();
      if (o.ocupada && !o.falta) painel.aviso('Já tem uma aqui. Confirme para pôr em cima dela, ou vire de novo.', '', 'pilha');
    }
    else if (temLado(o.tipo)) o.g = proximoLado(estado.partida.terreno, o);
    else if (MONTADA.has(o.tipo)) o.g = ((o.g ?? 0) + 1) & 3;
    else o.v = !o.v;
    return;
  }
  if (o === 'por') {
    if (!estado.obra) return;
    mirarObra();
    if (estado.obra.ocupada && !estado.obra.falta) {
      // a primeira confirmação só leva a peça para cima, à vista; a seguinte constrói
      Object.assign(estado.obra, { segura: false, subiu: true });
      mirarObra();
      som.tocar('toque');
      if (estado.obra.cabe) painel.aviso('Agora ela vai em cima da outra. Confirme de novo para construir.', '', 'pilha');
      return;
    }
    if (!estado.obra.cabe) {
      som.tocar('nega');
      painel.aviso(estado.obra.motivo ?? EMPECILHOS[estado.obra.empecilho]?.[1] ?? 'Não cabe aqui.');
      return;
    }
    const { tipo, x, z, v, g, move, tira, vai } = estado.obra;
    if (tira) {
      const de = naAltura(estado.corpo, tira.z);
      if (distPeca(tira, de.x, de.z) > 1.7) return painel.aviso('Chegue mais perto da casa para tirar o telhado.');
      estado.partida.mandar({ t: 'desmontar', id: tira.id });
      estado.obra = null;
      return;
    }
    if (move) {
      if (x !== move.x || z !== move.z || v !== !!move.v || g !== move.g) estado.partida.mandar({ t: 'mover', id: move.id, x, z, v, g });
      estado.obra = null;
      return;
    }
    estado.partida.mandar({ t: 'construir', p: tipo, x, z, ...vai, v, g });
    const { eu, terreno } = estado.partida;
    const material = tudoDe(eu, bausPerto(terreno, eu));
    construiu(tipo);
    const acabou = Object.entries(PECAS[tipo].receita).filter(([i, n]) => contar(material, i) < n * (estado.partida.visita ? 2 : 1)).map(([i]) => i);
    // a escolhida continua na mão enquanto houver material
    if (acabou.length) {
      estado.obra = null;
      painel.aviso(PECAS[tipo].planta ? 'Plantada! Em cinco dias vira árvore. Para mais mudas, arranque um toco.' : `Construção feita! Para mais ${PECAS[tipo].nome.toLowerCase()}, junte ${emFrase(acabou)}.`, 'boa', 'acabou');
      return;
    }
    estado.obra.repetiu = true;
    // a próxima se liga nesta, e no toque já aparece no bloco seguinte da fila
    estado.obra.g = undefined;
    if (temLado(tipo)) estado.obra.virou = false;
    if (PECAS[tipo].beira) {
      if (estado.obra.mira && controles.toque) estado.obra.mira = continua(x, z, g);
      return;
    }
    const { w, h } = medidas({ tipo, g });
    if (estado.obra.mira && controles.toque) estado.obra.mira = w > 1 || h > 1 ? { x: x + w * 1.5, z: z + h / 2 } : PECAS[tipo].piso || PECAS[tipo].fio || PECAS[tipo].teto ? adiante(x, z) : seguinte(x, z, g);
    return;
  }
  const d = PECAS[o];
  estado.obra = {
    alvo: null, // depois da primeira setinha: o canto { x, z, g } em que a peça está
    tipo: o,
    falta: oQueFalta([o])[o] ?? null,
    v: false,
    mira: controles.toque
      ? semChaoAdiante(o) ?? aoLado(d)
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
// a parede segue na mesma linha, para o lado em que ainda não há parede
function continua(x, z, g) {
  const { terreno } = estado.partida;
  const [dx, dz] = g ? [0, 1] : [1, 0];
  const s = terreno.beiras.has(chaveBeira(x + dx, z + dz, g)) ? -1 : 1;
  z = naAltura({ x, z }, estado.corpo.z).z; // a que ficou em cima de outra: a mira é na altura de quem constrói
  // um tico para dentro do quadrado, para a mira cair nesta linha
  return { x: x + dx * s + (g ? 0.05 : 0.5), z: z + dz * s + (g ? 0.5 : 0.05) };
}
// a beirada mais perto do ponto: [x, z, g]. `trava`: só as linhas que correm nessa direção
function beirada(m, trava) {
  const [x, z] = [Math.floor(m.x), Math.floor(m.z)];
  const longe = ([a, b, g]) => (g ? Math.abs(m.x - a) : Math.abs(m.z - b));
  return beirasDe(x, z).filter(([, , g]) => trava === undefined || g === trava).sort((a, b) => longe(a) - longe(b))[0];
}
// o telhado: o que vai cobrir, quanto custa, ou qual tirar. `vai`: o quadrado em que ele é posto, que pode não ser o da mira.
// `desce`: ele fica no andar de baixo e vira o chão deste
function mirarTelhado() {
  const o = estado.obra;
  const { terreno, eu, tempo } = estado.partida;
  const { x, z } = (o.vai = lugarDoTelhado(terreno, o.x, o.z));
  o.desce = camadaDe(z) !== camadaDe(o.z);
  o.empecilho = terreno.empecilho(o.tipo, x, z, tempo);
  const teto = o.repetiu ? null : terreno.tetos.get(`${x},${z}`); // quem está cobrindo em série não tira o que acabou de pôr
  const celas = teto ? celasDo(teto) : aCobrir(terreno, x, z);
  o.tira = teto ?? null;
  o.cobre = o.desce ? celas.map(([a, b]) => [a, b + ANDAR]) : celas; // não `celas`: isso é do telhado já posto (`medidas`)
  o.custo = teto ? null : custoDe({ tipo: o.tipo, ...telhadoDe(celas) });
  if (teto) o.empecilho = null;
  else if (!o.empecilho && !temTudo(tudoDe(eu, bausPerto(terreno, eu)), o.custo)) o.empecilho = 'material';
  const de = naAltura(estado.corpo, z);
  o.cabe = !o.empecilho && distPeca(teto ?? telhadoDe(celas), de.x, de.z) <= ALCANCE_OBRA;
  o.motivo = null;
  o.porque = EMPECILHOS[o.empecilho]?.[0] ?? 'longe demais';
}
// parede igual já nesta linha: a nova vai em cima dela, até um andar acima de quem constrói. Debaixo de telhado não se vê lá em cima.
// Logo depois de virar (`segura`) ela fica embaixo, e `ocupada` diz que falta confirmar a subida
function empilhar() {
  const o = estado.obra;
  const { terreno } = estado.partida;
  const { corpo } = estado;
  o.ocupada = o.emCima = false;
  if (o.move || camadaDe(o.z) === 'caverna' || camadaDe(o.z) >= ALTO_DA_OBRA || terreno.coberto(corpo.x, corpo.z)) return;
  if (terreno.beiras.get(chaveBeira(o.x, o.z, o.g))?.tipo !== o.tipo) {
    o.segura = o.subiu = false; // linha livre: a pergunta já não vale
    return;
  }
  if (o.segura) {
    o.ocupada = true;
    return;
  }
  o.z += ANDAR;
  o.emCima = true;
}
// o chão segue para longe de quem constrói, para a ponte crescer sozinha
function adiante(x, z) {
  const [dx, dz] = [x + 0.5 - estado.corpo.x, z + 0.5 - estado.corpo.z];
  const deLado = Math.abs(dx) > Math.abs(dz);
  return { x: x + 0.5 + (deLado ? Math.sign(dx) : 0), z: z + 0.5 + (deLado ? 0 : Math.sign(dz)) };
}
// a escada nasce subindo para longe de quem a põe, com o pé do lado da pessoa; onde não couber assim, tenta as outras direções
const SOBE = [[0, -1], [-1, 0], [0, 1], [1, 0]];
function apontarEscada(dx, dz) {
  const o = estado.obra;
  if (!PECAS[o.tipo].sobe) return;
  if (o.alvo) o.g ??= o.alvo.g; // levada pelas setinhas, só vira quando a pessoa gira
  if (o.virou || o.move || o.alvo) return;
  const { terreno, tempo } = estado.partida;
  const rumos = [0, 1, 2, 3].sort((a, b) => SOBE[b][0] * dx + SOBE[b][1] * dz - (SOBE[a][0] * dx + SOBE[a][1] * dz));
  const cabe = (g) => {
    const d = medidas({ tipo: o.tipo, g });
    return !terreno.empecilho(o.tipo, Math.round(estado.corpo.x + dx - d.w / 2), Math.round(deOndeSeConstroi().z + dz - d.h / 2), tempo, g);
  };
  o.g = rumos.find(cabe) ?? rumos[0];
}
// a tocha procura a parede e o nó procura o fio, até a pessoa girar; a tocha que muda de lugar procura de novo
function virarSozinha(mira) {
  const o = estado.obra;
  if (!temLado(o.tipo) || o.virou || (o.move && (PECAS[o.tipo].logica || (o.x === o.move.x && o.z === o.move.z)))) return;
  o.g = ladoSozinho(estado.partida.terreno, o, mira, deOndeSeConstroi());
}
const alcanceDaObra = () => (estado.reforma ? ALCANCE_OBRA : 5);
// a distância de quem constrói até a peça da mão, se ela estivesse em (x, z)
function longeDeMim(x, z) {
  const { tipo, g } = estado.obra;
  const de = naAltura(estado.corpo, z);
  return distPeca({ tipo, g, x, z }, de.x, de.z);
}
// setinha do controle ou do teclado: um passo para o lado da tela, a partir de onde a peça aparece
export function ajustarObra(k) {
  const o = estado.obra;
  const de = { x: o.x, z: o.emCima ? o.z - ANDAR : o.z }; // a parede empilhada anda pela linha de baixo
  o.alvo = { ...andarPeca(de, k, app.cena.angulo, longeDeMim, alcanceDaObra()), g: o.g };
  mirarObra();
}
// o ponto da mira que deixa a peça no canto escolhido pelas setinhas
function pontoDoAlvo() {
  const o = estado.obra;
  const { x, z } = o.alvo;
  if (PECAS[o.tipo].beira) return (o.trava ?? o.alvo.g) ? { x: x + 0.05, z: z + 0.5 } : { x: x + 0.5, z: z + 0.05 };
  const { w, h } = medidas({ tipo: o.tipo, g: o.g ?? (PECAS[o.tipo].sobe ? o.alvo.g : undefined) });
  return { x: x + w / 2, z: z + h / 2 };
}
export function mirarObra() {
  mirar();
  const o = estado.obra;
  if (!o.falta || o.tira) return;
  o.cabe = false;
  o.porque = o.falta.texto;
  o.motivo = `${PECAS[o.tipo].nome}: ${o.falta.texto}.`;
}
function mirar() {
  const { controles } = app;
  const d = medidas(estado.obra);
  const alcance = alcanceDaObra();
  const { fixa } = estado.obra;
  // o dedo e o mouse mandam na peça; e quem anda para longe dela a tem de volta à sua frente
  const { alvo } = estado.obra;
  const fugiu = !!alvo && longeDeMim(alvo.x, alvo.z) > alcance + 1;
  if (controles.modo === 'toque' || controles.peloMouse || (fugiu && !fixa)) estado.obra.alvo = null;
  let m;
  if (controles.modo === 'toque') m = estado.obra.mira ?? estado.corpo;
  else if (controles.peloMouse) m = pontoDaObra(controles.mouse.x, controles.mouse.y);
  else if (estado.obra.alvo) m = pontoDoAlvo();
  else {
    // no controle e só no teclado, a peça vai na frente da pessoa até a primeira setinha
    // a que já estava de pé sai de onde está
    m = fixa ?? semChaoAdiante(estado.obra.tipo) ?? {
      x: estado.corpo.x + Math.cos(estado.corpo.a) * (1 + d.w / 2),
      z: estado.corpo.z + Math.sin(estado.corpo.a) * (1 + d.h / 2),
    };
  }
  m = noAndarDaObra(m);
  const aqui = naAltura(estado.corpo, m.z); // quem constrói, na altura do que aponta
  let dx = m.x - aqui.x;
  let dz = m.z - aqui.z;
  const q = Math.hypot(dx, dz);
  const max = alcance - 1 + Math.max(d.w, d.h) / 2;
  if (q > max && (!estado.obra.alvo || fugiu)) {
    dx *= max / q;
    dz *= max / q;
  }
  apontarEscada(dx, dz);
  Object.assign(d, medidas(estado.obra));
  estado.obra.x = Math.round(estado.corpo.x + dx - d.w / 2);
  estado.obra.z = Math.round(aqui.z + dz - d.h / 2);
  if (PECAS[estado.obra.tipo].beira) {
    const [x, z, g] = beirada({ x: aqui.x + dx, z: aqui.z + dz }, estado.obra.trava ?? estado.obra.alvo?.g);
    Object.assign(estado.obra, { x, z, g });
    empilhar();
    Object.assign(d, medidas(estado.obra));
  }
  if (estado.obra.alvo) estado.obra.alvo.g = estado.obra.g;
  virarSozinha({ x: aqui.x + dx, z: aqui.z + dz });
  const dentro = (j) =>
    j.x > estado.obra.x - 0.25 && j.x < estado.obra.x + d.w + 0.25 && j.z > estado.obra.z - 0.25 && j.z < estado.obra.z + d.h + 0.25;
  const bicho = !PECAS[estado.obra.tipo].passa && estado.partida.bichos.some((b) => !b.sumido && !BICHOS[b.tipo]?.voa && dentro(b));
  const emCima = (j) => j.on && !j.morto && j.id !== estado.partida.eu.id && dentro(j);
  const gente = !PECAS[estado.obra.tipo].passa && ((!PECAS[estado.obra.tipo].beira && dentro(estado.corpo)) || estado.partida.jogadores.some(emCima));
  estado.obra.motivo = bicho ? 'Tem um bicho no lugar da obra.' : gente ? 'Tem gente no lugar da obra.' : null;
  const { tipo, x, z, g, move } = estado.obra;
  if (PECAS[tipo].teto) return mirarTelhado();
  estado.obra.empecilho = estado.partida.terreno.empecilho(tipo, x, z, estado.partida.tempo, g, move);
  const de = naAltura(estado.corpo, z);
  estado.obra.cabe = !bicho && !gente && distPeca(estado.obra, de.x, de.z) <= alcance && !estado.obra.empecilho;
  estado.obra.porque = bicho || gente ? 'tem alguém aqui' : estado.obra.ocupada ? 'já tem uma aqui' : (EMPECILHOS[estado.obra.empecilho]?.[0] ?? 'não cabe aqui');
}
