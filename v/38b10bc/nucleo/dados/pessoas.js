// Como cada tipo de gente se parece e se veste. O que não está na linha do tipo sai de `comum`. Cada lista é um texto com os nomes das
// peças (PARTES, em ./skins.js); repetir um nome aumenta a chance dele. Quem sorteia é ../pessoa.js.
// A silhueta é o que diz o tipo de longe: não dê a um tipo a peça que marca outro (capa de bandido, elmo de penacho, chapéu de mago, quepe).
const tudo = (l) => l.split(' ');
const de = (o) => Object.fromEntries(Object.entries(o).map(([parte, l]) => [parte, tudo(l)]));

export const PESSOAS = {
  comum: de({
    pele: 'creme laranja noite brejo ceu neve uva menta areia cacau rosa',
    roupa: 'tijolo petroleo marinho musgo mostarda ameixa coral cinza',
    botao: 'roxo ouro mar sangue folha',
    orelhas: 'coelho gato urso rato chifres sapo ovelha juba',
    olhar: 'classico trocado botoes atento costurado',
    boca: 'cosida gatinho dentinho risada',
    marca: 'nenhuma nenhuma remendo bochechas focinho sardas',
    chapeu: 'nenhum',
    detalhe: 'liso listras botoes bolso estrela',
    pescoco: 'nenhum nenhum cachecol gravata',
    cauda: 'nenhuma gato raposa pompom',
    barba: 'nenhuma nenhuma nenhuma nenhuma nenhuma bigode cavanhaque',
    cabelo: 'nenhum nenhum franja cachos coque trancas moicano',
    cabeca: 'nada',
    corpo: 'nada',
    pes: 'nada nada botas botinas',
    capa: 'nada',
    mochila: 'nada',
  }),
  // ---- quem se acha no caminho, pelos tipos de ./gente.js
  amigo: de({
    roupa: 'mostarda coral tijolo petroleo', boca: 'cosida gatinho risada', marca: 'bochechas bochechas sardas remendo focinho', pescoco: 'cachecol cachecol gravata',
    chapeu: 'palha', cabeca: 'nada nada nada chapeuCouro gorro', corpo: 'nada nada macacao colete casacoLa',
    mochila: 'mochila mochila mochilaGrande cesto trouxaVara malaCouro mochilaoSobrevivente',
  }),
  desconfiado: de({
    roupa: 'musgo cinza petroleo', olhar: 'atento trocado costurado', boca: 'cosida dentinho', marca: 'nenhuma remendo', pescoco: 'nenhum',
    cabeca: 'capuz', corpo: 'nada colete jaqueta', pes: 'botas botinas', capa: 'nada capaViagem mantoLa',
    mochila: 'mochilaCacador mochilaCacador trouxaVara cesto mochilaoSobrevivente',
  }),
  bandido: de({
    pele: 'noite cacau brejo uva laranja ceu', roupa: 'cinza ameixa marinho tijolo', olhar: 'atento trocado costurado', marca: 'nenhuma remendo',
    pescoco: 'nenhum', cabelo: 'nenhum nenhum moicano franja', cabeca: 'lenco', corpo: 'nada jaqueta jaqueta', pes: 'botas nada', capa: 'capaBandido',
    barba: 'nenhuma', mochila: 'nada nada nada mochilaCacador',
  }),
  guerreiro: de({
    roupa: 'marinho tijolo cinza petroleo', marca: 'nenhuma remendo remendo', pescoco: 'nenhum', barba: 'nenhuma nenhuma bigode cavanhaque cheia',
    cabeca: 'elmoPenacho', corpo: 'placas placas cota', pes: 'grevas botasFerro', capa: 'nada mantoLa', mochila: 'nada nada mochila mochilaCacador',
  }),
  anao: de({
    orelhas: 'urso rato ovelha sapo', cauda: 'nenhuma', botao: 'ouro ouro sangue mar folha roxo', roupa: 'tijolo mostarda musgo', pescoco: 'nenhum',
    barba: 'cheia trancada trancada', cabeca: 'elmoChifres', corpo: 'cota couraca colete', pes: 'botinas botas', mochila: 'nada mochilaRelojoeiro mochilaCacador mochila',
  }),
  mago: de({
    roupa: 'ameixa marinho', botao: 'mar mar mar roxo', barba: 'longa longa nenhuma', boca: 'cosida gatinho', detalhe: 'estrela', pescoco: 'nenhum',
    cabeca: 'chapeuMago', corpo: 'tunica', pes: 'pantufas botinas', capa: 'mantoEstrelado mantoEstrelado nada', mochila: 'nada nada malaCouro mochilaRelojoeiro',
  }),
  // sem capa e de lenço na cabeça: é o que o separa do bandido
  faquista: de({
    orelhas: 'gato rato coelho', olhar: 'costurado', boca: 'presas dentinho risada', marca: 'remendo nenhuma', roupa: 'musgo petroleo ameixa', pescoco: 'nenhum',
    cabelo: 'nenhum', cabeca: 'bandana', corpo: 'jaqueta', pes: 'botinas pantufas', cauda: 'gato raposa',
  }),
  capanga: de({
    pele: 'cacau brejo areia noite', orelhas: 'urso chifres', olhar: 'atento trocado', boca: 'presas', marca: 'remendo', roupa: 'tijolo cinza', pescoco: 'nenhum', cauda: 'nenhuma',
    barba: 'nenhuma cavanhaque cheia', cabelo: 'nenhum moicano', corpo: 'armadura armadura couraca', pes: 'botas botasFerro',
  }),
  // ---- quem mora em algum lugar
  morador: de({
    cabeca: 'nada nada nada nada nada gorro capuz', corpo: 'nada nada nada macacao macacao casacoLa avental colete', pes: 'nada nada botas pantufas botinas',
    capa: 'nada nada nada nada nada mantoLa', mochila: 'nada nada nada nada nada nada cesto trouxaVara', barba: 'nenhuma nenhuma nenhuma cheia bigode cavanhaque',
  }),
  guarda: de({
    roupa: 'marinho', marca: 'nenhuma', pescoco: 'nenhum', barba: 'nenhuma nenhuma bigode bigode', cabelo: 'nenhum',
    cabeca: 'quepe', corpo: 'uniforme', pes: 'botas grevas', capa: 'nada capaGuarda',
  }),
  // ---- quem vende, pelo ofício (./vilas/oficios.js)
  ferreiro: de({ orelhas: 'urso rato ovelha', barba: 'cheia trancada', cabeca: 'nada elmoChifres', corpo: 'avental', pes: 'botinas', cauda: 'nenhuma', pescoco: 'nenhum' }),
  mercador: de({ roupa: 'ameixa petroleo mostarda', barba: 'bigode longa nenhuma', cabeca: 'chapeuCouro', corpo: 'nada casacoLa', pes: 'botinas', capa: 'mantoLa', mochila: 'mochilaRelojoeiro malaCouro' }),
  taverneiro: de({ barba: 'bigode bigode nenhuma', corpo: 'avental', marca: 'bochechas', pescoco: 'nenhum gravata' }),
  feirante: de({ cabeca: 'bandana nada', corpo: 'avental macacao', mochila: 'cesto' }),
};
// curtos, porque cabem em cima da cabeça e no título da conversa
export const NOMES = tudo(
  'Algodão Alinhavo Amora Anis Bento Bico Bilro Botão Brisa Cadarço Caqui Cerzido Chita Crochê Dedal Duda Feltro Fiapo Filó Fitilho Flanela Gibão Guizo Juta Laço Linho ' +
  'Lona Malva Marim Meada Miçanga Nico Novelo Nuno Organza Pano Paina Pesponto Pinho Pipoca Ponto Retalho Rolha Sarja Tufo Tule Veludo Viés Xadrez Zíper Zuca',
);
