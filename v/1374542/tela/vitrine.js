// A cena de fundo do menu: um acampamento à noite, montado uma vez só.
import { Mundo } from '../nucleo/mundo.js';
import { PECAS } from '../nucleo/dados/itens.js';
import { novo } from '../nucleo/bolsa.js';

let fundo = null;
export function vitrine() {
  if (fundo) return fundo;
  const m = new Mundo({ semente: 'vitrine', tempo: 452 });
  const j = m.entrar({ nome: 'x', dono: true, cor: 2 });
  const poe = (tipo, x, z) => {
    const d = PECAS[tipo];
    for (let b = -1; b <= d.h; b++)
      for (let a = -1; a <= d.w; a++) if (m.terreno.coisaEm(x + a, z + b, 0)) m.terreno.tirar(x + a, z + b, -1);
    m.terreno.por({ id: `${Math.floor(x / 32)},${Math.floor(z / 32)}|c${m.prox++}`, tipo, x, z, vida: 1, fogo: { r: 1e9, em: 0 } });
  };
  poe('fogueiraPedra', 1, 1);
  poe('barraca', 3, -2);
  poe('bau', 6, 1);
  j.mao = novo('espadaPedra');
  j.a = 2;
  j.x = 3.6;
  j.z = 2.6;
  fundo = { terreno: m.terreno, eu: { ...j, x: -3.2, z: 1.2 }, jogadores: [j], bichos: [], tiros: [], pocas: [], viajantes: [], tempo: 470 };
  return fundo;
}
