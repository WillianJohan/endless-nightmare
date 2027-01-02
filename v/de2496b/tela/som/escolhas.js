// Do que o jogo pede (nome do som ou do evento) para os nomes do manifesto. Sem navegador nem áudio: o teste roda no node.
import { TRAJES } from '../../nucleo/dados/itens/trajes.js';
import { ITENS } from '../../nucleo/dados/itens.js';
import { BICHOS, manso } from '../../nucleo/dados/bichos.js';
import { COISAS } from '../../nucleo/dados/biomas.js';

export const CHAO_DO_BIOMA = {
  floresta: 'folhas', campina: 'capim', pinheiral: 'terra', brejo: 'lama', outonal: 'folhas', rochedo: 'pedra', nevado: 'neve',
  cogumelal: 'terra', cinzas: 'areia', costa: 'areia', alto: 'madeira',
};
const DE_TABUA = new Set(['pier', 'barcoVirado', 'tronco', 'pilhaToras', 'madeiraBoia']);
export function chao(terreno, x, z) {
  if (!terreno) return 'terra';
  const bx = Math.floor(x);
  const bz = Math.floor(z);
  if (terreno.celas.get(`${bx},${bz}`)?.tipo?.startsWith('tapete') || DE_TABUA.has(terreno.coisaEm(bx, bz)?.tipo)) return 'madeira';
  if (terreno.trilha(x, z) > 0.5) return 'terra';
  const [bioma] = Object.entries(terreno.mistura(x, z)).reduce((a, b) => (b[1] > a[1] ? b : a));
  if (terreno.margem(x, z) < 0.004) return bioma === 'costa' ? 'areia' : 'lama';
  return CHAO_DO_BIOMA[bioma] ?? 'terra';
}

// o que se cata, pela matéria
export const MATERIA = {
  madeira: 'graveto tora resina madeira semente osso casco chifre flecha',
  planta: 'capim fruta cogumelo abobora trigo esporoAzul frutaAssada cogumeloAssado',
  pedra: 'pedra silex argila carvao concha minerioFerro minerioPrata redstone',
  pano: 'couro corda tecido pena peleGrossa',
  metal: 'ferro prata sucata enlatado navalha',
  mole: 'carne carneAssada peixe peixeAssado tentaculo tentaculoAssado glandula coracao mel vagalume',
  cristal: 'cristal diamante',
};
const materiaDe = new Map(Object.entries(MATERIA).flatMap(([m, l]) => l.split(' ').map((i) => [i, m])));
export const materia = (i) => materiaDe.get(i) ?? (ITENS[i]?.mao ? 'madeira' : ITENS[i]?.come ? 'mole' : 'pano');
const COSTURA = new Set('rede mantoPenas tecido corda couraca colete armadura mochila mochilaGrande gorro capuzPele capaPele botas curativo kitMedico nadadeiras casacoLa'.split(' ').concat(Object.keys(TRAJES).filter((i) => TRAJES[i].banca !== 'bigorna')));
const COMIDA_MOLE = new Set(['mel', 'ensopado', 'sopaCogumelo', 'doceMel', 'tortaAbobora', 'fruta', 'leite', 'ovo', 'ovoFrito', 'queijo', 'bolo']);
const ACERTO = { foice: 'corte', espada: 'corte', adaga: 'corte', lanca: 'fura', arco: 'fura', varinha: 'fura' };
// o som do golpe no ar, de quem não tem um só seu
const GOLPE_DE = { foice: 'machado', bastao: 'lanca', mangual: 'machado', cajado: 'machado', cetro: 'espada' };
const estiloDe = (arma) => ITENS[arma]?.mao?.estilo;
const PEDRA = new Set(['muroPedra', 'casaPedra', 'fornalha', 'bigorna', 'caldeirao', 'posteCristal', 'golem', 'torreAgulhas']);
const FOGOS = new Set(['fogueira', 'fogueiraPedra', 'fogueiraGigante', 'tochaPosta', 'tochaResistentePosta']);

// eventos de bicho e a ação da voz dele
export const ACOES = {
  prepara: 'prepara', mordeu: 'ataque', cuspiu: 'cuspiu', investiu: 'investiu', uivou: 'uivou', sumiu: 'sumiu',
  apareceu: 'apareceu', grasnou: 'grasnou', gritou: 'gritou', bicou: 'bicou', encara: 'encara', espreitou: 'percebe', pancada: 'pancada', abateu: 'morte',
};
// quem ainda não tem voz gravada fala com a do parecido
const VOZ_DE = { gaviao: 'corvo', rato: 'coelho', goblin: 'javali', duende: 'raposa', ogro: 'urso', cogumelinho: 'sapo', fada: 'corvo', fadaTorta: 'corvo',
  ovelha: 'cervo', vaca: 'bisao', porco: 'javali', galinha: 'corvo' };
const ACAO_DE = { cabra_ataque: 'investiu', aranha_ataque: 'cuspiu', gaviao_investiu: 'ataque', raposa_ataque: 'percebe', sapo_ataque: 'percebe', duende_prepara: 'percebe', ogro_pancada: 'ataque', cogumelinho_prepara: 'percebe', cogumelinho_ataque: 'percebe' };
// e o que a voz do avesso do parecido não tem
const ACAO_DO_AVESSO = { goblin_pancada: 'ataque', cogumelinho_ataque: 'cuspiu', fada_investiu: 'ataque', fada_cuspiu: 'encara', fadaTorta_investiu: 'ataque', fadaTorta_cuspiu: 'encara',
  vaca_pancada: 'investiu', galinha_investiu: 'ataque' };
export const voz = (b, acao) => {
  const lado = b.virou ? 'avesso' : 'dia';
  const outra = b.virou && b.tipo !== 'gaviao' ? ACAO_DO_AVESSO[`${b.tipo}_${acao}`] : ACAO_DE[`${b.tipo}_${acao}`];
  return `${VOZ_DE[b.tipo] ?? b.tipo}_${lado}_${outra ?? acao}`;
};

// nome pedido → nomes do manifesto, sem olhar o evento
export const FIXOS = {
  golpe: 'golpe_mao', golpe3: 'golpe_final', golpeDash: 'golpe_final', esquivou: 'interrompido', revidou: 'golpe_pesado', pesado: 'golpe_pesado', acertou: 'acerto_pancada', acertouForte: 'acerto_forte',
  cortou: 'cortou', arrancou: 'tombou', plantou: 'pegou_planta', minerou: 'minerou', tombou: 'tombou', rachou: 'rachou', surdo: 'surdo_madeira', rolou: 'dash', pouso: 'passo_terra', semEstamina: 'sem_linha', exausto: 'sem_linha',
  carregou: 'carregou', curou: 'curou', imbuiu: 'magia_remendo', subiuArma: 'forjou', ganhouAtributo: 'magia_remendo', consertouArma: 'forjou', trocouEspecial: 'ui_barra', guardou: 'empunhou', aparou: 'interrompido', escudou: 'peca_batida', choveu: 'acerto_fura', armaGasta: 'quebrou', encantou: 'acerto_forte', semLinha: 'sem_linha', semFlecha: 'sem_flecha', magiaAgulha: 'magia_agulha',
  magiaBrasa: 'acendeu', magiaGeada: 'cuspe_desfez', raioConcentrado: 'magia_agulha', raioEspalhado: 'magia_agulha', raioForte: 'acerto_forte', estouroBrasa: 'acendeu', pegouFogo: 'queima', gelou: 'passo_neve', congelou: 'armadilha_fechou', eletrizou: 'acerto_fura',
  estilhacou: 'estouro_frasco', vaporou: 'cuspe_desfez', descongelou: 'passo_neve',
  magiaNovelo: 'magia_novelo', magiaRemendo: 'magia_remendo', interrompido: 'interrompido', ferido: 'ferido', bracada: 'bracada',
  passo: 'passo_terra', abasteceu: 'abasteceu', abriu: 'abriu', apagou: 'apagou', armou: 'armadilha_fechou', assou: 'assou',
  atirou: 'atirou_arco', bateuPeca: 'peca_batida', caiu: 'peca_caiu', comeu: 'comeu', construiu: 'construiu', desfez: 'cuspe_desfez',
  desmontou: 'desmontou', desvirou: 'desvirou', dormiu: 'dormiu', acordou: 'virou', escreveu: 'ui_pagina', etiquetou: 'ui_pagina', escuro: 'no_escuro',
  estourou: 'estouro_novelo', fabricou: 'fabricou', fogoFraco: 'fogo_fraco', fogoApagou: 'fogo_fraco', invadiu: 'invadiu', baseAtacada: 'invadiu', basePerdeu: 'invadiu', noFogo: 'assou',
  pegou: 'pegou_planta', poca: 'poca', portao: 'portao', alavanca: 'armadilha_fechou', pisou: 'surdo_madeira', quebrou: 'quebrou', queima: 'queima', recuou: 'recuou',
  renasceu: 'renasceu', roubou: 'roubou', devolveu: 'pegou_pano', largouAlheio: 'ui_confirma', cacou: 'acerto_pancada', brotou: 'pegou_planta', saltou: 'dash', esporou: 'estouro_novelo', fadaChamou: 'ui_confirma', fadaCurou: 'curou', fadaDeu: 'fabricou', fadaRiu: 'roubou', trouxa: 'trouxa', vestiu: 'vestiu', virou: 'virou', curaComFome: 'barriga',
  nega: 'ui_nega', toque: 'ui_toque', entardecer: 'entardecer', noite: 'anoiteceu', dia: 'amanheceu', morreu: 'musica_morte',
  // a interface, que o próprio som escuta
  pagina: 'ui_pagina', barra: 'ui_barra', volta: 'ui_volta', confirma: 'ui_confirma', foco: 'ui_foco',
  // andares e cavernas
  despencou: 'peca_caiu',
  entrouCaverna: 'entrou_caverna', saiuCaverna: 'saiu_caverna', selada: 'ui_nega', selo: 'selo', cavou: 'cavou',
  // obra e gente
  tocou: 'uivo_longe', apanhou: 'empunhou', enredou: 'armadilha_fechou', escapouRede: 'desmontou', ganhouForca: 'curou', passouForca: 'barriga',
  embalou: 'pegou_pano', caiuEstrela: 'estouro_novelo', enlacou: 'armadilha_fechou', marcou: 'interrompido', abencoou: 'curou', encheuSequencia: 'carregou',
  racha: 'rachou', brilhou: 'abasteceu',
  mudou: 'mudou', falou: 'falou', ameacou: 'falou', caiuViajante: 'trouxa', brandiu: 'golpe_mao', partiu: 'ui_toque',
  trocou: 'pegou_pano', presenteou: 'comeu', aliou: 'construiu', amigou: 'ui_confirma', reconheceu: 'falou', magoou: 'falou', catou: 'pegou_planta',
  golemBateu: 'golpe_pesado', golemAcordou: 'construiu_pedra', golemCaiu: 'rachou', golemBravo: 'ui_nega', consertou: 'construiu_pedra',
  prosa: 'falou', tregua: 'ui_nega', pazes: 'ui_confirma', negociou: 'pegou_pano',
  chamouGente: 'falou', armouCilada: 'armadilha_fechou', pagouCilada: 'pegou_pano', blefou: 'falou', desdenhou: 'falou', estourouFeitico: 'magia_novelo',
  vampiroRevelou: 'virou', vampiroGarra: 'golpe_adaga', vampiroPulou: 'dash', vampiroMordeu: 'acerto_forte', vampiroCansou: 'interrompido', vampiroQueimou: 'queima',
  vampiroCaiu: 'desvirou', vampiroDesistiu: 'falou', virouNevoa: 'recuou', despediu: 'falou', recusouComida: 'falou', pertoDaLuz: 'falou',
  disse: 'falou', fechouPortas: 'portao', forjou: 'forjou', hospedou: 'ui_confirma', pagouVila: 'pegou_pano', caguetou: 'ui_confirma',
  fundou: 'construiu_pedra', batizou: 'ui_confirma', carretelCaiu: 'rachou', cidadeAcabou: 'ui_nega', pediuMorada: 'ui_confirma', foiMorar: 'ui_confirma', naoDeu: 'falou',
  vaiEmbora: 'trouxa', foiEmbora: 'trouxa', esperaMais: 'ui_confirma', moradorDisse: 'falou', prefeito: 'ui_confirma', festa: 'curou', gratidao: 'ui_confirma',
  // o ataque à cidade
  bandoAvisou: 'ui_pagina', alarme: 'forjou', bandoCobrou: 'armadilha_fechou', bandoPagou: 'pegou_pano', bandoBlefe: 'falou', bandoBriga: 'invadiu', bandoFugiu: 'recuou', bandoPegou: 'roubou', bandoLevou: 'roubou', bandoFoi: 'amanheceu', furtaram: 'roubou',
  bandoApagou: 'apagou', guardaDaLiga: 'ui_confirma',
  // o quadro de avisos
  missao: 'ui_pagina', trocouNoQuadro: 'pegou_pano', chegouEscolta: 'ui_confirma', vigiliaContou: 'falou',
  asArmas: 'forjou', moradorCaiu: 'trouxa', moradorLevantou: 'curou', moradorMorreu: 'rachou', contratou: 'ui_confirma', contratoAcabou: 'ui_toque',
  encomendou: 'ui_confirma', encomendaPronta: 'forjou', encomendaGuardada: 'pegou_pano', encomendaVoltou: 'ui_nega', buscou: 'pegou_pano', vestiuMorador: 'empunhou',
  alimentou: 'comeu', nasceuFilhote: 'ui_confirma',
  sino: 'forjou', ajustou: 'armadilha_fechou', rearmou: 'armadilha_fechou', queimouNo: 'queima', tochaAcabou: 'apagou',
  // as máquinas
  costurouPeca: 'costurou', torreAtirou: 'atirou_arco', escolheuReceita: 'ui_confirma', evoluiuPeca: 'forjou', ponta: 'forjou',
  // a fama e as atitudes
  atitude: 'falou', testemunhou: 'falou', avisouGuarda: 'ui_nega', calou: 'pegou_pano', desviou: 'falou',
  // os Pontinhos
  pontinhoConsertou: 'costurou',
  pontinhoSurgiu: 'ui_confirma', conquistou: 'curou', ordenou: 'ui_confirma', noCesto: 'pegou_planta', costurou: 'magia_remendo', descosturou: 'quebrou',
  // os ataques dos bichos
  disparou: 'dash', pousou: 'surdo_madeira', girou: 'golpe_machado', ladeou: 'pegou_pano',
  bolinha: 'pegou_cristal', podeSubir: 'curou', recebeuFio: 'pegou_cristal', evoluiu: 'magia_remendo',
};
// Estes tocam o arquivo de cima e, junto, a parte feita na hora em ./sintese.js: é ela que dá a voz própria do fogo, do gelo e do raio
export const COM_CAMADA = new Set(['magiaBrasa', 'magiaGeada', 'raioConcentrado', 'raioEspalhado', 'raioForte', 'estouroBrasa', 'pegouFogo', 'gelou', 'congelou', 'eletrizou', 'estilhacou', 'vaporou']);
export const GESTOS = ['dash', 'salto', 'giro', 'leque'];
// eventos que não têm som próprio: quem avisa é outro (a voz do bicho, o "não" da interface, o trovão do raio)
export const CALADOS = new Set(['avisa', 'sangrou', 'sequencia', 'chamuscou', 'geou', 'relampejou', 'cheia', 'recusou', 'naoDorme', 'semPicareta', 'picaretaFraca', 'raio', 'raioVem', 'entocou', 'escapou', 'mergulhou', 'comeuPresa', 'cansou', 'rompeu', 'trabalhou', 'pontinhoPegou', 'pontinhoPos', 'pontinhoSumiu', 'fama', 'abriuEspaco', 'armazemPronto']);

// o que se baixa antes da hora, para a primeira vez não sair sintetizada: as passagens do dia e, com a arma na mão, os
// golpes e acertos dela
export const ANTES = ['entardecer', 'anoiteceu', 'amanheceu', 'invadiu', 'queima'];
export function daArma(arma) {
  const mundo = { armas: new Map([[0, arma]]) };
  const de = (nome) => escolher(nome, { t: nome, j: 0, arma }, mundo);
  return [...new Set(['golpe', 'golpe3', 'golpeDash', 'pesado', 'acertou', 'acertouForte'].flatMap(de))];
}

// as vozes de luta de um bicho como ele está agora (virado ou não)
export const VOZES_DE_LUTA = ['prepara', 'ataque', 'ferido', 'morte', 'encara', 'cuspiu', 'investiu', 'pancada'];
export const vozesDeLuta = (b) => manso(b) ? [] : VOZES_DE_LUTA.map((acao) => voz(b, acao));
// bicho novo, ou que virou (ou desvirou) desde a última olhada: as vozes são outras
export const outrasVozes = (visto, b) => !visto || visto.virou !== !!b.virou;

// o que liga a luta: ferimento por bicho ou bandido, golpe meu acertado (menos caça), e quem encara ou prepara contra mim.
// `alvo` vem no evento (null: é contra uma parede); de um anfitrião antigo não vem, e aí vale `mira()`
export function ligaLuta(e, eu, { mira, caca }) {
  if (e.t === 'ferido') return e.j === eu && ['bicho', 'bandido', 'viajante', 'vila', 'vampiro'].includes(e.causa);
  if (e.t === 'acertou') return e.j === eu && !caca(e);
  if (e.t === 'encara' || e.t === 'prepara' || (e.t === 'avisa' && e.v !== undefined)) return e.alvo !== undefined ? e.alvo === eu : mira(e);
  return false;
}

// a arma de quem fez o evento: a da esquerda, se ele veio dela
const armaDe = (e, mundo) => mundo.armas?.get(e.esq ? `${e.j}|esq` : e.j);
// `mundo`: { bicho(id), terreno, armas (última arma de cada pessoa) }
export function escolher(nome, e, mundo = {}) {
  // cada gesto de ataque de bicho tem o seu som, junto da voz dele
  if (nome === 'avisa' && GESTOS.includes(e?.g)) return [`aviso_${e.g}`];
  if (CALADOS.has(nome)) return [];
  const bicho = e?.b !== undefined ? mundo.bicho?.(e.b) : null;
  if (nome in ACOES) {
    // quem foi abatido já saiu da lista: o próprio evento diz o que ele era
    const b = e?.tipo && nome === 'abateu' ? e : bicho;
    return b ? [voz(b, ACOES[nome])] : [];
  }
  let som = FIXOS[nome];
  if (!som) return [];
  if (e) {
    if (nome === 'golpe') {
      const estilo = estiloDe(e.arma);
      if (['arco', 'bumerangue', 'varinha'].includes(estilo)) return []; // o tiro já tem som
      som = GOLPE_DE[estilo] ? `golpe_${GOLPE_DE[estilo]}` : ['adaga', 'espada', 'machado', 'lanca'].includes(estilo) ? `golpe_${estilo}` : 'golpe_mao';
    }
    // o arranque do dash por baixo do golpe da arma
    else if (nome === 'golpeDash') return ['pegou_pano', ...escolher('golpe', e, mundo), 'golpe_final'].slice(0, 2);
    else if (nome === 'acertou') som = `acerto_${ACERTO[estiloDe(armaDe(e, mundo))] ?? 'pancada'}`;
    else if (nome === 'surdo') som = COISAS[mundo.terreno?.coisaEm(Math.floor(e.x), Math.floor(e.z))?.tipo]?.corta ? 'surdo_madeira' : 'surdo_pedra';
    else if (nome === 'pouso') {
      if (mundo.terreno?.naAgua?.(e.x, e.z)) return ['bracada'];
      return [`passo_${chao(mundo.terreno, e.x, e.z)}`, 'pegou_pano'];
    } else if (nome === 'pegou') som = `pegou_${materia(e.i)}`;
    else if (nome === 'comeu') som = e.i === 'curativo' || e.i === 'kitMedico' ? 'curativo' : COMIDA_MOLE.has(e.i) ? 'comeu_mole' : 'comeu';
    else if (nome === 'fabricou') {
      const d = ITENS[e.i];
      som = d?.banca === 'bigorna' || d?.banca === 'fornalha' ? 'forjou' : d?.banca === 'caldeirao' || d?.banca === 'varal' ? 'cozinhou' : COSTURA.has(e.i) ? 'costurou' : 'fabricou';
    } else if (nome === 'abriu') {
      som = ['cofre', 'vagonete', 'caixaFerramentas'].includes(e.tipo) ? 'abriu_metal' : ['sacoRetalho', 'mochilaViajante', 'cova'].includes(e.tipo) ? 'abriu_pano' : 'abriu';
    } else if (nome === 'construiu') {
      if (FOGOS.has(e.tipo)) return ['construiu', 'acendeu'];
      som = e.tipo === 'armadilha' ? 'armou' : PEDRA.has(e.tipo) ? 'construiu_pedra' : 'construiu';
    } else if (nome === 'assou' && e.fim) som = 'cozinhou';
    else if (nome === 'atirou') som = e.m === 'varinha' ? 'magia_agulha' : e.m || ITENS[armaDe(e, mundo)]?.mao?.joga ? 'atirou_frasco' : 'atirou_arco';
    else if (nome === 'estourou') som = { poteFogo: 'acendeu', rede: 'armadilha_fechou', bombaEsporo: 'estouro_frasco', undefined: 'estouro_frasco' }[e.m] ?? som;
    else if (nome === 'ferido' && e.causa === 'acido') som = 'ferido_acido';
  }
  if (nome === 'acertou' || nome === 'acertouForte') return bicho ? [som, voz(bicho, 'ferido')] : [som];
  return [som];
}
