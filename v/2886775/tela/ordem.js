// Dar ordem a um Pontinho, por toque: tocar nele, na origem e no destino. Vale o dedo ou o clique direto na construção, e também chegar
// perto e apertar o botão de usar, no teclado e no controle. Quem confere de verdade é o núcleo (`ordenar`).
import { PECAS } from '../nucleo/dados/itens.js';
import { PONTINHO, PONTINHOS } from '../nucleo/dados/pontinhos.js';
import { pecasPerto } from '../nucleo/comandos.js';
import { OFICIOS } from '../nucleo/pontinhos/oficios.js';
import { vaoEntre } from '../nucleo/pontinhos/rota.js';
import { distPeca, medidas } from '../nucleo/terreno.js';
import * as som from './som.js';
import { app, estado } from './estado.js';

const PERTO = 2.6; // com o botão de usar
const DEDO = 0.7; // quanto o dedo pode errar, em blocos

// cada ofício pede com as suas palavras
const PEDE = {
  leva: ['de onde ele tira', 'aonde ele leva'],
  abastece: ['o baú da lenha', 'o fogo que ele cuida'],
  colhe: ['o canteiro', 'o baú da colheita'],
  aperta: ['a máquina que ele apressa'],
  conserta: ['a construção de que ela cuida'],
};
export function comecarOrdem({ id, tipo, nome }) {
  app.painel.fecharTudo();
  estado.ordem = { id, tipo, nome, de: null };
  som.tocar('toque');
}
export function cancelarOrdem() {
  if (!estado.ordem) return false;
  estado.ordem = null;
  som.tocar('volta');
  return true;
}
// a construção serve para o passo em que se está? `longe`: serviria, se estivesse ao alcance da origem
function serve(p) {
  const { ordem, partida } = estado;
  const f = OFICIOS[PONTINHOS[ordem.tipo].jeito];
  if (!ordem.de) return f.serveDe(p) ? 'sim' : null;
  const de = partida.terreno.peca(ordem.de);
  if (!de) return (ordem.de = null);
  if (p.id === de.id || !f.servePara(p)) return null;
  return vaoEntre(de, p) <= PONTINHO.alcance ? 'sim' : 'longe';
}
const umPasso = () => !!OFICIOS[PONTINHOS[estado.ordem.tipo].jeito].fica;
const verbo = () => PEDE[PONTINHOS[estado.ordem.tipo].jeito][estado.ordem.de ? 1 : 0];

// a que o botão de usar escolhe: a mais perto, de preferência a que está na frente
export function alvoDaOrdem() {
  const { corpo, partida } = estado;
  let melhor = null;
  let nota = Infinity;
  for (const p of pecasPerto(partida.terreno, corpo, PERTO)) {
    if (serve(p) !== 'sim') continue;
    const { w, h } = medidas(p);
    const [x, z] = [p.x + w / 2, p.z + h / 2];
    const n = distPeca(p, corpo.x, corpo.z) - Math.cos(Math.atan2(z - corpo.z, x - corpo.x) - corpo.a) * 0.5;
    if (n >= nota) continue;
    nota = n;
    const nome = PECAS[p.tipo].nome.toLowerCase();
    melhor = { k: 'ordem', id: p.id, p, x, z, texto: estado.ordem.de ? `Levar para: ${nome}` : `Tirar de: ${nome}`, curto: estado.ordem.de ? 'Para cá' : 'Daqui', alto: h > 1 ? 2.2 : 1.2 };
    if (PONTINHOS[estado.ordem.tipo].jeito !== 'leva') melhor.texto = `Escolher ${nome}`;
  }
  return melhor;
}
export function escolherNaOrdem(id) {
  const { ordem, partida } = estado;
  som.tocar('toque');
  // quem não carrega nada recebe uma peça só
  if (!ordem.de && !umPasso()) {
    ordem.de = id;
    return;
  }
  partida.mandar({ t: 'ordenar', id: ordem.id, de: ordem.de ?? id, para: id });
  estado.ordem = null;
}
// tocou ou clicou na tela: devolve se foi numa construção que serve. O desenho é em pé, então vale também quem está logo abaixo do dedo
export function tocarNaOrdem(px, py) {
  const { cena, painel } = app;
  const { corpo, partida } = estado;
  let melhor = null;
  let base = -Infinity;
  let longe = false;
  for (const p of pecasPerto(partida.terreno, corpo, PONTINHO.alcance + 4)) {
    const q = serve(p);
    if (!q) continue;
    const { w, h } = medidas(p);
    const cantos = [[0, 0], [w, 0], [0, h], [w, h]].map(([a, b]) => cena.naTela(p.x + a, p.z + b));
    const alto = PECAS[p.tipo].passa ? 0 : cena.naTela(p.x + w / 2, p.z + h / 2).y - cena.naTela(p.x + w / 2, p.z + h / 2, h > 1 ? 1.9 : 1.1).y;
    const folga = Math.abs(cena.naTela(p.x + DEDO, p.z).x - cena.naTela(p.x, p.z).x) * 0.4 + 6;
    const xs = cantos.map((c) => c.x);
    const ys = cantos.map((c) => c.y);
    if (px < Math.min(...xs) - folga || px > Math.max(...xs) + folga || py < Math.min(...ys) - alto - folga || py > Math.max(...ys) + folga) continue;
    if (Math.max(...ys) <= base) continue;
    base = Math.max(...ys);
    melhor = p;
    longe = q === 'longe';
  }
  if (!melhor) return false;
  if (longe) painel.aviso(`Longe demais: até ${PONTINHO.alcance} blocos entre um e outro.`, '', 'ordem');
  else escolherNaOrdem(melhor.id);
  return true;
}
// a faixa do alto da tela, ou null
export function dizerOrdem() {
  const { ordem } = estado;
  return ordem && { tipo: ordem.tipo, nome: ordem.nome, passo: umPasso() ? 0 : ordem.de ? 2 : 1, texto: `Escolha ${verbo()}` };
}
