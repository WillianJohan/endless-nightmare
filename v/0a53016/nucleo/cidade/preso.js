// Quem a obra deixou murado, sem caminho até nenhum Carretel: depois de um tempo, pula para o outro lado. Vale com gente olhando, porque
// senão ele ficaria ali enquanto alguém estivesse por perto. De noite não: quem dorme atrás de porta com fio está em casa.
import { ehNoite } from '../dados/regras.js';
import { foraDoMuro } from '../vilas/caminho.js';
import { carreteisDe } from './area.js';
import { lugarDa, moradoresNoMundo } from './gente.js';

const ESPERA = 20; // segundos murado até pular
const PULA = 12; // até tantos blocos
// uma vez por segundo
export function soltarPresos(m) {
  if (ehNoite(m.tempo) || !m.grade?.pronta) return;
  const lugar = lugarDa(m.cidade);
  for (const v of moradoresNoMundo(m)) {
    if (v.dono || v.caido || v.alvo) continue;
    const saidas = carreteisDe(lugar).map((o) => foraDoMuro(m, v, lugar, { x: o.x + 0.5, z: o.z + 0.5 }, PULA));
    if (saidas.includes(false)) {
      v.murado = 0;
      continue;
    }
    if ((v.murado = (v.murado ?? 0) + 1) < ESPERA) continue;
    const la = saidas.find(Boolean);
    if (la) Object.assign(v, { ...la, murado: 0, preso: 0, passo: null, faz: null });
  }
}
