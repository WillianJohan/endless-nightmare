// Quem se fecha: o caracol no casco e o tatuzinho em bolinha. Fechado não anda e quase não sente golpe; só o pesado o abre.
import { PASSO } from './dados/regras.js';
import { BICHOS } from './dados/bichos.js';

// quanto do golpe passa. O primeiro pega inteiro, e é ele que o faz se fechar
export function naCasca(b, dano, nivel) {
  const { casca } = BICHOS[b.tipo];
  if (!casca || b.virou) return dano;
  if (nivel === 2) {
    b.casca = 0;
    return dano;
  }
  const passa = b.casca > 0 ? casca.passa : 1;
  b.casca = casca.dura;
  return dano * passa;
}
// `perigo`: quem está perto, para os que se fecham antes de apanhar. Devolve se está fechado
export function fechado(b, perigo) {
  const { casca } = BICHOS[b.tipo];
  if (!casca) return false;
  if (perigo && casca.perto && Math.hypot(perigo.x - b.x, perigo.z - b.z) < casca.perto) b.casca = casca.dura;
  if (!(b.casca > 0)) return false;
  b.casca -= PASSO;
  Object.assign(b, { est: 'casca', faz: 'para', t: 1, come: 0 });
  return true;
}
