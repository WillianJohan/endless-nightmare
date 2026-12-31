// A janela do cestinho: quem mora nele, o que cada um está fazendo, e a comida.
import { el, imagem, nomeDe } from './base.js';
import { contar } from '../../nucleo/bolsa.js';
import { ITENS, PECAS } from '../../nucleo/dados/itens.js';
import { COMIDAS_DO_CESTO, PONTINHO, PONTINHOS } from '../../nucleo/dados/pontinhos.js';
import { iconeDoPontinho } from './arte/icones.js';
import { contados } from './textos.js';

const custo = Object.entries(PONTINHO.refaz).map(([i, n]) => contados(i, n)).join(' e ');
const comPeca = (terreno, id) => {
  const p = terreno.peca(id);
  return p ? PECAS[p.tipo].nome.toLowerCase() : 'longe daqui';
};
// em que pé está, em uma linha
export function situacao(terreno, po) {
  const f = PONTINHOS[po.tipo];
  if (po.desc) return `O Avesso o descosturou. Costure com ${custo}.`;
  if (po.quer === 'perdeu') return 'Perdeu a origem ou o destino. Dê outra ordem.';
  if (!po.de) return `Descansando. ${f.diz}`;
  const vai = po.de === po.para ? `Cuida de: ${comPeca(terreno, po.de)}` : `${comPeca(terreno, po.de)} → ${comPeca(terreno, po.para)}`;
  const porque = {
    fome: `Com fome: ponha ${nomeDe(f.come).toLowerCase()} no cestinho.`,
    cheio: 'Esperando: o que há não cabe no destino.',
    caminho: 'Não acha caminho até lá.',
    medo: 'Com medo do escuro! Ponha luz forte no caminho.',
  }[po.quer];
  return porque ? `${vai}. ${porque}` : vai;
}
// `j` é a janela: guarda em `nomeando` quem está ganhando nome
export function ladoDoCesto(j, p, terreno, eu) {
  const { mandar } = j.p;
  const bt = (foco, texto, faz) => el('button.fazer', { 'data-foco': foco, 'data-teste': foco.split(':')[0], onclick: faz }, texto);
  const quem = (po) => {
    const campo = j.nomeando === po.id && el('input.recado', {
      value: po.nome, maxLength: PONTINHO.nome, autocomplete: 'off', ariaLabel: 'Nome do Pontinho', 'data-rotulo': 'Nome do Pontinho', 'data-foco': `nome:${po.id}`, 'data-teste': 'nome-pontinho',
    });
    const batizar = (e) => {
      e.preventDefault();
      mandar({ t: 'batizar', id: po.id, nome: campo.value });
      j.nomeando = null;
      j.visto = null;
    };
    return el(
      `.morador${po.desc ? '.desfeito' : ''}`,
      { 'data-teste': 'pontinho' },
      el('img.retrato', { src: iconeDoPontinho(po.tipo, !!po.desc), alt: PONTINHOS[po.tipo].nome, draggable: false }),
      campo
        ? el('form.linha', { onsubmit: batizar }, campo, el('button.fazer', { type: 'submit', 'data-foco': `pronto:${po.id}` }, 'Pronto'))
        : el('div.diz', {}, el('b', {}, po.nome), el('small', {}, ` ${PONTINHOS[po.tipo].nome}`), el('p', {}, situacao(terreno, po))),
      !campo && el(
        '.linha',
        {},
        po.desc ? bt(`refazer:${po.id}`, `Costurar (${custo})`, () => mandar({ t: 'refazer', id: po.id })) : bt(`ordem:${po.id}`, 'Dar ordem', () => j.p.aoOrdem(po)),
        po.de && !po.desc && bt(`descansar:${po.id}`, 'Descansar', () => mandar({ t: 'descansar', id: po.id })),
        bt(`renomear:${po.id}`, 'Nome', () => {
          j.nomeando = po.id;
          j.visto = null;
        }),
      ),
    );
  };
  const moram = p.pontinhos ?? [];
  const pote = (i) => {
    const tem = p.comida?.[i] ?? 0;
    const meu = contar(eu.bolsa, i);
    return el(
      '.pote',
      {},
      el(
        'button.opcao',
        { 'data-foco': `comida:${i}`, 'data-teste': 'comida-cesto', ariaLabel: `Guardar ${nomeDe(i)}: há ${tem} de ${PONTINHO.comida}`, onclick: () => mandar({ t: 'comidaDoCesto', id: p.id, i }) },
        el('span.s', {}, imagem(i), el('b', {}, tem)),
        el('span.nome', {}, ITENS[i].nome),
        el('small', {}, meu ? `guardar (tem ${meu})` : 'você não tem'),
      ),
      tem > 0 && bt(`tirar:${i}`, 'Tirar', () => mandar({ t: 'comidaDoCesto', id: p.id, i, tira: 1 })),
    );
  };
  return [
    el('h3', {}, `Moram aqui: ${moram.length} de ${PECAS[p.tipo].cesto}`),
    moram.length
      ? el('.moradores', {}, moram.map(quem))
      : el('p', {}, 'Ninguém ainda. O Novelo passeia de dia na campina e quer lã; o Pavio aparece ao entardecer e quer vaga-lumes; a Tesourinha ronda os canteiros e quer trigo; o Dedal vive na caverna e quer carvão; e a Agulheta vem de dia, depois da quinta noite, e quer navalhas.'),
    el('h3', {}, 'Comida: cada um come uma por dia de trabalho'),
    el('.fila', {}, COMIDAS_DO_CESTO.map(pote)),
  ];
}
