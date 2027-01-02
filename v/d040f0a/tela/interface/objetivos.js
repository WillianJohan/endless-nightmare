// A trilha no canto: o próximo passo, do primeiro machado ao quadro de avisos da cidade, no máximo dois de cada vez. O que a pessoa já fez conta
// mesmo que tenha feito antes de ser pedido, e fica lembrado neste aparelho, por mundo. E as missões pegas, enquanto durarem.
import { ITENS, PECAS } from '../../nucleo/dados/itens.js';
import { DIA, ehNoite } from '../../nucleo/dados/regras.js';
import { tudoDe } from '../../nucleo/comandos.js';
import { naCaverna } from '../../nucleo/cavernas.js';
import { temFio } from '../../nucleo/circuito.js';
import { guardar, lerGuardado } from './explorado.js';
import { objetivosDasMissoes } from './missoesTextos.js';
import { pistaDeCaverna } from './rumo.js';

// O que se sabe olhando o mundo agora, para os passos abaixo
function retrato(v) {
  const { eu, terreno } = v;
  const pecas = [...terreno.celas.values(), ...terreno.beiras.values(), ...terreno.fios.values()].filter((p) => !p.vila); // o que é da vila não conta
  const itens = tudoDe(eu).filter(Boolean);
  const n = (i) => itens.reduce((s, e) => s + (e.i === i ? e.n : 0), 0);
  return {
    v, eu, pecas, itens, n,
    cidade: v.cidade ?? terreno.cidade,
    // tem o material, ou algo feito com ele
    usou: (i, ...brutos) => [i, ...brutos].some(n) || itens.some((e) => ITENS[e.i].receita?.[i]) || pecas.some((p) => PECAS[p.tipo].receita?.[i]),
  };
}
const conta = (r, i, quer) => `${Math.min(quer, r.n(i))}/${quer}`;
// Na ordem em que aparecem: `feito` diz se já cumpriu, `diz` é a linha na tela
const PASSOS = {
  // o básico não se cobra de quem já passou dos dois primeiros dias
  machado: { feito: (r) => r.v.tempo > DIA.total * 2 || r.itens.some((e) => ITENS[e.i].corta) || r.pecas.length > 0, diz: (r) => `Faça um machado: graveto ${conta(r, 'graveto', 2)}, pedra ${conta(r, 'pedra', 3)}` },
  fogo: { feito: (r) => r.v.tempo > DIA.total * 2 || r.pecas.some((p) => PECAS[p.tipo].luz && !PECAS[p.tipo].luz.fraca), diz: (r) => `Acenda uma fogueira: graveto ${conta(r, 'graveto', 3)}, capim ${conta(r, 'capim', 4)}` },
  noite: { feito: (r) => r.v.tempo >= DIA.total, diz: (r) => (ehNoite(r.v.tempo) ? 'Fique dentro da luz e alimente o fogo' : 'Sobreviva à primeira noite') },
  cama: { feito: (r) => !!r.eu.cama || r.pecas.some((p) => PECAS[p.tipo].camas), diz: () => 'Monte uma barraca ou uma cama' },
  dormir: { feito: (r) => !!r.eu.cama, diz: () => 'Durma na sua cama, à noite e perto do fogo: só assim você renasce nela' },
  casa: { feito: (r) => !!r.cidade || [...r.v.terreno.tetos.values()].some((p) => !p.vila), diz: () => 'Erga a sua casa: paredes, porta e uma cama, na aba Construção do livro' },
  caverna: {
    feito: (r) => naCaverna(r.eu.z),
    diz(r) {
      const p = pistaDeCaverna(r.v.terreno, r.eu);
      return p ? `Ache uma caverna: vento frio ${p.lado}, ${p.longe}` : 'Ache uma caverna';
    },
  },
  ferro: { feito: (r) => r.usou('ferro', 'minerioFerro'), diz: () => 'Traga ferro da caverna: leve luz e uma picareta' },
  redstone: { feito: (r) => r.usou('redstone'), diz: () => 'Traga redstone da caverna: só sai com picareta de sílex ou melhor' },
  cidade: { feito: (r) => !!r.cidade, diz: (r) => `Funde a sua cidade com um Carretel-mestre: tora ${conta(r, 'tora', 10)}, pedra ${conta(r, 'pedra', 10)}, corda ${conta(r, 'corda', 2)}` },
  morador: {
    feito: (r) => r.v.cidade?.gente?.length > 0,
    diz: (r) => (r.v.cidade?.pedidos?.length ? 'Alguém quer morar aqui: fale com a pessoa no Carretel' : 'Receba o primeiro morador: casa fechada, cama livre e luz perto dela'),
  },
  luz: { feito: (r) => r.pecas.some((p) => PECAS[p.tipo].luz?.fio && p.on), diz: () => 'Acenda uma luz de redstone: ponha fio no chão, e a luz e a alavanca em cima dele' },
  porta: {
    feito: (r) => r.pecas.some((p) => PECAS[p.tipo].porta && temFio(r.v.terreno, p)) && r.pecas.some((p) => PECAS[p.tipo].aciona && PECAS[p.tipo].aciona !== 'mao'),
    diz: () => 'Faça uma porta automática: fio da porta até uma placa de pisar',
  },
  quadro: { feito: (r) => r.pecas.some((p) => PECAS[p.tipo].quadro), diz: () => 'Ponha um quadro de avisos na cidade: ele traz missões e trocas' },
};
const ORDEM = Object.keys(PASSOS);
const JUNTOS = 2;

export function criarObjetivos() {
  let mundo = null;
  let guarda = null;
  let feitos = new Set();
  let lista = [];
  let volta = 0;
  // olha tudo o que está construído em volta, e numa cidade isso é muito: quatro vezes por segundo bastam.
  // `chave`: o mundo neste aparelho, ou null para não lembrar; `esconde`: quem joga não quer ver os próximos passos
  const objetivos = (v, agora = performance.now(), { chave = null, esconde = false } = {}) => {
    if (mundo === v.terreno && agora < volta) return lista;
    volta = agora + 250;
    return (lista = olhar(v, chave, esconde));
  };
  objetivos.falta = (id) => !!mundo && !feitos.has(id);
  return objetivos;

  function olhar(v, chave, esconde) {
    if (mundo !== v.terreno || guarda !== chave) {
      mundo = v.terreno;
      guarda = chave;
      const antes = chave ? lerGuardado(`${chave}-trilha`, []) : [];
      feitos = new Set(Array.isArray(antes) ? antes.filter((id) => Object.hasOwn(PASSOS, id)) : []);
    }
    if (v.eu.morto) return [];
    const daqui = objetivosDasMissoes(v); // as missões pegas vêm na frente
    const faltam = ORDEM.filter((id) => !feitos.has(id));
    if (!faltam.length) return daqui;
    const r = retrato(v);
    const agora = faltam.filter((id) => PASSOS[id].feito(r));
    for (const id of agora) feitos.add(id);
    if (agora.length && chave) guardar(`${chave}-trilha`, [...feitos]);
    if (esconde) return daqui;
    return [...daqui, ...faltam.filter((id) => !feitos.has(id)).slice(0, JUNTOS).map((id) => ({ id, texto: PASSOS[id].diz(r), feito: false }))];
  }
}
