// O vampiro: quando vem, em quem se disfarça, como luta e o que diz. As regras estão em ../vampiro.js. Tempo em segundos, distância
// em blocos. As pistas do disfarce na conversa são o grupo `sede` de PAPO (conversas.js); na aparência, os TONS.
import { GENTE } from './regras.js';

export const VAMPIRO = {
  dia: 4, // antes desta noite ninguém aparece
  // por grupo e por noite: a chance de vir alguém, quanto depois de escurecer, e a de esse alguém ser ele. O resto é gente perdida
  chance: 0.6,
  chega: [15, 60],
  ele: 0.65,
  sobra: 60, // com menos noite que isto pela frente, ninguém mais chega
  disfarces: ['amigo', 'desconfiado', 'guerreiro'],
  // ---- disfarçado
  vel: 2.6,
  procura: 45,
  chama: 9, // de que distância chama
  encosta: 2.2,
  bote: { perto: 3.2, calado: 14, falando: 9 }, // tanto tempo ao lado de alguém fora da luz forte e ele se mostra
  espera: 75, // quanto espera por perto antes de desistir
  recolhe: 12, // vai embora quando falta isto para amanhecer
  // parado na beira da luz de alguém, diz que prefere ficar ali: a primeira vez, de quanto em quanto repete e quantas no máximo
  beira: { espera: 4, cada: 22, vezes: 3 },
  denuncia: 0.8, // tanto tempo na luz forte desfaz o disfarce
  // ---- revelado
  vira: 1.3, // a transformação: ainda não ataca, e já apanha
  vida: 340,
  caca: 4.3,
  cerca: 3,
  corre: GENTE.corre * 0.95, // um pouco mais lento que quem corre
  ve: 20,
  garra: { alcance: 1.7, prepara: 0.5, dano: 18, ritmo: 1.1 },
  // o pulo marca o chão, voa até lá e morde; quem não estiver mais ali o deixa cansado
  pulo: { de: 2, ate: 6, prepara: 0.75, voo: 0.35, raio: 1.1, dano: 26, cura: 35, cada: 4.5, ritmo: 1.3, cansa: 1.7 },
  cerco: 14, // com todo mundo na luz, ronda por tanto tempo e vai embora
  recua: 2.5, // ferido por quem está na luz, foge por tanto tempo
  tiros: 3, // e na terceira vez desiste
  queima: 0.09, // parte da vida que a luz forte tira por segundo
  sol: 0.3, // e o amanhecer
  larga: [['prata', 3]], // além do fragmento de sede
  bolinhas: 120,
};
// O que se nota no rosto e nas mãos: pele sem cor, ou olho vermelho e dente comprido. Gente perdida e cansada às vezes também tem
// (`perdido` é a chance): só isso não prova nada
export const TONS = ['palido', 'rubro'];
export const TOM_DE_PERDIDO = 0.35;

export const RECUSA = ['Não, obrigado. Eu... já jantei. Quase.', 'Isso leva alho? Então não.', 'Guarda para você. Quero você forte.'];
// O que se ouve perto da luz, à noite. Quem se perdeu entra e agradece; o vampiro fica na beira e inventa motivo. O evento é o mesmo para
// os dois (`n` conta na lista inteira), e nenhuma frase diz o que ele é: a pista é ele não entrar
const ENTROU = ['Que bom achar uma luz acesa. Posso ficar?', 'Ah, luz. Já estava com medo.', 'Obrigado pela luz. Não incomodo, prometo.'];
const FICOU = ['Daqui está bom. Prefiro ficar na beirinha.', 'Não, não, fique à vontade aí. Eu espero aqui.', 'Muito claro aí para mim. Não quer vir um pouco para cá?'];
export const PERTO_DA_LUZ = [...ENTROU, ...FICOU];
export const DIZ_NA_LUZ = { entrou: [0, ENTROU.length], ficou: [ENTROU.length, FICOU.length] }; // de onde começa e quantas são
export const DESPEDIDA = ['Outra noite, então.', 'Já vou indo. A noite é curta.', 'Bom fogo para vocês. Eu sigo.'];
export const REVELA = ['Cansei de fingir. Que sede!', 'Tão perto... e você nem notou.', 'Convite aceito.'];
export const DESISTE = ['Fique com a sua luz. Ela acaba.', 'Eu tenho a eternidade. Você, essa lenha.'];
