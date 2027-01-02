// Caguetar: a pessoa entrega um bandido ao guarda da vila, ganha nível e item, e ele vira inimigo dela para sempre, mesmo que fosse amigo.
// Dá para entregar o amigo bandido, onde ele estiver, e quem a assaltou ou lhe armou cilada há pouco.
import { TIPOS } from '../dados/gente.js';
import { JURA } from '../dados/vilas/povo.js';
import { RELACAO } from '../dados/faccoes.js';
import { faccaoDe, mudarRelacao } from '../faccoes.js';
import { fezBem } from '../fama.js';
import { ehAmigo, lembranca, romper } from '../amizade.js';
import { novo } from '../bolsa.js';
import { receber } from '../nivel.js';
import { entre, hostilizar } from '../viajantes.js';
import { povoDe } from './ficha.js';
import { dizer } from './moradores.js';

const entregavel = (v, id) => !v.vila && !v.mora && !v.rompeu.includes(id) && (ehAmigo(v, id) ? TIPOS[v.humor].jeito === 'assalta' : !!v.lesou?.includes(id));
function todos(m) {
  for (const [id, s] of m.suspeitos) if (s.ate <= m.tempo) m.suspeitos.delete(id);
  return [...m.viajantes.values(), ...m.amigosFora.values(), ...[...m.suspeitos.values()].map((s) => s.v)];
}
// quem esta pessoa pode entregar: [{ id, humor, amigo }]
export const suspeitosDe = (m, j) => todos(m).filter((v) => entregavel(v, j.id)).map((v) => ({ id: v.id, humor: v.humor, amigo: ehAmigo(v, j.id) }));

// foi embora depois de fazer mal a alguém: ainda dá para entregá-lo por um tempo
export function lembrarSuspeito(m, v) {
  if (!v.lesou?.length) return;
  m.suspeitos.set(v.id, { v, ate: m.tempo + JURA.lembra });
  if (m.suspeitos.size > JURA.cabem) m.suspeitos.delete(m.suspeitos.keys().next().value);
}

export function caguetar(m, guarda, j, id) {
  const v = todos(m).find((o) => o.id === id);
  if (!v || !entregavel(v, j.id)) return false;
  if (!romper(m, v, j.id)) v.rompeu.push(j.id);
  v.jurado = true; // é o que o faz ficar no mundo sem ser amigo de ninguém (../amizade.js)
  m.suspeitos.delete(v.id);
  if (m.viajantes.get(v.id) === v) {
    if (!v.dono) {
      Object.assign(v, { indo: false, faz: null });
      hostilizar(v, j);
    }
  } else m.amigosFora.set(v.id, { ...lembranca(v), volta: m.tempo + entre(m, JURA.volta) });
  const { nivel, itens } = povoDe(guarda.vila).recompensa;
  if (nivel) receber(m, j, nivel);
  for (const [i, n] of itens) m.dar(j, novo(i, n));
  j.suspeitos = suspeitosDe(m, j);
  j.v++;
  m.evento('caguetou', guarda.x, guarda.z, { v: guarda.id, j: j.id, humor: v.humor });
  dizer(m, guarda, 'denuncia', { j: j.id });
  fezBem(m, j, 'entregar');
  const faccao = faccaoDe(v);
  if (faccao) mudarRelacao(m, faccao, RELACAO.entregar);
  return true;
}
