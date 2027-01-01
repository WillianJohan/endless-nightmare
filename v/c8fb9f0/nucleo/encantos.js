// O que cada encantamento faz na luta. O golpe chama `aoAcertar` em cada bicho que pega e `aoSoltarPesado` uma vez, no golpe carregado;
// o veneno corre no sistema `veneno`. Os números estão em dados/encantos.js.
import { PASSO, ehNoite } from './dados/regras.js';
import { ITENS } from './dados/itens.js';
import { ENCANTOS, LARGA_FRAGMENTO } from './dados/encantos.js';
import { novo } from './bolsa.js';
import { vale } from './dificuldade.js';
import { vidaMaxDe } from './nivel.js';
import { abater, feriveis, ferirBicho, gastar, raioDoAlvo } from './golpes.js';

// só arma de verdade, que se gasta e tem estilo: frasco e tocha não
export const imbuivel = (e) => !!(e && ITENS[e.i].mao?.estilo && ITENS[e.i].usos && ITENS[e.i].pilha === 1);
// a ponta de diamante vai em qualquer uma destas, menos na picareta, que tem a sua de diamante
export const aceitaPonta = (e) => imbuivel(e) && !ITENS[e.i].mina;
export const encantoDe = (e) => (e?.e && ENCANTOS[e.e]) || null;

// o bicho estava de costas para o golpe, que vinha na direção `a`
export const pelasCostas = (b, a) => a !== undefined && Math.cos(a - b.a) > 0.4;

// muda o dano e o atordoar do golpe; devolve { dano, atordoa }
export function aoAcertar(m, b, dano, { encanto, nivel = 0, a }, j) {
  const d = ENCANTOS[encanto];
  if (!d) return { dano };
  if (d.costas && pelasCostas(b, a)) {
    m.evento('encantou', b.x, b.z, { b: b.id, e: encanto });
    return { dano: dano * d.costas };
  }
  if (d.cura && nivel > 0 && j && !j.viajante && !j.golem && !j.morto && j.vida < vidaMaxDe(j)) {
    j.vida = Math.min(vidaMaxDe(j), j.vida + Math.min(d.teto, dano * d.cura));
    m.evento('encantou', j.x, j.z, { b: b.id, e: encanto });
  }
  if (d.parte) b.veneno = (b.veneno ?? 0) + dano * d.parte;
  return { dano, atordoa: nivel === 1 ? d.atordoa : undefined };
}

// `dano` é o do golpe que saiu
// sai mesmo no vazio, e por isso gasta um uso da arma
export function aoSoltarPesado(m, j, a, encanto, dano) {
  const d = ENCANTOS[encanto];
  if (d?.quantas) {
    for (let k = 0; k < d.quantas; k++) {
      const para = a + (k - (d.quantas - 1) / 2) * d.abre;
      m.tiros.push({
        id: m.prox++, tipo: 'estilhaco', x: j.x, z: j.z, vx: Math.cos(para) * d.vel, vz: Math.sin(para) * d.vel, resta: d.longe,
        dano: dano * d.dano, empurra: 0.2, nivel: 0, fura: null, j: j.id,
      });
    }
  } else if (d?.raio) {
    for (const b of feriveis(m)) {
      // o chão que treme não briga com viajante de paz
      if (b.golem && !b.hostil) continue;
      if (b.viajante && !b.hostil && (b.intencao !== 'assalto' || b.amigos.length)) continue;
      if (b.sumido || b.morreu || Math.hypot(b.x - j.x, b.z - j.z) > d.raio + raioDoAlvo(b) || !m.terreno.ve(j, b, m.tempo)) continue;
      ferirBicho(m, b, dano * d.dano, j, { nivel: 1, empurra: d.empurra, a: Math.atan2(b.z - j.z, b.x - j.x) });
    }
  } else return;
  gastar(m, j);
  m.evento('encantou', j.x, j.z, { j: j.id, e: encanto, r: d.raio });
}

// o veneno não assusta nem interrompe: só tira vida, mais depressa quanto mais houver
export function envenenar(m) {
  for (const b of m.bichos.values()) {
    if (!b.veneno || b.morreu || b.sumido) continue;
    const tira = Math.min(b.veneno, Math.max(b.veneno / ENCANTOS.esporo.dura, 2) * PASSO);
    b.veneno = b.veneno - tira > 1e-6 ? b.veneno - tira : 0;
    b.vida -= tira;
    if (b.vida <= 0) abater(m, b);
  }
}

// à noite, o virado que apanhou de gente larga fragmento. Quem só queimou na luz (`naLuz`) ou só caiu em armadilha, não
export function largarFragmento(m, b, naLuz) {
  const [encanto, chance] = (b.virou && !naLuz && b.deGente && ehNoite(m.tempo) && LARGA_FRAGMENTO[b.tipo]) || [];
  if (encanto && (chance >= 1 || m.sorte() < vale(m).fragmento)) m.largar(novo(ENCANTOS[encanto].fragmento), b.x, b.z, 0.6);
}
