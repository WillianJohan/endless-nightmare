// A mensagem `p`: só as peças de um chunk que mudaram depois do que a visita já tem. Quem a recebe é `terreno.receberPecas`.
import { ehDaVila } from '../../nucleo/vilas/vivas.js';

// { f, p, v, a, z }: ids que saíram, peças postas ou mudadas, [id, estado] das de vila, e o fim do id das que ligaram e das que
// desligaram. Lista vazia não vai. Devolve null se é preciso mandar o registro inteiro
export function soOQueMudou(terreno, chave, desde) {
  const mudou = terreno.mudancas.desde(chave, desde);
  if (!mudou) return null;
  const r = terreno.registros.get(chave);
  const m = { f: [], p: [], v: [], a: [], z: [] };
  for (const id of mudou.pecas) {
    if (ehDaVila(id)) m.v.push([id, r.daVila[id]]);
    else if (r.pecas[id]) m.p.push(r.pecas[id]);
    else m.f.push(id);
  }
  for (const id of mudou.acesas) (r.pecas[id].on ? m.a : m.z).push(id.slice(chave.length + 1));
  return Object.fromEntries(Object.entries(m).filter(([, l]) => l.length));
}
