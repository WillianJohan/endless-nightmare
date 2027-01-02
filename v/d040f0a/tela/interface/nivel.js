// O nível na tela: a barra em cima do cinto, que as bolinhas enchem e que brilha perto de subir (o número só aparece no livro), e a página do livro onde ele vira evolução.
import { el, imagem } from './base.js';
import { glifo } from '../entrada/glifos.js';
import { comRolagem } from './rolagem.js';
import { retratoBoneco } from './arte/boneco.js';
import { EVOLUCOES } from '../../nucleo/dados/nivel.js';
import { GENTE, LUGARES } from '../../nucleo/dados/regras.js';
import { ESTAMINA } from '../../nucleo/dados/combate.js';
import { famaNoLivro } from './atitudes.js';
import { degrau, pedeDe, podeEvoluir, precoDe } from '../../nucleo/nivel.js';

const QUASE = 0.8; // daqui para cima a barra clareia e pulsa
const TODAS = Object.keys(EVOLUCOES);
const ICONE = { velocidade: 'botas', ataque: 'golpe', vida: 'vidaMais', estamina: 'dash' };
export const daParaEvoluir = (eu) => TODAS.some((e) => podeEvoluir(eu, e));
export const niveis = (n) => `${n} ${n === 1 ? 'nível' : 'níveis'}`;
// quanto a evolução vale com `n` degraus, em palavras
export function valeDe(e, n) {
  const { soma } = EVOLUCOES[e];
  if (e === 'vida') return `${GENTE.vida + soma * n}`;
  if (e === 'estamina') return `${ESTAMINA.max + soma * n}`;
  return `+${Math.round(soma * n * 100)}%`;
}

export class BarraDeNivel {
  constructor(aoTocar) {
    this.cheio = el('u');
    this.tecla = el('span');
    this.raiz = el('button.nivel', { 'data-teste': 'nivel', tabIndex: -1, onclick: aoTocar }, el('i.brilho'), el('.trilha', {}, this.cheio), this.tecla);
  }
  mostrar(eu, modo) {
    const nivel = eu.nivel ?? 0;
    const pontos = eu.pontos ?? 0;
    const falta = pedeDe({ ...eu, nivel });
    const pode = daParaEvoluir(eu);
    const chave = `${nivel}|${pontos}|${falta}|${pode}|${modo}`;
    if (this.visto === chave) return;
    // o que entrou agora dá um clarão
    if (this.visto && (nivel > this.nivel || (nivel === this.nivel && pontos > this.pontos))) {
      this.raiz.classList.remove('ganhou');
      void this.raiz.offsetWidth;
      this.raiz.classList.add('ganhou');
    }
    Object.assign(this, { visto: chave, nivel, pontos });
    const cheia = pontos / falta;
    this.cheio.style.width = `${cheia * 100}%`;
    this.raiz.classList.toggle('quase', cheia >= QUASE);
    this.raiz.classList.toggle('pode', pode);
    this.tecla.replaceChildren(...(pode ? [...glifo('nivel', modo), 'Evoluir'] : []));
    this.raiz.ariaLabel = `Nível ${nivel}, ${pontos} de ${falta} para o próximo${pode ? '. Dá para evoluir' : ''}`;
    this.raiz.title = this.raiz.ariaLabel;
  }
}

// as duas páginas do livro; `p` é o painel
export function paginasDeNivel(p, eu, fecha) {
  const falta = pedeDe(eu);
  const primeira = TODAS.find((e) => podeEvoluir(eu, e)) ?? TODAS[0];
  const linha = (e) => {
    const d = EVOLUCOES[e];
    const n = degrau(eu, e);
    const preco = precoDe(eu, e);
    const pode = podeEvoluir(eu, e);
    const evoluir = () => {
      if (pode) return p.mandar({ t: 'evoluir', e });
      p.som('nega');
      p.aviso(preco === null ? `${d.nome} já está no máximo.` : `Faltam ${niveis(preco - eu.nivel)} para evoluir ${d.nome.toLowerCase()}.`);
    };
    return el(
      '.evolucao',
      { 'data-teste': `evolucao-${e}` },
      el('.grande-ic', {}, imagem(ICONE[e])),
      el(
        'div',
        {},
        el('h2', {}, d.nome),
        el('p', {}, d.diz),
        el(
          '.degraus',
          { role: 'img', ariaLabel: `${n} de ${d.max}` },
          Array.from({ length: d.max }, (_, k) => el(k < n ? 'i.tem' : 'i')),
          el('b', {}, preco === null ? valeDe(e, n) : `${valeDe(e, n)} → ${valeDe(e, n + 1)}`),
        ),
      ),
      el(
        `button.fazer${pode ? '' : '.nao'}`,
        {
          'data-teste': `evoluir-${e}`,
          'data-foco': `evoluir:${e}`,
          'data-foco-inicial': e === primeira,
          ariaDisabled: String(!pode),
          ariaLabel: preco === null ? `${d.nome}: no máximo` : `Evoluir ${d.nome.toLowerCase()} por ${niveis(preco)}`,
          onclick: evoluir,
        },
        preco === null ? 'Máximo' : [imagem('nivel'), String(preco)],
      ),
    );
  };
  const veste = Object.fromEntries(LUGARES.map((l) => [l, eu[l]?.i]));
  return {
    esq: [
      el('h1', {}, `Nível ${eu.nivel}`, el('small.debaus', { 'data-teste': 'falta-nivel' }, `${eu.pontos} de ${falta} para o próximo`)),
      el('.trilho.denivel', {}, el('i', { style: { width: `${(eu.pontos / falta) * 100}%` } })),
      comRolagem(el('.evolucoes.lista', {}, TODAS.map(linha))),
    ],
    dir: [
      el('h1', {}, 'Seu boneco'),
      fecha,
      comRolagem(el('.contos.do-boneco', {},
        el('.equipado.sozinho', {}, el('.retrato', {}, el('img', { src: retratoBoneco(eu.skin, 256, false, false, veste), alt: '' }))),
        famaNoLivro(eu),
        el('p', {}, el('b', {}, 'Ganhar. '), 'Bicho e monstro que você derrota soltam bolinhas. Chegue perto que elas vêm.'),
        el('p', {}, el('b', {}, 'Gastar. '), 'Cada evolução custa níveis, e repetir a mesma custa um a mais. O próximo nível também vai pedindo mais bolinhas.'),
        el('p', {}, el('b', {}, 'Perder. '), 'Se você morrer, o nível e as evoluções voltam ao zero. A fama fica.'),
      )),
    ],
  };
}
