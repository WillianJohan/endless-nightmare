// Os Pontinhos: pontos que Lume deixou soltos quando costurou o mundo. Tempo em segundos, distância em blocos. As regras estão em
// ../pontinhos/. Pontinho novo: uma ficha em PONTINHOS com um `jeito` que já existe (../pontinhos/oficios.js) e o desenho dele.
export const PONTINHO = {
  porMundo: 24, // conquistados, no mundo inteiro
  animados: 12, // quantos se mexem na tela; os outros ficam parados
  alcance: 12, // da origem ao destino
  casa: 24, // do cestinho até onde trabalha
  vel: 1.9,
  pausa: 0.6, // o gesto de pegar ou soltar, antes de sair andando
  olha: 2, // parado à espera, de quanto em quanto confere se há serviço
  come: 600, // quanto trabalho rende uma comida: um dia inteiro
  comida: 20, // quanto cabe de cada comida no cestinho
  refaz: { la: 2 },
  medo: 6, // no escuro da noite, quanto aguenta antes de o Avesso descosturar
  nome: 12, // letras
  bloco: 30, // a recuperação de quem ficou longe anda de tanto em tanto
  longe: 1800, // e refaz no máximo os três primeiros dias
};
// mineradores, fornalhas, costuradeiras e torres que cabem numa região: o chunk da máquina e os oito em volta
export const MAQUINAS_POR_REGIAO = 16;

// `jeito` é o ofício. `quer` conquista e `come` sustenta. `aparece`: em que hora e onde o solto é visto (`perto` é uma peça que se colhe; `desde`, o
// primeiro dia; `caverna`, só lá embaixo).
export const PONTINHOS = {
  novelo: {
    nome: 'Novelo', jeito: 'leva', leva: 8, espera: 10, come: 'trigo', quer: { la: 3 },
    aparece: { fase: 'dia', bioma: 'campina' },
    diz: 'Leva até 8 itens de um baú ou máquina a outro.',
    nomes: ['Fofo', 'Bolota', 'Rolinho', 'Pompom', 'Chumaço', 'Enrolado', 'Tufo', 'Meada'],
  },
  pavio: {
    nome: 'Pavio', jeito: 'abastece', leva: 4, espera: 0, abaixo: 60, come: 'resina', quer: { vagalume: 3 },
    aparece: { fase: 'entardecer' },
    diz: 'Tira lenha do baú e não deixa o fogo apagar.',
    nomes: ['Faísca', 'Brasa', 'Toco', 'Lampejo', 'Fagulha', 'Pingo', 'Morno', 'Cera'],
  },
  tesourinha: {
    nome: 'Tesourinha', jeito: 'colhe', leva: 12, espera: 0, volta: 5, come: 'semente', quer: { trigo: 3 },
    aparece: { fase: 'dia', perto: 12 },
    diz: 'Colhe os canteiros em volta e guarda no baú.',
    nomes: ['Tique', 'Picote', 'Zás', 'Retalhinho', 'Bico', 'Fiapo', 'Lasquinha', 'Recorte'],
  },
  // `rapido`: quanto do tempo a máquina ganha a mais
  dedal: {
    nome: 'Dedal', jeito: 'aperta', leva: 0, rapido: 0.25, come: 'carvao', quer: { carvao: 4 },
    aparece: { caverna: true },
    diz: 'Fica ao lado de uma máquina e a deixa 25% mais rápida.',
    nomes: ['Tilim', 'Botina', 'Lata', 'Batuque', 'Sininho', 'Copinho', 'Pingente', 'Ferrinho'],
  },
  agulheta: {
    nome: 'Agulheta', jeito: 'conserta', leva: 0, volta: 5, conserta: { vida: 10, cada: 10 }, come: 'sucata', quer: { navalha: 2 },
    aparece: { fase: 'dia', desde: 6 },
    diz: 'Conserta aos poucos o que os monstros quebraram em volta.',
    nomes: ['Pontinha', 'Remenda', 'Alinhavo', 'Bainha', 'Zigue', 'Espeto', 'Finura', 'Caseado'],
  },
};
// o que se guarda no cestinho para eles
export const COMIDAS_DO_CESTO = [...new Set(Object.values(PONTINHOS).map((f) => f.come))];

// os soltos: um por pessoa, que aparece de surpresa, chega perto de quem tem o que ele quer e vai embora quando a hora passa
export const SOLTO = { cada: 2, chance: 0.05, folga: 60, nasce: [8, 14], some: 32, anda: 4, espera: [2, 6], chega: 9, junto: 1.7, vel: 1.4 };
