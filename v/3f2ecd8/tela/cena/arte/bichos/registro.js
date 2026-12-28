// As fichas dos bichos, de dia e do avesso. Cada peça é um desenho próprio, todos nas coordenadas do bicho (olhando para a
// direita, o pé em 0,0); `papel` diz como a animação mexe nela. Bicho novo: uma chamada daqui.
import { desenho } from '../registro.js';

export const BICHOS_ARTE = new Map();

// alto: altura do desenho; anda: 'pulo', 'passo', 'voo', 'rapina' (voa na altura que o núcleo manda), 'inseto' ou 'nado'; afunda: blocos debaixo da água; solta: peça sem contorno (boca, olhos)
export function bicho(tipo, avesso, { e = 1, alto = 90, anda = 'passo', sombra = 1, afunda = 0, pecas }) {
  const chave = `${tipo}${avesso ? 'N' : ''}`;
  for (const p of pecas) {
    p.nome = `b.${chave}.${p.n}`;
    if (!p.solta) desenho(`${p.nome}:c`, p.fn, { e, contorno: 6 });
    desenho(p.nome, p.fn, { e, contorno: 0 });
  }
  BICHOS_ARTE.set(chave, { tipo, avesso, e, alto: alto * e, anda, sombra, afunda, pecas });
}
// quem não tem ficha aparece como o parecido
export const PARECIDO = { bisao: 'cervo', cabra: 'cervo', garca: 'sapo', caracol: 'sapo', caranguejo: 'sapo' };
export const fichaBicho = (tipo, avesso) => {
  const n = avesso ? 'N' : '';
  // sem desenho do avesso, vale o do dia
  return BICHOS_ARTE.get(tipo + n) ?? BICHOS_ARTE.get(tipo) ?? BICHOS_ARTE.get((PARECIDO[tipo] ?? 'coelho') + n);
};
