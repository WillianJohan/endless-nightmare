// O que cada arma faz de seu. A habilidade é do estilo e sai no golpe pesado; o jeito é do material, e separa duas armas do
// mesmo estilo. Distância em blocos, tempo em segundos; `parte` é a fração do dano do golpe pesado.
import { ITENS } from './itens.js';

// carregada pela metade a habilidade alcança menos: `ALCANCE_MINIMO` é o que sobra com a carga em zero
export const ALCANCE_MINIMO = 0.5;

// O especial solta a mesma habilidade com um toque, valendo `carga` de carga: sai na hora, mas fere e alcança menos que o golpe
// carregado até o fim, e só volta depois da `espera` do estilo. `carga` no estilo troca a comum: os socos da manopla rendem tanto que, com ela, o especial perderia. O carregado não tem recarga: custa o tempo parado na frente do bicho
export const ESPECIAL = { carga: 0.45 };

export const HABILIDADES = {
  espada: { nome: 'Onda de corte', diz: 'solta uma onda que corta quem estiver no caminho', espera: 5, longe: 6, vel: 13, largura: 0.7, parte: 0.5 },
  adaga: { nome: 'Travessia', diz: 'atravessa o inimigo e corta pelas costas', espera: 4, busca: 2.2, passo: 4, vel: 15, largura: 0.3, livre: 0.25 },
  machado: { nome: 'Racha-chão', diz: 'racha o chão e atordoa quem está em volta', espera: 6, raio: 3.2, parte: 0.4 },
  lanca: { nome: 'Investida', diz: 'avança e fura todos os que estão na fila', espera: 5, busca: 3, vel: 13, largura: 0.35 },
  manopla: { nome: 'Rajada', diz: 'solta cinco socos seguidos', espera: 5, carga: 0.9, socos: 5, cada: 0.1 },
  foice: { nome: 'Ceifa', diz: 'gira e puxa para perto quem está em volta', espera: 6, raio: 3.6, parte: 0.45 },
  bumerangue: { nome: 'Redemoinho', diz: 'fica girando onde acerta e depois volta', espera: 6, gira: 1.2, cada: 0.3, raio: 1.6, parte: 0.35 },
  arco: { nome: 'Leque', diz: 'solta três flechas e gasta uma', espera: 5, abre: 0.24, parte: 0.4 },
  // `cada`: de quanto em quanto ele gira; são `voltas`
  bastao: { nome: 'Ventania', diz: 'gira batendo em volta enquanto você anda', espera: 5, voltas: 4, cada: 0.2, raio: 2.4, parte: 0.3 },
  // `busca`: o que ele procura além do alcance; `ate`: onde a bola cai sem ninguém na frente
  mangual: { nome: 'Bate-estaca', diz: 'a bola cai longe e racha o chão em volta dela', espera: 6, busca: 2.2, mira: 4.8, ate: 3, raio: 2, parte: 0.95 },
  // `cada`: de quanto em quanto fere o mesmo bicho
  varinha: { nome: 'Orbe', diz: 'solta uma esfera lenta que fere quem ela passa perto', espera: 5, longe: 6, vel: 2.8, raio: 1.5, cada: 0.35, parte: 0.34 },
  // `cai`: segundos até ela bater no chão
  cajado: { nome: 'Estrela cadente', diz: 'chama uma estrela que cai em cima do inimigo', espera: 6, longe: 6.5, mira: 6.5, ate: 4, raio: 1.9, cai: 0.6, parte: 0.95 },
  // `dura`: por quanto os aliados ficam mais fortes, no lugar do de sempre
  cetro: { nome: 'Brado', diz: 'fere quem está em volta e fortalece os aliados por mais tempo', espera: 6, raio: 2.9, dura: 10, parte: 0.65 },
  mao: { nome: 'Soco', diz: 'joga longe', espera: 3.5, empurra: 3 },
};

// O dom: o que três estilos têm sempre, sem botão. Quem faz a conta é ../dons.js
export const DONS = {
  // cada golpe que acerta soma `soma` aos próximos, até `teto` vezes; `dura` segundos sem acertar e a conta volta ao zero
  bastao: { diz: 'Acertar em seguida deixa os próximos golpes mais fortes.', soma: 0.06, teto: 5, dura: 2 },
  // multiplica o dano das magias e a cura do Remendo
  cajado: { diz: 'Com ele na mão, as magias ficam mais fortes.', magia: 1.3 },
  // acertar fortalece por `dura` segundos quem é aliado até `raio` blocos. `total` é o que se reparte: um aliado ganha `soma`, e cinco, um
  // quinto de `total` cada um, para a turma cheia não ganhar a luta sozinha
  cetro: { diz: 'Acertar fortalece por um tempo os aliados por perto.', raio: 7, dura: 5, soma: 0.25, total: 0.5 },
};

// O segundo especial de cada estilo de arma, que abre no nível `NIVEL_DO_SEGUNDO`. A pessoa escolhe qual dos dois está no botão, e a escolha
// mora na arma (`es: 2`). Não é mais forte que o primeiro: é outro jeito de usar. Quem solta é ../segundos.js; `parte` é a fração do golpe pesado,
// e `mira`, até onde a tela procura o inimigo mais perto, quando é além do alcance da arma
export const NIVEL_DO_SEGUNDO = 3;
export const SEGUNDAS = {
  // `guarda`: por quantos segundos ela espera o golpe do outro; `livre`: depois de aparar, nada encosta; `alcanca`: blocos a mais no troco
  espada: { nome: 'Contra-ataque', diz: 'levanta a guarda: o próximo golpe contra você não fere e leva o troco', espera: 5, guarda: 1.2, livre: 0.3, alcanca: 0.8, parte: 1.2 },
  adaga: { nome: 'Roda de lâminas', diz: 'joga lâminas para todos os lados', espera: 4, raio: 3.4, parte: 0.6 },
  // `ar`: os segundos do salto; `cai`: a que distância de onde caiu ainda pega
  machado: { nome: 'Salto', diz: 'pula e cai em cima de um inimigo só', espera: 6, busca: 3.6, mira: 5.5, ar: 0.42, cai: 1, parte: 1.15 },
  lanca: { nome: 'Arremesso', diz: 'atira a lança em quem está longe, e ela volta', espera: 5, longe: 8, mira: 8, vel: 17 },
  manopla: { nome: 'Estrondo', diz: 'bate os punhos e joga longe quem está na frente', espera: 5, raio: 3.4, arco: 0.85, empurra: 3, parte: 0.75 },
  foice: { nome: 'Talho fundo', diz: 'corta um inimigo só, que fica sangrando', espera: 6, busca: 0.8, sangra: { parte: 0.4, dura: 4 } },
  // `dura`: segundos em volta da pessoa; `volta`: radianos por segundo; `cada`: de quanto em quanto o mesmo bicho pode levar outra
  bumerangue: { nome: 'Ciranda', diz: 'fica girando em volta de você enquanto você anda', espera: 6, dura: 2.4, raio: 1.9, volta: 13, cada: 0.4, parte: 0.33 },
  // `ate`: a quantos blocos cai sem ninguém na frente; `cai`: o tempo até a primeira leva; são `levas`, uma a cada `cada` segundos
  arco: { nome: 'Chuva de flechas', diz: 'faz chover flechas num lugar e gasta uma', espera: 5, ate: 5, raio: 2, cai: 0.5, levas: 4, cada: 0.25, parte: 0.28 },
  // `cada`: o que cada acerto guardado soma ao golpe, além do que ele já dava
  bastao: { nome: 'Descarga', diz: 'gasta os acertos seguidos numa pancada só: quanto mais, mais forte', espera: 5, busca: 1, parte: 0.85, cada: 0.07, empurra: 2 },
  mangual: { nome: 'Laço', diz: 'enrosca a corrente em quem está longe, puxa e atordoa', espera: 6, busca: 3, mira: 5.6, atordoa: 1.5, parte: 0.95 },
  // `vira`: radianos por segundo que a centelha faz atrás do alvo
  varinha: { nome: 'Enxame', diz: 'solta três centelhas que perseguem os inimigos', espera: 5, quantas: 3, abre: 0.6, vira: 9, parte: 0.42 },
  // `eco`: segundos que a magia tem para sair; `atraso`: quanto depois vem a segunda, que vale `vale` da primeira
  cajado: { nome: 'Eco', diz: 'afasta quem está perto, e a próxima magia de ataque sai duas vezes', espera: 6, raio: 2.4, empurra: 2, eco: 6, atraso: 0.4, vale: 0.6, parte: 0.4 },
  // `mais`: por quanto se multiplica o que o marcado apanha, de todos
  cetro: { nome: 'Sentença', diz: 'marca um inimigo: ele apanha mais, e os aliados vão nele', espera: 6, busca: 3.4, mira: 5, dura: 6, mais: 1.15, parte: 0.85 },
};

// O golpe que sai do dash, no lugar do primeiro do combo. `dano`, `empurra` e `espera` multiplicam os do estilo; `avanco` é o passo
// em blocos, `mais` soma no alcance e `arco` é a meia abertura
export const DO_DASH = {
  mao: { nome: 'Ombrada', diz: 'entra de ombro e derruba para longe', dano: 2, avanco: 1.5, mais: 0, arco: 1, empurra: 5, espera: 1.2 },
  adaga: { nome: 'Duas facadas', diz: 'espeta duas vezes na chegada', dano: 1, avanco: 1.3, mais: 0.1, arco: 1, empurra: 0, espera: 1.5, repete: { vezes: 1, cada: 0.12 } },
  espada: { nome: 'Corte corrido', diz: 'passa cortando quem estiver na frente', dano: 1.5, avanco: 1.8, mais: 0.2, arco: 1.7, empurra: 1.5, espera: 1.2 },
  machado: { nome: 'Machadada de cima', diz: 'cai rachando o chão', dano: 1.4, avanco: 1, mais: 0, arco: 1, empurra: 1.2, espera: 1.1, racha: { raio: 2, parte: 0.5 } },
  lanca: { nome: 'Estocada longa', diz: 'fura bem mais longe', dano: 1.5, avanco: 1.2, mais: 1.4, arco: 0.35, empurra: 2, espera: 1.2 },
  manopla: { nome: 'Gancho', diz: 'joga o inimigo para longe', dano: 2, avanco: 1.3, mais: 0, arco: 0.9, empurra: 12, espera: 1.8 },
  foice: { nome: 'Rasteira', diz: 'corta a volta inteira', dano: 1.3, avanco: 0.6, mais: 0.2, arco: Math.PI, empurra: 1, espera: 1.2 },
  bastao: { nome: 'Salto de vara', diz: 'chega de longe e empurra', dano: 1.5, avanco: 2.6, mais: 0.1, arco: 1, empurra: 5, espera: 1.3 },
  mangual: { nome: 'Bola solta', diz: 'solta a corrente e bate bem mais longe', dano: 1.4, avanco: 0.8, mais: 1.3, arco: 0.6, empurra: 2, espera: 1.2 },
  varinha: { nome: 'Centelha dupla', diz: 'solta duas centelhas na chegada', dano: 0.8, espera: 1.1, abre: 0.08 },
  cajado: { nome: 'Abre-alas', diz: 'empurra todos os que estão em volta', dano: 1.3, avanco: 0.6, mais: 0.2, arco: Math.PI, empurra: 4, espera: 1.1, poupa: true },
  cetro: { nome: 'Badalada', diz: 'atordoa na chegada', dano: 1.4, avanco: 1.3, mais: 0.1, arco: 1, empurra: 1, espera: 1.3, atordoa: 2 },
  bumerangue: { nome: 'Pião', diz: 'gira no fim do caminho antes de voltar', dano: 1.2, espera: 1, gira: 0.6 },
  arco: { nome: 'Tiro de recuo', diz: 'salta para trás e a flecha atravessa', dano: 1.3, espera: 1, recua: 1.6 },
};
// O terceiro golpe do combo, por estilo. `alcance`, `empurra`, `atordoa` e `linha` multiplicam; empurrão negativo puxa; `poupa`: quem está em
// paz não leva, porque o golpe se espalha
export const FINAIS = {
  mao: { diz: 'empurra longe', empurra: 3 },
  adaga: { diz: 'faz sangrar', sangra: { parte: 0.3, dura: 3 } },
  espada: { diz: 'corta a volta inteira', arco: Math.PI },
  machado: { diz: 'atordoa por mais tempo', atordoa: 2 },
  lanca: { diz: 'fura mais longe', alcance: 1.35 },
  manopla: { diz: 'joga para longe', empurra: 4 },
  foice: { diz: 'puxa para perto', empurra: -2 },
  bumerangue: { diz: 'vai mais longe', alcance: 1.4 },
  arco: { diz: 'solta duas flechas e gasta uma', dupla: { abre: 0.12, parte: 0.4 } },
  bastao: { diz: 'bate duas vezes, uma com cada ponta', repete: { cada: 0.13, parte: 0.5 } },
  mangual: { diz: 'gira a bola na volta inteira e empurra', arco: Math.PI, empurra: 3, poupa: true },
  varinha: { diz: 'atravessa quem acerta', fura: true },
  cajado: { diz: 'enche mais Linha', linha: 2.5 },
  cetro: { diz: 'atordoa por mais tempo', atordoa: 1.6 },
};

// `carga` multiplica o tempo de carregar. O resto vale no terceiro golpe e no pesado: `empurra` e `atordoa` multiplicam;
// `sangra` tira mais essa parte do golpe, aos poucos
export const JEITOS = {
  reforcada: { diz: 'atordoa por mais tempo', atordoa: 1.7 },
  navalha: { diz: 'faz sangrar', sangra: { parte: 0.35, dura: 3 } },
  chifre: { diz: 'arremessa quem acerta', empurra: 2 },
  ferro: { diz: 'carrega mais rápido', carga: 0.75 },
  prata: { diz: 'fere mais os mutantes' },
  cristal: { diz: 'deixa um brilho no chão', brilho: { r: 3, t: 5 } },
  clava: { diz: 'racha o chão também no terceiro golpe', racha: { raio: 2.2, parte: 0.35 } },
  besta: { diz: 'o virote estoura onde para', estoura: { raio: 1.8, parte: 0.5 } },
};

export const jeitoDe = (i) => JEITOS[ITENS[i]?.jeito] ?? null;

// a frase da ficha: o que a arma faz, em palavras de quem joga. Vazia no que não é arma de estilo. `segundo`: é o segundo especial que está no botão
export function fraseDaArma(i, segundo = false) {
  const estilo = ITENS[i]?.mao?.estilo;
  if (!estilo) return '';
  const jeito = jeitoDe(i);
  const dom = DONS[estilo] ? ` ${DONS[estilo].diz}` : '';
  if (segundo) return `Golpe pesado: ${SEGUNDAS[estilo].diz}${jeito && !jeito.estoura ? `; ${jeito.diz}` : ''}.${dom}`;
  // a besta atira um virote só, no lugar do leque
  if (jeito?.estoura) return `Golpe pesado: ${jeito.diz}.`;
  return `Golpe pesado: ${HABILIDADES[estilo].diz}${jeito ? `; ${jeito.diz}` : ''}.${dom}`;
}
