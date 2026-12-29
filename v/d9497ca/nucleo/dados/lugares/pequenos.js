// Os 14 lugares pequenos. `desde` é a distância mínima do começo, `biomas` limita onde aparece, `bicho` é quem pode morar
// ([nome, quantos, chance]). Cada molde tem o ponto principal, a moldura em volta e a entrada aberta embaixo.
export const PEQUENOS = {
  carroca: {
    nome: 'Carroça quebrada',
    historia: 'Iam embora com os carretéis todos. A roda não aguentou.',
    molde: ['.a.$.a.', 'A.y...A', '..1X...', '.$.,.y.', 'm..,..m'],
  },
  tumulo: {
    nome: 'Túmulo solitário',
    historia: 'Um botão no lugar do nome. Alguém ainda acende vela.',
    molde: ['A.*.*.A', '..!2!..', '..*T*..', 'a..,..a'],
  },
  poco: {
    nome: 'Poço de carretel',
    historia: 'O balde subiu cheio de linha.',
    molde: ['.m.+.m.', '.p...p.', '..X3...', '.p.,.p.', 'a..,..a'],
  },
  toca: {
    nome: 'Toca de meia',
    historia: 'Uma meia enorme enfiada no chão. Tem coisa roendo lá dentro.',
    molde: ['PaAaP', 'a.4.a', '.:,o.', '..,..'],
    bicho: ['coelho', 3, 0.7],
  },
  colmeia: {
    nome: 'Colmeia de dedal',
    historia: 'As abelhas costuraram a casa dentro de um dedal.',
    molde: ['.A*A.', '*.h.*', 'Ah.hA', '*.,.*'],
    biomas: ['floresta', 'outonal', 'campina'],
  },
  fogueiraFria: {
    nome: 'Fogueira fria',
    historia: 'Cinza molhada e um saco que ninguém voltou para buscar.',
    molde: ['..a..', '.t.t.', 'g.5.M', '.t.,.', '..,..'],
  },
  espantalho: {
    nome: 'Espantalho',
    historia: 'Um olho de botão virado para o norte. O outro caiu.',
    molde: ['#.#.#', 'w&6&w', 'w&.&w', 'j&,&j', '#.,.#'],
    biomas: ['campina', 'outonal', 'floresta'],
  },
  altar: {
    nome: 'Altar da agulha',
    historia: 'Uma agulha do tamanho de um homem, com linha vermelha no olho.',
    molde: ['U.!.U', '.!7!.', '.=.=.', '..F..', 'U.,.U'],
    desde: 700,
  },
  carcaca: {
    nome: 'Boneco rasgado',
    historia: 'O enchimento ainda está espalhado. Os corvos chegaram primeiro.',
    molde: ['.n..^.', '^.8~..', '..~o.n', '.^,M..', '..,...'],
    bicho: ['corvo', 3, 0.8],
  },
  barcoVirado: {
    nome: 'Barco virado',
    historia: 'Longe da água demais para quem remou sozinho.',
    molde: ['.p...', 'i.9.k', '.X...', 'k.,.i'],
    biomas: ['costa', 'brejo', 'campina'],
    desde: 150,
  },
  arvoreOca: {
    nome: 'Árvore oca',
    historia: 'Remendada com lona por quem morou dentro.',
    molde: ['aA.Aa', 'A.Q.A', '.u.X.', 'u.,.u'],
    biomas: ['floresta', 'pinheiral', 'outonal', 'brejo'],
    bicho: ['raposa', 1, 0.5],
  },
  bonecoCaido: {
    nome: 'Boneco gigante caído',
    historia: 'Ninguém sabe quem o costurou. A mão ainda segura um botão.',
    molde: ['P.....P', '.@.G.y.', '..~~~..', '.K.F.@.', '...,...'],
    desde: 2900,
  },
  pesqueiro: {
    nome: 'Ponto de pesca',
    historia: 'O toco gasto de tanto alguém sentar.',
    molde: ['.p.k.', 'm.H.m', '.i.X.', '..,..'],
    biomas: ['costa', 'brejo', 'floresta', 'campina'],
    desde: 100,
  },
  caixotePendurado: {
    nome: 'Caixote pendurado',
    historia: 'Amarrado no galho com linha grossa, longe do que anda de noite.',
    molde: ['.AAA.', 'A.=.A', '..X..', '.g,g.'],
    desde: 80,
  },
};
