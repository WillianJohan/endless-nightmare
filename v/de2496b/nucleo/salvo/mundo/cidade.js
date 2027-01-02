// A cidade de quem joga: uma por mundo, ou nada. O limpador roda ao restaurar um arquivo e também ao abrir o mundo (sistemas/cidade.js),
// porque o que o navegador guarda não passa por aqui. Por isso ele nunca dá erro: o que não presta fica de fora.
// Campo novo entra em `DA_CIDADE`, `DA_CASA`, `DA_ARMAZEM` ou `DA_GENTE`; o que não está nelas some ao reabrir o mundo.
import { CIDADE_SUA } from '../../dados/cidade.js';
import { ITENS, PECAS } from '../../dados/itens.js';
import { ATAQUE, QUEM } from '../../dados/ataque.js';
import { ROUPAS } from '../../dados/vilas/povo.js';
import { DE_VESTIR, PARTES } from '../../dados/skins.js';
import { TIPOS } from '../../dados/gente.js';
import { JEITOS, VOCACOES } from '../../dados/jeitos.js';
import { VIAJANTE } from '../../dados/viajantes.js';
import { skinGuardada } from '../../pessoa.js';
import { camadaDe } from '../../andares.js';
import { CUIDA, METAS, ENCOMENDA, PREFEITO, TRABALHOS, fabricavel } from '../../dados/trabalhos.js';
import { LONGE, limparItem, num, texto } from '../comum.js';

const { max } = CIDADE_SUA;
// com todos os Carretéis: se um caiu, o que era da parte dele continua anotado
const noMaximo = (qual) => max[qual] + (max.carreteis - 1) * CIDADE_SUA.porCarretel[qual];
const objeto = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const forma = (v, qual) => typeof v === 'string' && qual.test(v);
const inteiro = (v, de, ate, padrao = 0) => Math.floor(num(v, de, ate, padrao));
const palavra = (v) => (forma(v, /^[a-zA-Z]{1,20}$/) ? v : null);
const de = (l) => (v) => (typeof v === 'string' && Object.hasOwn(l, v) ? v : null);
const peca = (v) => (forma(v, /^-?\d{1,9},-?\d{1,9}\|c\d{1,15}$/) ? v : null);
const pessoa = (v) => (forma(v, /^p\d{1,15}$/) ? v : null);
const viajante = (v) => (forma(v, /^v\d{1,15}$/) ? v : null);
const hora = (v) => num(v, 0, LONGE, 0);
const item = (v) => (typeof v === 'string' && Object.hasOwn(ITENS, v) ? v : null);
const lugar = (o) => Number.isInteger(o.x) && Number.isInteger(o.z) && Math.abs(o.x) <= LONGE && Math.abs(o.z) <= LONGE;
// `limpar` devolve null no que não presta; `fim`: a lista cresce no fim, e o que sobra é o mais antigo
const lista = (v, n, limpar, fim = false) => {
  const l = (Array.isArray(v) ? v : []).filter((o) => o && typeof o === 'object').map(limpar).filter(Boolean);
  return fim ? l.slice(-n) : l.slice(0, n);
};
const semRepetir = (l) => [...new Map(l.map((o) => [o.id, o])).values()];
const limparCom = (campos, v, s) => {
  for (const [campo, limpar] of Object.entries(campos)) s[campo] = limpar(v[campo], s);
  return s;
};
const deObra = (o) => (typeof o.tipo === 'string' && Object.hasOwn(PECAS, o.tipo) && PECAS[o.tipo].receita && lugar(o) ? { tipo: o.tipo, x: o.x, z: o.z, g: inteiro(o.g, 0, 3), ...(o.v && { v: 1 }) } : null);

// por pessoa da sala, um número
const porPessoa = (v, min, max) => Object.fromEntries(Object.entries(objeto(v) ? v : {}).filter(([id]) => pessoa(id)).slice(0, 200).map(([id, n]) => [id, num(n, min, max, min)]));

const miudo = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : typeof v === 'string' ? texto(v, 24) : null);
// um número por coisa ('tora', 'mais trigo')
const porItem = (v) => Object.fromEntries(Object.entries(objeto(v) ? v : {}).filter(([k, n]) => /^[a-zA-Z ]{1,30}$/.test(k) && typeof n === 'number' && n >= 0 && n < 1e6).slice(0, 60));
const contas = (v) => ({ entrou: porItem(v?.entrou), saiu: porItem(v?.saiu), comeu: inteiro(v?.comeu, 0, 1e6) });

// o que o artesão não deixa faltar
const aManter = (v) => lista(v, max.manter, (o) => Array.isArray(o) && item(o[0]) && fabricavel(o[0]) && [o[0], inteiro(o[1], 1, 999, 1)]);
// o armazém ou baú da vila e a regra dele (../../cidade/armazens.js). O que há dentro está na peça, e não aqui
const DA_ARMAZEM = {
  nome: (v) => texto(v, CIDADE_SUA.letras).trim(),
  bau: (v) => v === true, // sem isto, é armazém: nenhum baú de mundo antigo vira da vila sozinho
  cuida: (v) => de(CUIDA)(v) ?? 'geral',
  meta: de(METAS),
  deixe: (v) => inteiro(v, 0, 9999),
  manter: aManter,
};
const limparArmazem = (v) => (forma(v.id, /^a\d{1,9}$/) && lugar(v) ? limparCom(DA_ARMAZEM, v, { id: v.id, x: v.x, z: v.z }) : null);
const DA_CASA = {
  nome: (v) => texto(v, CIDADE_SUA.letras).trim(),
  nossa: (v) => v === true,
  fora: (v) => v === true, // o Quintal: os baús ao ar livre
};
const limparCasa = (v) => (forma(v.id, /^c\d{1,9}$/) && lugar(v) ? limparCom(DA_CASA, v, { id: v.id, x: v.x, z: v.z }) : null);

const DA_GENTE = {
  nome: (v) => texto(v, 14).trim() || 'Alguém',
  humor: (v) => (typeof v === 'string' && Object.hasOwn(TIPOS, v) ? v : 'amigo'), // o tipo de gente, como em todo viajante
  roupa: (v) => (ROUPAS.includes(v) ? v : null),
  skin: (v, g) => skinGuardada(v, g.humor, g.id, { mora: true }),
  arma: (v) => (item(v) && ITENS[v].mao?.dano && ITENS[v].mao.alcance ? v : null),
  vida: (v, g) => num(v, 1, VIAJANTE.vida[g.humor], VIAJANTE.vida[g.humor]),
  animo: (v) => num(v, 0, 100, CIDADE_SUA.animo),
  voc: de(VOCACOES),
  odeia: de(VOCACOES),
  jeitos: (v) => (Array.isArray(v) ? v : []).filter(de(JEITOS)).slice(0, 2),
  casa: (v) => (forma(v, /^c\d{1,9}$/) ? v : null),
  fixa: (v) => v === true, // alguém escolheu a casa dele
  trabalho: de(TRABALHOS), // o que alguém mandou; null é "onde precisar"
  lida: de(TRABALHOS), // e então, o que ele escolheu fazer (../../cidade/distribuir.js)
  desde: hora,
  pratica: (v) => num(v, 0, 9999, 0),
  turnos: (v) => inteiro(v, 0, 1000), // quantos turnos rendeu hoje
  resto: porItem, // o pedaço que falta para o próximo inteiro de cada coisa
  nota: (v) => (Array.isArray(v) && palavra(v[0]) ? [v[0], miudo(v[1])] : null), // por que parou
  // a coisa inteira, com o gasto que tem: volta para o armazém. Só o nome é de antes de ela se guardar assim
  ferramenta: (v) => limparItem(typeof v === 'string' ? { i: v, n: 1 } : v),
  // o que lhe deram para usar, coisa inteira, por lugar do corpo (../../cidade/vestir.js)
  veste: (v) => Object.fromEntries(DE_VESTIR.map((l) => [l, limparItem(v?.[l])]).filter(([l, e]) => e && PARTES[l].includes(e.i))),
  conf: (v) => porPessoa(v, 0, 100),
  fome: (v) => num(v, 0, 1000, 0), // dias seguidos sem comer
  relento: (v) => inteiro(v, 0, 1000), // dias seguidos sem cama
  comeu: (v) => (['prato', 'simples', 'cru', 'nada'].includes(v) ? v : null), // na última ceia
  breu: (v) => inteiro(v, 0, 100), // em quantos momentos desta noite a cama dele estava no escuro
  baixo: (v) => inteiro(v, 0, 1000), // amanheceres seguidos de humor no chão
  porques: (v) => lista(v, 16, (o) => Array.isArray(o) && palavra(o[0]) && [o[0], num(o[1], -100, 100, 0)]), // de onde saiu o humor de hoje
  motivos: (v) => (Array.isArray(v) ? v : []).filter(palavra).slice(0, 2), // por que fez a trouxa
  magoa: (v) => porPessoa(v, 0, 100), // a confiança que cada um perdeu com ele, e que a desculpa conserta
  hoje: (v) => porPessoa(v, 0, 7), // quem conversou (1), quem deu presente (2) e quem o ofendeu (4) hoje
  apanhou: (v) => porPessoa(v, 0, 99),
  cai: hora, // até quando está de cama, depois de cair
  chao: hora, // até quando aguenta no chão, à espera de ajuda (../../cidade/caido.js)
  onde: (v) => ponto(v),
  contrato: hora, // até quando fica quem foi contratado; 0 para quem mora
  sai: hora,
  amigos: (v) => [...new Set((Array.isArray(v) ? v : []).filter(pessoa))].slice(0, 200),
};
export const limparMorador = (v) => (objeto(v) && viajante(v.id) ? limparCom(DA_GENTE, v, { id: v.id }) : null);
const limparPedido = (v) => {
  const g = limparMorador(v);
  return g && { ...g, chega: hora(v.chega), ate: hora(v.ate) };
};

// o ataque (../../cidade/ataque.js). Uma coisa que o bandido levava está só na ficha dele: some daqui, some do mundo
const ponto = (v) => (Array.isArray(v) && v.length === 2 && v.every((n) => typeof n === 'number' && Number.isFinite(n) && Math.abs(n) <= LONGE) ? [v[0], v[1]] : null);
const limparBandido = (v) => {
  if (!viajante(v.id) || !ponto([v.x, v.z]) || !Object.hasOwn(TIPOS, String(v.humor))) return null;
  const arma = item(v.arma) && ITENS[v.arma].mao?.dano ? v.arma : TIPOS[v.humor].armas[0];
  const vida = VIAJANTE.vida[v.humor];
  return { id: v.id, humor: v.humor, nome: texto(v.nome, 14).trim() || 'Alguém', skin: skinGuardada(v.skin, v.humor, v.id, {}), arma, vida: num(v.vida, 1, vida, vida), x: v.x, z: v.z, papel: PAPEIS.includes(v.papel) ? v.papel : 'luta', chefe: v.chefe === true, levou: limparItem(v.levou) };
};
const FASES = ['espera', 'sino', 'vem', 'cobra', 'briga', 'foge'];
const PAPEIS = ['saque', 'luta', 'luz', 'foge'];
function limparAtaque(v) {
  if (!objeto(v)) return null;
  const [de, para] = [ponto(v.de), ponto(v.para)];
  const bando = semRepetir(lista(v.bando, ATAQUE.ate, limparBandido));
  // sem saber de onde eles vêm não há como continuar: volta a ser um ataque marcado
  const fase = FASES.includes(v.fase) && (v.fase === 'sino' || (de && para)) ? v.fase : 'espera';
  const pede = objeto(v.pede) ? { fio: inteiro(v.pede.fio, 1, 999, ATAQUE.fio[0]), item: Array.isArray(v.pede.item) && item(v.pede.item[0]) ? [v.pede.item[0], inteiro(v.pede.item[1], 1, 999, 1)] : null } : null;
  return {
    fase, em: hora(v.em), quem: Object.hasOwn(QUEM, String(v.quem)) ? v.quem : 'solto', n: inteiro(v.n, 0, ATAQUE.ate), avisou: v.avisou === true, ate: hora(v.ate), de, para, caidos: inteiro(v.caidos, 0, ATAQUE.ate),
    chefeCaiu: v.chefeCaiu === true, como: palavra(v.como), perdeu: v.perdeu === true, armas: v.armas === true, lutou: (Array.isArray(v.lutou) ? v.lutou : []).filter(pessoa).slice(0, 200), pede, bando: fase === 'espera' ? [] : bando,
  };
}
// o que o artesão tem a fazer, com o material dentro (../../cidade/encomendas.js)
const limparEncomenda = (v) =>
  forma(v.id, /^e\d{1,15}$/) && item(v.i) && ITENS[v.i].artesao
    ? { id: v.id, i: v.i, por: pessoa(v.por), falta: num(v.falta, 0, 1000, 0), pagou: lista(v.pagou, 60, limparItem), pronta: v.pronta === true, em: hora(v.em) }
    : null;

const limparCarretel = (v) => (lugar(v) && camadaDe(v.z) === 0 && peca(v.carretel) ? { x: v.x, z: v.z, carretel: v.carretel } : null);
const DA_CIDADE = {
  nome: (v) => texto(v, CIDADE_SUA.letras).trim() || 'Cidade',
  por: pessoa,
  desde: hora,
  hora, // até quando as horas marcadas já foram feitas
  carretel: peca, // a peça que é o meio dela
  caiu: hora, // desde quando está sem Carretel nenhum
  // os outros Carretéis, na ordem em que foram fincados: cada um soma o círculo dele (../../cidade/area.js)
  outros: (v, c) => [...new Map(lista(v, max.carreteis - 1, limparCarretel).map((o) => [`${o.x},${o.z}`, o])).values()].filter((o) => !c.caiu && (o.x !== c.x || o.z !== c.z)),
  prox: (v) => inteiro(v, 1, 1e9, 1),
  noite: (v) => [0, 1].map((k) => num(v?.[k], 0, 1e6, 0)),
  paz: (v) => inteiro(v, 0, 1e6),
  feriu: (v) => v === true, // alguém se machucou ou foi roubado desde o amanhecer
  segura: (v) => num(v, 0, 100, 0),
  partes: (v) => [0, 1, 2, 3].map((k) => num(v?.[k], 0, 100, 0)), // luz, cerca, guarda e paz
  cerca: (v) => v === true,
  entrada: (v) => (Array.isArray(v) && lugar({ x: v[0], z: v[1] }) ? [v[0], v[1]] : null), // por onde se entra a pé
  sem: (v) => inteiro(v, 0, 1000), // dias seguidos sem ninguém pedir para morar
  casas: (v) => semRepetir(lista(v, noMaximo('casas'), limparCasa)),
  armazens: (v) => semRepetir(lista(v, max.armazens + max.bausDaVila, limparArmazem)),
  tinhaRegra: (v) => v === true, // veio de antes dos armazéns, quando morador usava baú, e ainda não construiu nenhum
  listaVelha: aManter, // e a lista do artesão daquele tempo, à espera da primeira oficina
  gente: (v, c) =>
    semRepetir(lista(v, max.gente, limparMorador)).map((g) => ({
      ...g,
      casa: c.casas.some((o) => o.id === g.casa) ? g.casa : null,
      nota: g.nota?.[0] === 'cheio' && !c.armazens.some((a) => a.id === g.nota[1]) ? null : g.nota,
    })),
  pedidos: (v, c) => semRepetir(lista(v, max.pedidos, limparPedido)).filter((g) => !c.gente.some((o) => o.id === g.id)),
  encomendas: (v) => semRepetir(lista(v, ENCOMENDA.max, limparEncomenda)),
  plantas: (v) => lista(v, max.plantas, deObra),
  quebradas: (v) => lista(v, noMaximo('quebradas'), deObra, true),
  ataque: (v) => limparAtaque(v),
  vitorias: (v) => inteiro(v, 0, 1e6),
  proximo: (v) => inteiro(v, 0, 1e6), // antes deste dia ninguém ataca
  ultimo: (v) => inteiro(v, 0, 1e6), // o dia do último ataque
  furto: (v) => inteiro(v, 0, 1e6), // e o do último furto com todo mundo longe
  venceu: hora,
  luto: hora, // a última morte
  prefeito: (v, c) => (c.gente.some((g) => g.id === v) ? v : null),
  aceita: de(PREFEITO.aceita),
  festa: hora, // quando foi a última
  hoje: contas, // o que entrou, saiu e se comeu desde o amanhecer
  boletim: (v) => (objeto(v) ? { dia: inteiro(v.dia, 0, 1e6), ...contas(v) } : null), // e o de ontem
  esteve: (v) => (Array.isArray(v) ? v : []).filter(pessoa).slice(0, 200), // quem da sala passou pela cidade hoje
  memoria: (v) => lista(v, max.memoria, (o) => ({ nome: texto(o.nome, 14), dia: inteiro(o.dia, 0, 1e6), como: palavra(o.como) }), true),
  diario: (v) => lista(v, max.diario, (o) => (Array.isArray(o) && palavra(o[1]) ? [inteiro(o[0], 0, 1e6), o[1], miudo(o[2]), miudo(o[3])] : null), true),
};
// também serve para criar: `limparCidade({ nome, x, z, por, desde })` devolve a cidade inteira, com o resto no começo. null se o lugar não serve
export const limparCidade = (v) => (objeto(v) && lugar(v) && camadaDe(v.z) === 0 ? limparCom(DA_CIDADE, deAntesDosArmazens(v), { x: v.x, z: v.z }) : null);
// antes dos armazéns a regra era da casa, e morador usava os baús dela. Ela deixa de valer, e o que está nos baús fica neles,
// todos privados
function deAntesDosArmazens(v) {
  const casas = Array.isArray(v.casas) ? v.casas.filter((o) => objeto(o) && de(CUIDA)(o.cuida)) : [];
  if (Array.isArray(v.armazens) || !casas.length) return v;
  return { ...v, tinhaRegra: true, listaVelha: casas.filter((o) => o.cuida === 'oficina').flatMap((o) => (Array.isArray(o.manter) ? o.manter : [])) };
}
export const cidade = { campo: 'cidade', limpar: limparCidade };
