// O que os módulos da tela dividem. `app` é montado uma vez pelo principal.js; `estado` muda a cada partida.
export const app = { cena: null, controles: null, painel: null, menu: null, medidor: null, trilha: null };
export const estado = {
  partida: null, // Anfitriao ou Visita; null no menu
  corpo: null, // onde eu estou antes de quem simula confirmar: x, z, a (ângulo do olhar)
  obra: null, // a peça que se vai construir
  reforma: null, // o modo construção (tela/reforma.js), ou null
  ordem: null, // a ordem que se está dando a um Pontinho (tela/ordem.js), ou null
  alvo: null, // com o que dá para mexer aqui perto
  pausaMenu: false,
  codigo: null, // da sala aberta
  salvoEm: 0, // hora (performance.now) da última vez que gravou
  segura: -1, // há quanto tempo o botão de usar está apertado; -1 solto
  apertou: null, // id do alvo quando o botão desceu
  repete: 0,
  envio: 0,
  passo: 0, // distância desde o último som de passo
  travado: null, // id do bicho com a mira travada
  especial: 0, // por quantos segundos ainda se espera a vez do especial pedido
  carga: null, // golpe pesado sendo carregado
  impulso: null, // passo do golpe ou do rolamento que falta andar: { a, resta, vel }
  magia: 'agulha', // a escolhida na roda
  setas: false, // o foco está sendo movido pelas setas
  pulso: 0, // próxima vibração do escuro chegando
};
