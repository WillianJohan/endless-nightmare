// Registro de boneco: as peças entram no registro de desenhos (com e sem contorno) e a ficha diz como animar.
import { desenho } from '../registro.js';

export const E_BONECO = 0.66; // os bonecos são desenhados maiores e encolhidos ao assar
export const SKINS = new Map();

// orelhas: centro de giro de cada uma, em coordenadas da cabeça; olho: onde acende o olho de bicho no avesso;
// rabo: centro de giro, se houver. A peça `chapeu`, de quem nasceu com um, some quando a pessoa veste outro
export function boneco(id, pecas, { orelhas = [], olho = [45, -49], rabo = null } = {}) {
  for (const [p, fn] of Object.entries(pecas)) {
    if (!p.startsWith('rosto_')) desenho(`${id}.${p}:c`, fn, { e: E_BONECO, contorno: 6.4 });
    desenho(`${id}.${p}`, fn, { e: E_BONECO, contorno: 0 });
  }
  SKINS.set(id, { id, orelhas, olho, rabo: rabo ?? (pecas.rabo ? [-30, -30] : null), chapeu: !!pecas.chapeu });
}
