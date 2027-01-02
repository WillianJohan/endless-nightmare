// As ações de sempre: o serviço de quem tem ofício, as trocas, caguetar ao guarda, dar comida e chamar para vir junto.
import { el, imagemDaTroca, nomeDe } from '../base.js';
import { ITENS } from '../../../nucleo/dados/itens.js';
import { TIPOS } from '../../../nucleo/dados/gente.js';
import { VILAS } from '../../../nucleo/dados/vilas/indice.js';
import { TROCAS, VIAJANTE } from '../../../nucleo/dados/viajantes.js';
import { daComFama, faixaDe, temExtra } from '../../../nucleo/fama.js';
import { contar } from '../../../nucleo/bolsa.js';
import { registrarAcao } from '../acoesDaConversa.js';
import { alugaCama, servicoDe } from '../servicos.js';
import { nomeDaTroca, quantoTem } from '../trocas.js';

registrarAcao({
  nome: 'servico',
  ordem: 10,
  quando: ({ o }) => !!o.oficio && !alugaCama(o),
  chave: ({ o, eu, v, conversa }) => `${o.atende}|${faixaDe(eu).id}|${conversa.escolha.k}|${eu.quarto?.ate > v.tempo}`,
  desenhar: ({ o, eu, v, p, conversa }) => servicoDe(p, o, eu, v.tempo, conversa.escolha),
});

// a cama da taverna fica atrás de um botão: o taverneiro também troca, e tudo junto não cabe
registrarAcao({
  nome: 'quarto',
  ordem: 12,
  quando: ({ o }) => alugaCama(o),
  chave: ({ o, eu, v }) => `${faixaDe(eu).id}|${eu.quarto?.ate > v.tempo}|${o.atende}`,
  desenhar: ({ o, eu, v, p, conversa, estado }) => estado.painel === 'quarto' && servicoDe(p, o, eu, v.tempo, conversa.escolha),
  botao: () => ({ icone: 'cama', nome: 'Cama para a noite', teste: 'ver-quarto', painel: true }),
});

registrarAcao({
  nome: 'trocas',
  ordem: 20,
  quando: ({ o, bravo }) => o.ofertas.length > 0 && !bravo,
  chave: ({ o, eu }) => `${faixaDe(eu).id}|${temExtra(eu, o)}`,
  desenhar: ({ o, eu, p }) =>
    el(
      'div',
      {},
      el('h3', {}, 'Trocas'),
      el(
        '.trocas',
        {},
        o.ofertas.map(([t, resta], k) => {
          const { leva } = TROCAS[t];
          const da = daComFama(eu, TROCAS[t].da); // a fama muda o preço em fio
          const extra = !resta && temExtra(eu, o);
          const tem = quantoTem(eu, da[0]);
          const lado = ([i, n]) => el('span.lado-troca', {}, imagemDaTroca(i), el('span', {}, el('b', {}, n), ` ${nomeDaTroca(i, n)}`));
          return el(
            `button.troca${(resta || extra) && tem >= da[1] ? '' : '.nao'}`,
            {
              'data-foco': `troca:${k}`,
              'data-teste': 'troca',
              ariaLabel: `Dar ${da[1]} ${nomeDaTroca(...da)} e receber ${leva[1]} ${nomeDaTroca(...leva)}`,
              onclick: () => {
                if (!resta && !extra) p.aviso('Acabou o que ele tinha.');
                else if (quantoTem(p.eu, da[0]) < da[1]) p.aviso(`Falta ${nomeDaTroca(da[0], 1).toLowerCase()}.`);
                else p.mandar({ t: 'negociar', id: o.id, k });
              },
            },
            lado(da),
            el('i.vira', { ariaLabel: 'por' }),
            lado(leva),
            el('small', {}, resta ? `você tem ${tem} · restam ${resta}` : extra ? `você tem ${tem} · guardou 1 para você` : 'acabou'),
          );
        }),
      ),
    ),
});

// entregar um bandido: pede para confirmar, porque não tem volta
function caguetar({ o, eu, manda, conversa }) {
  const { fio, itens } = VILAS[o.vila].povo.recompensa;
  const premio = [['fio', fio], ...itens].filter(([, n]) => n).map(([i, n]) => `${n} ${nomeDaTroca(i, n).toLowerCase()}`).join(' e ');
  const lista = eu.suspeitos ?? [];
  return el(
    '.cobranca',
    { 'data-teste': 'caguetar' },
    el('h3', {}, 'Caguetar um bandido'),
    lista.length > 0 && el(
      '.saidas',
      {},
      lista.map((s) => {
        const nome = `${TIPOS[s.humor].nome}${s.amigo ? ', seu amigo' : ''}`;
        const certeza = conversa.entrega === s.id;
        return el(
          'button.fazer',
          { 'data-foco': `caguetar:${s.id}`, 'data-teste': 'entregar', onclick: () => (certeza ? manda({ t: 'caguetar', quem: s.id })() : void (conversa.entrega = s.id)) },
          certeza ? `Entregar mesmo? (${nome})` : nome,
        );
      }),
    ),
    el('small', {}, lista.length ? `Você ganha ${premio}, e ele vira seu inimigo para sempre.` : `Você não tem quem entregar. Quem te assaltar, ou um amigo bandido, vale ${premio}.`),
  );
}

registrarAcao({
  nome: 'caguetar',
  ordem: 30,
  quando: ({ o }) => o.papel === 'guarda' ,
  chave: ({ conversa }) => `${conversa.entrega}`,
  desenhar: caguetar,
});

registrarAcao({
  nome: 'comida',
  ordem: 40,
  quando: ({ o }) => !o.vila,
  desenhar({ eu, manda }) {
    const comida = [...new Set(eu.bolsa.filter((e) => e && ITENS[e.i].come).map((e) => e.i))];
    return el(
      'div',
      {},
      el('h3', {}, 'Dar comida'),
      comida.length
        ? el(
            '.fila',
            {},
            comida.map((i) =>
              el(
                'button.comida',
                { 'data-foco': `comida:${i}`, 'data-teste': 'comida', title: nomeDe(i), ariaLabel: `Dar ${nomeDe(i)}`, onclick: manda({ t: 'presentear', i }) },
                imagemDaTroca(i),
                el('b', {}, contar(eu.bolsa, i)),
              ),
            ),
          )
        : el('p.sem-nada', {}, 'Nada de comer na sua bolsa.'),
    );
  },
});

registrarAcao({
  nome: 'junto',
  ordem: 50,
  quando: ({ o, amigo }) => !o.vila && (!o.mora || amigo),
  botao({ o, manda, aliado, amigo, bravo, turmaCheia }) {
    if (aliado) return { icone: 'trouxa', nome: 'Pode ir', foco: 'dispensar', teste: 'dispensar', aperta: manda({ t: 'dispensar' }) };
    const porque = !amigo ? (TIPOS[o.humor].jeito === 'assalta' ? 'Só com amigo. Divida a comida, mais de uma vez.' : 'Só com amigo. Dê comida, troque ou converse.') : bravo ? 'Ele está bravo. Comida ajuda.' : o.indo ? 'Agora ele tem o que fazer.' : turmaCheia ? `Você já tem ${VIAJANTE.aliados} aliados.` : '';
    return { icone: 'trouxa', nome: 'Vem comigo', foco: 'chamar', teste: 'chamar', porque, aperta: manda({ t: 'chamar' }) };
  },
});
