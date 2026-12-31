// O fogo da cidade: quais luzes precisam de lenha para chegar até de manhã, e a volta do faroleiro, que põe só o que falta.
import { DIA } from '../dados/regras.js';
import { ITENS, PECAS } from '../dados/itens.js';
import { LIDA } from '../dados/trabalhos.js';
import { assar } from '../sistemas/forno.js';
import { pecasDaCidade } from './casas.js';
import { disponivel, mexeuNo, trocar } from './estoque.js';

// a lenha, na ordem em que se gasta. Resina é cara: fica para o lampião, que só queima dela
const LENHA = ['graveto', 'tora', 'capim', 'carvao'];
const queima = (p) => (PECAS[p.tipo].luz.so ? Object.entries(PECAS[p.tipo].luz.so) : LENHA.map((i) => [i, ITENS[i].queima]));
// fornalha é da oficina: só gasta com o que derreter
const pedeLenha = (p) => {
  const { luz, derrete } = PECAS[p.tipo];
  return !p.vila && !!luz && !luz.sempre && !luz.fraca && !luz.fio && !derrete && !!p.fogo;
};
// quanto ela precisa ter em `t` para estar acesa no próximo amanhecer
function precisaTer(p, t) {
  const { luz } = PECAS[p.tipo];
  const ate = luz.noite ? DIA.noite : DIA.total - (t % DIA.total) + LIDA.sobra;
  return Math.min(luz.max, ate);
}
export const luzesSemLenha = (m, t = m.tempo) => pecasDaCidade(m.terreno, m.cidade).filter((p) => pedeLenha(p) && m.terreno.resta(p, t) < precisaTer(p, t));
export const haLenhaPara = (m, p) => queima(p).some(([i]) => disponivel(m, i) > 0);

export function abastecerTudo(m, t) {
  let quantas = 0;
  for (const p of luzesSemLenha(m, t)) {
    const { max } = PECAS[p.tipo].luz;
    let resta = m.terreno.resta(p, t);
    const antes = resta;
    for (const [i, da] of queima(p)) while (resta < precisaTer(p, t) && trocar(m, { [i]: 1 })) resta = Math.min(max, resta + da);
    if (resta === antes) continue;
    assar(m, p, t, true); // o que o fogo velho assou até aqui
    p.fogo = { r: resta, em: t };
    assar(m, p, t, true); // e o que está nele recomeça agora: ninguém ganha o tempo em que ficou apagado
    mexeuNo(m, p);
    quantas++;
  }
  return quantas;
}
