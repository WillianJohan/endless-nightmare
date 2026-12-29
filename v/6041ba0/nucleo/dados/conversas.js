// O que cada tipo de gente diz. As pistas do que ele quer moram aqui, em PAPO: `neutro` qualquer um diz; `negocio` é de quem veio
// trocar e fala do que precisa; `cilada` é de quem pergunta demais (se você está só, o que carrega) ou tem pressa; `sede` é do vampiro
// disfarçado (nucleo/vampiro.js). A tela recebe só o número da fala, nunca a intenção.
export const PAPO = {
  amigo: {
    neutro: [
      'Tocha na mão não segura os do avesso. Luz forte, sim: fogueira, lampião.',
      'Com a barriga quase cheia a ferida fecha sozinha. Coma antes de brigar.',
      'Bicho avisa antes de atacar. Espere o aviso e saia com o dash.',
      'Baú e bancada a até vinte passos servem: não precisa carregar tudo.',
      'Pedregulho, rocha e veio de ferro só saem com picareta.',
      'O fogo cozinha sozinho. Ponha a carne e vá cuidar de outra coisa.',
      'Perto do amanhecer o fogo fraco é o que eles esperam. Guarde lenha.',
      'Uma plaquinha na porta de casa já me salvou de me perder.',
    ],
    sede: ['Que fogo forte o seu. Não quer conversar mais para lá?', 'Você tem uma cor tão boa. Dorme bem?', 'Faz uns duzentos anos que não passo por aqui. Dias! Eu disse dias.'],
  },
  desconfiado: {
    neutro: ['Fica aí. Não te conheço.', 'Se for dividir a comida, a gente conversa.', 'Já me enganaram neste caminho.'],
    sede: ['Não olho para o fogo. Arde a vista, só isso.', 'Dá para ouvir o seu coração daqui. Digo, o silêncio.', 'De dia? De dia eu durmo. Todo mundo dorme, não?'],
  },
  bandido: {
    assalto: ['Fala logo, que a minha paciência é curta.', 'Tem comida aí? Então eu tô ouvindo.', 'Você tem coragem. Ou não tem juízo.'],
    neutro: ['Calma. Se eu quisesse briga, já tinha começado.', 'A cara é feia, mas a conversa é boa.'],
    negocio: ['Hoje é dia de folga. Só quero me livrar dessa carga.', 'Olha com calma. Não gostou, cada um segue o seu rumo.'],
    cilada: ['Você anda sempre sozinho por aqui?', 'Bolsa pesada, hein? Chega mais, deixa eu ver.', 'Aqui ninguém escuta a gente. Melhor assim.'],
  },
  guerreiro: {
    neutro: ['Já guardei portão de muita vila. Hoje guardo só a estrada.', 'Lâmina boa se conhece pelo barulho.'],
    negocio: ['Ando com ferro demais e comida de menos.', 'Troca justa, aperto de mão, e boa viagem.', 'Pode examinar a peça. Eu espero.'],
    cilada: ['Ninguém veio com você? Tem certeza?', 'Essa arma aí... você sabe usar?', 'Fica mais perto. Não gosto de falar alto.'],
    sede: ['Servi a um rei. O bisavô deste, acho.', 'Prata, não. Me dá coceira.', 'Belo pescoço. Digo, belo elmo ficaria aí.'],
  },
  anao: {
    neutro: ['Pedra não mente. Gente, às vezes.', 'Este machado é mais velho que o seu avô.', 'Baixinho é o cogumelo. Eu sou compacto.'],
    negocio: ['Bati este ferro ontem. Ainda está quente de orgulho.', 'Três dias sem carne assada! Vamos aos negócios.', 'Conto cada prego, e conto direito.'],
    cilada: ['Quanto pesa essa sua bolsa? Só curiosidade.', 'Meu preço é ótimo. Não pergunte por quê.', 'Não olha para trás, não. Não é nada.'],
  },
  mago: {
    neutro: ['As estrelas falaram de você. Falam de todo mundo, aliás.', 'O avesso também sonha. Eu já ouvi.', 'Este cajado já foi um galho muito teimoso.'],
    negocio: ['Preciso de esporo azul para um chá. Só um chá.', 'Leve o frasco, mas não sacuda. É sério.', 'Troco o que sei fazer pelo que não sei achar.'],
    cilada: ['Você brilha tanto... quanto nível guarda aí dentro?', 'Chegue mais. O feitiço, digo, o negócio é de perto.', 'Alguém sentiria a sua falta até o anoitecer?'],
  },
  faquista: {
    assalto: ['Rápido, que a minha mão coça.', 'Fala. Mas fala parado.'],
    neutro: ['Psiu. Fala baixo.', 'Nove dedos, dez facas. Não pergunta.'],
    negocio: ['Tudo achado, nada roubado. Quase nada.', 'Quero sumir daqui mais leve. Escolhe logo.'],
    cilada: ['Vira um pouquinho... belas costas. Digo, bela mochila.', 'Só nós dois aqui? Que coisa boa.', 'Mostra o que você tem, que eu mostro o que eu tenho.'],
  },
  capanga: {
    assalto: ['Chefe mandou bater. Mas pode falar.', 'Hã? Fala devagar.'],
    neutro: ['Eu sou grande porque como muito.', 'Me mandaram pensar menos. Obedeci.'],
    negocio: ['Chefe me largou. Vendo tudo.', 'Troca comigo? Não sei fazer conta, então é justo.'],
    cilada: ['Era para eu sorrir primeiro. Pronto, sorri.', 'O plano é você chegar pertinho. Que plano? Nenhum.', 'Fica parado aí. Tá bom assim. Tá ótimo.'],
  },
};
// de longe, chamando: igual para quem quer negócio e para quem arma cilada
export const CHAMADO = {
  // estes dois só chamam de noite
  amigo: ['Ei! Que bom achar alguém acordado.', 'Boa noite! Posso chegar?'],
  desconfiado: ['Tem alguém aí? Me perdi.', 'Não atira. Só quero companhia.'],
  bandido: ['Ei! Sem faca hoje. Só negócio.', 'Psiu, você aí. Tenho coisa boa.'],
  guerreiro: ['Alto! Quer ver uma boa arma?', 'Ei, viajante! Uma palavrinha.'],
  anao: ['Ô de cima! Tenho ferro bom aqui!', 'Pare um pouco! Quem anda demais gasta a bota.'],
  mago: ['Ah, na hora certa! Aproxime-se.', 'Você aí, da sorte estranha! Venha cá.'],
  faquista: ['Psiu. Aqui.', 'Quer coisa rara? Barato?'],
  capanga: ['Oi. Eu vendo coisa.', 'Você! Vem ver!'],
};
// a cilada: na hora de cobrar, quando paga, quando o blefe cola ou não, e quando não há o que levar
export const COBRANCA = {
  bandido: ['Folga acabou. Paga ou apanha.'],
  guerreiro: ['Esta estrada é minha. Pague e passe.'],
  anao: ['Agora a balança pende para o meu lado. Pague!'],
  mago: ['O círculo já está fechado. Pague, ou queime.'],
  faquista: ['Achou que era de graça? Passa pra cá.'],
  capanga: ['Agora eu lembrei o plano. Dá tudo. Ou um pouco.'],
};
export const DESFECHO = {
  pagou: ['Sábia escolha. Boa viagem.', 'Foi um prazer. Nunca me viu.', 'Viu? Ninguém se machucou.'],
  colou: ['Hã... era brincadeira. Pode passar.', 'Não vale a encrenca. Vai, vai.', 'Tá bom! Eu já estava de saída.'],
  furou: ['Mentira! Dá pra ver na sua cara.', 'Boa tentativa. Agora apanha.', 'Conta outra!'],
  vazio: ['Bolsa vazia? Que tristeza. Some daqui.', 'Você tem menos que eu. Vai embora.'],
};
export const AMEACA = ['Larga a bolsa ou apanha!', 'Esse caminho tem pedágio.', 'Péssimo dia pra passar aqui.', 'Vou ficar com as suas coisas.'];
export const REVIDE = ['Chega! Agora você vai ver.', 'Eu avisei. Sai de perto!'];

// Para quem é amigo, cada um continua falando do jeito dele. `{nome}` é o amigo
export const FALAS_DE_AMIGO = {
  // solto, por perto
  amigo: {
    solto: ['Bom te ver, {nome}! Senta um pouco.', 'Catei umas coisas por aí. Quer trocar?', 'Se o lobo só rosna, ainda dá tempo de sair.', 'Hoje o dia está bom pra andar.'],
    junto: ['Vamos. Eu cuido das suas costas.', 'Quando escurecer, fico perto do fogo.', 'Não ando muito longe de você.'],
    virou: ['Agora somos amigos, {nome}. Pra sempre!'],
    reviu: ['{nome}! Que bom te achar de novo.', 'Olha só quem está aqui: {nome}!'],
    bravo: ['Isso doeu, {nome}! Me dá um tempo.', 'Ai! Olha onde bate!'],
    partiu: ['Vou cuidar da vida, mas eu volto.', 'A gente se vê por aí, amigo.'],
  },
  desconfiado: {
    solto: ['Ah, é você. Pode chegar.', 'Durmo com um olho aberto. Você devia também.', 'De você eu não desconfio. Do resto, sim.'],
    junto: ['Vai na frente. Eu olho para trás.', 'Tem alguém ali? Não? Então tá.', 'Fico por perto. Não conta pra ninguém.'],
    virou: ['Tá bom, {nome}. Em você eu confio.'],
    reviu: ['Quem vem lá? Ah, {nome}.', 'Reconheci o seu passo, {nome}.'],
    bravo: ['Eu sabia que não devia confiar... Sai, {nome}.', 'Bateu por quê?!'],
    partiu: ['Vou indo. Não me siga.', 'Preciso ficar um pouco sozinho. Depois eu apareço.'],
  },
  bandido: {
    solto: ['Relaxa, {nome}. De você eu não roubo.', 'Tô de olho num otário ali adiante. Você não viu nada.', 'Se o guarda perguntar, eu tava com você.', 'Bolsa bonita. Calma, tô brincando.'],
    junto: ['Aponta quem é que eu resolvo.', 'O que cair no chão a gente racha.', 'Anda logo, antes que eu mude de ideia.'],
    virou: ['Tá certo, {nome}. Mexeu com você, mexeu comigo.'],
    reviu: ['Passa a bolsa! ...Ah, é você, {nome}.', 'E aí, {nome}. Não me viu, hein?'],
    bravo: ['Perdeu o juízo, {nome}?! Some da minha frente.', 'Se fosse outro, já estava no chão.'],
    partiu: ['Tenho um serviço pra fazer. Depois eu volto.', 'Fui. Se perguntarem, não me conhece.'],
  },
  guerreiro: {
    solto: ['Descansa, {nome}. O primeiro turno é meu.', 'Trouxe umas peças. Para você, preço de amigo.', 'Dois golpes seguidos: ninguém espera o segundo.'],
    junto: ['Escudo eu não tenho. Tem eu.', 'Na frente ou atrás, você escolhe.', 'Marcha boa. Dá para ir longe.'],
    virou: ['Minha espada é sua, {nome}. Palavra de guerreiro.'],
    reviu: ['{nome}! A estrada te tratou bem?', 'Baixar armas: é {nome}.'],
    bravo: ['Isso é treino ou é briga, {nome}?', 'Guarda essa mão, antes que eu esqueça quem você é.'],
    partiu: ['Tenho uma ronda a fazer. Eu volto.', 'O dever chama. Até logo.'],
  },
  anao: {
    solto: ['Senta, {nome}! De pé você me dá torcicolo.', 'Achei uma pedra linda. Não, não vendo.', 'Amigo meu não passa frio nem fome.'],
    junto: ['Pernas curtas, passo firme!', 'Deixa os grandes comigo. Caem de mais alto.', 'Se achar ferro, eu vi primeiro.'],
    virou: ['Pela minha barba, {nome}: amigo até a pedra virar pó!'],
    reviu: ['{nome}! Reconheci pela canela!', 'Ora se não é {nome}! Trouxe carne?'],
    bravo: ['Na barba não, {nome}!', 'Bate em alguém do seu tamanho!'],
    partiu: ['A bigorna está com saudade. Eu volto.', 'Vou ver umas pedras. Não me espere acordado.'],
  },
  mago: {
    solto: ['Eu sabia que você viria, {nome}. Quase sabia.', 'Sente-se. O fogo hoje está de bom humor.', 'Tem um esporo no seu ombro. Não mexa, ele gosta de você.'],
    junto: ['Fique perto. Longe demais, eu erro.', 'Se eu disser "abaixe", abaixe.', 'Este caminho é novo. Ou eu é que sou velho.'],
    virou: ['Estava escrito, {nome}. Fui eu que escrevi.'],
    reviu: ['{nome}! As estrelas atrasaram, você não.', 'Ah, {nome}. Senti cheiro de confusão.'],
    bravo: ['Eu podia ter virado você em sapo, {nome}!', 'Ai! No joelho dos presságios!'],
    partiu: ['Preciso consultar a lua. Eu volto.', 'Um chá me espera noutro lugar.'],
  },
  faquista: {
    solto: ['Contei meus dedos: ainda nove. Tudo certo, {nome}.', 'Sua bolsa está aberta. Fechei para você.', 'Se sumir alguma coisa, não fui eu. Desta vez.'],
    junto: ['Vou pela sombra. Finge que não me conhece.', 'Eu bato e saio. Você segura.', 'Passo leve, {nome}. Aprende comigo.'],
    virou: ['De você eu não tiro nem um botão, {nome}.'],
    reviu: ['Bu. Sou eu, {nome}.', 'Te sigo faz um tempão, {nome}. Anda de lado, viu?'],
    bravo: ['Ei! Essa eu devolvo, {nome}. Um dia.', 'Eu com dez facas e você me bate?'],
    partiu: ['Fui. Não olha para onde.', 'Tenho uma janela aberta para visitar. Até.'],
  },
  capanga: {
    solto: ['{nome} é amigo. Amigo não apanha.', 'Tem comida? Eu tenho fome. Sempre.', 'Você é meu chefe agora? Não? Que pena.'],
    junto: ['Quem eu amasso?', 'Eu vou na frente. Não caibo atrás.', 'Tô indo, {nome}. Espera.'],
    virou: ['{nome} legal. {nome} meu amigo. Pronto.'],
    reviu: ['{nome}! {nome}! Olha, é {nome}!', 'Eu conheço você! É {nome}!'],
    bravo: ['Doeu aqui dentro, {nome}.', 'Por quê? Eu fui bonzinho!'],
    partiu: ['Vou procurar comida. Muita.', 'Tchau. Eu acho o caminho de volta. Acho.'],
  },
};

// todas as falas de quem não é amigo, em fila: o viajante guarda o número da dele (`v.fala`)
export const falasDoTipo = (tipo) => Object.values(PAPO[tipo]).flat();
// quais desses números ele pode dizer agora: as neutras e as do que ele quer. O assalto não tem neutra
export function falasDaVez(tipo, intencao) {
  const pode = new Set(intencao === 'assalto' ? ['assalto'] : ['neutro', intencao]);
  let k = 0;
  return Object.entries(PAPO[tipo]).flatMap(([grupo, lista]) => lista.map(() => [grupo, k++])).filter(([g]) => pode.has(g)).map(([, n]) => n);
}
