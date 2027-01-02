// Papagaio e pica-pau: vivem pousados perto de uma árvore, descem para comer e só voam de susto. `alt` é a altura, de 0 (no chão) a 1.
import { PASSO } from './dados/regras.js';
import { andar, passear } from './andar.js';
import { sentirSusto, vigiar } from './caca.js';
import { GALHO, acharGalho } from './galho.js';

const subir = (b, ate, vel) => {
  const de = b.alt ?? 0;
  b.alt = de < ate ? Math.min(ate, de + vel * PASSO) : Math.max(ate, de - vel * PASSO);
};
export function passaro(m, b, f, perigo) {
  vigiar(m, b);
  if (perigo) {
    sentirSusto(b);
    Object.assign(b, { faz: 'foge', t: 1.5, pousa: null });
    subir(b, 1, 2.2);
    andar(m, b, Math.atan2(b.z - perigo.z, b.x - perigo.x), f.vel);
    return;
  }
  // passou o susto: ainda voa um pouco antes de voltar
  if (b.faz === 'foge') {
    subir(b, 1, 2);
    if ((b.t -= PASSO) > 0) return andar(m, b, b.a, f.vel * 0.7);
    Object.assign(b, { faz: 'para', t: 0, galho: undefined });
  }
  // troca de lugar de tempos em tempos: um tempo na árvore, um tempo no chão
  if (!(m.tempo < b.trocaEm)) {
    b.trocaEm = m.tempo + 7 + m.sorte() * 9;
    b.noGalho = !b.noGalho;
    b.galho = b.noGalho ? acharGalho(m, b) : null;
  }
  b.pousa = null;
  if (!b.galho) {
    subir(b, 0, 1.2);
    if (b.alt > 0.05) return;
    return passear(m, b, f.vel * 0.7);
  }
  const d = Math.hypot(b.galho.x - b.x, b.galho.z - b.z);
  if (d > 0.15) {
    subir(b, d < 1.5 ? GALHO : 0.9, 1.6);
    andar(m, b, Math.atan2(b.galho.z - b.z, b.galho.x - b.x), Math.min(f.vel * 0.7, d / PASSO));
    return;
  }
  subir(b, GALHO, 1.6);
  b.a = Math.PI; // de frente para o tronco
  b.pousa = b.tipo === 'picapau' ? 'bica' : 'galho';
  if (b.pousa === 'bica' && !(m.tempo < b.bicouEm)) {
    b.bicouEm = m.tempo + 2.5 + m.sorte() * 2.5;
    m.evento('bicou', b.x, b.z, { b: b.id });
  }
}
