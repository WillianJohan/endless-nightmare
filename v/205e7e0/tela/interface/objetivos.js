// Os objetivos do começo, no canto: somem quando cumpridos ou depois dos primeiros dias. E as missões pegas, enquanto durarem.
import { ITENS, PECAS } from '../../nucleo/dados/itens.js';
import { DIA, ehNoite } from '../../nucleo/dados/regras.js';
import { tudoDe } from '../../nucleo/comandos.js';
import { objetivosDasMissoes } from './missoesTextos.js';

export function criarObjetivos() {
  let mundo = null;
  let feitos = new Set();
  let lista = [];
  let volta = 0;
  // olha tudo o que está construído em volta, e numa cidade isso é muito: quatro vezes por segundo bastam
  return (v, agora = performance.now()) => {
    if (mundo === v.terreno && agora < volta) return lista;
    volta = agora + 250;
    return (lista = olhar(v));
  };
  function olhar(v) {
    if (mundo !== v.terreno) {
      mundo = v.terreno;
      feitos = new Set();
    }
    const { eu } = v;
    if (eu.morto) return [];
    const daqui = objetivosDasMissoes(v); // as missões pegas vêm na frente, e não somem com os dias
    if (v.tempo > DIA.total * 2) return daqui;
    const itens = tudoDe(eu);
    const n = (i) => itens.reduce((s, e) => s + (e?.i === i ? e.n : 0), 0);
    const pecas = [...v.terreno.celas.values()].filter((p) => !p.vila); // o que é da vila não conta
    if ([...v.terreno.tetos.values()].some((p) => !p.vila)) feitos.add('casa');
    if (itens.some((e) => e && ITENS[e.i].corta) || pecas.length) feitos.add('machado');
    if (pecas.some((p) => PECAS[p.tipo].luz && !PECAS[p.tipo].luz.fraca)) feitos.add('fogo');
    if (pecas.some((p) => PECAS[p.tipo].camas)) feitos.add('cama');
    if (v.tempo >= DIA.total) feitos.add('noite');
    const todos = [
      ['machado', `Faça um machado: graveto ${Math.min(2, n('graveto'))}/2, pedra ${Math.min(3, n('pedra'))}/3`],
      ['fogo', `Acenda uma fogueira: graveto ${Math.min(3, n('graveto'))}/3, capim ${Math.min(4, n('capim'))}/4`],
      ['noite', ehNoite(v.tempo) ? 'Fique dentro da luz e alimente o fogo' : 'Sobreviva à primeira noite'],
      ['cama', 'Monte uma barraca para renascer nela'],
      ['casa', 'Erga a sua casa: paredes, porta e uma cama, na aba Construção do livro'],
    ];
    const abertos = todos.filter(([id]) => !feitos.has(id)).slice(0, 2);
    return [...daqui, ...abertos.map(([id, texto]) => ({ id, texto, feito: false }))];
  }
}
