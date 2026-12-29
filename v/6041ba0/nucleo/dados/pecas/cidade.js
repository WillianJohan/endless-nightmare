// As peças que só a cidade tem. Sem `receita`: ninguém constrói nem desmonta. `pano`: de que folha saem a parede ou o telhado.
const beira = { w: 1, h: 0, gira: true, beira: true, vida: 300 };
const telha = { w: 1, h: 1, teto: true, passa: true, vida: 1, oitao: 'reboco', ingreme: 1.3 };
const placa = { w: 1, h: 1, vida: 60, passa: true };

export const DA_CIDADE = {
  muroCidade: { nome: 'Muro da cidade', w: 1, h: 1, vida: 900 },
  torreCidade: { nome: 'Torre do muro', w: 1, h: 1, vida: 900 },
  portaoCidade: { nome: 'Portão da cidade', w: 1, h: 1, vida: 600, porta: true },
  paredeReboco: { ...beira, nome: 'Parede caiada', pano: 'reboco' },
  portaReboco: { ...beira, nome: 'Porta da casa', pano: 'reboco', porta: true },
  janelaReboco: { ...beira, nome: 'Janela da casa', pano: 'reboco' },
  telhadoTelha: { ...telha, nome: 'Telhado de telha', pano: 'telha' },
  telhadoArdosia: { ...telha, nome: 'Telhado de ardósia', pano: 'ardosia' },
  telhadoMusgo: { ...telha, nome: 'Telhado verde', pano: 'musgo' },
  // acende sozinha ao anoitecer e passa a noite inteira: peça de vila não pede lenha
  luzRua: { nome: 'Luz de rua', w: 1, h: 1, vida: 200, luz: { raio: 9, noite: true } },
  fonteCidade: { nome: 'Fonte', w: 2, h: 2, vida: 400 },
  pocoCidade: { nome: 'Poço', w: 2, h: 2, vida: 400 },
  bancaFeira: { nome: 'Banca da feira', w: 2, h: 1, vida: 100 },
  balcao: { nome: 'Balcão', w: 1, h: 1, vida: 100, baixa: true },
  barril: { nome: 'Barril', w: 1, h: 1, vida: 60, baixa: true },
  armeiro: { nome: 'Cabide de armas', w: 1, h: 1, vida: 100 },
  placaFerraria: { ...placa, nome: 'Placa da ferraria' },
  placaMercado: { ...placa, nome: 'Placa do mercado' },
  placaTaverna: { ...placa, nome: 'Placa da taverna' },
  placaGuarda: { ...placa, nome: 'Placa da guarda' },
};
