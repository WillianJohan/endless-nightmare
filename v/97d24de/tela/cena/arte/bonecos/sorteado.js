// O boneco sorteado: as peças do código dele viram as mesmas partes animadas dos outros bonecos. O retrato da interface é montado com
// estas mesmas partes (`partesDoSorteado`), então ele é igual no menu, no mundo e na tela dos amigos.
import { K, forma, dentro, oval, risco } from '../traco.js';
import { DE_VESTIR, pecasDe, skinValida } from '../../../../nucleo/dados/skins.js';
import { desenho, tem } from '../registro.js';
import { E_BONECO, SKINS } from './comum.js';
import * as P from './pecas.js';

const CAB = [[-64, -40], [-60, -78], [-30, -100], [14, -103], [54, -86], [70, -50], [60, -14], [28, 4], [-22, 4], [-54, -10]];
const CORPO = [[-22, -72, 1], [-37, -28], [-34, -12], [0, -7], [36, -12], [35, -30], [24, -72, 1]];
const jeito = {
  normal: ['normal'], piscar: ['piscar'], bravo: ['bravo', P.bocaReta], dor: ['medo', P.bocaGrito],
  sono: ['sono', P.bocaReta], quieto: ['normal', P.bocaReta], grito: ['bravo', P.bocaGrito],
};

export function partesDoSorteado(codigo) {
  const a = pecasDe(codigo);
  const pele = P.PELES[a.pele];
  const roupa = P.ROUPAS[a.roupa];
  const [c1, c2] = pele;
  const corpo = (g, costas) => {
    dentro(g, CORPO, roupa[0], () => {
      forma(g, [[-50, -80], [-16, -76], [-14, -30], [8, 0], [-50, 4]], roupa[1]);
      P.DETALHES[a.detalhe](g, roupa, costas);
    });
    if (costas) {
      risco(g, [[0, -66], [-3, -40], [2, -12]], 2.2, K);
      for (const y of [-56, -40, -24]) risco(g, [[-9, y], [8, y - 2]], 2, '#f4e2bd');
    }
    P.PESCOCOS[a.pescoco](g, roupa, costas);
  };
  const cabeca = (g, costas) => {
    dentro(g, CAB, c1, () => {
      forma(g, [[-80, -80], [-56, -76], [-46, -32], [-8, 0], [10, 12], [-80, 20]], c2);
      if (!costas) P.MARCAS[a.marca](g, roupa);
    });
    if (!costas) return;
    risco(g, [[2, -100], [-4, -66], [4, -34], [0, -2]], 2.4, K);
    for (const [x, y] of [[0, -86], [-3, -66], [1, -48], [4, -30], [2, -14]]) risco(g, [[x - 8, y + 2], [x + 8, y - 2]], 2, K);
  };
  const tom = P.TONS[a.tom];
  const corDaMao = tom?.mao ?? c1;
  const la = P.LAS[a.botao];
  const partes = {};
  const desenhos = {}; // por parte, o nome do desenho e o do contorno, que só depende da forma
  // `cor` e `feitio` dizem tudo o que muda o desenho: dois bonecos com a mesma peça usam o mesmo desenho pronto
  const parte = (nome, fn, cor = '', feitio = '') => {
    partes[nome] = fn;
    desenhos[nome] = { nome: `pano.${nome}.${feitio}.${cor}`, c: `pano.${nome}.${feitio}:c` };
  };
  parte('pe', (g) => forma(g, [[-9, -22, 1], [-10, -2], [0, 3], [13, -1], [9, -22, 1]], c2), a.pele);
  parte('corpo', (g) => corpo(g, false), `${a.roupa}.${a.detalhe}`, a.pescoco);
  parte('costas', (g) => corpo(g, true), `${a.roupa}.${a.detalhe}`, a.pescoco);
  parte('manga', (g) => risco(g, [[0, 0], [1, 14], [0, 28]], 8, roupa[1]), a.roupa);
  parte('mao', (g) => oval(g, 0, 0, 9.5, 9.5, corDaMao), tom?.mao ? a.tom : a.pele);
  parte('cabeca', (g) => cabeca(g, false), `${a.pele}.${a.marca}${a.marca === 'remendo' ? `.${a.roupa}` : ''}`);
  parte('nuca', (g) => cabeca(g, true), a.pele);
  const { giro, pecas } = P.ORELHAS[a.orelhas];
  pecas.forEach((fn, i) => parte(`orelha${i}`, (g) => fn(g, pele, roupa), `${a.pele}.${a.roupa}`, a.orelhas));
  if (P.CAUDAS[a.cauda]) parte('rabo', (g) => P.CAUDAS[a.cauda](g, pele), a.pele, a.cauda);
  if (P.CHAPEUS[a.chapeu]) parte('chapeu', (g) => P.CHAPEUS[a.chapeu](g, roupa), a.roupa, a.chapeu);
  if (P.BARBAS[a.barba]) parte('barba', (g) => P.BARBAS[a.barba](g, la), a.botao, a.barba);
  if (P.CABELOS[a.cabelo]) {
    parte('cabelo', (g) => P.CABELOS[a.cabelo](g, la, false), a.botao, a.cabelo);
    parte('cabeloCostas', (g) => P.CABELOS[a.cabelo](g, la, true), a.botao, a.cabelo);
  }
  for (const [nome, [olho, boca = P.BOCAS[a.boca]]] of Object.entries(jeito))
    parte(`rosto_${nome}`, (g) => {
      tom?.antes?.(g);
      P.olhar(g, a.olhar, P.BOTOES[a.botao], olho, c1);
      P.nariz(g);
      boca(g);
      tom?.depois?.(g, nome);
    }, `${a.olhar}.${a.botao}.${a.boca}.${a.pele}.${a.tom}`);
  // o que ele veste sai no código dele: o nome do item, com o mesmo desenho que tem no jogador
  const veste = Object.fromEntries(DE_VESTIR.map((l) => [l, a[l] === 'nada' ? null : a[l]]));
  return { partes, desenhos, veste, orelhas: giro, olho: P.olhoVivo(a.olhar), mao: corDaMao, perna: c2, manga: roupa[1] };
}

// põe o boneco no registro na primeira vez que ele aparece; devolve o id para usar na cena. Só a ficha é de cada um: os desenhos são de
// quem tiver a mesma peça. Com gente demais guardada, sai a ficha de quem não aparece há mais tempo
export const FICHAS = 160;
const sorteados = new Set();
let vez = 0;
export function registrarSorteado(skin) {
  const guardada = SKINS.get(skin);
  if (guardada) {
    guardada.uso = ++vez;
    return skin;
  }
  const id = skinValida(skin);
  if (SKINS.has(id)) return id === skin ? id : registrarSorteado(id);
  const { partes, desenhos, veste, orelhas, olho } = partesDoSorteado(id);
  for (const [nome, d] of Object.entries(desenhos)) {
    if (!tem(d.nome)) desenho(d.nome, partes[nome], { e: E_BONECO, contorno: 0 });
    if (!nome.startsWith('rosto_') && !tem(d.c)) desenho(d.c, partes[nome], { e: E_BONECO, contorno: 6.4 });
  }
  if (sorteados.size >= FICHAS) {
    let velha = null;
    for (const s of sorteados) if (!velha || SKINS.get(s).uso < SKINS.get(velha).uso) velha = s;
    sorteados.delete(velha);
    SKINS.delete(velha);
  }
  SKINS.set(id, { id, orelhas, olho, rabo: partes.rabo ? [-30, -30] : null, chapeu: !!partes.chapeu, barba: !!partes.barba, cabelo: !!partes.cabelo, desenhos, veste, uso: ++vez });
  sorteados.add(id);
  return id;
}
