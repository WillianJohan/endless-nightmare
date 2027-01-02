// O lugar de quem defende uma casa (`territorio` na ficha): até onde ele vai atrás de alguém, a volta, e onde há acampamento de goblins.
import { CHUNK, TERRITORIO } from './dados/regras.js';
import { rumar } from './andar.js';

// passou do limite: larga quem perseguia e volta para casa. No caminho só briga de novo se apanhar. Devolve se está voltando
export function voltarParaCasa(m, b, f) {
  if (!f.territorio || b.golpe) return false;
  const d = Math.hypot(b.x - b.cx, b.z - b.cz);
  // o bravo de só ter visto alguém não passa de 2; mais que isso, apanhou agora há pouco
  const irritado = b.bravo > 2;
  const limite = f.territorio * (irritado ? TERRITORIO.bravo : 1);
  if (d > limite) Object.assign(b, { regressa: true, alvo: null, bravo: 0, manobra: null });
  else if (b.regressa && (irritado || d < TERRITORIO.casa)) b.regressa = false;
  if (!b.regressa) return false;
  rumar(m, b, b.cx, b.cz, f.vel);
  return true;
}

// o acampamento de goblins mais perto do ponto, entre os chunks na memória: { x, z, d } ou null
export function acampamentoPerto(m, x, z, ate) {
  let achou = null;
  for (const c of m.terreno.chunks.values()) {
    for (const s of c.sitios) {
      // -1: construíram em cima, ou ele nunca apareceu neste mundo antigo
      if (s.coisa !== 'acampamento' || m.terreno.registros.get(c.chave)?.tirados[s.casa] === -1) continue;
      const [ax, az] = [c.cx * CHUNK + (s.casa % CHUNK) + 0.5, c.cz * CHUNK + Math.floor(s.casa / CHUNK) + 0.5];
      const d = Math.hypot(ax - x, az - z);
      if (d < (achou?.d ?? ate)) achou = { x: ax, z: az, d };
    }
  }
  return achou;
}
