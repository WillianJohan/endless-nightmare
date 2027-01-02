// O nome e a cor que quem joga põe no que construiu. Vale para toda peça com `etiqueta: true` na ficha (dados/pecas/).
// `pano` é a tampa e `fita`, as tiras dela. O vermelho é a cor de quem não tem nenhuma, por isso não está na lista.
export const ETIQUETA = {
  letras: 24,
  cores: {
    azul: { nome: 'Azul', pano: '#3f78b8', fita: '#274f86' },
    verde: { nome: 'Verde', pano: '#62b04a', fita: '#3a7530' },
    amarelo: { nome: 'Amarelo', pano: '#f0c244', fita: '#b9822a' },
    roxo: { nome: 'Roxo', pano: '#8a5cc0', fita: '#5d3a8c' },
    rosa: { nome: 'Rosa', pano: '#ee94b4', fita: '#bd5c83' },
    branco: { nome: 'Branco', pano: '#f3ead6', fita: '#bfae92' },
    preto: { nome: 'Preto', pano: '#47424f', fita: '#2a2631' },
  },
};
