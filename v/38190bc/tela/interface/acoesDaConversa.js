// O que se pode fazer com quem se conversa, uma ação por registro. A janela (conversa.js) desenha as que valem para aquela pessoa, na
// ordem do número; entrega nova chama `registrarAcao` no arquivo dela e importa esse arquivo em `conversas/indice.js`, sem mexer na janela.
//   registrarAcao({
//     nome,             não se repete
//     ordem,            de cima para baixo; as do jogo usam 10 (serviço), 20 (trocas), 30 (caguetar), 40 (comida) e 50 (vir junto)
//     quando(c),        se aparece agora
//     desenhar(c),      devolve um elemento, uma lista deles ou nada
//     chave(c),         opcional: texto com o que ela mostra; quando muda, a janela se redesenha
//   })
// `c` = { o, eu, v, p, conversa, estado, manda, aliado, amigo, bravo, turmaCheia }: `o` é o retrato de quem fala (`o.mora` em quem é
// da cidade de quem joga), `v` a vista, `p` o painel e `manda({ t, ... })` devolve a função que manda o comando com o `id` dele.
// `estado` é um objeto livre que esvazia a cada conversa aberta. Cobrança de cilada e estrago de vila fecham a janela para o resto.
export const ACOES = [];

export function registrarAcao(acao) {
  if (ACOES.some((a) => a.nome === acao.nome)) throw new Error(`Ação de conversa repetida: ${acao.nome}`);
  ACOES.push(acao);
  ACOES.sort((a, b) => a.ordem - b.ordem);
}
export const acoesPara = (c) => ACOES.filter((a) => a.quando(c));
// o que, mudando, pede para desenhar de novo
export const chaveDasAcoes = (c) => acoesPara(c).map((a) => `${a.nome}:${a.chave?.(c) ?? ''}`).join('|');
export const desenharAcoes = (c) => acoesPara(c).flatMap((a) => a.desenhar(c) ?? []).filter(Boolean);
