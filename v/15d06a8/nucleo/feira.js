// O que cada banca da feirinha dos duendes oferece num dia. Sai da semente, da vila, da banca e do dia: a mesma pergunta dá a
// mesma resposta, e nada aqui muda o mundo (quem fecha o negócio é o comércio). Cada oferta é vista por quem compra: `recebe` e
// `paga` são { i, n } ou { fio }.
//   venda   recebe item, paga com fio ou item
//   compra  paga item, recebe fio
//   troca   item por item
// `roubo` numa oferta é o id do duende em roubos.js: é coisa roubada da própria pessoa, e fechar a venda é `resgatar(m, roubo)`,
// que só devolve o item uma vez.
import { diaDe } from './dados/regras.js';
import { FEIRA } from './dados/aldeias.js';
import { roubados } from './roubos.js';

const SAL = 3800;

export const bancasDe = (vila) => vila.trabalhos.filter((t) => t.tipo === 'feira');
// { tema, tem }: de que é a banca. Não muda com os dias
export const generoDe = (m, vila, banca) =>
  FEIRA.bancas[(banca + Math.floor(m.terreno.sorte(vila.x, vila.z, SAL + 1) * FEIRA.bancas.length)) % FEIRA.bancas.length];
// `vila`: os dados dela (terreno.vilaEm); `banca`: o índice entre os trabalhos 'feira'; `j`: quem está olhando
export function estoque(m, vila, banca, j, dia = diaDe(m.tempo)) {
  const bancas = bancasDe(vila).length;
  if (!(banca >= 0 && banca < bancas)) return [];
  let sal = 0;
  const sorte = () => m.terreno.sorte(vila.x + banca * 101 + sal++, vila.z + dia * 37, SAL);
  const entre = (a, b) => a + Math.floor(sorte() * (b - a + 1));
  const tirar = (l) => l.splice(Math.floor(sorte() * l.length), 1)[0];
  const item = ([i, a, b]) => ({ i, n: entre(a, b) });
  const tem = [...generoDe(m, vila, banca).tem];
  // nunca a mesma coisa que está dando
  const querem = (da) => {
    const l = FEIRA.querem.filter(([i]) => i !== da);
    return item(l[Math.floor(sorte() * l.length)]);
  };
  const saida = [];
  for (let k = entre(...FEIRA.ofertas); k > 0 && tem.length; k--) {
    const coisa = item(tirar(tem));
    const s = sorte();
    let o;
    if (s < 0.4) o = { tipo: 'venda', recebe: coisa, paga: sorte() < FEIRA.emFio ? { fio: FEIRA.vende } : querem(coisa.i) };
    else if (s < 0.55) o = { tipo: 'compra', paga: { i: coisa.i, n: coisa.n * FEIRA.aCompra }, recebe: { fio: FEIRA.compra } };
    else o = { tipo: 'troca', recebe: coisa, paga: querem(coisa.i) };
    saida.push({ id: `${dia}:${banca}:${saida.length}`, ...o });
  }
  const roubada = j && doRoubo(m, vila, j, dia, bancas);
  if (roubada && roubada.banca === banca) saida.push(roubada.oferta);
  return saida;
}

// no máximo uma por dia, numa banca só
function doRoubo(m, vila, j, dia, bancas) {
  const meus = roubados(m).filter((r) => r.de === j.id);
  if (!meus.length) return null;
  const quem = Number(j.id.slice(1)) || 0;
  const sorte = (k) => m.terreno.sorte(vila.x + quem * 13 + k, vila.z + dia * 37, SAL + 2);
  if (sorte(0) >= FEIRA.resgate.chance) return null;
  const r = meus[Math.floor(sorte(1) * meus.length)];
  const paga = FEIRA.resgate.pede[Math.floor(sorte(2) * FEIRA.resgate.pede.length)];
  return {
    banca: Math.floor(sorte(3) * bancas),
    oferta: { id: `${dia}:r:${r.b}`, tipo: 'venda', roubo: r.b, recebe: { ...r.coisa }, paga: { ...paga } },
  };
}
