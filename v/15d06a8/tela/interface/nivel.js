// O fio e o nível na tela: a barra em cima do cinto, com os metros que a pessoa tem, e que enche até dar para subir; e a página do livro
// onde se gasta o fio e se escolhe o que melhora.
import { el, imagem } from './base.js';
import { glifo } from '../entrada/glifos.js';
import { faltaFio } from './trocas.js';
import { comRolagem } from './rolagem.js';
import { retratoBoneco } from './arte/boneco.js';
import { EVOLUCOES } from '../../nucleo/dados/nivel.js';
import { GENTE, LUGARES } from '../../nucleo/dados/regras.js';
import { ESTAMINA } from '../../nucleo/dados/combate.js';
import { famaNoLivro } from './atitudes.js';
import { custoDe, degrau, nivelDaPessoa, podeEvoluir, podePagar, precoDe } from '../../nucleo/nivel.js';

const QUASE = 0.8; // daqui para cima a barra clareia e pulsa
const SOMA = 1500; // ms em que o que vai entrando se junta num "+12" só
const TODAS = Object.keys(EVOLUCOES);
const ICONE = { velocidade: 'botas', ataque: 'golpe', vida: 'vidaMais', estamina: 'dash', forca: 'forcaMais' };
// quanto a evolução vale com `n` pontos, em palavras
export function valeDe(e, n) {
  const { soma, pilha } = EVOLUCOES[e];
  if (e === 'vida') return `${GENTE.vida + soma * n}`;
  if (e === 'estamina') return `${ESTAMINA.max + soma * n}`;
  if (e === 'forca') return `+${Math.round(soma * n * 100)}% e +${Math.round(pilha * n * 100)}%`;
  return `+${Math.round(soma * n * 1000) / 10}%`.replace('.', ',');
}
// a parte do próximo nível que o fio já paga, de 0 a 1
const parteDe = (eu) => Math.min(1, eu.fio / (custoDe(eu) ?? 1));

export class BarraDeNivel {
  constructor(aoTocar) {
    this.cheio = el('u');
    this.metros = el('b', { 'data-teste': 'fio' });
    this.entrou = el('em');
    this.tecla = el('span');
    this.raiz = el('button.nivel', { 'data-teste': 'nivel', tabIndex: -1, onclick: aoTocar }, el('i.brilho'), el('.trilha', {}, this.cheio), el('.metros', {}, imagem('metros'), this.metros, this.entrou), this.tecla);
  }
  mostrar(eu, modo) {
    const fio = eu.fio ?? 0;
    const custo = custoDe(eu);
    const pode = podePagar(eu, custo);
    const chave = `${fio}|${custo}|${modo}`;
    if (this.visto === chave) return;
    if (this.visto && fio > this.fio) this.#ganhou(fio - this.fio);
    Object.assign(this, { visto: chave, fio });
    this.metros.textContent = `${fio} m`;
    this.cheio.style.width = `${parteDe(eu) * 100}%`;
    this.raiz.classList.toggle('quase', !!custo && fio / custo >= QUASE);
    this.raiz.classList.toggle('pode', pode);
    this.tecla.replaceChildren(...(pode ? [...glifo('nivel', modo), 'Subir de nível'] : []));
    this.raiz.ariaLabel = `${fio} metros de fio, nível ${nivelDaPessoa(eu)}${custo ? `. O próximo custa ${custo}` : ''}${pode ? '. Já dá para subir' : ''}`;
    this.raiz.title = this.raiz.ariaLabel;
  }
  // o que entrou agora dá um clarão e aparece ao lado da conta
  #ganhou(n) {
    const agora = performance.now();
    this.soma = (agora - (this.em ?? -SOMA) < SOMA ? this.soma : 0) + n;
    this.em = agora;
    this.entrou.textContent = `+${this.soma}`;
    this.raiz.classList.remove('ganhou');
    void this.raiz.offsetWidth;
    this.raiz.classList.add('ganhou');
  }
}

// as duas páginas do livro; `p` é o painel
export function paginasDeNivel(p, eu, fecha) {
  const nivel = nivelDaPessoa(eu);
  const custo = custoDe(eu);
  const primeira = TODAS.find((e) => podeEvoluir(eu, e)) ?? TODAS[0];
  const linha = (e) => {
    const d = EVOLUCOES[e];
    const n = degrau(eu, e);
    const preco = precoDe(eu, e);
    const pode = podeEvoluir(eu, e);
    const evoluir = () => {
      if (pode) return p.mandar({ t: 'evoluir', e });
      p.som('nega');
      p.aviso(preco === null ? `${d.nome} já está no máximo.` : faltaFio(eu, preco));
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
        el('.degraus', {}, el('b', { ariaLabel: `${n} de ${d.max}` }, `${n}/${d.max}`), el('span', {}, preco === null ? valeDe(e, n) : `${valeDe(e, n)} → ${valeDe(e, n + 1)}`)),
      ),
      el(
        `button.fazer${pode ? '' : '.nao'}`,
        {
          'data-teste': `evoluir-${e}`,
          'data-foco': `evoluir:${e}`,
          'data-foco-inicial': e === primeira,
          ariaDisabled: String(!pode),
          ariaLabel: preco === null ? `${d.nome}: no máximo` : `Subir ${d.nome.toLowerCase()} por ${preco} metros de fio`,
          onclick: evoluir,
        },
        preco === null ? 'Máximo' : [imagem('metros'), `${preco} m`],
      ),
    );
  };
  const veste = Object.fromEntries(LUGARES.map((l) => [l, eu[l]?.i]));
  return {
    esq: [
      el('h1', {}, `Nível ${nivel}`, el('small.debaus', { 'data-teste': 'falta-nivel' }, `Você tem ${eu.fio} m de fio`)),
      el('.trilho.denivel', {}, el('i', { style: { width: `${parteDe(eu) * 100}%` } })),
      comRolagem(el('.evolucoes.lista', {}, TODAS.map(linha))),
    ],
    dir: [
      el('h1', {}, 'Seu boneco'),
      fecha,
      comRolagem(el('.contos.do-boneco', {},
        el('.equipado.sozinho', {}, el('.retrato', {}, el('img', { src: retratoBoneco(eu.skin, 256, false, false, veste), alt: '' }))),
        famaNoLivro(eu),
        el('p', {}, el('b', {}, 'Ganhar. '), 'Catar, cortar, caçar, vender e cumprir missão rendem fio.'),
        el('p', {}, el('b', {}, 'Gastar. '), 'O mesmo fio sobe o nível e paga as compras.'),
        el('p', {}, el('b', {}, 'Morrer. '), 'O nível fica. O fio cai na trouxa: busque antes de morrer de novo.'),
      )),
    ],
  };
}
