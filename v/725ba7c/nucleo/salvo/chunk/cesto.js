// Os moradores e a comida de um cestinho. O que não faz sentido volta ao começo: o Pontinho sem ordem fica em casa.
import { COMIDAS_DO_CESTO, PONTINHO, PONTINHOS } from '../../dados/pontinhos.js';
import { PECAS } from '../../dados/itens.js';
import { LONGE, limparItem, num, texto } from '../comum.js';

const idDePeca = (v) => (typeof v === 'string' && /^-?\d+,-?\d+\|\w+$/.test(v) && v.length <= 60 ? v : null);
function limparPontinho(o, casa) {
  if (!o || typeof o !== 'object' || !Object.hasOwn(PONTINHOS, o.tipo) || !/^t\d{1,12}$/.test(o.id)) return null;
  const f = PONTINHOS[o.tipo];
  const po = {
    id: o.id, tipo: o.tipo, nome: texto(o.nome, PONTINHO.nome).trim() || f.nome,
    carga: (Array.isArray(o.carga) ? o.carga : []).slice(0, f.leva).map(limparItem).filter(Boolean),
    farto: num(o.farto, 0, PONTINHO.come, 0), onde: idDePeca(o.onde),
  };
  if (o.desc) po.desc = 1;
  const [de, para] = [idDePeca(o.de), idDePeca(o.para)];
  if (de && para) Object.assign(po, { de, para });
  for (const c of ['conta', 'espera']) if (o[c] !== undefined) po[c] = num(o[c], 0, LONGE, 0);
  if (o.anda !== undefined) po.anda = num(o.anda, 0, 600, 5);
  const lugar = [o.x, o.z].every((v) => typeof v === 'number' && Math.abs(v) <= LONGE);
  if (lugar) Object.assign(po, { x: o.x, z: o.z });
  if (lugar && idDePeca(o.vai)) Object.assign(po, { vai: o.vai, sai: num(o.sai, 0, LONGE, 0), chega: num(o.chega, 0, LONGE, 0) });
  if (['fome', 'cheio', 'caminho', 'perdeu'].includes(o.quer)) po.quer = o.quer;
  if (!lugar || po.desc) po.onde = casa;
  return po;
}
export function limparCesto(p, id) {
  const pontinhos = (Array.isArray(p.pontinhos) ? p.pontinhos : []).slice(0, PECAS[p.tipo].cesto).map((o) => limparPontinho(o, id)).filter(Boolean);
  const comida = {};
  for (const i of COMIDAS_DO_CESTO) {
    const n = Math.floor(num(p.comida?.[i], 0, PONTINHO.comida, 0));
    if (n) comida[i] = n;
  }
  return { ...(pontinhos.length && { pontinhos }), ...(Object.keys(comida).length && { comida }) };
}
