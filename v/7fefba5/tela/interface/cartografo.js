// O cartógrafo: pinta os quadros do mapa em outra thread, para o jogo não engasgar. Recebe { n, semente, versao, cx, cz, fino, vetadas, cavados } e
// devolve { n, pontos, lugares }. Quem pede é a Cartografia.
import { Terreno } from '../../nucleo/terreno.js';
import { fazerQuadro } from './arte/pintura.js';

let terreno = null;
addEventListener('message', ({ data }) => {
  const { n, semente, versao } = data;
  if (terreno?.semente !== semente || terreno.versaoGerador !== versao) terreno = new Terreno(semente, versao);
  for (const [chave, marca] of data.vetadas ?? []) terreno.vilas.vetar(chave, marca);
  // este terreno só tem a semente: os túneis vêm no pedido
  terreno.rocha.abertos.clear();
  for (const [x, z] of data.cavados ?? []) terreno.rocha.abertos.add(`${x},${z}`);
  const quadro = fazerQuadro(terreno, data);
  postMessage({ n, ...quadro }, [quadro.pontos.buffer]);
});
