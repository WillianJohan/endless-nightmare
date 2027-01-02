// Os números do fogo, do gelo e do raio: o que cada um deixa no alvo. Tempo em segundos, distância em blocos. Quem faz a conta é ../elementos.js.
export const ELEMENTOS = {
  // `parte` do dano do golpe vira queimadura, aos poucos, em `dura` segundos. Não soma: vale a mais forte
  fogo: { parte: 0.5, dura: 3 },
  // Gelado `dura` segundos, a LENTO da velocidade. Cada golpe junta `forca` de frio (1 na Geada); em `congela`, o alvo para por `preso`
  // segundos, e por `imune` segundos depois disso só volta a ficar lento
  gelo: { dura: 4, congela: 2, preso: 2, imune: 6 },
  // Eletrizado apanha `mais` vezes o dano, de qualquer golpe, por `dura` segundos
  raio: { dura: 5, mais: 1.2 },
};
// O golpe forte em quem está congelado: vale `dano` vezes nele e espalha `parte` do dano em quem está até `raio`
export const ESTILHACO = { dano: 1.5, parte: 0.4, raio: 2.4, empurra: 0.6 };
// O que a tela escreve e pinta de cada estado (`b.estados`)
export const ESTADOS = {
  queimando: { nome: 'Queimando', cor: [1, 0.55, 0.18] },
  gelado: { nome: 'Gelado', cor: [0.6, 0.86, 1] },
  congelado: { nome: 'Congelado', cor: [0.72, 0.94, 1] },
  eletrizado: { nome: 'Eletrizado', cor: [1, 0.9, 0.35] },
};
