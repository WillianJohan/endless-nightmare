// Os Pontinhos no mundo: os que trabalham (../pontinhos/vida.js), as linhas que param e voltam (linha.js) e os soltos (soltos.js).
// Eles moram na peça do cestinho; aqui só fica o que não se salva: as rotas, as linhas e os soltos.
import { conferirLinhas, montarLinhas } from '../pontinhos/linha.js';
import { passoSoltos } from '../pontinhos/soltos.js';
import { agir, cestos, levarParaCasa, pararViagem, sofrer } from '../pontinhos/vida.js';

export const pontinhos = {
  nome: 'pontinhos',
  iniciar(m) {
    m.trajetos = new Map(); // Pontinho -> { r, s, e }: a rota da viagem (ou da última), a saída e a chegada
    m.rotas = new Map(); // "de>peça" -> a rota já calculada
    m.contas = 0; // rotas calculadas neste passo
    m.linhas = [];
    m.linhasVelhas = true; // uma ordem mudou: a lista de linhas se refaz
    m.refazendo = false;
    m.soltinhos = new Map();
    m.semSolto = new Map(); // pessoa -> até quando não aparece outro para ela
  },
  passo(m) {
    if (m.linhasVelhas || m.linhasDe !== m.terreno.obras) {
      m.linhas = montarLinhas(m);
      m.linhasDe = m.terreno.obras;
      m.linhasVelhas = false;
      m.linhasOlhar = true;
    }
    if (m.linhasOlhar) {
      m.linhasOlhar = false;
      conferirLinhas(m);
    }
    m.contas = 0;
    const casas = cestos(m);
    for (const casa of casas) {
      // a linha parada tem `visto`; sem ordem nenhuma, só anda quem está à vista
      if (casa.visto !== undefined || !(m.terreno.chunks.has(casa.id.split('|')[0]) || casa.pontinhos.some((po) => po.de))) continue;
      for (const po of casa.pontinhos) {
        if (m.passos % 10 === 0) sofrer(m, casa, po, m.tempo, 0.5);
        if (m.tempo >= (po.prox ?? 0)) agir(m, casa, po, m.tempo);
      }
    }
    if (m.passos % 10 === 0) passoSoltos(m);
  },
  aoCarregarChunk(m) {
    m.linhasOlhar = true;
  },
  aoSoltarChunk(m) {
    m.linhasOlhar = true;
  },
  aoMoverPeca(m, de, para) {
    m.linhasVelhas = true;
    for (const casa of cestos(m))
      for (const po of casa.pontinhos) {
        const mexe = [po.de, po.para, po.onde, po.vai].includes(de.id);
        if (casa === para) {
          // a casa foi de um lugar para outro com todo mundo dentro
          levarParaCasa(m, casa, po);
        } else if (mexe && (po.vai === de.id || po.onde === de.id)) {
          pararViagem(m, casa, po);
          po.onde = null;
          po.prox = m.tempo;
        }
        for (const c of ['de', 'para']) if (po[c] === de.id) po[c] = para.id;
      }
  },
};
