// O que vai em cima da cabeça de quem mora na cidade: a função na frente do nome ("Lenhador Anis") e o sinal de automático, que só leva quem
// está no que a cidade (`lida`) ou ele mesmo escolheu, e não no que alguém mandou (`trabalho`). São contas sem DOM; quem desenha é `painel.js`.
import { TRABALHOS } from '../../nucleo/dados/trabalhos.js';

// o que ele inventa de fazer quando não tem serviço (`a.faz`, de nucleo/cidade/iniciativa.js)
const POR_CONTA = { ajudar: 'Ajudante', explorar: 'Explorador', viajar: 'Viajante' };

// O que passa na frente do trabalho, na ordem em que vale: a primeira linha que responder ganha. `g` é a pessoa na cidade, `a` o viajante que se
// vê e `c` a cidade. Atividade nova é uma linha aqui: `funcao` vai antes do nome, `faz` depois dele, e `auto: true` põe o sinal.
export const MOMENTOS = [
  (g, a, c) => c.prefeito === g.id && { funcao: 'Prefeito' },
  (g, a) => !!a.dono && { funcao: 'Aliado' }, // andando com alguém, hoje não trabalha
  (g) => !!g.cai && { faz: 'de cama' },
  (g, a) => Object.hasOwn(POR_CONTA, a.faz ?? '') && { funcao: POR_CONTA[a.faz], auto: true }, // mesmo com trabalho: parou por falta de serviço
];
const doTrabalho = (g) => {
  const d = TRABALHOS[g.trabalho ?? g.lida];
  return d && { funcao: d.nome, auto: !g.trabalho };
};
// { nome, funcao?, auto? }
export function rotuloDoMorador(g, a, c, tempo) {
  if (a.caido) return { nome: `${g.nome} caiu! ${Math.max(0, Math.ceil(a.caido - tempo))} s`, viu: true };
  if (g.pede) return { nome: `${g.nome} quer morar aqui` };
  let r = null;
  for (const momento of MOMENTOS) if ((r = momento(g, a, c))) break;
  r ||= doTrabalho(g) || (a.leito ? { faz: 'dormindo' } : {});
  return { nome: r.faz ? `${g.nome}, ${r.faz}` : g.nome, ...(r.funcao && { funcao: r.funcao }), ...(r.auto && { auto: true }) };
}

// Dos nomes na tela, quais cabem com a função na frente sem cobrir outro; os demais ficam só com o nome, e assim nenhum tapa mais do que taparia
// sem a função. `{ x, y, h, d, curto, inteiro, era }`: o meio de baixo e a altura em pixels, a distância, as duas larguras e se já estava inteiro
// (quem estava só encolhe quando encosta mesmo: sem a folga, piscaria a cada passo)
export function cabemInteiros(rotulos, folga = 8) {
  const ficam = new Set();
  const largura = (o) => (ficam.has(o) ? o.inteiro : o.curto);
  for (const r of [...rotulos].sort((a, b) => a.d - b.d)) {
    const f = r.era ? 2 : folga; // dois pixels: as larguras vêm arredondadas
    if (!rotulos.some((o) => o !== r && Math.abs(o.x - r.x) < (r.inteiro + largura(o)) / 2 + f && r.y - r.h < o.y + f && o.y - o.h < r.y + f)) ficam.add(r);
  }
  return ficam;
}
