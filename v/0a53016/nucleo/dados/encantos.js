// Os encantamentos de arma: que fragmento dá cada um, de que monstro ele sai e os números do efeito. O que cada efeito faz está em
// ../encantos.js. A arma encantada leva `e: <nome>` junto de { i, n, u }. `cor` (0 a 1) pinta a arma, os efeitos e a janela.
export const ENCANTOS = {
  // `folga`: segundos até esticar de novo o cansaço de um monstrão
  pancada: { nome: 'Pancada', fragmento: 'fragmentoPancada', cor: [1, 0.72, 0.25], atordoa: 0.8, folga: 4, diz: 'O terceiro golpe atordoa por mais tempo. Monstrão, só quando já está cansado.' },
  espreita: { nome: 'Espreita', fragmento: 'fragmentoEspreita', cor: [0.42, 0.62, 1], costas: 1.5, diz: 'Acertar pelas costas dói bem mais.' },
  // `parte` do dano do golpe vira veneno, que corre em uns `dura` segundos e junta com o que já havia
  esporo: { nome: 'Esporo', fragmento: 'fragmentoEsporo', cor: [0.62, 0.95, 0.35], parte: 0.2, dura: 4, diz: 'Cada golpe envenena, e o veneno fere aos poucos.' },
  // `abre` é o ângulo entre uma farpa e outra; `dano` é a parte do dano da arma em cada uma
  farpa: { nome: 'Farpa', fragmento: 'fragmentoFarpa', cor: [0.86, 0.5, 1], quantas: 5, abre: 0.2, vel: 12, longe: 6, dano: 0.17, diz: 'O golpe carregado solta cinco farpas em leque.' },
  tremor: { nome: 'Tremor', fragmento: 'fragmentoTremor', cor: [1, 0.38, 0.3], raio: 2.6, dano: 0.7, empurra: 0.8, diz: 'O golpe carregado treme o chão e fere tudo em volta.' },
  // `cura` é a parte do dano que volta como vida, até `teto` por acerto
  sede: { nome: 'Sede', fragmento: 'fragmentoSede', cor: [0.95, 0.16, 0.3], cura: 0.12, teto: 5, diz: 'O terceiro golpe e o carregado devolvem um pouco de vida.' },
};

// quem larga o quê: [encanto, chance]. O monstrão sempre larga; o bicho virado, de vez em quando, do tipo mais parecido
const AS_VEZES = 0; // a chance é a da dificuldade do mundo (`fragmento`, em ./dificuldade.js)
export const LARGA_FRAGMENTO = {
  goblin: ['pancada', 1],
  duende: ['espreita', 1],
  cogumelinho: ['esporo', 1],
  fada: ['farpa', 1],
  fadaTorta: ['farpa', 1],
  ogro: ['tremor', 1],
  cervo: ['pancada', AS_VEZES],
  javali: ['pancada', AS_VEZES],
  tartaruga: ['pancada', AS_VEZES],
  coelho: ['espreita', AS_VEZES],
  raposa: ['espreita', AS_VEZES],
  lobo: ['espreita', AS_VEZES],
  sapo: ['esporo', AS_VEZES],
  rato: ['esporo', AS_VEZES],
  polvo: ['esporo', AS_VEZES],
  corvo: ['farpa', AS_VEZES],
  gaviao: ['farpa', AS_VEZES],
  peixe: ['farpa', AS_VEZES],
  lula: ['farpa', AS_VEZES],
  urso: ['tremor', AS_VEZES],
  tubarao: ['tremor', AS_VEZES],
  alce: ['tremor', AS_VEZES],
  texugo: ['pancada', AS_VEZES],
  bisao: ['tremor', AS_VEZES],
  cavalo: ['pancada', AS_VEZES],
  lebre: ['espreita', AS_VEZES],
  garca: ['farpa', AS_VEZES],
  jacare: ['tremor', AS_VEZES],
  lontra: ['espreita', AS_VEZES],
  caranguejo: ['pancada', AS_VEZES],
  foca: ['esporo', AS_VEZES],
  cachorro: ['pancada', AS_VEZES],
  gato: ['espreita', AS_VEZES],
  macaquinho: ['espreita', AS_VEZES],
  cobra: ['esporo', AS_VEZES],
  ourico: ['farpa', AS_VEZES],
  cabra: ['pancada', AS_VEZES],
  aguia: ['farpa', AS_VEZES],
  raposaBranca: ['espreita', AS_VEZES],
  corujaNeve: ['farpa', AS_VEZES],
  lebreBranca: ['espreita', AS_VEZES],
  caracol: ['esporo', AS_VEZES],
  urubu: ['esporo', AS_VEZES],
  escorpiao: ['tremor', AS_VEZES],
  ovelha: ['farpa', AS_VEZES],
  vaca: ['tremor', AS_VEZES],
  porco: ['pancada', AS_VEZES],
  galinha: ['espreita', AS_VEZES],
  // não é bicho: quem o larga é nucleo/vampiro.js
  vampiro: ['sede', 1],
};
