// As atitudes na tela: os gomos da roda, o botão na conversa, o que fazer com quem viu e a fama no livro. As regras são as do núcleo
// (../../nucleo/atitudes.js e ../../nucleo/fama.js).
import { el, imagem } from './base.js';
import { faltaFio } from './trocas.js';
import { ATITUDES, FAIXAS, FAMA } from '../../nucleo/dados/fama.js';
import { escuta } from '../../nucleo/dados/viajantes.js';
import { aceitaAtitude, chanceDeRoubo, pelasCostas } from '../../nucleo/atitudes.js';
import { faixaDe, famaDe, jaFez } from '../../nucleo/fama.js';

export const podeAtitude = (o, id) => !!o && escuta(o, id) && aceitaAtitude(o, id);
const porCento = (n) => `${Math.round(n * 100)}%`;
// os seis gomos, com o que vale agora para esta pessoa
export function gomosDe(o, eu, tempo) {
  return Object.entries(ATITUDES).map(([qual, d]) => {
    const calar = qual === 'ameacar' && o.avisa?.j === eu.id;
    const feito = !calar && qual !== 'desculpar' && jaFez(eu, o, qual);
    const diz = calar ? 'Para não contar o que viu.' : feito ? 'Hoje você já fez isso com esta pessoa.' : qual === 'roubar' ? `${porCento(chanceDeRoubo(o, eu, tempo))} de chance ${pelasCostas(o, eu) ? 'pelas costas' : 'de frente; pelas costas é mais fácil'}. ${d.diz}` : d.diz;
    return { nome: d.nome, icone: d.icone, diz, atitude: qual, id: o.id, sem: feito, mal: d.conf < 0 };
  });
}

// na conversa com quem viu: pagar o silêncio, ou ameaçar
export const viuVoce = ({ o, eu }) => o.avisa?.j === eu.id;
export function calarNaConversa({ o, eu, p, manda }) {
  const pode = eu.fio >= FAMA.silencio;
  return el(
    '.cobranca',
    { 'data-teste': 'testemunha' },
    el('h3', {}, 'Viu o que você fez'),
    el(
      '.saidas',
      {},
      el(`button.fazer${pode ? '' : '.nao'}`, { 'data-foco': 'calar:fio', 'data-teste': 'calar-fio', onclick: () => (pode ? manda({ t: 'calar', com: 'fio' })() : p.aviso(faltaFio(eu, FAMA.silencio))) },
        imagem('metros'), `Dar ${FAMA.silencio} m de fio pelo silêncio`),
      el('button.fazer', { 'data-foco': 'calar:ameaca', 'data-teste': 'calar-ameaca', onclick: manda({ t: 'calar', com: 'ameaca' }) }, 'Ameaçar'),
    ),
    el('small', {}, `Se contar, sua fama cai. ${o.avisa.ate ? 'O tempo está correndo.' : ''} A ameaça pode falhar, e aí a pessoa conta na hora.`),
  );
}

// a fama no livro, ao lado do boneco
export function famaNoLivro(eu) {
  const n = famaDe(eu);
  const f = faixaDe(eu);
  return el(
    '.fama',
    { 'data-teste': 'fama' },
    el('h2', {}, `Fama: ${f.nome}`, el('small', {}, `${n > 0 ? '+' : ''}${n}`)),
    el('.regua', { role: 'img', ariaLabel: `Fama ${n}, de ${FAMA.min} a ${FAMA.max}` }, el('i', { style: { left: `${(n - FAMA.min) / 2}%` } })),
    el('p', {}, f.diz),
  );
}
export const nomeDaFaixa = (id) => FAIXAS.find((f) => f.id === id)?.nome ?? '';
