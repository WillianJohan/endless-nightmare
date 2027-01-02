// Os nomes que a entrada usa. Teclado, controle e toque viram estes mesmos pedidos; quem os recebe não sabe de onde vieram.
//
// Contexto é o que está na frente da pessoa e muda o sentido dos botões:
//   'jogo'    andando pelo mundo          'obra'  escolhendo onde construir     'roda'  roda de armas aberta
//   'janela'  livro, baú ou fogueira      'menu'  telas fora do jogo e pausa    'texto' teclado na tela
//   'mapa'    o mapa em tela cheia: a direção anda por ele
//
// Ações (aoAgir(acao, k)):
//   jogo    usarDesce usarSobe usarCancela · rolar rolarSobe (segurar corre) · pesadoDesce pesadoSobe (tocar é o especial, segurar carrega) · especial · magia · trocarMagia(±1) · trocarEspecial · travar · trocarAlvo(±1)
//           rodaDesce rodaSobe · usarItem · barra(±1) · virarBarra · espaco(k) · livro · mapa · bolsa · nivel · menu
//   jogo    inclinar (a câmera, em três degraus)
//   jogo    reforma (entra e sai do modo construção; o contexto passa a ser 'obra')
//   obra    desmontar · nova(k ou tipo) · outra(±1, na aba aberta) · abaObra(nome) · virarAba(±1) · trocarAndar, só no modo construção
//   obra    por · cancelar · girar (a peça) · ajuste([dx, dy])
//   janela  mover([dx, dy]) · rolar2([dx, dy]) · confirmar · voltar · usarSlot · largarSlot · abaAnterior · abaProxima
//   mapa    confirmar (marca no meio da tela) · tirarMarca · simbolo(k) · zoomMapa(k) · rolar2 · voltar · abaAnterior · abaProxima
//   roda    apontar(ângulo) · rodaSobe · voltar · trocarEspecial · usarDesce usarSobe (na de atitudes, soltar escolhe)
//   texto   mover · confirmar · voltar · apagar · espacoTexto · pronto
export const MODOS = ['teclado', 'controle', 'toque'];
// ângulo de giro por segundo, segurando a tecla ou o analógico todo
export const VEL_GIRO = 2.4;
