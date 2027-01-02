// Roupas, capas e mochilas dos bonecos de pano. Servem ao jogador e aos outros (dados/pessoas.js), com o mesmo desenho. Os campos são os de
// ./vestir.js. `artesao: true`: o jogador não faz sozinho, só o artesão da cidade. Nenhuma corta mais que as que já existiam no lugar dela.
export const TRAJES = {
  // ---- cabeça
  lenco: {
    nome: 'Lenço de bandido', pilha: 1, cabeca: 0.04, discreto: 0.95, usos: 120, banca: true, receita: { tecido: 1, capim: 2 },
    diz: 'Corta 4% do dano, segura a areia e os bichos notam você um pouco mais de perto.',
  },
  bandana: {
    nome: 'Bandana', pilha: 1, cabeca: 0.05, esquiva: 0.95, usos: 160, banca: true, artesao: true, receita: { tecido: 2 },
    diz: 'Corta 5% do dano, e a esquiva volta um pouco antes.',
  },
  capuz: {
    nome: 'Capuz de viagem', pilha: 1, cabeca: 0.07, quente: true, usos: 220, banca: true, artesao: true, receita: { tecido: 2, la: 2 },
    diz: 'Corta 7% do dano e aquece na nevasca.',
  },
  chapeuCouro: {
    nome: 'Chapéu de aventura', pilha: 1, cabeca: 0.08, folego: 0.92, usos: 260, banca: true, artesao: true, receita: { couro: 3, pena: 1 },
    diz: 'Corta 8% do dano, e correr cansa 8% menos.',
  },
  chapeuMago: {
    nome: 'Chapéu de mago', pilha: 1, cabeca: 0.05, linha: 1.1, usos: 200, banca: true, artesao: true, receita: { tecido: 4, esporoAzul: 2 },
    diz: 'Corta 5% do dano, e cada golpe rende 10% mais Linha.',
  },
  elmoPenacho: {
    nome: 'Elmo de penacho', pilha: 1, cabeca: 0.18, usos: 650, banca: 'bigorna', artesao: true, receita: { elmoFerro: 1, pena: 4, ferro: 2 },
    diz: 'Corta 18% do dano e dura mais que o de ferro.',
  },
  elmoChifres: {
    nome: 'Elmo de anão', pilha: 1, cabeca: 0.15, gastaFome: 0.95, usos: 480, banca: 'bigorna', artesao: true, receita: { ferro: 3, chifre: 2 },
    diz: 'Corta 15% do dano, e a fome demora um pouco mais.',
  },
  quepe: {
    nome: 'Quepe da guarda', pilha: 1, cabeca: 0.1, folego: 0.95, usos: 300, banca: true, artesao: true, receita: { tecido: 3, couro: 1 },
    diz: 'Corta 10% do dano, e correr cansa 5% menos.',
  },
  // ---- corpo
  macacao: {
    nome: 'Macacão de trabalho', pilha: 1, corpo: 0.16, poupa: 0.8, usos: 220, banca: true, receita: { tecido: 3, corda: 1 },
    diz: 'Corta 16% do dano, e machado e picareta gastam 20% menos.',
  },
  avental: {
    nome: 'Avental de ofício', pilha: 1, corpo: 0.12, gastaFome: 0.9, usos: 200, banca: true, artesao: true, receita: { couro: 2, tecido: 1 },
    diz: 'Corta 12% do dano, e a fome demora 10% mais.',
  },
  jaqueta: {
    nome: 'Jaqueta de bandido', pilha: 1, corpo: 0.28, discreto: 0.92, usos: 260, banca: true, artesao: true, receita: { couro: 6, navalha: 1 },
    diz: 'Corta 28% do dano, e os bichos notam você de mais perto.',
  },
  uniforme: {
    nome: 'Uniforme da guarda', pilha: 1, corpo: 0.34, folego: 0.92, usos: 360, banca: true, artesao: true, receita: { tecido: 5, couro: 2, ferro: 1 },
    diz: 'Corta 34% do dano, e correr cansa 8% menos.',
  },
  tunica: {
    nome: 'Túnica de mago', pilha: 1, corpo: 0.2, linha: 1.12, usos: 260, banca: true, artesao: true, receita: { tecido: 6, cristal: 1 },
    diz: 'Corta 20% do dano, e cada golpe rende 12% mais Linha.',
  },
  cota: {
    nome: 'Cota de malha', pilha: 1, corpo: 0.43, esquiva: 0.92, usos: 480, banca: 'bigorna', artesao: true, receita: { ferro: 6, couro: 2 },
    diz: 'Corta 43% do dano, e a esquiva volta um pouco antes.',
  },
  placas: {
    nome: 'Armadura de guerreiro', pilha: 1, corpo: 0.5, usos: 780, banca: 'bigorna', artesao: true, receita: { armaduraFerro: 1, ferro: 3, tecido: 2 },
    diz: 'Corta metade do dano e dura mais que a de ferro.',
  },
  // ---- pés
  pantufas: {
    nome: 'Pantufas de lã', pilha: 1, pes: 0.02, discreto: 0.88, usos: 140, banca: true, artesao: true, receita: { la: 4 },
    diz: 'Passo macio: os bichos só notam você de mais perto.',
  },
  botinas: {
    nome: 'Botinas de estrada', pilha: 1, pes: 0.06, folego: 0.88, usos: 280, banca: true, artesao: true, receita: { couro: 3, corda: 1 },
    diz: 'Corta 6% do dano, e correr cansa 12% menos.',
  },
  grevas: {
    nome: 'Grevas de malha', pilha: 1, pes: 0.1, anda: 1.03, usos: 420, banca: 'bigorna', artesao: true, receita: { ferro: 2, couro: 2 },
    diz: 'Corta 10% do dano e anda 3% mais rápido.',
  },
  // ---- capa: não corta dano nem se gasta
  capaViagem: {
    nome: 'Capa de viagem', pilha: 1, capa: true, seca: true, banca: true, receita: { tecido: 3, resina: 2 },
    diz: 'A chuva não apaga a tocha que você segura.',
  },
  capaBandido: {
    nome: 'Capa de bandido', pilha: 1, capa: true, discreto: 0.85, banca: true, artesao: true, receita: { tecido: 4, carvao: 2 },
    diz: 'Os bichos só notam você 15% mais de perto.',
  },
  mantoLa: {
    nome: 'Manto de lã', pilha: 1, capa: true, quente: true, banca: true, artesao: true, receita: { la: 6, couro: 1 },
    diz: 'Aquece na nevasca, por cima de qualquer roupa.',
  },
  capaGuarda: {
    nome: 'Capa da guarda', pilha: 1, capa: true, folego: 0.92, banca: true, artesao: true, receita: { tecido: 4, ferro: 1 },
    diz: 'Correr cansa 8% menos.',
  },
  mantoEstrelado: {
    nome: 'Manto estrelado', pilha: 1, capa: true, linha: 1.08, banca: true, artesao: true, receita: { tecido: 5, cristal: 1 },
    diz: 'Cada golpe rende 8% mais Linha.',
  },
  // ---- mochilas, da rústica à sofisticada. O número é o total de espaços
  trouxaVara: { nome: 'Trouxa na vara', pilha: 1, mochila: 16, receita: { tecido: 1, graveto: 3 }, outras: [{ capim: 4, graveto: 4 }], diz: 'Mais 4 espaços.' },
  cesto: { nome: 'Cesto de vime', pilha: 1, mochila: 18, banca: true, artesao: true, receita: { graveto: 12, corda: 2 }, diz: 'Mais 6 espaços.' },
  mochilaCacador: { nome: 'Mochila de caçador', pilha: 1, mochila: 22, banca: true, artesao: true, receita: { peleGrossa: 2, couro: 3, osso: 2 }, diz: 'Mais 10 espaços.' },
  malaCouro: { nome: 'Mala de couro', pilha: 1, mochila: 24, banca: true, artesao: true, receita: { couro: 6, tecido: 2, ferro: 1 }, diz: 'Mais 12 espaços.' },
  mochilaRelojoeiro: { nome: 'Mochila de relojoeiro', pilha: 1, mochila: 30, banca: true, artesao: true, receita: { couro: 5, ferro: 4, cristal: 1 }, diz: 'Mais 18 espaços.' },
  mochilaoSobrevivente: {
    nome: 'Mochilão de sobrevivente', pilha: 1, mochila: 32, banca: true, artesao: true, receita: { mochilaGrande: 1, tora: 4, corda: 6, sucata: 4, tecido: 4 },
    diz: 'Mais 20 espaços: panela, corda, galhos e a cama enrolada.',
  },
};
