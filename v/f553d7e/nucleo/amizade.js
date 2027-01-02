// A amizade entre um viajante e uma pessoa: como nasce, o que a abala, o que a rompe, e o amigo que se afasta e reaparece.
// Ela não muda quem ele é (`humor`): só entra a pessoa em `v.amigos`. É para sempre, a não ser que alguém chame `romper`.
import { AMIZADE, FALAS_DE_AMIGO, LACO, VIAJANTE } from './dados/viajantes.js';
import { TIPOS } from './dados/gente.js';
import { camadaDe } from './andares.js';
import { sortearPessoa } from './pessoa.js';
import { entre, longe, lugar, ofertas } from './viajantes.js';

export const ehAmigo = (v, id) => v.amigos.includes(id);
// briga com esta pessoa? Com o amigo, só quando ele insistiu em bater (`v.briga`)
export const contra = (v, id) => !ehAmigo(v, id) || v.briga === id;
export const estranhos = (v, gente) => (v.amigos.length ? gente.filter((j) => !ehAmigo(v, j.id)) : gente);

// ---- o que ele é e o que o mundo lembra
// um viajante inteiro, a partir do que se sabe dele. O que é do momento (briga, raiva, destino) sempre começa do zero
export const nascer = (dados) => ({
  ...sortearPessoa(dados.humor, dados.id, { mora: dados.mora }), // nome e boneco de quem não traz os seus (mundo de antes)
  viajante: true,
  dono: null,
  amigos: [], // de quem é amigo
  rompeu: [], // quem o traiu: com esses não há volta
  lacos: {}, // por pessoa, os pontos de quem ainda não é amigo
  bravo: {}, // por pessoa, até quando está bravo
  a: 0,
  destino: { x: dados.x, z: dados.z },
  casa: { x: dados.x, z: dados.z },
  hostil: false,
  espera: 0,
  ...dados,
});
// o que vai para o arquivo salvo, e o que sobra dele quando se afasta
export const lembranca = ({ id, humor, arma, x, z, vida, dono, ate, fala, amigos, rompeu, ofertas, fogo, ficaAte, volta, jurado, nome, skin }) => ({
  id, humor, nome, skin, arma, x, z, vida: Math.ceil(vida), dono, ate, fala, amigos: [...amigos], rompeu: [...rompeu], ofertas: ofertas.map((o) => [...o]),
  ...(fogo && { fogo }), ...(ficaAte && { ficaAte }), ...(volta && { volta }), ...(jurado && { jurado: true }),
});

// ---- nasce
export const falarComoAmigo = (m, v, t, j, qual) =>
  m.evento(t, v.x, v.z, { v: v.id, j: j.id, humor: v.humor, nome: j.nome, n: Math.floor(m.sorte() * FALAS_DE_AMIGO[v.humor][qual].length) });
export function amigar(m, v, j) {
  if (ehAmigo(v, j.id) || v.rompeu.includes(j.id)) return;
  v.amigos.push(j.id);
  delete v.lacos[j.id];
  delete v.bravo[j.id];
  if (!v.ofertas.length) v.ofertas = ofertas(m, v.humor);
  Object.assign(v, { hostil: false, foge: false, ameaca: 0, tregua: 0, golpe: null, alvo: null, indo: false, faz: null, cobra: null, intencao: null });
  Object.assign(v, { casa: { x: v.x, z: v.z }, ficaAte: m.tempo + entre(m, AMIZADE.fica) });
  (v.saudou ??= []).push(j.id);
  falarComoAmigo(m, v, 'amigou', j, 'virou');
}
// comida, troca e conversa aproximam; somando o que o jeito dele pede, vira amigo. Outra entrega pode somar por outro caminho
export function aproximar(m, v, j, pontos) {
  if (ehAmigo(v, j.id) || v.vampiro || v.vila || v.mora) return; // o vampiro só finge, morador não larga a vila, e o da sua cidade tem conta própria (`conf`)
  v.lacos[j.id] = (v.lacos[j.id] ?? 0) + pontos;
  if (v.lacos[j.id] >= LACO.precisa[v.humor]) amigar(m, v, j);
}

// ---- abala
// o amigo bateu nele: fica bravo por um tempo. Devolve se a paciência acabou; a briga passa, e a amizade continua
export function magoar(m, v, j) {
  if (!v.bravo[j.id]) {
    falarComoAmigo(m, v, 'magoou', j, 'bravo');
    (v.pancadas ??= {})[j.id] = 0;
  }
  v.bravo[j.id] = m.tempo + AMIZADE.bravo;
  if (++v.pancadas[j.id] < AMIZADE.paciencia) return false;
  v.briga = j.id;
  return true;
}
// brigou com quem não é amigo: enquanto estiver por aqui, com esse não há conversa
export function brigou(v, quem) {
  if (!quem || quem.viajante || ehAmigo(v, quem.id)) return;
  v.bravo[quem.id] = Infinity;
  delete v.lacos[quem.id];
}

// fez mal a esta pessoa (assaltou, armou cilada): ela pode entregá-lo ao guarda de uma vila
export function lesar(v, id) {
  if (!v.lesou?.includes(id)) (v.lesou ??= []).push(id);
}

// ---- acaba: só quando a pessoa o entrega (vilas/denuncia.js, que põe `jurado`: aí ele continua no mundo, como inimigo dela). Vale para quem está no mundo e para quem está longe
export function romper(m, v, id) {
  if (!ehAmigo(v, id)) return false;
  v.amigos = v.amigos.filter((o) => o !== id);
  if (!v.rompeu.includes(id)) v.rompeu.push(id);
  delete v.bravo?.[id]; // quem está longe já não guarda raiva
  if (v.dono === id) Object.assign(v, { dono: null, golpe: null, indo: true });
  if (!v.amigos.length) m.amigosFora.delete(v.id);
  m.evento('rompeu', v.x, v.z, { v: v.id, j: id });
  return true;
}

// ---- vai e volta
export function afastar(m, v, demora = entre(m, AMIZADE.volta)) {
  m.viajantes.delete(v.id);
  m.amigosFora.set(v.id, { ...lembranca(v), vida: VIAJANTE.vida[v.humor], volta: m.tempo + demora });
}
// a fogueira que ele acendeu não fica de lixo no mapa: de dia ele a desfaz, a não ser que haja algo assando
function desfazerFogo(m, v) {
  const p = m.terreno.peca(v.fogo);
  if (p?.forno?.some(Boolean)) return;
  if (p?.tipo === 'fogueira') m.terreno.tirarPeca(p);
  v.fogo = null;
}
// uma vez por segundo, de dia: quem já cuidou da vida reaparece perto de um amigo
export function voltarAmigos(m) {
  for (const v of [...m.viajantes.values(), ...m.amigosFora.values()]) if (v.fogo) desfazerFogo(m, v);
  for (const v of [...m.amigosFora.values()].filter((o) => o.volta <= m.tempo).sort((a, b) => a.volta - b.volta)) {
    const vinga = (j) => v.jurado && v.rompeu.includes(j.id) && camadaDe(j.z) === 0;
    const cabe = (j) =>
      vinga(j) || ehAmigo(v, j.id) && camadaDe(j.z) === 0 &&
      [...m.viajantes.values()].filter((o) => !o.dono && !o.mora && o.amigos.length && longe(o, j) < VIAJANTE.grupo).length < AMIZADE.perto;
    const j = m.vivos.find(cabe);
    const onde = j && lugar(m, j);
    if (!onde) continue;
    m.amigosFora.delete(v.id);
    const { volta, ...eu } = v;
    const casa = { x: j.x, z: j.z };
    if (!v.amigos.length) {
      // o jurado volta como bandido que é, atrás de quem o entregou
      const mau = { malfeitor: true, intencao: TIPOS[v.humor].jeito === 'assalta' ? 'assalto' : null };
      m.viajantes.set(v.id, nascer({ ...eu, x: onde.x, z: onde.z, destino: onde.destino, ofertas: [], fogo: null, ...mau }));
      continue;
    }
    m.viajantes.set(v.id, nascer({ ...eu, x: onde.x, z: onde.z, casa, ofertas: ofertas(m, v.humor), ficaAte: m.tempo + entre(m, AMIZADE.fica), faz: { t: 'passear', ...casa, ate: m.tempo + 40 } }));
  }
}
// o amigo que chega perto é reconhecido, uma vez a cada visita
export function reconhecer(m, v, amigos) {
  for (const j of amigos) {
    if (v.saudou?.includes(j.id) || longe(v, j) > 7 || !m.terreno.ve(v, j, m.tempo)) continue;
    (v.saudou ??= []).push(j.id);
    if (!v.bravo[j.id]) falarComoAmigo(m, v, 'reconheceu', j, 'reviu');
    return;
  }
}
