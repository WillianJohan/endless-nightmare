// O desenho da tecla ou do botão de cada ação, conforme o aparelho em uso. Nunca escreva a letra direto numa dica.
const PAD = {
  usar: ['A'],
  confirmar: ['A'],
  voltar: ['B'],
  marcar: ['A'],
  tirarMarca: ['X'],
  guardar: ['◀', '▲', '▶', '▼'],
  rolar: ['B'],
  atacar: ['X'],
  usarSlot: ['X'],
  girar: ['X'],
  apagar: ['X'],
  desmontar: ['Y'],
  outra: ['LB', 'RB'],
  abaObra: ['LT', 'RT'],
  reforma: ['L3'],
  trocarAndar: ['R3'],
  pesado: ['Y'],
  especial: ['Y'],
  largarSlot: ['Y'],
  espacoTexto: ['Y'],
  aba: ['LB', 'RB'],
  roda: ['LB'],
  usarItem: ['RB'],
  travar: ['LT'],
  magia: ['RT'],
  trocarMagia: ['▲', '▼'],
  trocarEspecial: ['LB', 'Y'],
  livro: ['View'],
  menu: ['Menu'],
  pronto: ['Menu'],
  camera: ['R'],
  barra: ['◀', '▶'],
};
const TECLADO = {
  usar: ['E'],
  confirmar: ['Enter'],
  voltar: ['Esc'],
  marcar: ['J', 'Clique'],
  tirarMarca: ['K'],
  guardar: ['1-4'],
  rolar: ['Espaço'],
  atacar: ['J', 'Clique'],
  por: ['J', 'Clique'],
  girar: ['R'],
  apagar: ['⌫'],
  desmontar: ['Del'],
  outra: ['1-0'],
  abaObra: ['V'],
  reforma: ['B'],
  trocarAndar: ['T'],
  pesado: ['K'],
  especial: ['K'],
  espacoTexto: ['Espaço'],
  aba: ['Z', 'X'],
  roda: ['Q'],
  usarItem: ['1-0'],
  barra: ['V'],
  travar: ['T'],
  magia: ['L'],
  trocarMagia: ['O'],
  trocarEspecial: ['P'],
  livro: ['Tab'],
  nivel: ['N'],
  menu: ['Esc'],
  pronto: ['Enter'],
  camera: ['Z', 'X'],
};
export const nomesDoGlifo = (acao, modo) => (modo === 'controle' ? PAD : modo === 'toque' ? {} : TECLADO)[acao] ?? [];
export function glifo(acao, modo) {
  return nomesDoGlifo(acao, modo).map((n) => {
    const e = document.createElement('kbd');
    const classe = modo !== 'controle' ? 'tecla' : n.length === 1 && 'ABXY'.includes(n) ? `bola b${n}` : 'ombro';
    e.className = `glifo ${classe}`;
    e.textContent = n;
    return e;
  });
}
