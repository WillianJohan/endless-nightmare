// A cidade de quem joga: o nome, quem mora, o nome de cada casa e a regra de cada armazém. Qualquer um da sala cuida do dia a dia; o nome da cidade e mandar
// alguém embora são de quem a fundou e do dono do mundo.
import { CIDADE_SUA as C } from '../dados/cidade.js';
import { VIAJANTE } from '../dados/viajantes.js';
import { CUIDA, METAS, TRABALHOS } from '../dados/trabalhos.js';
import { texto } from '../salvo/comum.js';
import { cuidar, nomearArmazem, podeSerDaVila, porNaVila } from '../cidade/armazens.js';
import { conferirCasas, lugaresDe } from '../cidade/casas.js';
import { distribuir } from '../cidade/distribuir.js';
import { manda, mexeu } from '../cidade/fundar.js';
import { irEmbora, moradorDe, pedidoDe } from '../cidade/gente.js';
import { convidar, podeConvidar, responder } from '../cidade/morada.js';
import { porNoTrabalho } from '../cidade/trabalho.js';
import { alcanca, perto } from './comum.js';

const tem = (l, k) => typeof k === 'string' && Object.hasOwn(l, k);
const casaDe = (m, id) => m.cidade?.casas.find((o) => o.id === id) ?? null;
const nega = (m, j, motivo) => {
  m.evento('recusou', j.x, j.z, { j: j.id, motivo });
  return false;
};

export const MORADA = {
  // o nome da cidade; quem finca o Carretel já a funda (./obra.js)
  batizarCidade(m, j, c) {
    const nome = typeof c.nome === 'string' && texto(c.nome, C.letras).trim();
    if (!m.cidade || !nome || !manda(m, j)) return false;
    m.cidade.nome = nome;
    mexeu(m);
    m.evento('batizou', m.cidade.x + 0.5, m.cidade.z + 0.5, { j: j.id, nome });
    return true;
  },
  // responde a quem pede para morar: do lado dele, ou pelo livro com ele à espera no Carretel
  morar(m, j, c) {
    const g = pedidoDe(m, c.id);
    if (!g?.ate) return false;
    return responder(m, g, j, c.sim === true) || nega(m, j, 'semCama');
  },
  convidar(m, j, c) {
    const v = typeof c.id === 'string' ? m.viajantes.get(c.id) : null;
    if (!v || !perto(j, v.x, v.z, VIAJANTE.conversa)) return false;
    return podeConvidar(m, v, j) ? convidar(m, v, j) : nega(m, j, 'semCama');
  },
  // o nome de uma casa e de quem ela é. `esquece`: tira da lista a que não existe mais
  casa(m, j, c) {
    const o = casaDe(m, c.id);
    if (!o) return false;
    if (c.esquece === true) {
      if (!m.casas?.get(o.id)?.aberta) return false;
      m.cidade.casas = m.cidade.casas.filter((q) => q !== o);
      for (const g of m.cidade.gente) if (g.casa === o.id) Object.assign(g, { casa: null, fixa: false });
    }
    if (typeof c.nome === 'string') o.nome = texto(c.nome, C.letras).trim();
    if (typeof c.nossa === 'boolean') o.nossa = c.nossa;
    conferirCasas(m);
    mexeu(m);
    return true;
  },
  // um baú da cidade é privado ou da vila. Depois, a regra dele se muda como a de um armazém. `id`: a construção
  bauDaVila(m, j, c) {
    const p = typeof c.id === 'string' && m.cidade ? m.terreno.peca(c.id) : null;
    if (!p || typeof c.sim !== 'boolean' || !podeSerDaVila(p) || !alcanca(j, p, m.terreno)) return false;
    const motivo = porNaVila(m, p, c.sim);
    if (motivo) return nega(m, j, motivo);
    conferirCasas(m);
    distribuir(m);
    mexeu(m);
    return true;
  },
  // o nome de um armazém, o que ele guarda, quanto juntar e quanto deixar para quem joga
  armazem(m, j, c) {
    const a = m.cidade?.armazens.find((o) => o.id === c.id);
    if (!a) return false;
    if (typeof c.nome === 'string') nomearArmazem(m, a, texto(c.nome, C.letras).trim());
    if (tem(CUIDA, c.cuida)) cuidar(m, a, c.cuida);
    if (c.meta === null || tem(METAS, c.meta)) a.meta = c.meta;
    if (Number.isInteger(c.deixe) && c.deixe >= 0 && c.deixe <= 9999) a.deixe = c.deixe;
    conferirCasas(m);
    if ('cuida' in c) distribuir(m); // mudou o que falta: quem está à toa já se mexe
    mexeu(m);
    return true;
  },
  // `casa`: onde o morador dorme, e null deixa a cidade escolher. `trabalho`: o que ele faz, e null é "onde precisar"
  lidar(m, j, c) {
    const g = moradorDe(m, c.id);
    if (!g) return false;
    if (c.trabalho !== undefined) return mandarTrabalhar(m, j, g, c.trabalho);
    if (c.casa === undefined || (c.casa !== null && (!casaDe(m, c.casa) || casaDe(m, c.casa).nossa))) return false;
    if (c.casa !== null && c.casa !== g.casa && !temVaga(m, c.casa)) return nega(m, j, 'semCama');
    Object.assign(g, { casa: c.casa ?? g.casa, fixa: c.casa !== null });
    conferirCasas(m);
    mexeu(m);
    return true;
  },
  despedirMorador(m, j, c) {
    const g = moradorDe(m, c.id);
    if (!g || !manda(m, j)) return false;
    irEmbora(m, g);
    conferirCasas(m);
    return true;
  },
};
function mandarTrabalhar(m, j, g, trabalho) {
  if (trabalho !== null && !tem(TRABALHOS, trabalho)) return false;
  if (g.contrato) return nega(m, j, 'contratado'); // veio para lutar
  if (trabalho === null) {
    // fica no que está até a cidade precisar de outra coisa
    g.lida = TRABALHOS[g.trabalho]?.civil === false ? null : (g.trabalho ?? g.lida);
    g.trabalho = null;
  } else {
    const motivo = porNoTrabalho(m, g, trabalho, { fixo: true, j });
    if (motivo) return nega(m, j, motivo);
  }
  distribuir(m);
  mexeu(m);
  return true;
}
// cabe mais um nesta casa, contando só quem foi posto nela por alguém?
function temVaga(m, id) {
  const { camas = [], aberta } = m.casas?.get(id) ?? {};
  const fixos = m.cidade.gente.filter((g) => g.fixa && g.casa === id).length;
  return !aberta && lugaresDe(m, camas) > fixos;
}
