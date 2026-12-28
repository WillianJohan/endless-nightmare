// Os doze bonecos que dá para escolher. Só visual: todos têm a mesma força, vida e velocidade.
export const NOMES_SKIN = {
  remendo: 'Remendo',
  breu: 'Breu',
  ferrugem: 'Ferrugem',
  novelo: 'Novelo',
  brejeiro: 'Brejeiro',
  palha: 'Palha',
  lilica: 'Lilica',
  moranga: 'Moranga',
  ossinho: 'Ossinho',
  pio: 'Pio',
  rubi: 'Rubi',
  astro: 'Astro',
};
export const SKINS = Object.keys(NOMES_SKIN);
export const skinValida = (s) => (SKINS.includes(s) ? s : 'remendo');
