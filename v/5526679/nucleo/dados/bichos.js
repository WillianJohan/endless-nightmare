// Cada bicho tem a versão de dia e a do avesso. `quebra` é o dano por golpe em construção.
export const BICHOS = {
  coelho: {
    raio: 0.3, larga: { carne: 1 }, cai: true,
    dia: { nome: 'Coelho', vida: 10, vel: 5, ve: 5, desiste: 10, foge: true },
    avesso: { nome: 'Lebre Navalha', vida: 30, dano: 8, vel: 4.6, ve: 10, desiste: 18, alcance: 1, ritmo: 1.2, prepara: 0.4, quebra: 4, larga: { navalha: 1 } },
  },
  sapo: {
    raio: 0.3, larga: { carne: 1 }, cai: true,
    dia: { nome: 'Sapo', vida: 20, vel: 3, ve: 4, desiste: 8, foge: true },
    avesso: { nome: 'Sapo Corrosivo', vida: 60, dano: 12, vel: 2.8, ve: 10, desiste: 16, alcance: 6, ritmo: 2.5, prepara: 0.6, quebra: 8, golpe: 'cuspe', larga: { glandula: 1 } },
  },
  cervo: {
    raio: 0.45, larga: { carne: 2, couro: 2 },
    dia: { nome: 'Cervo', vida: 40, vel: 5.5, ve: 8, desiste: 16, foge: true },
    avesso: { nome: 'Galhada', vida: 90, dano: 18, vel: 3.6, ve: 11, desiste: 18, alcance: 7, ritmo: 4, prepara: 0.7, quebra: 10, golpe: 'investida', velGolpe: 8, larga: { chifre: 1 } },
  },
  javali: {
    raio: 0.45, larga: { carne: 3, couro: 1 },
    dia: { nome: 'Javali', vida: 60, dano: 10, vel: 3.8, ve: 0, desiste: 12, alcance: 1.2, ritmo: 1.5, prepara: 0.4 },
    avesso: { nome: 'Javali Rachado', vida: 120, dano: 20, vel: 3.9, ve: 10, desiste: 18, alcance: 1.3, ritmo: 1.6, prepara: 0.5, quebra: 20, larga: { chifre: 1 } },
  },
  urso: {
    raio: 0.6, larga: { carne: 4, couro: 3 },
    dia: { nome: 'Urso', vida: 150, dano: 20, vel: 3.6, ve: 4, desiste: 14, alcance: 1.6, ritmo: 2, prepara: 0.5 },
    avesso: { nome: 'Urso do Avesso', vida: 400, dano: 35, vel: 3, ve: 14, desiste: 24, alcance: 2.5, ritmo: 3, prepara: 1, quebra: 30, golpe: 'area', larga: { coracao: 1 } },
  },
};
