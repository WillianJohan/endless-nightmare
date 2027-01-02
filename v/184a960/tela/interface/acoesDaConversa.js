// O que se pode fazer com quem se conversa, uma ação por registro. A janela (conversa.js) desenha as que valem para aquela pessoa, na
// ordem do número, em três partes fixas: quem é (o cabeçalho), o que se vê e se troca (`desenhar`) e a fileira de botões (`botao`). Entrega nova chama `registrarAcao` no arquivo dela e importa esse arquivo em `conversas/indice.js`, sem mexer na janela.
//   registrarAcao({
//     nome,             não se repete
//     ordem,            de cima para baixo; as do jogo usam 10 (serviço), 20 (trocas), 30 (caguetar), 40 (comida) e 50 (vir junto)
//     quando(c),        se aparece agora
//     desenhar(c),      opcional: devolve um elemento, uma lista deles ou nada, para o meio da janela
//     botao(c),         opcional: { icone, nome, teste, aperta, porque, painel }, um botão da fileira de baixo. `porque` diz por que agora não
//                       dá, e o botão fica apagado. Com `painel: true` ele abre e fecha, no meio da janela, só o que esta ação desenha
//     chave(c),         opcional: texto com o que ela mostra; quando muda, a janela se redesenha
//   })
// `c` = { o, eu, v, p, conversa, estado, manda, aliado, amigo, bravo, turmaCheia }: `o` é o retrato de quem fala (`o.mora` em quem é
// da cidade de quem joga), `v` a vista, `p` o painel e `manda({ t, ... })` devolve a função que manda o comando com o `id` dele.
// `estado` é um objeto livre que esvazia a cada conversa aberta; `estado.painel` é o nome da ação que está aberta. Cobrança de cilada e estrago de vila fecham a janela para o resto.
export const ACOES = [];

export function registrarAcao(acao) {
  if (ACOES.some((a) => a.nome === acao.nome)) throw new Error(`Ação de conversa repetida: ${acao.nome}`);
  ACOES.push(acao);
  ACOES.sort((a, b) => a.ordem - b.ordem);
}
export const acoesPara = (c) => ACOES.filter((a) => a.quando(c));
// o que, mudando, pede para desenhar de novo
export const chaveDasAcoes = (c) => `${c.estado.painel ?? ''}|` + acoesPara(c).map((a) => `${a.nome}:${a.chave?.(c) ?? ''}`).join('|');
export function desenharAcoes(c) {
  const todas = acoesPara(c);
  const aberta = todas.filter((a) => a.nome === c.estado.painel);
  return (aberta.length ? aberta : todas).flatMap((a) => a.desenhar?.(c) ?? []).filter(Boolean);
}
export const botoesDasAcoes = (c) => acoesPara(c).filter((a) => a.botao).map((a) => ({ acao: a.nome, ...a.botao(c) }));
