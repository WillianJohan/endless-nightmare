// A cor que quem joga escolhe para uma peça com `etiqueta` (nucleo/dados/etiqueta.js): um desenho por cor, ao lado do de sempre.
import { ETIQUETA } from '../../../nucleo/dados/etiqueta.js';
import { DESENHOS, desenho, tem } from './registro.js';
import { N } from './traco.js';

// no escuro do avesso a cor esfria e escurece, mas ainda se sabe qual é
const BREU = [43, 39, 82];
const canais = (hex) => [1, 3, 5].map((k) => parseInt(hex.slice(k, k + 2), 16));
const noEscuro = (hex) => `#${canais(hex).map((v, k) => Math.round(v * 0.5 + BREU[k] * 0.5).toString(16).padStart(2, '0')).join('')}`;
const agora = (hex) => (N ? noEscuro(hex) : hex);

// registra `c_<nome>` e um `c_<nome>.cor-<cor>` por cor. `fn(g, cores)`: `cores` é [pano, fita], e vem undefined no desenho de sempre
export function colorida(nome, fn, contorno = 5.5) {
  desenho(`c_${nome}`, (g) => fn(g), { contorno });
  const { semente } = DESENHOS.get(`c_${nome}`); // o mesmo tremido, e a conta das sementes dos outros desenhos não anda
  for (const [cor, { pano, fita }] of Object.entries(ETIQUETA.cores))
    desenho(`c_${nome}.cor-${cor}`, (g) => fn(g, [agora(pano), agora(fita)]), { contorno, semente });
}
// o nome do desenho na cor pedida; sem cor, ou sem desenho dela, o de sempre
export const pintada = (nome, cor) => (cor && tem(`${nome}.cor-${cor}`) ? `${nome}.cor-${cor}` : nome);
