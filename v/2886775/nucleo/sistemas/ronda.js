// A noite aperta: de tempos em tempos um grupo de mutantes vem rondar a luz onde há gente, ou caçar quem está no escuro. Na
// borda eles têm medo, mas podem tomar coragem; avançam sobre construção apagada e sobre quem sai, e somem de volta no escuro. Como se movem está em ../bichos.js.
import { RONDA, RENASCER, LUZ_MARGEM, diaDe, ehNoite } from '../dados/regras.js';
import { BICHOS } from '../dados/bichos.js';
import { vale } from '../dificuldade.js';
import { camadaDe } from '../andares.js';
import { PECAS } from '../dados/itens.js';
import { chaveDe } from '../terreno.js';

// a luz acesa cuja borda está mais perto do ponto
function luzMaisPerto(m, x, z) {
  let melhor = null;
  let menor = Infinity;
  for (const p of m.terreno.luzes.values()) {
    if (!m.terreno.acesa(p, m.tempo)) continue;
    const d = Math.hypot(p.x + 0.5 - x, p.z + 0.5 - z) - PECAS[p.tipo].luz.raio;
    if (d < menor) [melhor, menor] = [p, d];
  }
  return melhor;
}
// `luz` é a de quem eles vêm assustar; sem ela, vem direto atrás de `j`
function chamar(m, luz, j) {
  const d = vale(m);
  const lista = d.tipos;
  const x0 = luz ? luz.x + 0.5 : j.x;
  const z0 = luz ? luz.z + 0.5 : j.z;
  const base = m.sorte() * Math.PI * 2;
  // quem está junto na mesma luz divide a noite, e ela vem maior
  const amigos = luz ? m.vivos.filter((o) => m.terreno.luzForte(o.x, o.z, m.tempo, LUZ_MARGEM) === luz).length - 1 : 0;
  const quantos = Math.min(d.cabem, d.quantos + d.porAmigo * amigos);
  let vieram = 0;
  let borda = luz; // a que eles rondam: a mais perto de onde o grupo nasceu, que numa base grande não é a do meio
  for (let k = 0; k < 24 && vieram < quantos; k++) {
    const a = base + (vieram * 0.4 + (k - vieram) * 0.9);
    const r = (luz ? PECAS[luz.tipo].luz.raio + RONDA.nasce : RONDA.caca) + m.sorte() * 3 + Math.floor(k / RONDA.cabe) * RONDA.afasta;
    const x = x0 + Math.cos(a) * r;
    const z = z0 + Math.sin(a) * r;
    const tipo = lista[Math.floor(m.sorte() * lista.length)];
    const casa = chaveDe(x, z);
    if (!m.terreno.chunks.has(casa) || m.terreno.coberto(x, z) || m.terreno.solido(x, z, BICHOS[tipo].raio, m.tempo)) continue;
    // nem em cima de quem está fora da luz, nem perto de quem acabou de renascer
    const folga = (o) => (o.paz > 0 ? RENASCER.livre : m.abrigado(o) ? 0 : 10);
    if (m.terreno.luzForte(x, z, m.tempo, 2) || m.vivos.some((o) => Math.hypot(o.x - x, o.z - z) < folga(o))) continue;
    if (luz && !vieram) borda = luzMaisPerto(m, x, z) ?? luz;
    const id = `r${m.prox++}`;
    m.bichos.set(id, {
      id,
      area: 'ronda',
      tipo,
      casa,
      cx: x,
      cz: z,
      x,
      z,
      a: a + Math.PI,
      virou: true,
      vida: BICHOS[tipo].avesso.vida,
      faz: 'para',
      t: 1,
      espera: 0,
      ...(luz ? {} : { alvo: j.id, bravo: 12 }),
      // `de`: a luz de quem os chamou, ou onde ele estava
      ronda: { x: borda ? borda.x + 0.5 : x0, z: borda ? borda.z + 0.5 : z0, luz: borda?.id ?? null, de: [x0, z0], ate: m.tempo + d.dura },
    });
    m.evento('apareceu', x, z, { b: id });
    vieram++;
  }
  return vieram;
}
// a partir de certa noite o barulho do grupo acorda quem dorme ali, uma vez por noite. Nas vilas há quem vigie
function acordar(m, luz) {
  const dia = diaDe(m.tempo);
  if (dia < vale(m).acorda) return;
  for (const j of m.vivos) {
    if (!j.dorme || luz.vila || m.acordou.get(j.id)?.dia === dia || m.terreno.luzForte(j.x, j.z, m.tempo, LUZ_MARGEM) !== luz) continue;
    m.acordou.set(j.id, { dia, ate: m.tempo + vale(m).dura });
    j.dorme = null;
    j.v++;
    m.evento('acordou', j.x, j.z, { j: j.id });
  }
}
// quem o grupo acordou só volta a dormir quando ele for embora
export const barulho = (m, j) => m.tempo < (m.acordou.get(j.id)?.ate ?? 0) && [...m.bichos.values()].some((b) => b.ronda && Math.hypot(b.x - j.x, b.z - j.z) < 24);

export const ronda = {
  nome: 'ronda',
  iniciar(m) {
    m.rondaTenta = Infinity; // quando tentar de novo com quem ficou sem grupo por falta de lugar (`rondaFalta`)
    m.rondaFalta = new Set();
    m.acordou = new Map(); // por pessoa, a última noite em que o grupo a acordou (`dia`) e até quando ele fica (`ate`)
  },
  passo(m) {
    if (!ehNoite(m.tempo)) {
      m.rondaEm = null;
      m.rondaTenta = Infinity;
      for (const b of m.bichos.values()) if (b.ronda) m.bichos.delete(b.id);
      return;
    }
    m.rondaEm ??= m.tempo + RONDA.primeira;
    const hora = m.tempo >= m.rondaEm;
    if (!hora && m.tempo < m.rondaTenta) return;
    const { cada } = vale(m);
    const quem = hora ? m.vivos : m.vivos.filter((j) => m.rondaFalta.has(j.id));
    if (hora) m.rondaEm = m.tempo + cada;
    m.rondaFalta = new Set();
    for (const j of quem) {
      if (camadaDe(j.z) !== 0) continue; // no andar de cima ninguém chega, e lá embaixo já mora quem tem de morar
      const luz = m.terreno.luzForte(j.x, j.z, m.tempo, LUZ_MARGEM);
      if (!luz && (j.dorme || j.paz > 0)) continue;
      // um grupo por lugar, e um por pessoa caçada; o que já está indo embora não segura o próximo
      const [x, z] = luz ? [luz.x + 0.5, luz.z + 0.5] : [j.x, j.z];
      const tem = [...m.bichos.values()].some(
        (b) => b.ronda && m.tempo < b.ronda.ate && ((!luz && b.alvo === j.id) || Math.hypot(b.ronda.de[0] - x, b.ronda.de[1] - z) < 20),
      );
      if (tem) continue;
      if (!chamar(m, luz, j)) {
        m.rondaFalta.add(j.id);
        continue;
      }
      if (!hora) m.rondaEm = m.tempo + cada; // veio atrasado: o descanso conta de agora
      if (luz) acordar(m, luz);
    }
    m.rondaTenta = m.rondaFalta.size ? m.tempo + RONDA.tenta : Infinity;
  },
};
