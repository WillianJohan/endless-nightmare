// Os doze bonecos prontos e o sorteado, que é montado por peças. Só visual: todos têm a mesma força, vida e velocidade.
export const NOMES_SKIN = {
  remendo: 'Remendo',
  breu: 'Breu',
  ferrugem: 'Ferrugem',
  novelo: 'Novelo',
  brejeiro: 'Brejeiro',
  palha: 'Palha',
  lilica: 'Lilica',
  moranga: 'Moranga',
  ossinho: 'Ossinho',
  pio: 'Pio',
  rubi: 'Rubi',
  astro: 'Astro',
};
export const SKINS = Object.keys(NOMES_SKIN);

// O boneco sorteado viaja e é salvo como texto, no mesmo lugar do id: `~` e uma letra por parte, na ordem daqui (a letra é a posição da
// peça na lista, em base 36). Por isso peça e parte novas entram SEMPRE no fim, e nenhuma sai nem troca de lugar: mudaria o boneco de quem já
// tem o seu. O desenho de cada peça fica em tela/cena/arte/bonecos/pecas.js.
// Da `barba` em diante são as partes de quem não é jogador. De `cabeca` a `mochila` as peças são itens de vestir, com o mesmo desenho que
// eles têm no jogador (`veste.<item>`); o que cada tipo de gente usa está em ./pessoas.js, e quem sorteia é ../pessoa.js.
export const PARTES = {
  pele: ['creme', 'laranja', 'noite', 'brejo', 'ceu', 'neve', 'uva', 'menta', 'areia', 'cacau', 'rosa'],
  roupa: ['tijolo', 'petroleo', 'marinho', 'musgo', 'mostarda', 'ameixa', 'coral', 'cinza'],
  botao: ['roxo', 'ouro', 'mar', 'sangue', 'folha'],
  orelhas: ['coelho', 'gato', 'urso', 'rato', 'chifres', 'sapo', 'ovelha', 'juba'],
  olhar: ['classico', 'trocado', 'botoes', 'atento', 'costurado'],
  boca: ['cosida', 'gatinho', 'dentinho', 'risada', 'presas'],
  marca: ['nenhuma', 'remendo', 'bochechas', 'focinho', 'sardas'],
  chapeu: ['nenhum', 'gorro', 'fone', 'coroa', 'flor', 'cartola', 'laco', 'palha'],
  detalhe: ['liso', 'listras', 'botoes', 'bolso', 'estrela'],
  pescoco: ['nenhum', 'cachecol', 'gravata'],
  cauda: ['nenhuma', 'gato', 'raposa', 'pompom'],
  barba: ['nenhuma', 'cheia', 'trancada', 'longa', 'bigode', 'cavanhaque'],
  cabelo: ['nenhum', 'franja', 'cachos', 'coque', 'trancas', 'moicano'],
  cabeca: ['nada', 'gorro', 'capuzPele', 'elmoCasco', 'elmoFerro', 'lenco', 'bandana', 'capuz', 'chapeuCouro', 'chapeuMago', 'elmoPenacho', 'elmoChifres', 'quepe'],
  corpo: [
    'nada', 'colete', 'armadura', 'armaduraFerro', 'capaPele', 'couraca', 'mantoPenas', 'casacoLa', 'armaduraPrata',
    'jaqueta', 'macacao', 'avental', 'uniforme', 'tunica', 'cota', 'placas',
  ],
  pes: ['nada', 'botas', 'botasFerro', 'pantufas', 'botinas', 'grevas'],
  capa: ['nada', 'capaBandido', 'capaViagem', 'mantoLa', 'capaGuarda', 'mantoEstrelado'],
  mochila: ['nada', 'mochila', 'mochilaGrande', 'trouxaVara', 'cesto', 'mochilaCacador', 'malaCouro', 'mochilaRelojoeiro', 'mochilaoSobrevivente'],
  // o que se nota em quem chega de noite (dados/vampiro.js). Nunca é salvo: entra só no retrato público
  tom: ['nenhum', 'palido', 'rubro'],
};
export const DE_VESTIR = ['cabeca', 'corpo', 'pes', 'capa', 'mochila'];
const NOMES = Object.keys(PARTES);
const DO_JOGADOR = NOMES.indexOf('barba'); // quantas partes o jogador sorteia; código mais curto que isto é completado
const SO_DOS_OUTROS = ['palha']; // o chapéu de palha é do amigo da estrada
const CODIGO = /^~[0-9a-z]{4,24}$/;
export const ehSorteado = (s) => typeof s === 'string' && CODIGO.test(s);
// peça desconhecida vira a primeira da lista; o resto do boneco fica como estava. As últimas partes só vão quando há o que dizer, e por
// isso o código de quem já tinha boneco continua igual
export function codigoDe(pecas) {
  const letras = NOMES.map((parte) => Math.max(0, PARTES[parte].indexOf(pecas?.[parte])).toString(36));
  let n = letras.length;
  while (n > DO_JOGADOR && letras[n - 1] === '0') n--;
  return `~${letras.slice(0, n).join('')}`;
}
export const pecasDe = (codigo) =>
  Object.fromEntries(NOMES.map((parte, i) => [parte, PARTES[parte][parseInt(codigo[i + 1], 36)] ?? PARTES[parte][0]]));
export const sortearBoneco = (acaso = Math.random) =>
  codigoDe(Object.fromEntries(NOMES.slice(0, DO_JOGADOR).map((parte) => {
    const lista = PARTES[parte].filter((p) => !SO_DOS_OUTROS.includes(p));
    return [parte, lista[Math.floor(acaso() * lista.length)]];
  })));

export const skinValida = (s) => (SKINS.includes(s) ? s : ehSorteado(s) ? codigoDe(pecasDe(s)) : 'remendo');
export const nomeDaSkin = (s) => NOMES_SKIN[s] ?? 'Boneco sorteado';
