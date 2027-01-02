// As armas de ferro, prata e cristal que completam cada estilo; as primeiras (espada, lança, marreta, besta) estão em forjados.js.
// A de prata sai da de ferro e a de cristal sai da de prata, como nas espadas.
import { ESTILOS } from '../combate.js';

const mao = (estilo, dano, mais) => {
  const { ritmo, alcance, arco, empurra } = ESTILOS[estilo];
  return { estilo, dano, ritmo, alcance, arco, empurra, ...mais };
};
const forjar = (jeito) => (nome, m, usos, receita, mais) => ({ nome, pilha: 1, mao: m, jeito, usos, banca: 'bigorna', receita, ...mais });
const ferro = forjar('ferro');
const prata = (...a) => ({ ...forjar('prata')(...a), contraAvesso: 1.25 });
const cristal = (nome, m, usos, receita) => forjar('cristal')(nome, m, usos, { ...receita, cristal: 5, coracao: 1 }, { luz: 3, diz: 'Brilha um pouco no escuro.' });
const flecha = (longe) => ({ tiro: 'flecha', longe });
const centelha = (longe) => ({ tiro: 'centelha', longe });
const volta = (longe) => ({ tiro: 'bumerangue', longe });

export const METAL = {
  adagaPrata: prata('Adaga de prata', mao('adaga', 25), 260, { adagaFerro: 1, prata: 3 }),
  adagaCristal: cristal('Adaga de cristal', mao('adaga', 32), 400, { adagaPrata: 1 }),
  manoplaFerro: ferro('Manopla de ferro', mao('manopla', 17), 380, { couro: 1, ferro: 3 }),
  manoplaPrata: prata('Manopla de prata', mao('manopla', 20), 380, { manoplaFerro: 1, prata: 3 }),
  manoplaCristal: cristal('Manopla de cristal', mao('manopla', 26), 600, { manoplaPrata: 1 }),
  foiceFerro: ferro('Foice de ferro', mao('foice', 46), 240, { tora: 2, ferro: 4 }),
  foicePrata: prata('Foice de prata', mao('foice', 53), 240, { foiceFerro: 1, prata: 4 }),
  foiceCristal: cristal('Foice de cristal', mao('foice', 69), 380, { foicePrata: 1 }),
  marretaPrata: prata('Marreta de prata', mao('machado', 62), 240, { marretaFerro: 1, prata: 5 }),
  marretaCristal: cristal('Marreta de cristal', mao('machado', 78), 380, { marretaPrata: 1 }),
  lancaPrata: prata('Lança de prata', mao('lanca', 45), 230, { lancaFerro: 1, prata: 3 }),
  lancaCristal: cristal('Lança de cristal', mao('lanca', 58), 380, { lancaPrata: 1 }),
  arcoPrata: prata('Arco de prata', mao('arco', 40, flecha(11)), 240, { arcoCouro: 1, prata: 4 }),
  arcoCristal: cristal('Arco de cristal', mao('arco', 54, flecha(12)), 380, { arcoPrata: 1 }),
  bumerangueFerro: ferro('Bumerangue de ferro', mao('bumerangue', 33, volta(7)), 250, { graveto: 2, ferro: 3 }),
  bumeranguePrata: prata('Bumerangue de prata', mao('bumerangue', 40, volta(7.5)), 250, { bumerangueFerro: 1, prata: 3 }),
  bumerangueCristal: cristal('Bumerangue de cristal', mao('bumerangue', 58, volta(8)), 400, { bumeranguePrata: 1 }),
  bastaoFerro: ferro('Bastão de ferro', mao('bastao', 22), 300, { tora: 1, ferro: 3 }),
  bastaoPrata: prata('Bastão de prata', mao('bastao', 26), 300, { bastaoFerro: 1, prata: 3 }),
  bastaoCristal: cristal('Bastão de cristal', mao('bastao', 34), 480, { bastaoPrata: 1 }),
  mangualFerro: ferro('Mangual de ferro', mao('mangual', 46), 235, { tora: 1, ferro: 5 }),
  mangualPrata: prata('Mangual de prata', mao('mangual', 53), 235, { mangualFerro: 1, prata: 4 }),
  mangualCristal: cristal('Mangual de cristal', mao('mangual', 69), 380, { mangualPrata: 1 }),
  varinhaFerro: ferro('Varinha de ferro', mao('varinha', 25, centelha(8)), 250, { graveto: 1, ferro: 2, resina: 1 }),
  varinhaPrata: prata('Varinha de prata', mao('varinha', 29, centelha(8.5)), 250, { varinhaFerro: 1, prata: 3 }),
  varinhaCristal: cristal('Varinha de cristal', mao('varinha', 39, centelha(9)), 400, { varinhaPrata: 1 }),
  cajadoFerro: ferro('Cajado de ferro', mao('cajado', 48), 230, { tora: 2, ferro: 3, resina: 1 }),
  cajadoPrata: prata('Cajado de prata', mao('cajado', 56), 230, { cajadoFerro: 1, prata: 3 }),
  cajadoCristal: cristal('Cajado de cristal', mao('cajado', 73), 380, { cajadoPrata: 1 }),
  cetroFerro: ferro('Cetro de ferro', mao('cetro', 32), 250, { graveto: 2, ferro: 4 }),
  cetroPrata: prata('Cetro de prata', mao('cetro', 38), 250, { cetroFerro: 1, prata: 4 }),
  cetroCristal: cristal('Cetro de cristal', mao('cetro', 49), 400, { cetroPrata: 1 }),
};
