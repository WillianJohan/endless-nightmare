// As peças construídas há pouco, da mais nova para a mais antiga: viram a primeira aba do modo construção. Ficam no navegador.
import { comRecente, soPecas } from './interface/abasObra.js';
import { prefs } from './salvar.js';

let lista = soPecas(prefs.get('recentes'));
// sempre a mesma lista enquanto nada muda: quem guarda a de antes sabe se mudou
export const recentes = () => lista;
export function construiu(tipo) {
  if (lista[0] === tipo) return;
  lista = comRecente(lista, tipo);
  prefs.set('recentes', lista);
}
