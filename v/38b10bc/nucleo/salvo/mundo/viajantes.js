// Os amigos que o mundo guarda: o que segue alguém, o que anda solto e o que está longe (com `volta`). Vêm de arquivo: cada campo é
// conferido, e o que não presta fica de fora.
import { ESTOQUE, FALAS, HUMORES, OFERTAS, TROCAS, VIAJANTE } from '../../dados/viajantes.js';
import { TIPOS, armasDe } from '../../dados/gente.js';
import { sortearPessoa, skinGuardada } from '../../pessoa.js';
import { LONGE, num, texto as limparTexto } from '../comum.js';

const ARMAS = new Set(HUMORES.flatMap(armasDe));
const MAX = 300;
const texto = (v, forma) => typeof v === 'string' && forma.test(v);
const pessoa = (id) => texto(id, /^p\d{1,15}$/);
const pessoas = (lista) => (Array.isArray(lista) ? [...new Set(lista.filter(pessoa))].slice(0, 200) : []);

function limpar(v) {
  if (!v || !texto(v.id, /^v\d{1,15}$/)) return [];
  const dono = pessoa(v.dono) ? v.dono : null;
  // no mundo de antes só havia o aliado, sem lista de amigos: ele é amigo de quem segue
  const amigos = [...new Set([...pessoas(v.amigos), ...(dono ? [dono] : [])])];
  const rompeu = pessoas(v.rompeu).filter((id) => !amigos.includes(id));
  // sem amigo, só fica quem jurou vingança a alguém que o entregou
  const jurado = v.jurado === true && rompeu.length > 0;
  if (!amigos.length && !jurado) return [];
  const humor = HUMORES.includes(v.humor) ? v.humor : 'amigo';
  const vida = VIAJANTE.vida[humor];
  const lista = Array.isArray(v.ofertas) ? v.ofertas.slice(0, OFERTAS) : [];
  const volta = !dono && num(v.volta, 0, LONGE, 0);
  return {
    id: v.id,
    dono,
    amigos,
    rompeu,
    ...(jurado && { jurado }),
    humor,
    nome: limparTexto(v.nome, 14).trim() || sortearPessoa(humor, v.id).nome,
    skin: skinGuardada(v.skin, humor, v.id), // no mundo de antes do boneco sorteado, o que o id dá
    arma: ARMAS.has(v.arma) ? v.arma : TIPOS[humor].armas[0],
    x: num(v.x, -LONGE, LONGE, 0),
    z: num(v.z, -LONGE, LONGE, 0),
    vida: num(v.vida, 1, vida, vida),
    ate: num(v.ate, 0, LONGE, 0),
    fala: Math.floor(num(v.fala, 0, FALAS.amigo.length - 1, 0)),
    ficaAte: num(v.ficaAte, 0, LONGE, 0),
    ...(texto(v.fogo, /^-?\d{1,9},-?\d{1,9}\|c\d{1,15}$/) && { fogo: v.fogo }),
    ...(volta && { volta }),
    ofertas: lista
      .filter((o) => Array.isArray(o) && Number.isInteger(o[0]) && TROCAS[o[0]])
      .map(([t, n]) => [t, Math.floor(num(n, 0, ESTOQUE[1], 0))]),
  };
}
export const limparViajantes = (valor) => (Array.isArray(valor) ? valor.slice(0, MAX).flatMap(limpar) : []);
export const viajantes = { campo: 'viajantes', limpar: limparViajantes };
