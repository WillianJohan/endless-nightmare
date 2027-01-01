// Do botão ao pedido de combate: para onde vai o golpe, o pesado carregado, rolar, magia e travar a mira.
// Quem resolve é o núcleo; comando que ele ainda não conhece volta como recusado e nada acontece.
import { manso } from '../nucleo/dados/bichos.js';
import { amigoDe } from '../nucleo/dados/viajantes.js';
import { ESTAMINA, GUARDA, MAGIAS, PESADO } from '../nucleo/dados/combate.js';
import { cargaDe, fichaArma, impulsoDe, passoImpulso, velImpulso } from '../nucleo/combate.js';
import { segundaArma } from '../nucleo/maos.js';
import { temEstamina } from '../nucleo/estamina.js';
import { porQueNaoEspecial } from '../nucleo/especiais.js';
import { abriuSegundo, habilidadeDe } from '../nucleo/armas.js';
import { NIVEL_DO_SEGUNDO } from '../nucleo/dados/habilidades.js';
import * as som from './som.js';
import { app, estado } from './estado.js';

const DEMORA = 0.25; // segurar o clique mais que isto começa a carregar
const PEDACO = 0.03; // o passo do golpe e do rolamento anda em pedaços curtos, para não pular uma cerca num quadro lento
const volta = (a) => Math.atan2(Math.sin(a), Math.cos(a));
// a mira também pega viajante que partiu para a briga, menos o amigo que briga com outra pessoa
const vivos = () => [...estado.partida.bichos.filter((b) => !b.sumido && !manso(b)), ...estado.partida.viajantes.filter((v) => v.hostil && (!v.vila || v.contra === estado.partida.eu.id) && (v.briga === estado.partida.eu.id || !amigoDe(v, estado.partida.eu.id))), ...estado.partida.golens.filter((g) => g.contra === estado.partida.eu.id)];
const dist = (b) => Math.hypot(b.x - estado.corpo.x, b.z - estado.corpo.z);
const para = (b) => Math.atan2(b.z - estado.corpo.z, b.x - estado.corpo.x);

export const travado = () => (estado.travado ? (vivos().find((b) => b.id === estado.travado && dist(b) < 14) ?? null) : null);

export function travar() {
  if (travado()) estado.travado = null;
  else estado.travado = vivos().filter((b) => dist(b) < 10).sort((a, b) => dist(a) - dist(b))[0]?.id ?? null;
}
// o próximo alvo para a direita (lado 1) ou a esquerda (-1) na tela
export function trocarAlvo(lado) {
  const agora = travado();
  if (!agora) return;
  const base = para(agora) + app.cena.angulo;
  const outro = vivos()
    .filter((b) => b.id !== agora.id && dist(b) < 10)
    .map((b) => [volta(para(b) + app.cena.angulo - base) * lado, b])
    .map(([d, b]) => [d <= 0 ? d + Math.PI * 2 : d, b])
    .sort((a, b) => a[0] - b[0])[0]?.[1];
  if (outro) estado.travado = outro.id;
}

// o ângulo, no mundo, para onde vão o golpe e a magia: o inimigo mais perto, de qualquer lado e em qualquer aparelho. `longe` é até onde
// ele conta; sem dizer, o alcance da arma. Quem está atrás de parede só vale se não houver outro à vista
const PERTO = 3.5;
// o alcance da arma; com duas, o da que vai mais longe, para as duas mãos mirarem o mesmo
const alcance = (eu) => Math.max(fichaArma(eu)?.longe ?? PERTO, fichaArma({ mao: segundaArma(eu) })?.longe ?? 0);
export function mira(longe = alcance(estado.partida.eu)) {
  const { cena, controles } = app;
  const { corpo, partida } = estado;
  const travou = travado();
  if (travou) return para(travou);
  const perto = vivos().filter((b) => dist(b) < longe).sort((m, n) => dist(m) - dist(n));
  const alvo = perto.find((b) => partida.terreno.ve(corpo, b, partida.tempo)) ?? perto[0];
  if (alvo) return para(alvo);
  // ninguém por perto: o lado do ponteiro, da alavanca ou para onde se olha
  if (controles.peloMouse) {
    const c = cena.noChao(controles.mouse.x, controles.mouse.y);
    return Math.atan2(c.z - corpo.z, c.x - corpo.x);
  }
  const tela = controles.ler().mira;
  return tela === null ? corpo.a : tela - cena.angulo;
}
// o especial que vai além do alcance da arma procura mais longe
const miraDoEspecial = () => mira(habilidadeDe(estado.partida.eu.mao).mira);
function virar(a) {
  estado.corpo.a = a;
  estado.corpo.giro = a;
  return a;
}

// ---- o passo do golpe e do rolamento, que o núcleo conta nos eventos `golpe` e `rolou` e a tela anda
export function impulsionar(e) {
  estado.corpo.a = e.a;
  if (e.d > 0) estado.impulso = impulsoDe(e);
}
// anda no lugar do passo comum; devolve true se este quadro foi do impulso
// `vai` é a velocidade que a pessoa quer agora (0 parada): na freada do dash ela retoma o passo assim que ele fica mais lento que isso
export function andarImpulso(dt, vai = 0) {
  if (!estado.impulso) return false;
  if (vai && estado.impulso.s && velImpulso(estado.impulso) < vai) {
    estado.impulso = null;
    return false;
  }
  const { terreno, tempo } = estado.partida;
  for (let r = dt; r > 1e-6 && estado.impulso; r -= PEDACO)
    if (!passoImpulso(terreno, estado.corpo, estado.impulso, Math.min(r, PEDACO), tempo)) estado.impulso = null;
  return true;
}

// sem estamina a ação não sai: a barra treme, o aviso diz por quê e o som nega
function semEstamina(custo) {
  if (temEstamina(estado.partida.eu, custo)) return false;
  som.tocar('semEstamina');
  app.painel.semEstamina();
  app.cena.folego.negar();
  return true;
}

// ---- golpe pesado: o tempo é o da arma na mão, o mesmo que o núcleo usa
const tempoDeCarga = () => cargaDe(estado.partida.eu);
const carregado = (c) => Math.min(1, (c.t - DEMORA) / tempoDeCarga());

// o botão que carrega desceu: 'clique' (mouse ou toque, depois de um golpe) ou 'pesado' (Y)
export function carregar(origem) {
  const eu = estado.partida?.eu;
  if (!eu || estado.obra || estado.carga) return;
  if (fichaArma(eu)?.joga || fichaArma(eu)?.toca) return void (origem === 'pesado' && especial());
  estado.carga = { origem, t: origem === 'pesado' ? DEMORA : 0, mandou: false, viu: false, mao: eu.mao?.i };
}
// desiste da carga, aqui e no núcleo (soltar com carga zero)
export function largarCarga() {
  if (estado.carga?.mandou) estado.partida?.mandar({ t: 'pesado', a: estado.corpo.a, c: 0 });
  estado.carga = null;
  estado.especial = 0;
}
export function soltarCarga(origem, cancela) {
  const c = estado.carga;
  if (c?.origem !== origem) return;
  // o botão do pesado, tocado e solto, é o especial; segurado, carrega
  if (origem === 'pesado' && !cancela && carregado(c) < PESADO.minimo) {
    largarCarga();
    return void especial();
  }
  if (cancela || !c.mandou || !estado.partida || carregado(c) < PESADO.minimo) return largarCarga();
  estado.carga = null;
  // o relógio daqui pode estar um passo atrás do mundo: barra cheia na tela vale golpe cheio
  estado.partida.mandar({ t: 'pesado', a: virar(miraDoEspecial()), c: Math.max(carregado(c), estado.partida.eu.carga ?? 0) });
}
// o que a barra mostra: o quanto o núcleo diz que carregou
export const carga = () => (estado.carga?.mandou ? (estado.partida.eu.carga ?? 0) : 0);
function seguirCarga(dt) {
  const c = estado.carga;
  if (!c) return;
  const { eu } = estado.partida;
  // trocou de arma, ou o núcleo já desfez (apanhou, rolou, soltou magia)
  if (eu.mao?.i !== c.mao || (c.viu && !eu.carga)) return largarCarga();
  c.t += dt;
  if (c.mandou) {
    if (eu.carga > 0) c.viu = true;
  } else if (c.t >= DEMORA) {
    // no meio do dash o núcleo não aceita carregar: espera ele acabar
    if (eu.rola > 0 || (estado.impulso && !estado.impulso.s)) c.t = DEMORA;
    else if (semEstamina(ESTAMINA.pesado)) estado.carga = null;
    else {
      c.mandou = true;
      estado.partida.mandar({ t: 'pesado', a: estado.corpo.a, c: 0 }); // esquece carga antiga que tenha ficado lá
      estado.partida.mandar({ t: 'carregar' });
    }
  }
}

// ---- o especial de um toque. Pedido no meio do dash ou de um golpe, ele espera a vez por um instante
const ESPERA_VEZ = 0.4;
const NAO = {
  item: () => 'O que está na mão não tem especial.',
  flecha: () => 'Sem flechas para o especial.',
  voando: () => 'Espere o bumerangue voltar.',
  recarga: (eu) => `O especial volta em ${Math.ceil(eu.esfria)} s.`,
};
export function especial() {
  if (estado.partida && !estado.obra) estado.especial = ESPERA_VEZ;
}
function seguirEspecial(dt) {
  if (!estado.especial) return;
  const { partida } = estado;
  const { eu } = partida;
  const motivo = porQueNaoEspecial(partida, eu);
  if (motivo) {
    estado.especial = 0;
    if (motivo === 'estamina') return void semEstamina(ESTAMINA.pesado);
    som.tocar('nega');
    return void app.painel.semEspecial(NAO[motivo](eu));
  }
  estado.especial = Math.max(0, estado.especial - dt);
  // `recarga` só se sabe de quem simula aqui; na visita, quem espera é o núcleo
  if (estado.especial && (eu.rola > GUARDA || (!eu.combo && eu.recarga > GUARDA))) return;
  estado.especial = 0;
  largarCarga();
  partida.mandar({ t: 'especial', a: virar(miraDoEspecial()) });
}

// põe no botão o outro especial da arma que está na mão
export function trocarEspecial() {
  const { mao } = estado.partida.eu;
  if (abriuSegundo(mao)) return void estado.partida.mandar({ t: 'trocarEspecial', k: 'mao', i: mao.i, q: mao.es === 2 ? 1 : 2 });
  som.tocar('nega');
  app.painel.aviso(mao && habilidadeDe(mao) !== habilidadeDe(null) ? `O segundo especial abre com a arma no nível ${NIVEL_DO_SEGUNDO}.` : 'O que está na mão não tem outro especial.', '', 'especial');
}

export function rolar() {
  if (semEstamina(ESTAMINA.dash)) return;
  const { cena, controles } = app;
  const [sx, sy] = controles.ler().andar;
  const t = cena.angulo;
  const a = sx || sy ? Math.atan2(-sx * Math.sin(t) + sy * Math.cos(t), sx * Math.cos(t) + sy * Math.sin(t)) : estado.corpo.a;
  largarCarga();
  controles.clicou = false;
  estado.partida.mandar({ t: 'rolar', a: virar(a) });
}

// ---- magia: sem Linha, avisa em som e na barra em vez de ficar mudo
export function magia() {
  const { painel } = app;
  const { eu } = estado.partida;
  const m = estado.magia;
  if (!eu.magias?.includes(m)) return som.tocar('nega');
  if ((eu.linha ?? 0) < MAGIAS[m].custo) {
    som.tocar('semLinha');
    painel.semLinha(MAGIAS[m]);
    return;
  }
  if (m === 'remendo' && eu.cura) return som.tocar('nega');
  estado.partida.mandar({ t: 'magia', a: virar(mira(MAGIAS[m].longe)), m });
}

// a magia seguinte ou, com -1, a anterior das que a pessoa sabe, sem abrir a roda
export function trocarMagia(lado = 1) {
  const sabe = estado.partida.eu.magias ?? [];
  if (!sabe.length) return;
  const k = sabe.indexOf(estado.magia);
  estado.magia = sabe[k < 0 ? 0 : (k + lado + sabe.length) % sabe.length];
  som.tocar('barra');
  app.painel.aviso(`Magia: ${MAGIAS[estado.magia].nome}.`, '', 'magia');
}

// uma vez por quadro, com o jogo andando
export function lutar(dt) {
  const { controles } = app;
  const { corpo, partida } = estado;
  if (estado.travado) {
    const alvo = travado();
    if (!alvo) estado.travado = null;
  }
  controles.travado = !!estado.travado;
  seguirCarga(dt);
  seguirEspecial(dt);
  corpo.recarga = Math.max(0, (corpo.recarga ?? 0) - dt);
  // um toque no botão é um golpe; segurar não repete, carrega
  // no meio do dash o toque espera a hora dele, e sai como o golpe do dash
  if (controles.clicou && !estado.obra && !corpo.recarga && !(partida.eu.rola > GUARDA)) {
    controles.clicou = false;
    partida.mandar({ t: 'atacar', a: virar(mira()) });
    corpo.recarga = 0.1;
  }
}
