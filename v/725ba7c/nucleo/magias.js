// As magias de fogo, gelo e raio. Quem confere a Linha e a espera é `soltarMagia` (./combate.js); o que fica no alvo é de ./elementos.js.
// Magia nova destas: uma entrada em SOLTAR e outra em MAGIAS (./dados/combate.js). Nenhuma leva o jeito nem o encantamento da arma.
import { MAGIAS } from './dados/combate.js';
import { aplicarElemento } from './elementos.js';
import { emPaz, ferirBicho, vivosPerto } from './golpes.js';
import { alvos, lancar } from './pancada.js';

const cent = (v) => Math.round(v * 100) / 100;
const rumo = (de, b) => Math.atan2(b.z - de.z, b.x - de.x);
function atingir(m, b, tipo, dano, j, golpe) {
  ferirBicho(m, b, dano, j, { nivel: 1, ...golpe, magia: true });
  aplicarElemento(m, b, tipo, dano, j);
}

// ---- Brasa: a bola de fogo. Voa em `voar` (./golpes.js) e estoura no primeiro que pega, na parede ou no fim do caminho
export function estourarBrasa(m, t, j, bateu) {
  m.evento('estourou', t.x, t.z, { r: t.area, m: 'brasa' });
  const pegos = vivosPerto(m, t, t.area);
  for (const b of pegos) if (b === bateu || !emPaz(b)) atingir(m, b, 'fogo', t.dano, j, { empurra: t.empurra, a: rumo(t, b) });
}

// o tipo deste Raio. Um sorteio só por uso, no mundo de quem o criou: a visita recebe o nome pronto nos eventos
function sortearTipo(m, tipos) {
  let resta = m.sorte();
  return Object.keys(tipos).find((nome) => (resta -= tipos[nome].chance) < 0) ?? Object.keys(tipos)[0];
}

// Quem sorteia um tipo devolve o nome dele, que vai no evento `magia`
export const SOLTAR = {
  brasa(m, j, a, f) {
    lancar(m, j, a, 'brasa', f.vel, { resta: f.longe, dano: f.dano, area: f.raio, empurra: f.empurra });
  },
  // Geada: a onda em volta de quem solta
  geada(m, j, a, f) {
    m.evento('geou', j.x, j.z, { j: j.id, r: f.raio });
    for (const b of vivosPerto(m, j, f.raio)) if (!emPaz(b)) atingir(m, b, 'gelo', f.dano, j, { empurra: f.empurra, a: rumo(j, b) });
  },
  // Raio: o primeiro da frente e, dele, quem estiver mais perto, perdendo força a cada pulo. Quanto fere e a quantos
  // passa é do tipo sorteado. `pontos` é o caminho, para a tela riscar
  raio(m, j, a, f) {
    const tipo = sortearTipo(m, f.tipos);
    const { vale, pulos, pulo, perde } = f.tipos[tipo];
    const pontos = [[cent(j.x), cent(j.z)]];
    const pegos = [];
    let b = alvos(m, j.x, j.z, a, f.longe, f.arco).map((o) => o.b).find((o) => !emPaz(o));
    let dano = f.dano * vale;
    if (!b) {
      const [x, z] = [j.x + Math.cos(a) * f.longe, j.z + Math.sin(a) * f.longe];
      const k = m.terreno.linhaLivre(j.x, j.z, x, z, m.tempo);
      pontos.push([cent(j.x + (x - j.x) * k), cent(j.z + (z - j.z) * k)]);
    }
    while (b) {
      pegos.push(b);
      pontos.push([cent(b.x), cent(b.z)]);
      if (pegos.length > pulos) break;
      const de = b;
      b = vivosPerto(m, de, pulo)
        .filter((o) => !pegos.includes(o) && !emPaz(o))
        .sort((p, q) => Math.hypot(p.x - de.x, p.z - de.z) - Math.hypot(q.x - de.x, q.z - de.z))[0];
    }
    m.evento('relampejou', j.x, j.z, { j: j.id, pontos, tipo });
    // o caminho inteiro é escolhido antes de ferir: quem cai no meio ainda passa o raio adiante
    pegos.forEach((o, k) => {
      atingir(m, o, 'raio', dano, j, { empurra: f.empurra, a: rumo(k ? pegos[k - 1] : j, o) });
      dano *= perde;
    });
    return tipo;
  },
};
