// Os viajantes: quem se acha no caminho. Tempo em segundos, distância em blocos.
// O humor é quem a pessoa é: um dos TIPOS de dados/gente.js (aparência, arma, luta, jeito de falar), e nunca muda. O que ela quer desta
// vez é a `intencao` (dados/intencoes.js), e se gosta de alguém é a amizade (nucleo/amizade.js), guardada por pessoa em `amigos`.
import { GENTE } from './regras.js';
import { TIPOS } from './gente.js';
import { VILAS } from './vilas/indice.js';
import { TROCAS_DA_CIDADE } from './vilas/trocasDaCidade.js';
import { AMEACA, FALAS_DE_AMIGO, REVIDE, falasDoTipo } from './conversas.js';

export { FALAS_DE_AMIGO };
const porTipo = (fn) => Object.fromEntries(Object.entries(TIPOS).map(([t, d]) => [t, fn(d, t)]));
export const HUMORES = Object.keys(TIPOS);
export const VIAJANTE = {
  aliados: 5, // quantos andam com cada pessoa
  raio: 0.3,
  // o primeiro encontro não vem antes de `nada`; depois, um a cada `cada` por grupo (gente a menos de `grupo` uma da outra)
  nada: 90,
  primeiro: [30, 90],
  cada: [150, 240],
  grupo: 60,
  perto: 2, // no máximo tantos sem dono perto do grupo
  nasce: [25, 35], // fora da vista
  some: 60, // quem fica mais longe que isto de todos deixa o mundo
  vida: porTipo((d) => d.vida),
  cura: 1, // por segundo, em paz
  vel: { passeio: 2.2, caca: 3.6, foge: 4.6, segue: 4.3, corre: GENTE.corre },
  conversa: 3, // até onde se fala com ele
  // o golpe avisa antes: segundos de preparo e de espera, e quanto do dano da arma vale. `bandido` é quem luta contra gente, de
  // qualquer tipo; a `luta` do tipo multiplica isto
  golpe: {
    bandido: { prepara: 0.6, ritmo: 1.2, dano: 0.55 },
    aliado: { prepara: 0.3, ritmo: 0.8, dano: 0.7 },
  },
  ameaca: 5, // o bandido ameaça e chega perto, encarando, antes de partir para cima: é a hora de falar com ele
  encosta: 2, // até onde ele chega enquanto ameaça
  ve: 13, // o bandido
  desiste: 18,
  foge: { vida: 0.35, chance: 0.6 },
};
// As trocas: `da` você entrega, `leva` você recebe, e 'nivel' no lugar do item é nível. As com `de` são só daqueles tipos. O mundo salvo
// guarda o número da troca: a nova entra no fim, e nenhuma sai do lugar
export const TROCAS = [
  { da: ['graveto', 10], leva: ['resina', 1] },
  { da: ['capim', 8], leva: ['fruta', 3] },
  { da: ['pedra', 6], leva: ['silex', 4] },
  { da: ['silex', 4], leva: ['flecha', 6] },
  { da: ['carne', 2], leva: ['carneAssada', 2] },
  { da: ['fruta', 6], leva: ['tocha', 1] },
  { da: ['resina', 2], leva: ['carneAssada', 1] },
  { da: ['couro', 1], leva: ['flecha', 8] },
  { da: ['tora', 3], leva: ['couro', 1] },
  { de: ['guerreiro'], da: ['nivel', 2], leva: ['espadaPedra', 1] },
  { de: ['guerreiro'], da: ['nivel', 3], leva: ['colete', 1] },
  { de: ['guerreiro'], da: ['couro', 4], leva: ['nivel', 1] },
  { de: ['guerreiro'], da: ['carneAssada', 4], leva: ['nivel', 1] },
  { de: ['anao'], da: ['nivel', 2], leva: ['machadoSilex', 1] },
  { de: ['anao'], da: ['nivel', 3], leva: ['ferro', 4] },
  { de: ['anao'], da: ['nivel', 1], leva: ['picareta', 1] },
  { de: ['anao'], da: ['carneAssada', 3], leva: ['ferro', 1] },
  { de: ['anao'], da: ['osso', 6], leva: ['nivel', 1] },
  { de: ['mago'], da: ['nivel', 1], leva: ['curativo', 4] },
  { de: ['mago'], da: ['nivel', 2], leva: ['tonico', 2] },
  { de: ['mago'], da: ['nivel', 4], leva: ['cristal', 2] },
  { de: ['mago'], da: ['cogumelo', 6], leva: ['frasco', 1] },
  { de: ['mago'], da: ['esporoAzul', 3], leva: ['nivel', 1] },
  { de: ['bandido', 'faquista', 'capanga'], da: ['nivel', 1], leva: ['flecha', 16] },
  { de: ['bandido', 'faquista', 'capanga'], da: ['nivel', 2], leva: ['bombaEsporo', 3] },
  { de: ['bandido', 'faquista', 'capanga'], da: ['nivel', 2], leva: ['adagaPedra', 1] },
  { de: ['bandido', 'faquista', 'capanga'], da: ['couro', 2], leva: ['rede', 2] },
  { de: ['bandido', 'faquista', 'capanga'], da: ['resina', 5], leva: ['nivel', 1] },
  // as do povo das vilas: `loja` diz de qual, e o `de` vazio as tira de quem anda pelo caminho
  { de: [], loja: 'horta', da: ['capim', 6], leva: ['semente', 2] },
  { de: [], loja: 'horta', da: ['pedra', 5], leva: ['fruta', 5] },
  { de: [], loja: 'horta', da: ['fruta', 12], leva: ['nivel', 1] },
  { de: [], loja: 'horta', da: ['nivel', 1], leva: ['abobora', 3] },
  { de: [], loja: 'oficina', da: ['nivel', 1], leva: ['machado', 1] },
  { de: [], loja: 'oficina', da: ['nivel', 1], leva: ['picareta', 1] },
  { de: [], loja: 'oficina', da: ['tora', 4], leva: ['corda', 2] },
  { de: [], loja: 'oficina', da: ['tora', 12], leva: ['nivel', 1] },
  { de: [], loja: 'oficina', da: ['couro', 3], leva: ['botas', 1] },
  { de: [], loja: 'cozinha', da: ['carne', 3], leva: ['carneAssada', 3] },
  { de: [], loja: 'cozinha', da: ['cogumelo', 4], leva: ['ensopado', 1] },
  { de: [], loja: 'cozinha', da: ['carne', 6], leva: ['nivel', 1] },
  { de: [], loja: 'cozinha', da: ['graveto', 12], leva: ['carneAssada', 2] },
  { de: [], loja: 'varal', da: ['capim', 10], leva: ['corda', 2] },
  { de: [], loja: 'varal', da: ['couro', 5], leva: ['nivel', 1] },
  { de: [], loja: 'varal', da: ['nivel', 1], leva: ['curativo', 3] },
  { de: [], loja: 'geral', da: ['graveto', 8], leva: ['tocha', 1] },
  { de: [], loja: 'geral', da: ['pedra', 8], leva: ['silex', 6] },
  { de: [], loja: 'geral', da: ['resina', 4], leva: ['curativo', 2] },
  { de: [], loja: 'geral', da: ['osso', 8], leva: ['nivel', 1] },
  { de: [], loja: 'guarda', da: ['silex', 5], leva: ['flecha', 10] },
  { de: [], loja: 'guarda', da: ['nivel', 2], leva: ['espadaPedra', 1] },
  { de: [], loja: 'guarda', da: ['nivel', 2], leva: ['colete', 1] },
  ...TROCAS_DA_CIDADE,
];
export const PROPRIAS = 2; // das ofertas de quem tem trocas só dele, quantas são dessas; cada uma vale uma vez
export const ESTOQUE = [1, 3];
export const OFERTAS = 3;
// o que deixa, além da arma, quem assaltava ou armou cilada, e o que cai dos outros
export const SAQUE = {
  bandido: [['carneAssada', 2], ['flecha', 8], ['resina', 2], ['couro', 1], ['fruta', 4], ['silex', 3]],
  outros: [['fruta', 2]],
};
// Como nasce a amizade: cada coisa vale tantos pontos, e cada um pede tantos. Conversa só conta de novo depois de `espera`
export const LACO = { comida: 3, troca: 3, conversa: 1, espera: 20, precisa: porTipo((d) => d.laco) };
export const AMIZADE = {
  bravo: 90, // por quanto tempo fica bravo com o amigo que bateu nele
  paciencia: 3, // na terceira pancada do amigo, enquanto ainda está bravo, parte para cima
  tregua: { conversa: 10, comida: 20 }, // quanto o bandido espera, ouvindo ou de boca cheia, antes de voltar à ameaça
  sossego: 120, // depois de uma briga, o bandido que é amigo de alguém não procura outra
  fica: [180, 360], // quanto passa por perto antes de ir cuidar da vida
  volta: [240, 600], // e quanto demora para reaparecer
  tratar: 600, // o que caiu some por mais tempo
  perto: 5, // no máximo tantos amigos soltos reaparecem por grupo
  // solto: o que faz, com que peso, e por quanto tempo no máximo
  faz: { passear: [4, 12], catar: [3, 20], cacar: [2, 15], descansar: [2, 14] },
  anda: 14, // até onde se afasta do lugar que escolheu
  procura: 12, // até onde acha o que catar e caçar
  paradinha: 6, // quanto para quando um amigo chega perto
};
// o que cada tipo diz a quem não é amigo, pelo número da fala; e as que o balão do assalto e da briga usam
export const FALAS = { ...porTipo((_, tipo) => falasDoTipo(tipo)), ameaca: AMEACA, revide: REVIDE };

// As mesmas contas no núcleo e na tela, sobre o retrato público (`viajantePublico`).
export const amigoDe = (o, id) => o.amigos.includes(id);
// aceita ouvir esta pessoa? Gente de vila que está brigando só ouve quem vem pagar. Quem está bravo só ouve o amigo, e quem está cobrando só ouve de quem cobra;
// o chefe do ataque cobra a cidade, e qualquer um da sala responde
export const escuta = (o, id) => !!o.ouve && (!o.contra || !!o.deve?.[id]) && (!o.cobra || o.cobra.cidade === 1 || o.cobra.j === id) && (!o.dono || o.dono === id) && (!o.bravo.includes(id) || amigoDe(o, id));
// o que ele tem para dizer a esta pessoa
export function falasPara(o, id) {
  if (o.vila) {
    const { falas } = VILAS[o.vila].povo;
    return o.deve?.[id] ? falas.fechada : (falas[o.oficio] ?? falas[o.papel]);
  }
  if (!amigoDe(o, id)) return FALAS[o.humor];
  const f = FALAS_DE_AMIGO[o.humor];
  return o.bravo.includes(id) ? f.bravo : o.dono === id ? f.junto : f.solto;
}
export const comNome = (fala, nome) => fala.replaceAll('{nome}', nome);
