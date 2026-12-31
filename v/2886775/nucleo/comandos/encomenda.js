// Com o artesão da cidade: encomendar, buscar e desistir. E vestir um morador com uma roupa ou mochila da bolsa.
import { DE_VESTIR } from '../dados/skins.js';
import { ENCOMENDA as E } from '../dados/trabalhos.js';
import { ITENS } from '../dados/itens.js';
import { temTudo } from '../bolsa.js';
import { ehArtesao, encomendavel, paraAPessoa, temOficinaDe, tempoDaPeca } from '../cidade/encomendas.js';
import { mexeu } from '../cidade/fundar.js';
import { moradorDe } from '../cidade/gente.js';
import { disponivelPara } from '../cidade/trabalho.js';
import { lugarDe, vestir } from '../cidade/vestir.js';
import { bausPerto, pagar, tudoDe, vaga } from './comum.js';
import { achar } from './viajante.js';

const nega = (m, j, motivo) => {
  m.evento('recusou', j.x, j.z, { j: j.id, motivo });
  return false;
};
// o morador ao lado, que aceita ouvir: { v, g }
function comQuem(m, j, c) {
  const v = achar(m, j, c);
  const g = v?.mora && moradorDe(m, v.id);
  return g ? { v, g } : null;
}
// paga como quem fabrica e devolve o que saiu, coisa por coisa, com o gasto que tinha
function separar(m, j, receita, baus) {
  const era = tudoDe(j, baus).filter((e) => e && receita[e.i]).map((e) => [e, { ...e }]);
  for (const p of pagar(j, receita, baus)) m.terreno.pecaMudou(p);
  return era.map(([e, antes]) => ({ ...antes, n: antes.n - e.n })).filter((e) => e.n > 0);
}
const daPessoa = (m, j, c) => m.cidade.encomendas.find((e) => e.id === c.e && e.por === j.id);

export const ENCOMENDA_COMANDOS = {
  encomendar(m, j, c) {
    const com = comQuem(m, j, c);
    if (!com || !ehArtesao(com.g) || !disponivelPara(m, com.g) || !encomendavel(c.i)) return false;
    const lista = m.cidade.encomendas;
    if (lista.length >= E.max || lista.filter((e) => e.por === j.id).length >= E.porPessoa) return nega(m, j, 'encomendasDemais');
    if (!temOficinaDe(m, c.i)) return nega(m, j, 'semOficinaDele');
    const { receita } = ITENS[c.i];
    const baus = bausPerto(m.terreno, j);
    if (!temTudo(tudoDe(j, baus), receita)) return nega(m, j, 'faltaMaterial');
    lista.push({ id: `e${m.prox++}`, i: c.i, por: j.id, falta: tempoDaPeca(c.i), pagou: separar(m, j, receita, baus), pronta: false, em: m.tempo });
    j.v++;
    com.v.conversa = m.tempo + 15;
    m.evento('encomendou', com.v.x, com.v.z, { v: com.v.id, j: j.id, i: c.i });
    mexeu(m);
    return true;
  },
  // a peça pronta, com qualquer artesão da cidade. `e`: o id da encomenda
  buscar(m, j, c) {
    const com = comQuem(m, j, c);
    const e = com && ehArtesao(com.g) && daPessoa(m, j, c);
    if (!e?.pronta) return false;
    paraAPessoa(m, e, j);
    com.v.conversa = m.tempo + 15;
    m.evento('buscou', com.v.x, com.v.z, { v: com.v.id, j: j.id, i: e.i });
    return true;
  },
  // antes de ficar pronta, o material volta inteiro
  desistir(m, j, c) {
    const com = comQuem(m, j, c);
    const e = com && ehArtesao(com.g) && daPessoa(m, j, c);
    if (!e || e.pronta) return false;
    paraAPessoa(m, e, j);
    return true;
  },
  // `k`: o espaço da bolsa, e `i` confere que ainda é a coisa que a pessoa viu. A que ele usava volta para o mesmo espaço
  vestirMorador(m, j, c) {
    const com = comQuem(m, j, c);
    const e = com && vaga(j.bolsa, c.k) && j.bolsa[c.k];
    const lugar = e && e.i === c.i && lugarDe(e.i);
    if (!lugar) return false;
    j.bolsa[c.k] = vestir(m, com.g, lugar, e);
    j.v++;
    com.v.conversa = m.tempo + 15;
    m.evento('vestiuMorador', com.v.x, com.v.z, { v: com.v.id, j: j.id, i: c.i, nome: com.g.nome });
    return true;
  },
  // `l`: o lugar da roupa. Só sai o que alguém da sala deu
  despirMorador(m, j, c) {
    const com = comQuem(m, j, c);
    if (!com || !DE_VESTIR.includes(c.l) || !com.g.veste[c.l]) return false;
    m.dar(j, vestir(m, com.g, c.l, null));
    com.v.conversa = m.tempo + 15;
    return true;
  },
};
