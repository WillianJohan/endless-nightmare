// Quem é cada pessoa que não é jogador: nome, aparência, roupa e mochila. É o único lugar que cria isso, para viajante, bandido, guarda,
// morador, comerciante e gente da cidade. A mesma semente dá sempre a mesma pessoa: quem não é salvo volta igual, e quem é guarda o código
// no campo `skin`. As listas estão em dados/pessoas.js.
import { DE_VESTIR, PARTES, codigoDe, ehSorteado, pecasDe, skinValida } from './dados/skins.js';
import { NOMES, PESSOAS } from './dados/pessoas.js';

// números de 0 a 1 que só dependem do texto
function acasoDe(texto) {
  let h = 2166136261;
  for (let i = 0; i < texto.length; i++) h = Math.imul(h ^ texto.charCodeAt(i), 16777619);
  return () => {
    h = (h + 0x6d2b79f5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
// de que lista ela sai: o ofício manda no tipo, e gente comum que mora em algum lugar não se veste como quem anda na estrada
const listaDe = (tipo, { oficio, papel, mora }) => {
  if (oficio && Object.hasOwn(PESSOAS, oficio)) return oficio;
  if (papel === 'guarda') return papel;
  return (tipo === 'amigo' && (papel || mora)) || !Object.hasOwn(PESSOAS, tipo) ? 'morador' : tipo;
};

// uma coisa só na cabeça
function umaNaCabeca(p) {
  if (p.cabeca !== 'nada') p.chapeu = 'nenhum';
  if (p.chapeu !== 'nenhum' || !['nada', 'lenco'].includes(p.cabeca)) p.cabelo = 'nenhum';
  return p;
}
// `tipo` é um dos TIPOS (dados/gente.js); `onde` diz o ofício, o papel na vila e se mora na cidade de quem joga. Devolve { nome, skin }
export function sortearPessoa(tipo, semente, onde = {}) {
  const acaso = acasoDe(`${semente}|${tipo}`);
  const um = (lista) => lista[Math.floor(acaso() * lista.length)];
  const nome = um(NOMES);
  const listas = PESSOAS[listaDe(tipo, onde)];
  // uma vez por parte, na ordem delas: mexer na lista de uma não muda as outras
  const p = Object.fromEntries(Object.keys(PARTES).map((parte) => [parte, um(listas[parte] ?? PESSOAS.comum[parte] ?? PARTES[parte].slice(0, 1))]));
  return { nome, skin: codigoDe(umaNaCabeca(p)) };
}
// a mesma pessoa com estas peças por cima das dela. `veste`: { lugar: { i } }
export function comRoupa(skin, veste) {
  const dadas = DE_VESTIR.filter((l) => veste?.[l]);
  return dadas.length ? codigoDe(umaNaCabeca({ ...pecasDe(skin), ...Object.fromEntries(dadas.map((l) => [l, veste[l].i])) })) : skin;
}
// o código guardado, se presta; senão (mundo de antes, arquivo mexido), o que o id dele sempre dá
export const skinGuardada = (skin, tipo, id, onde) => (ehSorteado(skin) ? comTom(skinValida(skin), null) : sortearPessoa(tipo, id, onde).skin);
// a mesma pessoa com o que se nota nela de noite, ou sem nada
export const comTom = (skin, tom) => codigoDe({ ...pecasDe(skin), tom: tom ?? 'nenhum' });
