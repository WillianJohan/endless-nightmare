// O que acontece na cidade de quem joga vira aviso e balão de fala.
import { DA_DEFESA } from './defesa.js';
import { ADEUS, ANOTOU, CHEGOU, ENCOMENDA_FEITA, GANHOU_ROUPA, NAO_DEU, PEDE_CASA, TROUXA, falasDoMorador } from '../nucleo/dados/falasDosMoradores.js';
import { ITENS } from '../nucleo/dados/itens.js';
import { CUIDA } from '../nucleo/dados/trabalhos.js';
import { pessoaDaCidade } from './interface/cidadeTextos.js';
import { rumoDe } from './interface/rumo.js';
import { estado } from './estado.js';
import { reformar } from './reforma.js';

const da = (l, n) => l[n % l.length];
const vez = (e) => ITENS[e.i].nome.length + Number(e.v.slice(1));
const PORQUE = { fome: ': está com fome', relento: ': não tem cama', escuro: ': dorme no escuro', inseguro: ': está com medo', apanhou: ': apanhou de um de vocês' };

const AO = {
  ...DA_DEFESA,
  fundou(e, meu, painel) {
    painel.aviso(e.soma ? `${e.nome} cresceu: agora são ${e.soma} Carretéis, e os moradores cuidam da área toda.` : e.volta ? 'O Carretel está de pé de novo.' : meu ? 'Você fundou uma cidade!' : `${e.nome} foi fundada!`, 'boa', 'cidade');
    if (e.goblins) painel.aviso(`Cuidado: há um acampamento de goblins ${rumoDe(e.goblins[0] - e.x, e.goblins[1] - e.z)}, a ${Math.round(Math.hypot(e.goblins[0] - e.x, e.goblins[1] - e.z))} blocos. ${meu ? 'Dá para mudar o Carretel de lugar sem gastar nada.' : ''}`.trim(), 'forte', 'goblins');
    // com goblins por perto o livro não abre por cima do aviso; sem eles, o próximo passo é o nome, e ele abre na folha dela
    if (!meu || e.volta || e.soma || e.goblins) return;
    reformar(false);
    estado.obra = null;
    painel.abrirCidade('hoje');
  },
  batizou: (e, meu, painel) => painel.aviso(`Agora a cidade se chama ${e.nome}.`, 'boa', 'cidade'),
  carretelCaiu: (e, meu, painel) => painel.aviso(e.resta ? 'Um Carretel caiu! A parte dele saiu da cidade, e o resto continua.' : 'O Carretel-mestre caiu! Finque outro por perto em um dia, ou todos vão embora.', 'forte', 'cidade'),
  cidadeAcabou: (e, meu, painel) => painel.aviso(`${e.nome} acabou. As casas continuam de pé.`, 'forte', 'cidade'),
  pediuMorada(e, meu, painel) {
    painel.aviso(`${e.nome} quer morar na cidade e espera no Carretel.`, 'boa', 'pedido');
    painel.baloes.dizer(e.v, da(PEDE_CASA, Number(e.v.slice(1))));
  },
  foiMorar(e, meu, painel) {
    painel.aviso(`${e.nome} agora mora na cidade.`, 'boa', 'pedido');
    painel.baloes.dizer(e.v, da(CHEGOU, e.n));
  },
  naoDeu: (e, meu, painel) => painel.baloes.dizer(e.v, da(NAO_DEU, e.n)),
  vaiEmbora(e, meu, painel) {
    painel.aviso(`${e.nome} fez a trouxa${PORQUE[e.porque] ?? ''}. Sai no próximo amanhecer.`, 'forte', 'cidade');
    painel.baloes.dizer(e.v, TROUXA[0]);
  },
  foiEmbora(e, meu, painel) {
    painel.aviso(`${e.nome} foi embora da cidade.`, 'forte', 'cidade');
    painel.baloes.dizer(e.v, da(ADEUS, e.n));
  },
  esperaMais: (e, meu, painel) => meu && painel.aviso(`${e.nome} fica mais um dia.`, 'boa', 'cidade'),
  armazemPronto: (e, meu, painel) => painel.aviso(`Armazém pronto: guarda ${CUIDA[e.cuida].nome.toLowerCase()}. Abra ele para mudar.`, 'boa', 'armazem'),
  prefeito: (e, meu, painel) => painel.aviso(`${e.nome} agora cuida da prefeitura.`, 'boa', 'cidade'),
  festa: (e, meu, painel) => painel.aviso('Festa em volta do Carretel!', 'boa', 'cidade'),
  gratidao: (e, meu, painel) => meu && painel.aviso(`A cidade está contente com você: +${e.n} ${e.n > 1 ? 'níveis' : 'nível'}.`, 'boa', 'cidade'),
  encomendou: (e, meu, painel) => painel.baloes.dizer(e.v, da(ANOTOU, vez(e))),
  encomendaPronta(e, meu, painel) {
    painel.baloes.dizer(e.v, da(ENCOMENDA_FEITA, vez(e)));
    if (meu) painel.aviso(`Sua encomenda está pronta: ${ITENS[e.i].nome.toLowerCase()}. ${e.sobra ? 'E não gastou material! ' : ''}Fale com o artesão.`, 'boa', 'encomenda');
  },
  encomendaGuardada: (e, meu, painel) => meu && painel.aviso(`Sua encomenda foi para ${e.chao ? 'o pé do Carretel' : 'o armazém'}: ${ITENS[e.i].nome.toLowerCase()}.`, 'boa', 'encomenda'),
  encomendaVoltou: (e, meu, painel) => meu && painel.aviso(`A cidade ficou sem artesão. O material da encomenda voltou para ${e.chao ? 'o pé do Carretel' : 'o armazém'}.`, 'forte', 'encomenda'),
  vestiuMorador: (e, meu, painel) => painel.baloes.dizer(e.v, da(GANHOU_ROUPA, vez(e))),
  moradorDisse(e, meu, painel) {
    const g = pessoaDaCidade(estado.partida, e.v);
    if (g) painel.baloes.dizer(e.v, da(falasDoMorador(g), e.n));
  },
};
export function aoMorador(e, eu, painel) {
  if (Object.hasOwn(AO, e.t)) AO[e.t](e, e.j === eu.id, painel);
}
