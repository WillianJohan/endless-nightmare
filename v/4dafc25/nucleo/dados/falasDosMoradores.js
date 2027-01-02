// O que diz quem mora na cidade de quem joga, ou quer morar. A fala do momento sai de como a pessoa está (`falasDoMorador`), e não de um
// sorteio: quem ouve descobre o que falta. `g` é a pessoa como a cidade a mostra (../cidade/resumo.js).
import { JEITOS, VOCACOES } from './jeitos.js';

export const PEDE_CASA = ['Ouvi dizer que aqui tem luz a noite inteira. Cabe mais um?', 'Cansei da estrada. Posso ficar?', 'Sei trabalhar e não ronco muito. Tem uma cama?'];
// o que ele diz do que falta ou do que gostou; a chave é o motivo do humor (../cidade/humor.js)
export const DO_MOTIVO = {
  fome: ['Dormi de barriga vazia de novo.', 'Não tinha nada para comer. Nada.', 'Se ninguém guardar comida, eu não aguento.'],
  relento: ['Uma cama. É só o que eu peço.', 'Dormi sentado. As costas não perdoam.'],
  escuro: ['Minha cama fica no escuro. Eles passam perto.', 'Põe uma fogueira perto de onde eu durmo?'],
  inseguro: ['Qualquer um entra aqui. Isso não te preocupa?', 'Uma cerca ia bem.'],
  apanhou: ['Você me bateu. Não vou esquecer.'],
};
export const CONTENTE = ['Faz tempo que eu não dormia tão bem.', 'Este lugar está ficando com cara de casa.', 'Se alguém perguntar, eu moro aqui.'];
export const NORMAL = ['Tudo em ordem por aqui.', 'Mais um dia inteiro. Já é bastante coisa.', 'Bom te ver.'];
export const TROUXA = ['Já arrumei a trouxa. Saio quando amanhecer.', 'Eu tentei. Amanhã cedo eu vou.'];
export const ADEUS = ['Cuidem uns dos outros.', 'Foi bom enquanto teve luz.', 'Deixei a cama arrumada.'];
export const CHEGOU = ['Minha cama! Quer dizer, posso chamar de minha?', 'Prometo não acordar ninguém.', 'Então é aqui. Gostei.'];
export const ENCOMENDA_FEITA = ['Está pronta. Vem ver.', 'Dei o último ponto. É sua.', 'Ficou melhor do que eu esperava.'];
export const ANOTOU = ['Anotado. Já começo.', 'Deixa comigo.', 'Volto a falar quando der o último ponto.'];
export const GANHOU_ROUPA = ['Serviu direitinho!', 'Que tal? Fico bem?', 'Não vou tirar nem para dormir.'];
export const NAO_DEU = ['Tudo bem. A estrada é comprida.', 'Fica para outro dia, então.'];

// e do trabalho, quando ele para por alguma coisa (a chave é a da `nota`, em ../cidade/trabalho.js)
export const DO_TRABALHO = {
  cheio: ['Não cabe mais nada no armazém. Fico segurando?', 'Encheu. Precisa de outro armazém.'],
  semCasa: ['Eu traria mais, mas não tem onde pôr.', 'Juntei bastante, e nenhum armazém guarda isso.'],
  semFerramenta: ['Com a mão eu não consigo.'],
  semFogo: ['Cozinhar sem fogo eu não sei.'],
  semCru: ['A panela está vazia.'],
  semMaterial: ['Me falta material.'],
  semBancada: ['Falta uma bancada para eu trabalhar.'],
  folga: ['Hoje é dia de não fazer nada.', 'Está tudo no lugar. Dá até para sentar.'],
};

export const pistaDe = (jeito) => JEITOS[jeito]?.pista ?? PEDE_CASA[0];
// as falas dele agora, na ordem em que saem
export function falasDoMorador(g) {
  if (!g) return NORMAL;
  if (g.pede) return [PEDE_CASA[g.pede % PEDE_CASA.length], g.pista !== undefined ? pistaDe(Object.keys(JEITOS)[g.pista]) : PEDE_CASA[0]];
  const ruins = (g.porques ?? []).filter(([k, n]) => n < 0 && DO_MOTIVO[k]).flatMap(([k]) => DO_MOTIVO[k]);
  const jeitos = (g.jeitos ?? []).map((j) => JEITOS[j]?.fala).filter(Boolean);
  const gosta = VOCACOES[g.voc] ? [`O que eu gosto mesmo é de ${VOCACOES[g.voc].faz}.`] : [];
  if (g.sai) return [...TROUXA, ...ruins];
  if (ruins.length && g.animo < 70) return [...ruins, ...jeitos];
  return [...(DO_TRABALHO[g.nota?.[0]] ?? []), ...(g.animo >= 70 ? CONTENTE : NORMAL), ...jeitos, ...gosta];
}
