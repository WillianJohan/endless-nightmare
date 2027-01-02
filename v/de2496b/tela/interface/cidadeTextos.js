// Como a cidade de quem joga se conta em palavras: o humor, de onde ele veio, o que falta para vir gente e as linhas do diário.
import { ITENS } from '../../nucleo/dados/itens.js';
import { CUIDA, PREFEITO, TRABALHOS, assuntoDe } from '../../nucleo/dados/trabalhos.js';
import { CIDADE_SUA as C } from '../../nucleo/dados/cidade.js';
import { QUEM } from '../../nucleo/dados/ataque.js';
import { noTerreo } from '../../nucleo/andares.js';
import { ATITUDES } from '../../nucleo/dados/fama.js';
import { PEDIDO } from '../../nucleo/dados/missoes.js';
import { faltaParaPrefeito } from '../../nucleo/cidade/prefeito.js';

// a pessoa que mora na cidade ou pede para morar, pelo id do boneco dela; null para os outros
export const pessoaDaCidade = (v, id) => v.cidade?.gente.find((g) => g.id === id) ?? v.cidade?.pedidos.find((g) => g.id === id) ?? null;

// 'Os Corta-Linha', ou 'Uns bandidos da estrada'
export const nomeDoBando = (quem) => QUEM[quem] ?? QUEM.solto;
export const humorDe = (n) => (n >= C.humor.contente ? 'Contente' : n >= C.humor.triste ? 'Bem' : n >= C.humor.trouxa ? 'Triste' : 'Péssimo');
export const MOTIVOS = {
  prato: 'Comeu prato do caldeirão', simples: 'Jantou', cru: 'Só tinha comida crua', fome: 'Dormiu sem jantar', luz: 'Dormiu na luz', escuro: 'Dormiu no escuro',
  relento: 'Não tem cama', segura: 'A cidade é segura', inseguro: 'A cidade é perigosa', atencao: 'Alguém lhe deu atenção', apanhou: 'Apanhou de um de vocês', ofendido: 'Foi ofendido por um de vocês',
  dorminhoco: 'Vive de bem com a vida', resmungao: 'Resmunga por natureza', conversador: 'Mora com quem conversa',
  gosta: 'Trabalha no que gosta', detesta: 'Trabalha no que detesta', folga: 'Teve folga', prefeito: 'O jeito do prefeito', festa: 'Teve festa', venceu: 'A cidade se defendeu', luto: 'Perdeu um vizinho',
};
// o que resolve, para quem está de trouxa feita
const RESOLVE = {
  fome: 'Ponha comida no armazém de comida.', relento: 'Dê uma cama a ele.', escuro: 'Acenda fogo perto da cama dele.',
  inseguro: 'Deixe a cidade mais segura.', luto: 'O luto passa em uns dias.', apanhou: 'Agora não tem volta.',
};
export const comoSegurar = (motivos) => motivos.map((k) => RESOLVE[k]).filter(Boolean).join(' ') || 'Converse com ele e cuide do que falta.';

export const dias = (n) => `${n} ${n === 1 ? 'dia' : 'dias'}`;
export const minutos = (s) => (s >= 90 ? `${Math.round(s / 60)} minutos` : `${Math.max(0, Math.ceil(s))} segundos`);
// ---- a confiança de um morador em quem lê, e o que falta para ele virar prefeito
export const confiaEm = (g, id) => g.conf[id] ?? C.conf.comeca;
const elogioVale = (g) => g.jeitos[0] !== 'resmungao'; // com o resmungão, elogio não muda nada (nucleo/atitudes.js)
const porDia = (g) => C.conf.conversa + C.conf.presente + (elogioVale(g) ? ATITUDES.elogiar.conf : 0);
export const comoConfia = (g) => `Uma vez por dia: conversar +${C.conf.conversa}, dar comida +${C.conf.presente}${elogioVale(g) ? ` e elogiar +${ATITUDES.elogiar.conf}` : '. Elogio não muda nada com resmungão'}.`;
const DIZ_FALTA = {
  contratado: () => ['Contratado não pode.', 'Ele só veio lutar por uns dias. Escolha alguém que more na cidade.'],
  naoEscolhe: () => ['Você não escolhe.', 'Só quem fundou a cidade ou criou o mundo escolhe o prefeito.'],
  poucaGente(g, c) {
    const falta = PREFEITO.moradores - c.gente.length;
    return [`Moradores: ${c.gente.length} de ${PREFEITO.moradores}.`, `${falta > 1 ? `Faltam ${falta}` : 'Falta 1'}. A folha Hoje diz o que fazer para vir mais gente.`];
  },
  poucaConfianca(g, c, id) {
    const falta = PREFEITO.conf - confiaEm(g, id);
    return [`Confiança: ${confiaEm(g, id)} de ${PREFEITO.conf}.`, `${falta > 1 ? `Faltam ${falta}` : 'Falta 1'}. Com ${elogioVale(g) ? 'conversa, comida e elogio' : 'conversa e comida'} todo dia, leva ${dias(Math.ceil(falta / porDia(g)))}. Pedido dele no quadro de avisos vale +${PEDIDO.conf}.`];
  },
};
// [[a conta, o que fazer]] para `g` virar prefeito, aos olhos de `id`; vazio se já dá para escolher. `c.manda`: quem lê manda na cidade
export const paraSerPrefeito = (g, c, id) => faltaParaPrefeito({ contrato: g.contrato, manda: c.manda, moradores: c.gente.length, conf: confiaEm(g, id) }).map((k) => DIZ_FALTA[k](g, c, id));

const SEM = { cheia: 'falta lugar', cama: 'falta outra cama', segura: 'falta segurança', comida: 'falta comida' };
// o que falta para alguém bater à porta: [título, o que fazer]. `eu` é quem lê, para dizer onde
export function oQueFaltaPara(c, eu) {
  if (c.vem) {
    const mais = SEM[c.afasta] ? ` Para virem outros, ${SEM[c.afasta]}.` : '';
    return [c.vem === 'hoje' ? 'Alguém vem hoje' : 'Alguém vem amanhã', `A cama já está guardada. Fique por perto do Carretel de manhã: só aparece com um de vocês na cidade.${mais}`];
  }
  if (c.afasta === 'cama' && c.vaos?.length) return ['A casa está aberta', `Há cama, mas ${ondeFalta(c.vaos[0], eu)}. O telhado pode esconder o vão.`];
  if (!c.afasta && c.pedidos?.length >= c.vagas) return ['Tem gente esperando resposta', 'Quem pede para morar espera no Carretel até escurecer.'];
  if (c.afasta === 'cheia') return ['A cidade está cheia', `Cabem ${C.max.gente} moradores.`];
  if (c.afasta === 'cama') return ['Falta cama livre', 'Ponha uma cama entre quatro paredes, com porta. A sua não conta.'];
  if (c.afasta === 'segura') return ['Falta segurança', `Vem gente a partir de ${C.pedido.segura}. Acenda uma fogueira perto das camas.`];
  if (c.afasta === 'comida') return ['Falta comida', c.armazens?.some((a) => a.cuida === 'comida' && !a.fora) ? 'Ponha comida no armazém de comida.' : 'Construa um armazém de comida e ponha o que comer nele. Comida em baú privado não conta.'];
  return ['Pronta para receber gente', 'De manhã, quem estiver de passagem pode pedir para morar.'];
}
export const PARTES = [['Luz nas camas', C.segura.luz], ['Cerca fechada', C.segura.cerca], ['Quem guarda', C.segura.guarda], ['Noites de paz', C.segura.paz]];

export const nomeDaCasa = (o, k) => o.nome || (o.fora ? 'Quintal' : o.pronta ? `Abrigo ${k + 1}` : `Casa ${k + 1}`);

export const nomeDoArmazem = (a) => a.nome || `${a.bau ? 'Baú' : 'Armazém'} de ${({ geral: 'coisas gerais' })[a.cuida] ?? CUIDA[a.cuida].nome.toLowerCase()}`;

const PORQUE = { fome: ', de barriga vazia', relento: ', sem cama', escuro: ', com medo do escuro', inseguro: ', com medo', apanhou: ', porque apanhou' };
const porque = (k) => PORQUE[k] ?? '';
const item = (i) => ITENS[i]?.nome.toLowerCase() ?? 'uma coisa';
const FIM = { venceu: 'A cidade venceu o bando', resistiu: 'A guarda segurou o bando', pagou: 'O bando foi pago', blefou: 'O bando acreditou no blefe' };
const LINHAS = {
  fundou: (a) => `${a} fundou a cidade.`,
  voltou: (a) => `${a} fincou outro Carretel.`,
  cresceu: (a) => `${a} fincou mais um Carretel: a cidade cresceu.`,
  encolheu: () => 'Um Carretel caiu: a cidade ficou menor.',
  semCarretel: () => 'O Carretel caiu.',
  ceia: (n) => (n === 1 ? 'Teve ceia para um.' : `Teve ceia para ${n}.`),
  faltouComida: (n) => (n === 1 ? 'Um ficou sem jantar.' : `${n} ficaram sem jantar.`),
  trouxa: (a, b) => `${a} fez a trouxa${porque(b)}.`,
  saiu: (a, b) => `${a} foi embora${porque(b)}.`,
  caiu: (a) => `${a} se machucou e está de cama.`,
  sumiu: (i) => `Sumiu do armazém: ${item(i)}.`,
  achou: (a, i) => `${a} trouxe um achado: ${item(i)}. Está ao pé do Carretel.`,
  agrado: (a, i) => `${a} deixou um agrado ao pé do Carretel: ${item(i)}.`,
  pediu: (a) => `${a} pediu para morar.`,
  chegou: (a) => `${a} veio morar aqui.`,
  encheu: (id, _, c) => `Encheu: ${lugarPeloId(c, id)}.`,
  prefeito: (a) => `${a} assumiu a prefeitura.`,
  prefeitoAceitou: (a, b) => `${a} deixou ${b} morar aqui.`,
  festa: (n) => `Teve festa para ${n}.`,
  bilhete: (q) => `Chegou um bilhete: ${nomeDoBando(q)} vêm aí.`,
  ataque: (como, n) => `${FIM[como] ?? 'O bando foi embora'}${n ? `; ${n === 1 ? 'um caiu' : `${n} caíram`}` : ''}.`,
  levaram: (i, n) => `Levaram ${item(i)}${n > 1 ? ` (${n})` : ''}.`,
  furtaram: (i, n) => `Sumiu de noite: ${item(i)}${n > 1 ? ` (${n})` : ''}.`,
  morreu: (a) => `${a} morreu.`,
  contratou: (a) => `${a} foi contratado para lutar.`,
  contratoAcabou: (a) => `${a} cumpriu o combinado e partiu.`,
  vigilia: (i) => `A Vigília deixou ao pé do Carretel: ${item(i)}.`,
  trouxeram: (a) => `${a} veio escoltado e pediu para morar.`,
  gastou: (a, i) => `A armadura de ${a} se gastou: ${item(i)}.`,
};
export const linhaDoDiario = ([dia, t, a, b], c) => LINHAS[t] && [`Dia ${dia}`, LINHAS[t](a, b, c)];

// ---- o trabalho
// o armazém pelo id; no diário de um mundo de antes deles, a casa
export const lugarPeloId = (c, id) => {
  const a = c?.armazens?.find((o) => o.id === id);
  if (a) return nomeDoArmazem(a);
  const k = c?.casas.findIndex((o) => o.id === id) ?? -1;
  return k < 0 ? 'um armazém' : nomeDaCasa(c.casas[k], k);
};
const armazemDe = (qual) => (qual === 'geral' ? 'um armazém de coisas gerais' : `um armazém de ${CUIDA[qual].nome.toLowerCase()}`);
const PEDE = { corta: 'um machado', mina: 'uma picareta', arma: 'uma arma' };
export const pedeFerramenta = (trabalho) => PEDE[TRABALHOS[trabalho].ferramenta];
// por que ele parou, com o que fazer
const PAROU = {
  cheio: (a, c) => `Parou: não cabe mais nada em ${lugarPeloId(c, a)}. Esvazie ou construa outro armazém.`,
  semCasa: (a) => `Não tem onde guardar ${item(a)}. Construa ${armazemDe(assuntoDe(a))}.`,
  meta: () => 'Já juntou o que se pediu. Está de folga.',
  folga: () => 'Nada em falta: está de folga.',
  semFerramenta: () => 'Está sem ferramenta.',
  semColheita: () => 'Nada maduro para colher.',
  semObra: () => 'Nada para consertar, ou falta material.',
  semFogo: () => 'Falta uma fogueira para cozinhar.',
  semCru: () => 'Nada cru para cozinhar.',
  semBancada: () => 'Falta uma bancada na cidade.',
  semMaterial: (a) => `Falta material para fazer ${item(a)}.`,
};
export const porQueParou = (g, c) => (g.nota ? (PAROU[g.nota[0]]?.(g.nota[1], c) ?? '') : '');
export const trabalhoDe = (g) => TRABALHOS[g.trabalho ?? g.lida]?.nome ?? 'De folga';
const CONSELHOS = {
  soldados: (n) => `Eu dormiria melhor com mais ${n === 1 ? 'um soldado' : `${n} soldados`}.`,
  fome: () => 'Tem gente indo dormir com fome. Comida primeiro.',
  sobraGente: () => 'Tem gente sem serviço. Peça para juntar mais, ou ponha alguém de guarda.',
  festa: () => 'O pessoal anda merecendo uma festa.',
  cheio: (a, c) => `Não cabe mais nada em ${lugarPeloId(c, a)}. Que tal outro armazém?`,
};
export const conselhoDe = ([k, a], c) => (CONSELHOS[k] ?? PAROU[k])?.(a, c) ?? '';
// { tora: 24, carne: 8 } -> 'tora 24, carne crua 8'; o que mais houve primeiro
export function emLinha(conta, quantas = 6) {
  const l = Object.entries(conta).filter(([i, n]) => ITENS[i] && n > 0).sort((a, b) => b[1] - a[1]);
  const partes = l.slice(0, quantas).map(([i, n]) => `${item(i)} ${n}`);
  return partes.length ? partes.join(', ') + (l.length > quantas ? ' e mais' : '') : 'nada';
}

// a comida que está guardada e não conta para a ceia: { texto, armazem?, falta? } do lugar que mais tem, ou null. `armazem`: o que se abre para
// resolver; `falta`: é preciso construir um
export function comidaParada(c) {
  if (c.dias >= 2) return null;
  const valem = c.armazens.filter((a) => !a.fora);
  const ceia = valem.find((a) => a.cuida === 'comida') ?? valem.find((a) => a.cuida === 'geral');
  const serve = (a) => a.cuida === ceia?.cuida;
  const l = [
    ...valem.filter((a) => a.comida > 0 && (!serve(a) || a.comida <= a.deixe)).map((a) => ({ a, n: a.comida, nome: nomeDoArmazem(a) })),
    ...c.casas.map((o, k) => ({ n: o.comida, nome: nomeDaCasa(o, k) })).filter(({ n }) => n > 0),
  ].sort((p, q) => q.n - p.n);
  if (!l.length) return null;
  const { a, n, nome } = l[0];
  const ha = `Há ${n} de comer em ${nome}, mas não conta: `;
  if (a && serve(a)) return { armazem: a.id, texto: `${ha}a regra manda deixar ${a.deixe} para vocês.` };
  if (a) return { armazem: a.id, texto: ha + (ceia ? `a ceia sai de ${nomeDoArmazem(ceia)}. Passe para lá.` : 'ele não é de comida. Mude o que ele guarda ou construa um armazém de comida.'), ...(!ceia && { falta: true }) };
  const resolve = ceia ? `Passe para ${nomeDoArmazem(ceia)}.` : 'Construa um armazém de comida e passe para ele.';
  return { texto: `${ha}morador não mexe em baú privado. ${resolve}`, ...(ceia ? { armazem: ceia.id } : { falta: true }) };
}

const RUMOS = ['a leste', 'a sudeste', 'ao sul', 'a sudoeste', 'a oeste', 'a noroeste', 'ao norte', 'a nordeste'];
// onde fica, a partir de quem lê
export function ondeFica(eu, o) {
  const [dx, dz] = [o.x - eu.x, o.z - eu.z];
  const d = Math.round(Math.hypot(dx, dz));
  return d < 4 ? 'aqui do lado' : `a ${d} blocos, ${RUMOS[(Math.round(Math.atan2(dz, dx) / (Math.PI / 4)) + 8) % 8]}`;
}
// 'falta uma parede a 6 blocos, ao norte', a partir dos meios dos vãos ([[x, z]])
export function ondeFalta(vao, eu) {
  const [x, z] = vao[0];
  return `${vao.length > 1 ? `faltam ${vao.length} paredes` : 'falta uma parede'}${eu ? ` ${ondeFica(eu, { x, z: noTerreo(z) })}` : ''}`;
}
