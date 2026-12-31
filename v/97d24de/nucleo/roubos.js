// O que os duendes levaram da bolsa das pessoas e ninguém recuperou ainda. A lista do mundo (`m.roubos`, por id do duende) é quem
// manda: o que está nela é o que o duende carrega (`b.leva`). Derrubado, ele larga e o registro some. Quem quiser dar outro fim ao
// item (vender numa vila) tira com `resgatar`, e aí o duende deixa de tê-lo: o mesmo item nunca existe duas vezes.
import { CIDADE_SUA } from './dados/cidade.js';
import { MONSTRINHOS } from './dados/monstrinhos.js';
import { saquear } from './lugares/saque.js';

// `j`: de quem saiu; sem ele (mundo salvo antes do registro) não se sabe
export function anotarRoubo(m, b, j) {
  if (m.cidade && Math.hypot(b.x - m.cidade.x, b.z - m.cidade.z) <= CIDADE_SUA.raio) m.cidade.feriu = true; // acaba com as noites de paz
  m.roubos.set(b.id, { b: b.id, casa: b.casa, de: j?.id ?? null, em: m.tempo, coisa: { ...b.leva } });
}
// ao nascer de novo na memória, o duende volta com o que o registro diz
export function lembrarRoubo(m, b) {
  const r = m.roubos.get(b.id);
  if (r) b.leva = { ...r.coisa };
  else if (b.leva) anotarRoubo(m, b, null);
}
// do mais antigo ao mais novo: { b, casa, de, em, coisa }
export const roubados = (m) => [...m.roubos.values()].sort((a, b) => a.em - b.em);
// tira o item do registro e das mãos do duende, esteja ele na memória ou guardado. Devolve o item, ou null se já não está lá
export function resgatar(m, id) {
  const r = m.roubos.get(id);
  if (!r) return null;
  m.roubos.delete(id);
  const b = m.bichos.get(id);
  if (b) b.leva = null;
  const guardado = m.terreno.registros.get(r.casa)?.bichos[id];
  if (guardado?.leva) {
    delete guardado.leva;
    m.terreno.sujos.add(r.casa);
  }
  return r.coisa;
}

// caiu (derrubado ou caçado): o que o bicho carregava vai para o chão
export function soltarLeva(m, b) {
  if (!b.leva) return;
  const { i, n } = b.leva;
  m.largar(b.leva, b.x, b.z, 0.4);
  b.leva = null;
  if (b.tipo !== 'duende') return;
  const de = m.roubos.get(b.id)?.de;
  m.roubos.delete(b.id);
  m.evento('devolveu', b.x, b.z, { b: b.id, i, n, ...(de && { j: de }) });
}
// às vezes há no saco dele alguma coisa que era de outra pessoa
export function largarAlheio(m, b) {
  const { chance, donos } = MONSTRINHOS.duende.alheio;
  if (b.tipo !== 'duende' || m.sorte() >= chance) return;
  const [coisa] = saquear('duende', () => m.sorte());
  m.largar(coisa, b.x, b.z, 0.6);
  m.evento('largouAlheio', b.x, b.z, { b: b.id, i: coisa.i, n: coisa.n, d: Math.floor(m.sorte() * donos.length) });
}
