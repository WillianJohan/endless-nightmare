// O que aconteceu no mundo vira som, aviso e efeito.
import { PONTINHO, PONTINHOS } from '../nucleo/dados/pontinhos.js';
import * as som from './som.js';
import { impulsionar } from './luta.js';
import { clarear, escurecer } from './perigo.js';
import { ITENS, PECAS } from '../nucleo/dados/itens.js';
import { GOLEM } from '../nucleo/dados/golem.js';
import { EVOLUCOES } from '../nucleo/dados/nivel.js';
import { nivelDaPessoa } from '../nucleo/nivel.js';
import { ATRIBUTOS } from '../nucleo/dados/atributos.js';
import { HABILIDADES, NIVEL_DO_SEGUNDO, SEGUNDAS } from '../nucleo/dados/habilidades.js';
import { ENCANTOS } from '../nucleo/dados/encantos.js';
import { app, estado } from './estado.js';
import { MONSTRINHOS } from '../nucleo/dados/monstrinhos.js';
import { ALDEIA } from '../nucleo/dados/aldeias.js';
import { PREFEITO } from '../nucleo/dados/trabalhos.js';
import { CIDADE_SUA } from '../nucleo/dados/cidade.js';
import { contados, fraseDoQueFicou, nomeCom } from './interface/textos.js';
import { pistaDeCaverna } from './interface/rumo.js';
import { POUSO } from './cena/boneco.js';
import { SONS_DE_VIAJANTE, aoViajante } from './viajante.js';
import { DA_BASE, aoBase } from './base.js';
import { aoMorador } from './morada.js';
import { SONS_DE_ATITUDE, aoAtitude } from './atitudes.js';
import { aoMissao } from './missoes.js';
import { SONS_DE_VAMPIRO, aoVampiro } from './vampiro.js';

const TEXTOS = {
  cheia: 'Sua bolsa está cheia.',
  semPicareta: 'Precisa de uma picareta. Dá para fazer com graveto e pedra.',
  picaretaFraca: 'Este minério só sai com picareta de sílex ou de ferro.',
  semFlecha: 'Sem flechas.',
  quebrou: 'Quebrou de tanto usar.',
  apagou: 'A tocha acabou.',
  acordou: 'Barulho lá fora! Eles chegaram perto do fogo.',
  passouForca: 'O efeito do tônico passou.',
  escuro: 'No escuro eles te caçam. Ache luz!',
  entrouCaverna: 'Aqui é sempre escuro. Leve luz e uma picareta para cavar.',
  despencou: 'O chão cedeu e você caiu para o andar de baixo.',
  selada: 'O tesouro está selado. Vença o guardião desta caverna primeiro.',
  fadaChamou: 'Uma fadinha quer te mostrar alguma coisa. Vá atrás dela!',
  fadaCurou: 'A fadinha cuidou das suas feridas.',
  fadaDeu: 'A fadinha deixou um presente.',
  fadaRiu: 'A fadinha te enganou: é uma emboscada!',
  exausto: 'Sem estamina para correr. Ande um pouco que ela volta.',
  consertou: 'O golem está mais inteiro.',
  tregua: 'Você bateu num duende na casa dele. A trégua acabou: aqui eles voltam a meter a mão na sua bolsa. Pague numa banca para fazer as pazes.',
  pazes: 'Pazes feitas. Os duendes guardam as mãos no bolso.',
  golemBravo: 'Você atacou a vila! Agora ela te persegue. Saia daqui.',
  fechouPortas: 'A vila fechou as portas para você. Pague o estrago a um guarda.',
  pagouVila: 'Estrago pago. A vila abriu as portas.',
  caguetou: 'Você entregou o bandido. Ele é seu inimigo para sempre.',
  curaComFome: 'Comer faz a vida voltar: encha a barra de comida.',
};
const NIVEIS = {
  2: 'Segundo nível: mais prata, redstone e cristal, algum diamante, e bichos piores.',
  3: 'Terceiro nível, o mais fundo: os melhores minérios, e até guardião solto.',
};
const CAUSAS = { comida: 'Comeu o que não devia', bandido: 'Um bandido te pegou', viajante: 'Quem você achou no caminho te venceu', vampiro: 'Um vampiro te pegou', vila: 'A vila se defendeu de você', golem: 'O golem te pegou', raio: 'Um raio te acertou', frio: 'Você congelou na nevasca', areia: 'A tempestade de areia te venceu', redemoinho: 'O redemoinho te pegou', x: 'Você caiu' };
const queQuer = (tipo) => Object.entries(PONTINHOS[tipo].quer).map(([i, n]) => contados(i, n)).join(' e ');
const RECUSAS = {
  rebanhoCheio: 'Já há animais demais por aqui. Leve os outros para mais longe.',
  maosCheias: 'Essa arma ocupa as duas mãos. Libere um espaço na bolsa para guardar o que está na outra.',
  cheio: 'Você está de barriga e vida cheias.',
  fogoOcupado: 'Este fogo já está cheio de coisa. Pegue o que ficou pronto.',
  fogoCheio: 'O fogo já está no máximo.',
  bicho: 'Tem um bicho no lugar da obra.',
  gente: 'Tem gente no lugar da obra.',
  comFio: 'Esta porta obedece ao fio: use a alavanca.',
  dormindo: 'Tem gente dormindo aí.',
  semConserto: `Para consertar o golem: ${Object.entries(GOLEM.conserto.custo).map(([i, n]) => `${n} ${ITENS[i].nome.toLowerCase()}`).join(' e ')}.`,
  comPontinhos: 'Tem Pontinho morando aí. Mude o cestinho de lugar, no modo construção, em vez de desmontar.',
  semCestinho: 'Ele quer vir, mas não tem onde morar. Construa um cestinho: 4 toras e 2 tecidos, na bancada.',
  pontinhosDemais: `Este mundo já tem ${PONTINHO.porMundo} Pontinhos.`,
  faltaPresente: 'Ele olha para as suas mãos: ainda falta o presente.',
  descosturado: 'Ele está descosturado. Costure antes, no cestinho.',
  ordemPeca: 'Isto não serve para o trabalho dele.',
  ordemLonge: `Longe demais: até ${PONTINHO.alcance} blocos entre um e outro.`,
  ordemCesto: 'Longe demais do cestinho dele, ou em outro andar.',
  ordemRepetida: 'Já há um Dedal cuidando desta máquina, e dois não somam.',
  faltaMaterial: 'Falta material.',
  semOficina: 'Antes, faça a oficina que esta construção pede.',
  faltaLa: `Costurar de novo custa ${PONTINHO.refaz.la} lãs.`,
  cestoCheio: 'O cestinho já tem comida que chega.',
  cestoComida: 'Você não tem essa comida na bolsa.',
  daVila: 'Isto é da vila. Deixe no lugar.',
  vilaFechada: 'A vila está fechada para você. Pague o estrago a um guarda.',
  genteEmCima: 'Tem gente lá em cima, e só há esta escada.',
  escadaSemSubida: 'Daqui a escada não sobe: a casa vai só até o 1º andar.',
  descidaFixa: 'A descida não muda de lugar. Desmonte e abra outra.',
  saidaFica: 'Esta é a saída daqui: ela fica.',
  semFundo: 'Não há onde abrir embaixo daqui. Tente uns passos para o lado.',
  naoManda: 'Só quem fundou a cidade tira o Carretel daqui.',
  semCama: 'Falta uma cama livre entre paredes fechadas.',
  semFerramenta: 'Falta a ferramenta: deixe uma num armazém ou leve na bolsa.',
  medroso: 'Ele é medroso: de soldado, não vai.',
  semQuartel: 'Já há soldados demais para esta cidade. Um quartel dá lugar a mais quatro: um armazém de quartel perto de uma casa com duas camas.',
  contratado: 'Ele só veio para lutar, por uns dias.',
  contratadosDemais: 'A cidade já tem dois contratados.',
  longeDaCidade: 'Você está longe demais da cidade.',
  semPagamento: 'Falta com que pagar.',
  semTributo: 'Já não há o que o chefe pediu.',
  semCurativo: 'Falta um curativo ou um kit médico na bolsa.',
  encomendasDemais: 'O artesão já tem encomenda que chega. Busque uma antes.',
  semOficinaDele: 'Falta a oficina desta peça na cidade: bancada para costurar, bigorna para forjar.',
  foraDaCidade: 'Este baú está fora da área da cidade.',
  bausDemais: `A cidade já tem ${CIDADE_SUA.max.bausDaVila} baús da vila. Deixe outro privado antes, ou construa um armazém.`,
  listaCheia: 'A lista do artesão está cheia.',
  naoEscolhe: 'Só quem fundou a cidade ou criou o mundo escolhe o prefeito.',
  poucaGente: `Prefeito, só com ${PREFEITO.moradores} moradores na cidade.`,
  poucaConfianca: `Para ser prefeito, ele precisa de ${PREFEITO.conf} de confiança em você. A ficha dele diz quanto falta.`,
  festaCedo: 'Faz pouco tempo que teve festa.',
  festaSemComida: 'Falta comida para uma festa: são duas por morador, no armazém de comida.',
  quadroSemCidade: 'Este quadro só serve dentro da sua cidade: finque um Carretel-mestre por perto.',
  missoesDemais: 'Já há missões demais em andamento. Termine ou largue uma.',
  jaTemAliado: 'Sua turma está cheia. Dispense alguém antes de escoltar outra pessoa.',
  soMalvisto: 'Só falam disso com gente de fama ruim.',
  faltaTrazer: 'Falta trazer o que se pede.',
  faltaFazer: 'Ainda falta cumprir esta missão.',
  outroQuadro: 'Esta se entrega no quadro de outra vila. Veja no mapa.',
  noSeuQuadro: 'Quem pediu isto mora na sua cidade: entregue no quadro de lá.',
  faltaFio: 'Falta fio para pagar.',
  semHospedagem: 'Com a sua fama, a taverna não dá cama a você.',
  sustenta: 'Este chão segura uma construção em cima da água. Tire ela antes.',
};
const MEUS = new Set(['morreu', 'pegou', 'vestiu', 'comeu', 'fabricou', 'escuro', 'dormiu', 'acordou', 'apagou', 'carregou', 'entrouCaverna', 'saiuCaverna', 'despencou', 'selada', 'exausto', 'apanhou', 'ganhouForca', 'passouForca', 'bolinha', 'podeSubir', 'recebeuFio', 'evoluiu', 'golemBravo', 'tregua', 'pazes', 'trocouEspecial', 'sequencia', 'abriuEspaco']);
// som que só a própria pessoa ouve (a música de morte é uma delas)
export const ouve = (e, eu) => !MEUS.has(e.t) || e.j === eu;
const SOM_MAGIA = { agulha: 'magiaAgulha', novelo: 'magiaNovelo', remendo: 'magiaRemendo', brasa: 'magiaBrasa', geada: 'magiaGeada' };
const SOM_RAIO = { concentrado: 'raioConcentrado', espalhado: 'raioEspalhado', forte: 'raioForte' };
const somDaMagia = (e) => (e.m === 'raio' ? SOM_RAIO[e.tipo] ?? SOM_RAIO.concentrado : SOM_MAGIA[e.m]);
const GOLPES = [
  [0.2, 0.1, 40],
  [0.25, 0.15, 50],
  [0.55, 0.45, 100],
  [0.85, 0.85, 180],
  [0.6, 0.6, 120],
]; // passo 1, 2, 3 do combo, o pesado e o do dash
// O registro do som e da vibração de cada acontecimento. Sem `som`, toca o de mesmo nome do evento; `vibra` recebe se é meu e a
// distância, e devolve [fraco, forte, ms] ou nada.
export const REGISTRO = {
  ...SONS_DE_VIAJANTE,
  ...SONS_DE_VAMPIRO,
  ...SONS_DE_ATITUDE,
  golpe: { som: (e) => (e.n === 5 ? 'golpeDash' : e.n === 4 ? 'pesado' : e.n === 3 ? 'golpe3' : 'golpe'), vibra: (e, meu) => meu && GOLPES[e.n - 1] },
  acertou: {
    som: (e) => (e.forte ? 'acertouForte' : 'acertou'),
    vibra: (e, meu, junto) => (e.j === undefined || meu) && junto < 4 && (e.forte ? [0.7, 0.65, 130] : [0.45, 0.25, 70]),
  },
  apanhou: { vibra: (e, meu) => meu && [0.2, 0.1, 40] },
  tocou: { vibra: (e, meu) => meu && [0.4, 0.3, 200] },
  racha: { vibra: (e, meu, junto) => junto < 6 && [0.5, 0.8, 200] },
  estourou: { som: (e) => (e.m === 'brasa' ? 'estouroBrasa' : 'estourou'), vibra: (e, meu, junto) => junto < 5 && [0.3, 0.5, 130] },
  congelou: { vibra: (e, meu) => meu && [0.3, 0.5, 120] },
  estilhacou: { vibra: (e, meu, junto) => junto < 6 && [0.8, 0.8, 170] },
  esquivou: { vibra: (e, meu) => meu && [0.3, 0.6, 150] },
  // só a conta cheia do bastão tem som
  sequencia: { som: (e) => (e.cheia ? 'encheuSequencia' : 'sequencia') },
  caiuEstrela: { vibra: (e, meu, junto) => junto < 6 && [0.4, 0.7, 160] },
  enlacou: { vibra: (e, meu) => meu && [0.5, 0.4, 120] },
  guardou: { vibra: (e, meu) => meu && [0.2, 0.15, 60] },
  aparou: { vibra: (e, meu) => meu && [0.7, 0.9, 150] },
  revidou: { vibra: (e, meu) => meu && [0.8, 0.8, 160] },
  rolou: { vibra: (e, meu) => meu && [0.6, 0.35, 90] },
  exausto: { vibra: (e, meu) => meu && [0.2, 0.3, 160] },
  podeSubir: { vibra: (e, meu) => meu && [0.3, 0.45, 180] },
  evoluiu: { vibra: (e, meu) => meu && [0.35, 0.55, 220] },
  carregou: { vibra: (e, meu) => meu && [0.4, 0.15, 70] },
  magia: { som: somDaMagia, vibra: (e, meu) => meu && (e.tipo === 'forte' ? [0.8, 0.9, 220] : [0.4, 0.3, 110]) },
  curou: { vibra: (e, meu) => meu && [0.15, 0.3, 140] },
  avisa: { vibra: (e, meu, junto) => junto < 5 && [0.3, 0, 60] },
  interrompido: { vibra: (e, meu, junto) => junto < 5 && [0.4, 0.65, 120] },
  ferido: {
    vibra: (e, meu) => meu && e.causa !== 'acido' && [0.5, 0.8, 180],
  },
  cortou: { som: (e) => (e.mina ? 'minerou' : 'cortou') },
  arrancou: { som: (e) => (e.muda ? 'plantou' : 'arrancou'), vibra: (e, meu) => meu && !e.muda && [0.2, 0.4, 160] },
  tombou: { som: (e) => (e.mina ? 'rachou' : 'tombou'), vibra: (e, meu, junto) => junto < 6 && [0.2, 0.5, 220] },
  entrouCaverna: { vibra: (e, meu) => meu && [0.2, 0.4, 160] },
  saiuCaverna: { vibra: (e, meu) => meu && [0.2, 0.2, 120] },
  despencou: { vibra: (e, meu) => meu && [0.7, 0.9, 260] },
  selo: { vibra: (e, meu, junto) => junto < 40 && [0.8, 0.9, 500] },
  mudou: { vibra: (e, meu) => meu && [0.2, 0.3, 80] },
  encara: { vibra: (e, meu, junto) => junto < 9 && [0.2, 0.1, 220] },
  raioVem: { vibra: (e, meu, junto) => junto < e.r + 3 && [0.2 + 0.3 * (e.f ?? 0.5), 0.1, 120] },
  raio: { vibra: (e, meu, junto) => junto < 12 && [0.3 + 0.7 * (e.f ?? 0.5), 0.4 + 0.6 * (e.f ?? 0.5), 200 + 300 * (e.f ?? 0.5)] },
  golemCaiu: { vibra: (e, meu, junto) => junto < 12 && [0.6, 0.9, 320] },
  pancada: { vibra: (e, meu, junto) => junto < 8 && [0.6, 1, 350] },
};
const ALCANCE_DO_SINO = 60; // longe disto ele ainda se ouve, baixinho
let avisouBolinha = false; // a primeira bolinha de quem ainda está no nível 1
const quanto = (e) => `${nomeCom(e.i, e.n)}${e.n > 1 ? ` (${e.n})` : ''}`;
let avisouDuende = false; // na primeira vez que um ronda, o jogo explica
// a conversa dos moradores: quem puxa assunto e a resposta
function falaDeDuende({ k, n, r, f }) {
  const c = ALDEIA.prosa;
  if (!k) return c.falas[n][r ? 1 : 0];
  return r ? c.fecho[f] : `${c.trocas[n][0]} por ${c.trocas[n][1]}?`;
}
function aoDuende(e, meu, junto, painel) {
  if (e.t === 'prosa' && junto < 12) painel.baloes.dizer(e.b, falaDeDuende(e));
  if (e.t === 'espreitou') {
    painel.baloes.dizer(e.b, MONSTRINHOS.duende.espreita.falas[e.n]);
    if (!meu || avisouDuende) return;
    avisouDuende = true;
    painel.aviso('Duende rondando quer roubar sua bolsa. Bata nele ou saia de perto!', 'forte', 'duende');
  }
  // de longe só interessa a quem foi roubado
  if (e.t === 'devolveu' && (meu || junto < 14)) painel.aviso(`${meu ? 'O duende devolveu' : 'O duende largou'}: ${quanto(e)}.`, 'boa', 'duende');
  // o fio que entra tem o aviso dele (`recebeuFio`)
  if (e.t === 'negociou' && meu && e.i) {
    if (e.roubo) painel.aviso(`Voltou para você: ${quanto(e)}.`, 'boa', 'duende');
    painel.ganhou(e.i, e.n);
  }
  if (e.t === 'largouAlheio' && junto < 14) painel.aviso(`Veio junto: ${quanto(e)}. ${MONSTRINHOS.duende.alheio.donos[e.d]}`);
}
// o que tira a calma de quem joga: apanhar, bater, ser encarado ou ter um duende rondando a bolsa
function briga(e, id, meu, junto) {
  if (['ferido', 'acertou', 'espreitou', 'roubou'].includes(e.t)) return meu;
  if (!['encara', 'prepara', 'avisa'].includes(e.t)) return false;
  return e.alvo === undefined ? junto < 9 : e.alvo === id;
}
let avisouMedo = false; // a primeira vez que um deles cria coragem, o jogo explica
export function aoEvento(e) {
  const { cena, painel } = app;
  const { corpo } = estado;
  const eu = estado.partida?.eu;
  if (!eu) return;
  if (e.t === 'fase') {
    som.tocar(e.fase);
    if (e.fase === 'noite') app.controles.vibrar(0.3, 0.6, 900);
    painel.aviso(
      e.fase === 'entardecer'
        ? 'Está escurecendo. Prepare o fogo.'
        : e.fase === 'noite'
          ? 'O mundo virou do avesso.'
          : `Amanheceu. Dia ${e.dia}.`,
      ['entardecer', 'noite'].includes(e.fase) ? 'forte' : 'boa',
    );
    // quem ainda não entrou em nenhuma caverna ganha uma pista a cada manhã
    const toca = e.fase === 'dia' && app.trilha?.falta('caverna') && pistaDeCaverna(estado.partida.terreno, corpo);
    if (toca) painel.aviso(`Morcegos voltam para uma caverna ${toca.lado}, ${toca.longe}.`, '', 'caverna');
    return;
  }
  cena.evento(e);
  aoViajante(e, eu, painel);
  aoMorador(e, eu, painel);
  aoAtitude(e, eu, painel);
  aoMissao(e, eu, painel);
  aoBase(e, corpo, estado.partida, painel);
  const junto = Math.hypot(e.x - corpo.x, e.z - corpo.z);
  const meu = e.j === eu.id;
  aoVampiro(e, eu, junto, painel);
  if (briga(e, eu.id, meu, junto)) painel.hud.agitar();
  if (e.t === 'abateu') painel.conto(painel.diario.abateu(e, corpo));
  if (meu && (e.t === 'golpe' || e.t === 'rolou')) impulsionar(e);
  // o pé que freia o dash
  if (e.t === 'rolou') cena.depois(POUSO, () => {
    const c = cena.corpos.get(e.j) ?? e;
    som.tocar('pouso', Math.max(0, 1 - junto / 22), { t: 'pouso', j: e.j, x: c.x, z: c.z });
    if (meu) app.controles.vibrar(0.15, 0.45, 60);
  });
  if (e.t === 'raio') som.trovao(Math.max(0.2, 1 - junto / 60), e.f, e.r);
  const registro = REGISTRO[e.t];
  const vibra = registro?.vibra?.(e, meu, junto);
  if (vibra) app.controles.vibrar(...vibra);
  if (e.t === 'acido' || (e.t === 'ferido' && e.causa === 'acido' && Math.random() > 0.15)) return;
  // o que sai de um recipiente tem um aviso só (em 'abriu'), sem um som por item
  if (e.saque) return;
  if (e.t === 'encara' && junto < 14 && !avisouMedo) {
    avisouMedo = true;
    painel.aviso('Eles têm medo da luz, mas podem criar coragem. Prepare-se!');
  }
  if (ouve(e, eu.id)) som.tocar(registro?.som?.(e) ?? e.t, e.t === 'sino' ? Math.max(0.25, 1 - junto / ALCANCE_DO_SINO) : Object.hasOwn(DA_BASE, e.t) ? Math.max(0.4, 1 - junto / 22) : Math.max(0, 1 - junto / 22), e);
  if (e.t === 'sino') {
    painel.mapa.marcadores.tocou(e.x, e.z);
    painel.aviso(junto < 15 ? 'O sino tocou.' : `O sino tocou a ${Math.round(junto)} blocos: olhe no mapa.`, 'forte', 'sino');
  }
  if (e.t === 'queimouNo' && junto < 20) painel.aviso('Um Nó do Avesso queimou: o fio da saída volta para a entrada dele. Toque nele para rearmar.', 'forte', 'no');
  if (e.t === 'selo' && junto < 40) painel.aviso('O guardião caiu. Esta caverna agora é de vocês: dá para minerar tudo!', 'boa');
  if (e.t === 'golemAcordou' && junto < 20) painel.aviso('O golem acordou e vai guardar este lugar.', 'boa');
  if (e.t === 'golemCaiu' && junto < 40) painel.aviso(e.vila ? 'O golem da vila caiu! O povo leva dois dias para refazer.' : 'O golem da base caiu e se desfez.', 'forte');
  aoDuende(e, meu, junto, painel);
  if (!meu) return;
  painel.licoes.viu(e);
  if (e.t === 'esquivou') painel.golpes.revide(e.s);
  if (e.t === 'revidou') painel.golpes.revide(0);
  if (['entrouCaverna', 'saiuCaverna'].includes(e.t)) escurecer();
  if (e.t === 'ferido' && e.causa !== 'acido') clarear();
  // cama pronta ainda não é cama marcada
  if (e.t === 'construiu' && PECAS[e.tipo].camas && !eu.cama) painel.aviso('Cama pronta! Durma nela uma noite para renascer aqui. Até lá, quem morre volta ao começo do mundo.', 'forte', 'cama');
  if (e.t === 'renasceu' && !eu.cama) painel.aviso('Você voltou ao começo do mundo. Durma numa cama para renascer nela.', 'forte', 'cama');
  if (e.t === 'abriuEspaco') painel.aviso('Os bichos recuam por uns segundos. Pegue a sua trouxa e saia, sem bater em ninguém!', 'forte', 'trouxa');
  // plaquinha pronta já pede o texto
  if (e.t === 'construiu' && e.tipo === 'placa') {
    const p = estado.partida.terreno.celas.get(`${Math.floor(e.x)},${Math.floor(e.z)}`);
    if (p?.tipo === 'placa') painel.abrirJanela(p);
  }
  if (e.t === 'recusou') {
    som.tocar('nega');
    painel.aviso(RECUSAS[e.motivo]);
  }
  if (e.t === 'ajustou') painel.aviso(`${PECAS[e.tipo].nome}: ${PECAS[e.tipo].modos[e.k]}.`, '', 'ajustou');
  if (e.t === 'pontinhoSurgiu' && e.para === eu.id) painel.aviso(`Um Pontinho solto! ${PONTINHOS[e.tipo].nome} quer ${queQuer(e.tipo)}.`, 'boa', 'pontinho');
  if (e.t === 'conquistou' && e.j === eu.id) painel.aviso(`${e.nome} foi morar no seu cestinho. Dê uma ordem a ele por lá.`, 'boa', 'pontinho');
  if (e.t === 'ordenou' && e.j === eu.id) painel.aviso(`${e.nome} entendeu!`, 'boa', 'pontinho');
  if (e.t === 'costurou' && e.j === eu.id) painel.aviso(`${e.nome} está inteiro de novo.`, 'boa', 'pontinho');
  if (e.t === 'descosturou') painel.aviso(`O Avesso descosturou ${e.nome}! A carga ficou no chão, e ele voltou ao cestinho.`, 'forte', 'pontinho');
  if (e.t === 'rearmou') painel.aviso('O nó voltou a funcionar.', 'boa', 'no');
  if (e.t === 'evoluiuPeca') painel.aviso(`Evoluiu: ${PECAS[e.tipo].nome.toLowerCase()}.`, 'boa');
  if (e.t === 'escolheuReceita') painel.aviso(`A costuradeira vai fazer ${ITENS[e.i].nome.toLowerCase()}.`, 'boa');
  if (e.t === 'ponta') painel.aviso(`${ITENS[e.i].nome} ganhou ponta de diamante: aguenta metade a mais.`, 'boa');
  if (e.t === 'imbuiu') painel.aviso(`${ITENS[e.i].nome} agora tem ${ENCANTOS[e.e].nome}.`, 'boa');
  if (e.t === 'subiuArma') painel.aviso(`${ITENS[e.i].nome} subiu para o nível ${e.n}.`, 'boa');
  const dois = [HABILIDADES, SEGUNDAS].map((l) => l[ITENS[e.i]?.mao?.estilo]);
  if (e.t === 'subiuArma' && e.n === NIVEL_DO_SEGUNDO && dois[1]) painel.aviso(`Abriu outro especial: ${dois[1].nome}.`, 'boa');
  if (e.t === 'trocouEspecial') painel.aviso(`Especial: ${dois[e.q - 1].nome}.`, '', 'especial');
  if (e.t === 'ganhouAtributo') painel.aviso(`${ITENS[e.i].nome} ganhou: ${ATRIBUTOS[e.a].nome}.`, 'boa');
  if (e.t === 'consertouArma') painel.aviso(`${ITENS[e.i].nome}: como nova.`, 'boa');
  if (e.t === 'armaGasta') painel.aviso(`Sua arma gastou (${ITENS[e.i].nome}): bate fraco até o conserto na bancada de imbuir.`, 'forte');
  if (e.t === 'forjou') painel.aviso(e.nova ? `O ferreiro entregou: ${ITENS[e.i].nome}.` : `${ITENS[e.i].nome}: como nova.`, 'boa');
  if (e.t === 'hospedou') painel.aviso('Cama paga até amanhecer.', 'boa');
  if (e.t === 'ganhouForca') painel.aviso(`Você bate mais forte por ${e.s} segundos.`, 'boa');
  if (e.t === 'bolinha' && !avisouBolinha) {
    avisouBolinha = true;
    if (nivelDaPessoa(eu) === 1) painel.aviso('Bolinhas de fio! Com ele você sobe de nível e paga nas trocas.');
  }
  if (e.t === 'podeSubir') painel.aviso(`Você já tem fio para o nível ${e.n}.`, 'boa', 'nivel');
  if (e.t === 'recebeuFio') painel.ganhou('fio', e.n);
  if (e.t === 'evoluiu') painel.aviso(`Nível ${e.n}! ${EVOLUCOES[e.e].nome} melhorou.`, 'boa', 'nivel');
  if (e.t === 'curou') painel.aviso('O remendo pegou.');
  if (TEXTOS[e.t]) {
    painel.aviso(e.t === 'entrouCaverna' && NIVEIS[e.n] ? NIVEIS[e.n] : e.t === 'picaretaFraca' && e.duro ? 'Diamante só sai com picareta de ferro ou de diamante.' : e.t === 'cheia' && e.i ? `Bolsa cheia: ${ITENS[e.i].nome} ficou no chão, no seu pé.` : TEXTOS[e.t]);
    if (e.t === 'cheia' || e.t.startsWith('sem')) som.tocar('nega');
  }
  if (e.t === 'roubou') painel.aviso(`O duende levou ${ITENS[e.i].nome}${e.n > 1 ? ` (${e.n})` : ''}! Derrube ele para pegar de volta.`, 'forte', 'duende');
  if (e.t === 'comeu') painel.comeu(e);
  if (e.t === 'pegou') painel.ganhou(e.i, e.n);
  if (e.t === 'trouxa' && e.ficou && e.j === eu.id) painel.aviso(fraseDoQueFicou(e.ficou), 'forte', 'trouxa');
  if (e.t === 'abriu') painel.achado(e.tipo, e.itens ?? [], e.caiu);
  if (e.t === 'morreu') {
    painel.causa = CAUSAS[e.causa] ?? 'Um bicho te pegou';
    painel.caiu = { fio: e.fio, sumiu: e.sumiu };
  }
  if (e.t === 'naoDorme') {
    som.tocar('nega');
    painel.aviso(
      {
        dia: 'Só dá para dormir de noite.',
        semLuz: 'Precisa de luz forte na cama: acenda uma fogueira perto.',
        semTeto: 'A cama precisa de uma casa: feche as paredes em volta dela, ou ponha um telhado em cima.',
        cheia: 'Não tem lugar aí.',
        barulho: 'Com eles rondando ninguém dorme. Espere irem embora.',
        semQuarto: 'Esta cama é paga. Acerte com o taverneiro, no balcão.',
        vilaFechada: 'A vila não te dá cama enquanto você dever a ela.',
      }[e.motivo],
    );
  }
  if (e.t === 'dormiu') painel.aviso('Você vai renascer aqui.');
}
