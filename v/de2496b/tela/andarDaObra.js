// Em que andar se constrói. Sem escolha é o de quem joga; no modo construção dá para trocar sem sair do lugar, e quem confere o alcance
// é o núcleo, que já aceita um andar de diferença (`naAltura`). A escolha mora em `estado.reforma` e acaba com ela.
import { ALTO_DA_OBRA, ANDAR, camadaDe, noTerreo } from '../nucleo/andares.js';
import { estado } from './estado.js';

const meu = () => camadaDe(estado.corpo.z);
// os andares que dali se alcançam, de baixo para cima; na caverna, nenhum
export function andaresDaObra() {
  const n = meu();
  if (n === 'caverna') return [];
  return Array.from({ length: ALTO_DA_OBRA + 1 }, (_, k) => k).filter((k) => Math.abs(k - n) <= 1).concat(n > ALTO_DA_OBRA ? n : []);
}
// o andar escolhido, se a escolha ainda vale; quem escolheu o andar em que estava e mudou de andar leva a obra junto
function escolha() {
  const e = estado.reforma?.andar;
  if (!e || !andaresDaObra().includes(e.vai) || (e.vai === e.de && e.de !== meu())) return null;
  return e.vai;
}
export const escolheuAndar = () => escolha() !== null;
// 0 é o térreo; null na caverna
export const andarDaObra = () => escolha() ?? (meu() === 'caverna' ? null : meu());
// quantos andares acima (ou abaixo) de quem joga
export const sobeDaObra = () => (escolheuAndar() ? escolha() - meu() : 0);
// o ponto levado para o andar escolhido; sem escolha, ele fica onde está
export const noAndarDaObra = (p) => (escolheuAndar() ? { ...p, z: noTerreo(p.z) + escolha() * ANDAR } : p);
// quem constrói, visto do andar da obra
export const deOndeSeConstroi = () => noAndarDaObra(estado.corpo);
// passa para o outro andar; false onde não há outro
export function trocarAndar() {
  const todos = andaresDaObra();
  if (!estado.reforma || todos.length < 2) return false;
  estado.reforma.andar = { vai: todos[(todos.indexOf(andarDaObra()) + 1) % todos.length], de: meu() };
  estado.reforma.mira = null;
  if (estado.obra) estado.obra.segura = estado.obra.subiu = false;
  return true;
}
export const nomeDoAndar = (n) => (n ? `${n}º andar` : 'Térreo');
