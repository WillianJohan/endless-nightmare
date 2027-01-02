// Cada bicho tem a versão de dia e a do avesso. `quebra` é o dano por golpe em construção. `peso` divide o empurrão e `firme`
// diz que golpe interrompe o aviso: 0 qualquer um, 1 o terceiro do combo ou o pesado, 2 só o pesado.
// `corpo` (em cada versão) é a meia largura do tronco DESENHADO, em blocos: é o que separa os corpos. Mudou a arte, mude aqui.
const GUARDIAO = {
  corpo: 1.5, nome: 'Guardião de Pedra', vida: 460, dano: 30, vel: 2.6, ve: 11, desiste: 17, alcance: 2.7, ritmo: 2.6, prepara: 0.95, quebra: 40,
  golpe: 'area',
  larga: { coracao: 1, cristal: 3 },
};
// inseto (`manso`): não vira, não luta e não apanha; `pega` é o que a mão tira dele
const inseto = (nome, vel, mais = {}) => {
  const so = { corpo: 0.2, nome, vida: 1, vel, ve: 0, desiste: 0 };
  return { manso: true, voa: true, peso: 0.2, firme: 0, raio: 0.15, larga: {}, ...mais, dia: so, avesso: so };
};
// monstrinho (`diurno`): manso ou bobo de dia; no escuro vira monstrão ou se esconde. `noite`: `de` é a primeira noite em que vira, e
// a menos de `um` blocos da casa de outro já virado ele se esconde. No avesso, `raio`, `peso` e `firme` valem no lugar dos gerais (o
// `raio` só para apanhar: para andar vale o de sempre) e `especial` é o golpe próprio, explicado em ../monstroes.js
const diurno = (geral, dia, avesso) => ({ diurno: true, firme: 0, ...geral, dia, avesso });
// as duas fadinhas viram a mesma mariposa
const MARIPOSA = {
  corpo: 1, raio: 0.5, peso: 2, firme: 2, nome: 'Mariposa do Avesso', vida: 720, dano: 30, vel: 3.7, ve: 12, desiste: 20, alcance: 6, ritmo: 1.5,
  prepara: 0.75, quebra: 8, golpe: 'investida', velGolpe: 9,
  especial: { jeito: 'leque', de: 2.5, ate: 8, cada: 5, prepara: 0.7, quantas: 5, abre: 0.3, vel: 8, longe: 9, dano: 18 },
  larga: { pena: 2, cristal: 1, navalha: 1 },
};
// quem não luta nem apanha: o inseto sempre, a fadinha enquanto não vira
export const manso = (b) => !!BICHOS[b.tipo]?.manso && !b.virou;
// bicho comum que nunca vira (`noEscuro`): 'some' se esconde à noite, 'fica' continua o mesmo a noite inteira
const semAvesso = (noEscuro, geral, dia) => ({ firme: 0, noEscuro, ...geral, dia, avesso: dia });
// quem tem a versão do avesso
export const temAvesso = (tipo) => !BICHOS[tipo].noEscuro && (!BICHOS[tipo].manso || !!BICHOS[tipo].diurno);
// `voa`: passa por cima de árvore, construção e água
export const BICHOS = {
  coelho: {
    peso: 0.8,
    firme: 0,
    raio: 0.3,
    larga: { carne: 1 },
    cai: true,
    dia: {
      corpo: 0.5, nome: 'Coelho', vida: 10, vel: 5, ve: 5, desiste: 10, foge: true, arranco: 6.2, folego: 1.5, cansa: 3.5,
      lento: 2.6,
    },
    avesso: {
      corpo: 0.8,
      nome: 'Lebre Navalha',
      vida: 30,
      dano: 8,
      vel: 4.6,
      ve: 10,
      desiste: 18,
      alcance: 1,
      ritmo: 1.2,
      prepara: 0.4,
      quebra: 4,
      larga: { navalha: 1 },
    },
  },
  sapo: {
    peso: 0.9,
    firme: 0,
    raio: 0.3,
    larga: { carne: 1 },
    cai: true,
    dia: { corpo: 0.7, nome: 'Sapo', vida: 20, vel: 3, ve: 4, desiste: 8, foge: true, arranco: 5, folego: 1, cansa: 3, lento: 2 },
    avesso: {
      corpo: 0.85,
      nome: 'Sapo Corrosivo',
      vida: 60,
      dano: 12,
      vel: 2.8,
      ve: 10,
      desiste: 16,
      alcance: 6,
      ritmo: 2.5,
      prepara: 0.6,
      quebra: 8,
      golpe: 'cuspe',
      larga: { glandula: 1 },
    },
  },
  cervo: {
    peso: 1.3,
    firme: 1,
    raio: 0.45,
    larga: { carne: 2, couro: 2 },
    dia: { corpo: 1.0, nome: 'Cervo', vida: 40, vel: 5.5, ve: 8, desiste: 16, foge: true, arranco: 6.5, folego: 2, cansa: 4, lento: 2.8 },
    avesso: {
      corpo: 1.0,
      nome: 'Galhada',
      vida: 90,
      dano: 18,
      vel: 3.6,
      ve: 11,
      desiste: 18,
      alcance: 7,
      ritmo: 4,
      prepara: 0.7,
      quebra: 10,
      golpe: 'investida',
      velGolpe: 8,
      larga: { chifre: 1 },
    },
  },
  javali: {
    peso: 1.6,
    firme: 1,
    raio: 0.45,
    larga: { carne: 3, couro: 1 },
    dia: { corpo: 1.1, nome: 'Javali', vida: 60, dano: 10, vel: 3.8, ve: 0, desiste: 12, alcance: 1.2, ritmo: 1.5, prepara: 0.4 },
    avesso: {
      corpo: 1.15,
      nome: 'Javali Rachado',
      vida: 120,
      dano: 20,
      vel: 3.9,
      ve: 10,
      desiste: 18,
      alcance: 1.3,
      ritmo: 1.6,
      prepara: 0.5,
      quebra: 20,
      larga: { chifre: 1 },
    },
  },
  urso: {
    peso: 3,
    firme: 2,
    raio: 0.6,
    larga: { carne: 4, couro: 3 },
    dia: { corpo: 1.15, nome: 'Urso', vida: 150, dano: 20, vel: 3.6, ve: 4, desiste: 14, alcance: 1.6, ritmo: 2, prepara: 0.5 },
    avesso: {
      corpo: 1.3,
      nome: 'Urso do Avesso',
      vida: 400,
      dano: 35,
      vel: 3,
      ve: 14,
      desiste: 24,
      alcance: 2.5,
      ritmo: 3,
      prepara: 1,
      quebra: 30,
      golpe: 'area',
      larga: { coracao: 1 },
    },
  },
  raposa: {
    peso: 0.9,
    firme: 0,
    raio: 0.35,
    larga: { carne: 1 },
    dia: {
      corpo: 0.72,
      nome: 'Raposa',
      vida: 25,
      vel: 5,
      ve: 6,
      desiste: 12,
      foge: true,
      rouba: 10,
      arranco: 6,
      folego: 2,
      cansa: 3,
      lento: 3,
    },
    avesso: {
      corpo: 0.85,
      nome: 'Raposa Espectral',
      vida: 55,
      dano: 12,
      vel: 4.4,
      ve: 11,
      desiste: 18,
      alcance: 1.1,
      ritmo: 1,
      prepara: 0.45,
      quebra: 6,
      some: 2,
      salto: 10, // o mais longe que reaparece de onde sumiu
      larga: { navalha: 1 },
    },
  },
  lobo: {
    peso: 1.3,
    firme: 1,
    raio: 0.45,
    larga: { carne: 2, couro: 2 },
    dia: {
      corpo: 1.15, nome: 'Lobo', vida: 45, dano: 8, vel: 4.4, ve: 7, desiste: 14, alcance: 1.2, ritmo: 2.4, prepara: 0.5,
      bando: true,
    },
    avesso: {
      corpo: 1.15,
      nome: 'Lobo Rasgado',
      vida: 85,
      dano: 15,
      vel: 4,
      ve: 12,
      desiste: 20,
      alcance: 1.3,
      ritmo: 1.6,
      prepara: 0.5,
      quebra: 12,
      uiva: { raio: 25, prepara: 0.8, espera: 25 },
      larga: { chifre: 1 },
    },
  },
  corvo: {
    peso: 0.6,
    firme: 0,
    raio: 0.25,
    larga: { carne: 1 },
    dia: { corpo: 0.5, nome: 'Corvo', vida: 8, vel: 6, ve: 6, desiste: 12, foge: true, grasna: 40 },
    avesso: {
      corpo: 0.6,
      nome: 'Revoada',
      vida: 40,
      dano: 4,
      vel: 3.6,
      ve: 11,
      desiste: 18,
      alcance: 1,
      ritmo: 2.6,
      prepara: 0.5,
      quebra: 3,
      golpe: 'nuvem',
      nuvem: { dura: 2, cada: 0.5, espanta: 6 },
      larga: { glandula: 1 },
    },
  },
  rato: {
    peso: 0.6,
    firme: 0,
    raio: 0.22,
    larga: { carne: 1 },
    cai: true,
    dia: { corpo: 0.35, nome: 'Rato', vida: 6, vel: 4, ve: 5, desiste: 9, foge: true, arranco: 5.6, folego: 1.6, cansa: 2.5, lento: 3 },
    avesso: {
      corpo: 0.6,
      nome: 'Rato de Alfinete',
      vida: 24,
      dano: 6,
      vel: 4.4,
      ve: 9,
      desiste: 16,
      alcance: 1,
      ritmo: 1.3,
      prepara: 0.4,
      quebra: 3,
      larga: { navalha: 1 },
    },
  },
  gaviao: {
    voa: true,
    peso: 0.8,
    firme: 0,
    raio: 0.3,
    larga: { carne: 1, pena: 2 },
    dia: { corpo: 0.7, nome: 'Gavião', vida: 22, vel: 6, ve: 0, desiste: 16 },
    avesso: {
      corpo: 0.9,
      nome: 'Gavião de Arame',
      vida: 60,
      dano: 13,
      vel: 4,
      ve: 12,
      desiste: 19,
      alcance: 5,
      ritmo: 3.4,
      prepara: 0.7,
      quebra: 6,
      golpe: 'investida',
      velGolpe: 8,
      larga: { pena: 2, navalha: 1 },
    },
  },
  // ---- a gente da mata. `sai: 'tarde'`: passa o dia escondido e só aparece no entardecer; `passaro`: pousa e só voa de susto
  // (../passaros.js)
  alce: {
    peso: 2.4, firme: 1, raio: 0.55, larga: { carne: 4, couro: 3 },
    dia: { corpo: 1.2, nome: 'Alce', vida: 110, dano: 18, vel: 4.4, ve: 0, desiste: 13, alcance: 1.6, ritmo: 2.2, prepara: 0.6 },
    avesso: {
      corpo: 1.25, nome: 'Alce Candelabro', vida: 220, dano: 26, vel: 3.3, ve: 11, desiste: 18, alcance: 7, ritmo: 3.4, prepara: 0.85, quebra: 20,
      golpe: 'investida', velGolpe: 8.5, larga: { chifre: 2 },
    },
  },
  cachorro: {
    peso: 1.1, firme: 0, raio: 0.38, larga: { carne: 1, couro: 1 },
    dia: { corpo: 0.85, nome: 'Cachorro do mato', vida: 34, dano: 6, vel: 4.3, ve: 5.5, desiste: 12, alcance: 1.1, ritmo: 2.2, prepara: 0.5, bando: true },
    avesso: {
      corpo: 0.95, nome: 'Cachorro Descosturado', vida: 70, dano: 13, vel: 4.2, ve: 11, desiste: 18, alcance: 1.2, ritmo: 1.4, prepara: 0.45, quebra: 8,
      larga: { navalha: 1 },
    },
  },
  gato: {
    peso: 0.8, firme: 0, raio: 0.3, larga: { carne: 1, couro: 1 },
    dia: { corpo: 0.62, nome: 'Gato do mato', vida: 22, vel: 4.8, ve: 6, desiste: 11, foge: true, arranco: 6.1, folego: 2, cansa: 3, lento: 3 },
    avesso: {
      corpo: 0.8, nome: 'Gato de Garra', vida: 55, dano: 13, vel: 4.4, ve: 11, desiste: 18, alcance: 4, ritmo: 2.6, prepara: 0.55, quebra: 5,
      golpe: 'investida', velGolpe: 9, larga: { navalha: 1 },
    },
  },
  macaquinho: {
    peso: 0.7, firme: 0, raio: 0.28, larga: { carne: 1, fruta: 1 },
    dia: { corpo: 0.5, nome: 'Macaquinho', vida: 16, vel: 4.8, ve: 3.6, desiste: 9, foge: true, rouba: 12, arranco: 6, folego: 2.2, cansa: 3, lento: 3 },
    avesso: {
      corpo: 0.7, nome: 'Macaco Marionete', vida: 50, dano: 10, vel: 3.6, ve: 11, desiste: 17, alcance: 6, ritmo: 2.5, prepara: 0.6, quebra: 6,
      golpe: 'cuspe', larga: { corda: 1 },
    },
  },
  cobra: {
    peso: 0.7, firme: 0, raio: 0.26, larga: { carne: 1 }, cai: true,
    dia: { corpo: 0.5, nome: 'Cobra', vida: 16, dano: 6, vel: 2.6, ve: 1.6, desiste: 5, alcance: 1.1, ritmo: 2.4, prepara: 0.65 },
    avesso: {
      corpo: 0.8, nome: 'Cobra de Linha', vida: 60, dano: 12, vel: 3, ve: 10, desiste: 16, alcance: 5.5, ritmo: 2.6, prepara: 0.65, quebra: 6,
      golpe: 'cuspe', larga: { glandula: 1 },
    },
  },
  ourico: {
    peso: 0.7, firme: 0, raio: 0.24, larga: { carne: 1 }, cai: true, sai: 'tarde',
    dia: { corpo: 0.42, nome: 'Ouriço', vida: 14, vel: 2.2, ve: 3, desiste: 6, foge: true, arranco: 3.2, folego: 1.2, cansa: 3, lento: 1.6 },
    avesso: {
      corpo: 0.8, nome: 'Ouriço Alfineteiro', vida: 65, dano: 14, vel: 3, ve: 10, desiste: 16, alcance: 2, ritmo: 2.6, prepara: 0.75, quebra: 10,
      golpe: 'area', larga: { navalha: 2 },
    },
  },
  texugo: {
    peso: 1.3, firme: 1, raio: 0.36, larga: { carne: 2, couro: 1 }, sai: 'tarde',
    dia: { corpo: 0.75, nome: 'Texugo', vida: 45, dano: 9, vel: 3.5, ve: 0, desiste: 9, alcance: 1.1, ritmo: 1.8, prepara: 0.5 },
    avesso: {
      corpo: 0.9, nome: 'Texugo Cavador', vida: 105, dano: 17, vel: 3.7, ve: 10, desiste: 17, alcance: 1.2, ritmo: 1.6, prepara: 0.5, quebra: 18,
      larga: { chifre: 1 },
    },
  },
  sapinho: semAvesso('some', { peso: 0.5, raio: 0.2, larga: { carne: 1 }, cai: true }, {
    corpo: 0.32, nome: 'Sapinho', vida: 6, vel: 2.8, ve: 3, desiste: 7, foge: true, arranco: 4.8, folego: 1, cansa: 2.5, lento: 1.8,
  }),
  esquilo: semAvesso('some', { peso: 0.5, raio: 0.22, larga: { carne: 1 }, cai: true }, {
    corpo: 0.36, nome: 'Esquilo', vida: 7, vel: 4.4, ve: 5, desiste: 9, foge: true, arranco: 6, folego: 1.8, cansa: 2.5, lento: 3,
  }),
  papagaio: semAvesso('some', { voa: true, passaro: true, peso: 0.5, raio: 0.22, larga: { carne: 1, pena: 1 } }, {
    corpo: 0.4, nome: 'Papagaio', vida: 9, vel: 5.4, ve: 4.5, desiste: 9, foge: true,
  }),
  picapau: semAvesso('some', { voa: true, passaro: true, peso: 0.5, raio: 0.22, larga: { carne: 1, pena: 1 } }, {
    corpo: 0.36, nome: 'Pica-pau', vida: 8, vel: 5.6, ve: 4, desiste: 9, foge: true,
  }),
  coruja: semAvesso('fica', { voa: true, peso: 0.8, raio: 0.28, larga: { carne: 1, pena: 2 }, sai: 'tarde' }, {
    corpo: 0.55, nome: 'Coruja', vida: 20, vel: 5.4, ve: 0, desiste: 14,
  }),
  // ---- o campo, o brejo e a costa; o jeito de cada um está em ../campo.js. `anfibio`: passa da terra para a água; `revoa`: anda no
  // chão e voa de susto; `cava`: some no buraco; `pesca`: muda para a beira d'água; `deLado`: anda de lado; `embosca`: espera parado
  bisao: {
    peso: 3, firme: 2, raio: 0.6, larga: { carne: 5, couro: 3 },
    dia: { corpo: 1.2, nome: 'Bisão', vida: 130, dano: 18, vel: 4, ve: 0, desiste: 14, alcance: 1.6, ritmo: 2.5, prepara: 0.7 },
    avesso: {
      corpo: 1.25, nome: 'Bisão Bigorna', vida: 260, dano: 28, vel: 3.2, ve: 11, desiste: 18, alcance: 7.5, ritmo: 3.6, prepara: 0.95, quebra: 26,
      golpe: 'investida', velGolpe: 8.5, larga: { chifre: 2 },
    },
  },
  cavalo: {
    peso: 2, firme: 1, raio: 0.5, larga: { carne: 3, couro: 2 },
    dia: { corpo: 1.15, nome: 'Cavalo selvagem', vida: 80, vel: 5, ve: 7.5, desiste: 15, foge: true, arranco: 7.4, folego: 4, cansa: 2.5, lento: 4 },
    avesso: {
      corpo: 1.2, nome: 'Cavalo de Carrossel', vida: 160, dano: 20, vel: 4.3, ve: 12, desiste: 20, alcance: 6.5, ritmo: 3.6, prepara: 0.8, quebra: 14,
      golpe: 'investida', velGolpe: 9.5, larga: { corda: 2, chifre: 1 },
    },
  },
  lebre: {
    peso: 0.8, firme: 0, raio: 0.28, larga: { carne: 1 }, cai: true,
    dia: { corpo: 0.55, nome: 'Lebre', vida: 12, vel: 5.4, ve: 6.5, desiste: 12, foge: true, arranco: 7.2, folego: 1.8, cansa: 3.5, lento: 3 },
    avesso: {
      corpo: 0.75, nome: 'Lebre de Mola', vida: 40, dano: 10, vel: 4.2, ve: 11, desiste: 18, alcance: 5, ritmo: 2.6, prepara: 0.55, quebra: 5,
      golpe: 'investida', velGolpe: 9, larga: { navalha: 1 },
    },
  },
  toupeira: semAvesso('some', { cava: true, peso: 0.7, raio: 0.24, larga: { carne: 1 }, cai: true }, {
    corpo: 0.42, nome: 'Toupeira', vida: 10, vel: 1.8, ve: 3.2, desiste: 6, foge: true, arranco: 2.4, folego: 1, cansa: 2, lento: 1.4,
  }),
  codorna: semAvesso('some', { revoa: true, peso: 0.5, raio: 0.2, larga: { carne: 1, pena: 1 }, cai: true }, {
    corpo: 0.36, nome: 'Codorna', vida: 7, vel: 5.4, ve: 3.6, desiste: 8, foge: true,
  }),
  garca: {
    anfibio: true, revoa: true, pesca: true, peso: 0.8, firme: 0, raio: 0.28, larga: { carne: 1, pena: 2 },
    dia: { corpo: 0.55, nome: 'Garça', vida: 20, vel: 4.8, ve: 5.5, desiste: 11, foge: true },
    avesso: {
      corpo: 0.7, nome: 'Garça Agulha', vida: 60, dano: 15, vel: 3.4, ve: 11, desiste: 17, alcance: 2.3, ritmo: 2.2, prepara: 0.6, quebra: 8,
      larga: { pena: 2, navalha: 1 },
    },
  },
  pato: semAvesso('some', { anfibio: true, revoa: true, peso: 0.6, raio: 0.24, larga: { carne: 1, pena: 1 } }, {
    corpo: 0.45, nome: 'Pato', vida: 9, vel: 5, ve: 4, desiste: 9, foge: true,
  }),
  jacare: {
    anfibio: true, peso: 2.2, firme: 1, raio: 0.5, larga: { carne: 3, couro: 3 },
    dia: { corpo: 1.15, nome: 'Jacaré', vida: 95, dano: 20, vel: 4.2, ve: 3.6, desiste: 7, alcance: 1.6, ritmo: 2.4, prepara: 0.65, embosca: true },
    avesso: {
      corpo: 1.2, nome: 'Jacaré Zíper', vida: 210, dano: 28, vel: 3.4, ve: 10, desiste: 16, alcance: 1.8, ritmo: 2.4, prepara: 0.75, quebra: 18,
      larga: { chifre: 1, navalha: 1 },
    },
  },
  lontra: {
    anfibio: true, peso: 0.9, firme: 0, raio: 0.28, larga: { carne: 1, couro: 1 },
    dia: { corpo: 0.62, nome: 'Lontra', vida: 20, vel: 4.2, ve: 5, desiste: 10, foge: true, arranco: 5.8, folego: 2, cansa: 3, lento: 2.8 },
    avesso: {
      corpo: 0.8, nome: 'Lontra Torcida', vida: 65, dano: 12, vel: 4.1, ve: 11, desiste: 18, alcance: 1.2, ritmo: 1.4, prepara: 0.45, quebra: 6,
      larga: { glandula: 1 },
    },
  },
  caranguejo: {
    deLado: true, peso: 1, firme: 1, raio: 0.3, larga: { carne: 1, concha: 1 },
    dia: { corpo: 0.6, nome: 'Caranguejo', vida: 28, dano: 6, vel: 2.8, ve: 0, desiste: 6, alcance: 1.1, ritmo: 2, prepara: 0.5 },
    avesso: {
      corpo: 1, nome: 'Caranguejo Tesoura', vida: 110, dano: 16, vel: 3.2, ve: 10, desiste: 16, alcance: 1.5, ritmo: 2, prepara: 0.6, quebra: 16,
      larga: { navalha: 2 },
    },
  },
  gaivota: semAvesso('some', { anfibio: true, revoa: true, peso: 0.6, raio: 0.24, larga: { carne: 1, pena: 1 } }, {
    corpo: 0.45, nome: 'Gaivota', vida: 10, vel: 5.4, ve: 3.2, desiste: 8, foge: true, rouba: 12, soComida: true,
  }),
  foca: {
    anfibio: true, peso: 1.6, firme: 1, raio: 0.42, larga: { carne: 2, couro: 2 },
    dia: { corpo: 0.95, nome: 'Foca', vida: 48, vel: 3, ve: 4.5, desiste: 9, foge: true, arranco: 4.6, folego: 2, cansa: 3, lento: 2 },
    avesso: {
      corpo: 1.1, nome: 'Foca Afogada', vida: 120, dano: 13, vel: 2.6, ve: 10, desiste: 16, alcance: 6, ritmo: 2.8, prepara: 0.65, quebra: 8,
      golpe: 'cuspe', larga: { glandula: 1 },
    },
  },
  libelula: inseto('Libélula', 5),
  // ---- o rochedo, o nevado, o cogumelal e as cinzas. `calmo`: quantas vezes mais tempo fica parado; `casca`: apanhou, se fecha por
  // `dura` segundos e só `passa` essa parte do dano, menos do golpe pesado (../casca.js); `tiro`: o que sai no lugar do cuspe
  cabra: {
    peso: 1.4, firme: 1, raio: 0.42, larga: { carne: 2, couro: 2 },
    dia: {
      corpo: 0.9, nome: 'Cabra', vida: 48, dano: 10, vel: 4.6, ve: 0, desiste: 11, alcance: 4.2, ritmo: 2.4, prepara: 0.6, golpe: 'investida', velGolpe: 7,
    },
    avesso: {
      corpo: 1.05, nome: 'Bode Rachado', vida: 105, dano: 19, vel: 3.8, ve: 11, desiste: 18, alcance: 6.5, ritmo: 3.2, prepara: 0.7, quebra: 18,
      golpe: 'investida', velGolpe: 9, larga: { chifre: 1 },
    },
  },
  aguia: {
    voa: true, peso: 1, firme: 0, raio: 0.34, larga: { carne: 1, pena: 3 },
    dia: { corpo: 0.8, nome: 'Águia', vida: 32, vel: 6.4, ve: 0, desiste: 17 },
    avesso: {
      corpo: 1, nome: 'Águia de Lâmina', vida: 85, dano: 17, vel: 4.2, ve: 13, desiste: 20, alcance: 6, ritmo: 3.2, prepara: 0.7, quebra: 8,
      golpe: 'investida', velGolpe: 9.5, larga: { pena: 2, navalha: 1 },
    },
  },
  lagarto: semAvesso('some', { peso: 0.5, raio: 0.2, larga: { carne: 1 }, cai: true }, {
    corpo: 0.4, nome: 'Lagarto', vida: 8, vel: 4.2, ve: 4.5, desiste: 9, foge: true, arranco: 6.2, folego: 1.2, cansa: 2.5, lento: 2.6, calmo: 3,
  }),
  raposaBranca: {
    peso: 0.9, firme: 0, raio: 0.33, larga: { carne: 1, couro: 1 },
    dia: { corpo: 0.7, nome: 'Raposa branca', vida: 26, vel: 5, ve: 6.5, desiste: 12, foge: true, arranco: 6.1, folego: 2, cansa: 3, lento: 3 },
    avesso: {
      corpo: 0.85, nome: 'Raposa de Geada', vida: 65, dano: 14, vel: 4.5, ve: 12, desiste: 18, alcance: 5, ritmo: 2.4, prepara: 0.5, quebra: 6,
      golpe: 'investida', velGolpe: 10, larga: { navalha: 1 },
    },
  },
  corujaNeve: {
    voa: true, peso: 0.8, firme: 0, raio: 0.3, larga: { carne: 1, pena: 2 },
    dia: { corpo: 0.6, nome: 'Coruja da neve', vida: 22, vel: 5.8, ve: 0, desiste: 15 },
    avesso: {
      corpo: 0.85, nome: 'Coruja de Agulha', vida: 60, dano: 12, vel: 3.6, ve: 12, desiste: 19, alcance: 6.5, ritmo: 2.4, prepara: 0.6, quebra: 5,
      golpe: 'cuspe', tiro: 'farpa', larga: { pena: 2, navalha: 1 },
    },
  },
  lebreBranca: {
    peso: 0.8, firme: 0, raio: 0.3, larga: { carne: 1, couro: 1 }, cai: true,
    dia: { corpo: 0.5, nome: 'Lebre branca', vida: 12, vel: 5.2, ve: 5.5, desiste: 11, foge: true, arranco: 6.6, folego: 1.6, cansa: 3.2, lento: 2.8 },
    avesso: {
      corpo: 0.75, nome: 'Lebre de Gelo', vida: 38, dano: 10, vel: 4.9, ve: 11, desiste: 18, alcance: 1.1, ritmo: 1.1, prepara: 0.4, quebra: 5,
      larga: { navalha: 1 },
    },
  },
  caracol: {
    peso: 1.8, firme: 1, raio: 0.3, larga: { casco: 1 }, casca: { dura: 4, passa: 0.2 },
    dia: { corpo: 0.55, nome: 'Caracol', vida: 26, vel: 1, ve: 0, desiste: 5, foge: true },
    avesso: {
      corpo: 0.95, nome: 'Caracol Fervente', vida: 130, dano: 14, vel: 1.7, ve: 10, desiste: 16, alcance: 6, ritmo: 2.8, prepara: 0.75, quebra: 9,
      golpe: 'cuspe', larga: { casco: 1, glandula: 1 },
    },
  },
  besouro: semAvesso('some', { peso: 0.6, raio: 0.2, larga: { esporoAzul: 1 }, cai: true }, {
    corpo: 0.36, nome: 'Besouro', vida: 9, vel: 2.6, ve: 2.6, desiste: 6, foge: true, arranco: 3.6, folego: 1, cansa: 2.5, lento: 1.8,
  }),
  urubu: {
    voa: true, peso: 0.9, firme: 0, raio: 0.32, larga: { carne: 1, pena: 2 },
    dia: { corpo: 0.7, nome: 'Urubu', vida: 24, vel: 5.4, ve: 4.5, desiste: 10, foge: true },
    avesso: {
      corpo: 0.95, nome: 'Urubu Carniceiro', vida: 80, dano: 14, vel: 3.5, ve: 12, desiste: 19, alcance: 6, ritmo: 2.6, prepara: 0.65, quebra: 8,
      golpe: 'cuspe', larga: { pena: 2, glandula: 1 },
    },
  },
  escorpiao: {
    peso: 0.8, firme: 0, raio: 0.28, larga: { glandula: 1 }, cai: true,
    dia: { corpo: 0.55, nome: 'Escorpião', vida: 22, dano: 12, vel: 3, ve: 2.2, desiste: 4.5, alcance: 1.3, ritmo: 2.2, prepara: 0.6, calmo: 5 },
    avesso: {
      corpo: 1.05, nome: 'Escorpião de Alfinete', vida: 120, dano: 22, vel: 3.4, ve: 11, desiste: 17, alcance: 2, ritmo: 1.9, prepara: 0.65, quebra: 14,
      larga: { glandula: 1, navalha: 1 },
    },
  },
  // ---- os das cavernas: lá é sempre noite, então cada um tem uma forma só, que já é a escura. `foraDaLuz`: não pisa na luz
  morcego: semAvesso('fica', { monstro: true, voa: true, peso: 0.5, raio: 0.25, larga: { couro: 1 } }, {
    corpo: 0.5, nome: 'Morcego', vida: 24, dano: 7, vel: 4.6, ve: 9, desiste: 15, alcance: 1.1, ritmo: 1.8, prepara: 0.45, bando: true,
  }),
  aranha: semAvesso('fica', { monstro: true, peso: 1.4, firme: 1, raio: 0.42, larga: { corda: 2, glandula: 1 } }, {
    corpo: 0.95, nome: 'Aranha', vida: 78, dano: 13, vel: 3.5, ve: 9, desiste: 15, alcance: 5.5, ritmo: 2.6, prepara: 0.6, golpe: 'cuspe', tiro: 'teia',
    foraDaLuz: true,
  }),
  tatuzinho: semAvesso('fica', { peso: 1, raio: 0.24, larga: { casco: 1 }, cai: true, casca: { dura: 2.5, passa: 0.2, perto: 3.2 } }, {
    corpo: 0.42, nome: 'Tatuzinho', vida: 18, vel: 2.2, ve: 3.2, desiste: 5, foge: true,
  }),
  borboleta: inseto('Borboleta', 4),
  vagalume: inseto('Vaga-lume', 2.6, { pega: 'vagalume' }),
  // ---- os monstrinhos do dia, e o que viram à noite; o jeito de cada um está em ../monstrinhos.js
  goblin: diurno(
    { monstro: true, peso: 1, raio: 0.35, larga: { osso: 1, sucata: 1 }, noite: { de: 3, um: 14 } },
    // `territorio`: até onde se afasta de casa atrás de alguém (../territorio.js)
    { corpo: 0.6, nome: 'Goblin', vida: 28, dano: 7, vel: 3.7, ve: 8, desiste: 14, alcance: 1.2, ritmo: 2.2, prepara: 0.6, bando: true, territorio: 14 },
    {
      corpo: 1.1, raio: 0.55, peso: 2.4, firme: 2, nome: 'Goblin Gigante', vida: 520, dano: 18, vel: 3.7, ve: 12, desiste: 20, alcance: 1.7, ritmo: 1.2,
      prepara: 0.6, quebra: 22,
      // `trava`: segundos antes de cada pancada em que a direção não muda mais; `avanca`: a velocidade entre uma e outra
      especial: {
        jeito: 'serie', ate: 1.8, cada: 0, trava: 0.25, avanca: 4.4, cansa: 1.9,
        passos: [{ prepara: 0.65, dano: 18, alcance: 1.8 }, { prepara: 0.5, dano: 18, alcance: 1.8 }, { prepara: 0.8, dano: 36, alcance: 2.3 }],
      },
      larga: { osso: 2, sucata: 3, navalha: 1 },
    },
  ),
  // `furtivo`: a velocidade de quem chega de fininho
  duende: diurno(
    { peso: 0.8, raio: 0.3, larga: { corda: 1, fruta: 1 }, noite: { de: 3, um: 14 } },
    {
      corpo: 0.5, nome: 'Duende', vida: 22, vel: 4.2, ve: 9, desiste: 13, foge: true, rouba: 8, furtivo: 3.3, prepara: 0.6, arranco: 5.2,
      folego: 2.5, cansa: 5, lento: 2.6,
    },
    // some depois do golpe que acerta e volta pelas costas; se erra, fica `erra` segundos aberto
    {
      corpo: 0.85, raio: 0.4, peso: 1.2, firme: 1, nome: 'Duende Comprido', vida: 320, dano: 28, vel: 4.2, ve: 12, desiste: 20, alcance: 2.2, ritmo: 1.6,
      prepara: 0.6, quebra: 8, some: 1.4, salto: 12, erra: 1.3, larga: { navalha: 2, corda: 2 },
    },
  ),
  ogro: diurno(
    { monstro: true, peso: 4, firme: 2, raio: 0.6, larga: { couro: 3, osso: 2, peleGrossa: 1 }, noite: { de: 5, um: 60 } },
    { corpo: 1.15, nome: 'Ogro', vida: 170, dano: 22, vel: 2.6, ve: 5.5, desiste: 12, alcance: 2.2, ritmo: 3, prepara: 1, golpe: 'area' },
    {
      corpo: 1.4, raio: 0.7, peso: 5, firme: 2, nome: 'Ogro do Avesso', vida: 950, dano: 38, vel: 3.1, ve: 13, desiste: 24, alcance: 2.6, ritmo: 2.6,
      prepara: 0.95, quebra: 36, golpe: 'area',
      especial: { jeito: 'salto', de: 3, ate: 9, cada: 4.5, prepara: 0.8, voo: 0.5, raio: 2.5, dano: 45, cansa: 1.6 },
      larga: { coracao: 1, peleGrossa: 2, osso: 3 },
    },
  ),
  cogumelinho: diurno(
    { monstro: true, peso: 0.6, raio: 0.25, larga: { cogumelo: 2 }, noite: { de: 3, um: 14 } },
    { corpo: 0.42, nome: 'Cogumelinho', vida: 14, dano: 4, vel: 3.4, ve: 2.3, desiste: 8, alcance: 1, ritmo: 1.6, prepara: 0.5 },
    {
      corpo: 1, raio: 0.55, peso: 3, firme: 2, nome: 'Cogumelo Podre', vida: 600, dano: 28, vel: 2.6, ve: 11, desiste: 17, alcance: 2, ritmo: 1.6,
      prepara: 0.6, quebra: 10,
      especial: { jeito: 'esporos', de: 0, ate: 7, cada: 6, prepara: 0.9, quantas: 5, volta: 2.3, raio: 1.15, dura: 4.5, dano: 14 },
      larga: { glandula: 2, cogumelo: 3 },
    },
  ),
  // a boa e a que engana: o jeito é o mesmo, só a cor das asas entrega
  fada: { ...inseto('Fadinha', 4.6), diurno: true, fada: true, noite: { de: 3, um: 40 }, avesso: MARIPOSA },
  fadaTorta: { ...inseto('Fadinha', 4.6), diurno: true, fada: true, noite: { de: 3, um: 40 }, avesso: MARIPOSA },
  // o dono da caverna: só mora no covil dela e não foge de luz (`semMedo`)
  guardiao: {
    monstro: true,
    peso: 6,
    firme: 2,
    raio: 0.7,
    semMedo: true,
    larga: { coracao: 1, cristal: 3 },
    dia: GUARDIAO,
    avesso: GUARDIAO,
  },
  // ---- os da água (`agua`): não saem dela, e só atacam quem está nadando
  peixe: {
    agua: true,
    peso: 0.6,
    firme: 0,
    raio: 0.25,
    larga: { peixe: 1 },
    dia: { corpo: 0.5, nome: 'Peixe', vida: 8, vel: 2.4, ve: 3.6, desiste: 6, foge: true, arranco: 4, folego: 0.9, cansa: 3, lento: 1.3 },
    avesso: {
      corpo: 0.6, nome: 'Peixe-Agulha', vida: 25, dano: 6, vel: 2.7, ve: 8, desiste: 12, alcance: 1, ritmo: 1.4, prepara: 0.45, quebra: 0,
      larga: { peixe: 1 },
    },
  },
  // o cardume: some à noite, e a garça, a lontra, a gaivota e a foca vivem dele
  lambari: semAvesso('some', { agua: true, cardume: true, peso: 0.4, raio: 0.16, larga: { peixe: 1 } }, {
    corpo: 0.24, nome: 'Peixinho', vida: 4, vel: 2.2, ve: 2.8, desiste: 5, foge: true, arranco: 3.6, folego: 0.9, cansa: 2.5, lento: 1.3,
  }),
  tartaruga: {
    agua: true,
    peso: 2.2,
    firme: 1,
    raio: 0.4,
    larga: { casco: 1, carne: 1 },
    dia: { corpo: 0.9, nome: 'Tartaruga', vida: 55, vel: 1.2, ve: 2.6, desiste: 5, foge: true, arranco: 2.2, folego: 1.5, cansa: 4, lento: 0.9 },
    avesso: {
      corpo: 1, nome: 'Casco Vazio', vida: 130, dano: 16, vel: 1.9, ve: 8, desiste: 13, alcance: 1.3, ritmo: 2.2, prepara: 0.7, quebra: 0,
      larga: { casco: 2 },
    },
  },
  polvo: {
    agua: true,
    peso: 1.1,
    firme: 0,
    raio: 0.4,
    larga: { tentaculo: 2 },
    dia: { corpo: 0.8, nome: 'Polvo', vida: 32, vel: 1.8, ve: 3.6, desiste: 7, foge: true, arranco: 3.4, folego: 1, cansa: 3, lento: 1.2 },
    avesso: {
      corpo: 0.95, nome: 'Polvo de Linha', vida: 75, dano: 11, vel: 2, ve: 9, desiste: 14, alcance: 5.5, ritmo: 2.8, prepara: 0.6, quebra: 0,
      golpe: 'cuspe',
      larga: { tentaculo: 1, glandula: 1 },
    },
  },
  lula: {
    agua: true,
    peso: 1,
    firme: 0,
    raio: 0.35,
    larga: { tentaculo: 2 },
    dia: { corpo: 0.75, nome: 'Lula', vida: 26, vel: 2.2, ve: 4.4, desiste: 8, foge: true, arranco: 4.6, folego: 1.1, cansa: 3.5, lento: 1.4 },
    avesso: {
      corpo: 0.9, nome: 'Lula Lança', vida: 70, dano: 15, vel: 2.4, ve: 10, desiste: 15, alcance: 5, ritmo: 3.4, prepara: 0.7, quebra: 0,
      golpe: 'investida', velGolpe: 7,
      larga: { tentaculo: 1, navalha: 1 },
    },
  },
  tubarao: {
    agua: true,
    peso: 2.4,
    firme: 1,
    raio: 0.55,
    larga: { peixe: 3, couro: 2 },
    dia: { corpo: 1.15, nome: 'Tubarão', vida: 95, dano: 14, vel: 3.1, ve: 8, desiste: 13, alcance: 1.5, ritmo: 2.6, prepara: 0.65 },
    avesso: {
      corpo: 1.25, nome: 'Tubarão Descosturado', vida: 200, dano: 24, vel: 3.3, ve: 12, desiste: 18, alcance: 1.6, ritmo: 2.3, prepara: 0.7, quebra: 0,
      larga: { chifre: 1, navalha: 2 },
    },
  },
  // ---- a criação (criacao.js): não se assusta com gente, e quem alguém amansou não vira. `corre`: a velocidade fugindo
  ovelha: {
    peso: 1.1, firme: 1, raio: 0.38, larga: { carne: 2, la: 1 },
    dia: { corpo: 0.72, nome: 'Ovelha', vida: 30, vel: 3.4, corre: 3.7, ve: 0, desiste: 10, foge: true },
    avesso: {
      corpo: 0.85, nome: 'Ovelha Desfiada', vida: 85, dano: 14, vel: 3.5, ve: 10, desiste: 17, alcance: 5.5, ritmo: 3.4, prepara: 0.65, quebra: 9,
      golpe: 'investida', velGolpe: 8, larga: { corda: 2 },
    },
  },
  vaca: {
    peso: 2.2, firme: 1, raio: 0.48, larga: { carne: 3, couro: 2 },
    dia: { corpo: 1, nome: 'Vaca', vida: 50, vel: 3.2, corre: 3.6, ve: 0, desiste: 10, foge: true },
    avesso: {
      corpo: 1.1, nome: 'Vaca Sineta', vida: 180, dano: 24, vel: 3, ve: 10, desiste: 17, alcance: 2.2, ritmo: 2.8, prepara: 0.9, quebra: 20,
      golpe: 'area', larga: { chifre: 2 },
    },
  },
  porco: {
    peso: 1.3, firme: 1, raio: 0.38, larga: { carne: 3 },
    dia: { corpo: 0.75, nome: 'Porco', vida: 35, vel: 3.4, corre: 3.9, ve: 0, desiste: 10, foge: true },
    avesso: {
      corpo: 0.9, nome: 'Porco Cofre', vida: 130, dano: 17, vel: 3.6, ve: 10, desiste: 17, alcance: 1.3, ritmo: 1.7, prepara: 0.55, quebra: 16,
      larga: { sucata: 2 },
    },
  },
  galinha: {
    peso: 0.5, firme: 0, raio: 0.2, larga: { carne: 1, pena: 2 },
    dia: { corpo: 0.4, nome: 'Galinha', vida: 10, vel: 3.3, corre: 3.9, ve: 0, desiste: 9, foge: true },
    avesso: {
      corpo: 0.62, nome: 'Galinha Carretel', vida: 40, dano: 9, vel: 4, ve: 10, desiste: 17, alcance: 4.5, ritmo: 2.4, prepara: 0.5, quebra: 5,
      golpe: 'investida', velGolpe: 8.5, larga: { navalha: 1, pena: 1 },
    },
  },
};

// Quem mora na água: `fundo` é a fundura mínima (a margem é zero), `peso` é a chance entre os que cabem ali, `longe` a distância
// do começo. De `fera` só cabe uma por chunk.
export const VAGAS_DAGUA = 9;
export const FAUNA_DAGUA = [
  { tipo: 'peixe', fundo: 0.012, longe: 0, peso: 5 },
  { tipo: 'tartaruga', fundo: 0.02, longe: 20, peso: 1.4 },
  { tipo: 'polvo', fundo: 0.035, longe: 40, peso: 1.2 },
  { tipo: 'lula', fundo: 0.045, longe: 50, peso: 1.2 },
  { tipo: 'tubarao', fundo: 0.045, longe: 70, peso: 2, fera: true },
];

// Quem mora nas salas das cavernas; `longe` é a quantas quadras do começo
export const FAUNA_DA_CAVERNA = [
  { tipo: 'tatuzinho', longe: 0 },
  { tipo: 'morcego', longe: 0 },
  { tipo: 'aranha', longe: 1 },
];
// Quem mora nas galerias dos níveis fundos: até `vagas` grupos por chunk, de `juntos` bichos. Lá é sempre noite, então quem tem a
// forma do avesso está nela
export const FAUNA_DO_FUNDO = {
  2: { vagas: 2, lista: [{ tipo: 'tatuzinho', peso: 2, juntos: 1 }, { tipo: 'morcego', peso: 4, juntos: 3 }, { tipo: 'aranha', peso: 4, juntos: 1 }, { tipo: 'escorpiao', peso: 2, juntos: 1 }] },
  3: { vagas: 3, lista: [{ tipo: 'morcego', peso: 2, juntos: 3 }, { tipo: 'aranha', peso: 4, juntos: 2 }, { tipo: 'escorpiao', peso: 4, juntos: 1 }, { tipo: 'caracol', peso: 3, juntos: 1 }, { tipo: 'guardiao', peso: 0.5, juntos: 1 }] },
};

// Quem vem além do que o gerador 1 põe no mapa (ele é congelado): chance por área, biomas, quantos e a distância do começo.
export const FAUNA_LONGE_DE_PECA = 12; // com construção a menos que isto, a vaga da fauna nova espera
export const FAUNA_EXTRA = [
  { tipo: 'lobo', chance: 0.35, onde: ['pinheiral', 'floresta'], min: 3, max: 4, longe: 60 },
  { tipo: 'raposa', chance: 0.45, onde: ['floresta', 'campina'], min: 1, max: 1, longe: 22 },
  { tipo: 'corvo', chance: 0.5, onde: ['campina', 'brejo'], min: 1, max: 2, longe: 18 },
];
