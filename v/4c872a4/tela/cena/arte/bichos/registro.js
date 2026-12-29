// As fichas dos bichos, de dia e do avesso. Cada peça é um desenho próprio, todos nas coordenadas do bicho (olhando para a
// direita, o pé em 0,0); `papel` diz como a animação mexe nela. Bicho novo: uma chamada daqui.
import { desenho } from '../registro.js';

export const BICHOS_ARTE = new Map();

// contorno: grossura do nanquim de fora; peso (0 a 1): quanto o corpo afunda e balança ao andar; passada: quanto a perna vai e volta;
// peça com `na: 'outra'` fica presa nela e herda o movimento (olho e orelha na cabeça); os papéis estão em cena/bichos.js
// jato: nada aos impulsos, como polvo e lula, em vez de bater o rabo
// alto: altura do desenho; anda: 'pulo', 'passo', 'voo', 'rapina' (voa na altura que o núcleo manda), 'inseto' ou 'nado'; afunda: blocos debaixo da água; nada: o mesmo, para quem entra e sai dela; solta: peça sem contorno (boca, olhos)
export function bicho(tipo, avesso, { e = 1, alto = 90, anda = 'passo', sombra = 1, afunda = 0, nada = 0, contorno = 6, peso = 0, passada = 5, pulo = 18, jato = false, pecas }) {
  const chave = `${tipo}${avesso ? 'N' : ''}`;
  for (const p of pecas) {
    p.nome = `b.${chave}.${p.n}`;
    if (!p.solta) desenho(`${p.nome}:c`, p.fn, { e, contorno });
    desenho(p.nome, p.fn, { e, contorno: 0 });
  }
  BICHOS_ARTE.set(chave, { tipo, avesso, e, alto: alto * e, anda, sombra, afunda, nada, peso, passada, pulo, jato, pecas });
}
// quem não tem ficha aparece como o parecido
export const PARECIDO = { bisao: 'cervo', cabra: 'cervo', garca: 'sapo', caracol: 'sapo', caranguejo: 'sapo' };
export const fichaBicho = (tipo, avesso) => {
  const n = avesso ? 'N' : '';
  // sem desenho do avesso, vale o do dia
  return BICHOS_ARTE.get(tipo + n) ?? BICHOS_ARTE.get(tipo) ?? BICHOS_ARTE.get((PARECIDO[tipo] ?? 'coelho') + n);
};
