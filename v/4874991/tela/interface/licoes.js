// As dicas de luta: um cartão curto na primeira vez que cada coisa fica disponível, uma vez só por aparelho. Dica nova: uma entrada em
// LICOES e, se depender do que aconteceu, uma linha em `viu`.
import { el, iconeDoEspecial, imagem, ESTILOS_NOMES } from './base.js';
import { glifo } from '../entrada/glifos.js';
import { MAGIAS } from './roda.js';
import { fichaArma } from '../../nucleo/combate.js';
import { abriuSegundo, usaSegundo } from '../../nucleo/armas.js';
import { DO_DASH, FINAIS, HABILIDADES, SEGUNDAS } from '../../nucleo/dados/habilidades.js';
import { prefs } from '../salvar.js';

const DURA = 7; // segundos à vista
const FOLGA = 2.5; // entre uma e outra
const TOQUE = { especial: null, atacar: 'golpe', rolar: 'dash', magia: null }; // o ícone do botão da tela; os nulos mudam

const nomeDoEstilo = (e) => (e === 'mao' ? 'Mão vazia' : ESTILOS_NOMES[e]);
// cada uma: `titulo`, `icone`, `diz` (texto e, no lugar de `[ação]`, o botão ou a tecla) e o `botao` que pisca no toque. `c` é
// { estilo, arma, magia, modo, primeira }
const LICOES = {
  revide: () => ({ titulo: 'Na hora certa!', icone: 'golpe', diz: 'Ataque já com [atacar]: este golpe sai bem mais forte.', botao: 'atacar' }),
  // uma por estilo de arma; só a primeira explica o botão
  estilo: ({ estilo, primeira }) => ({
    titulo: `${nomeDoEstilo(estilo)}: ${HABILIDADES[estilo].nome}`,
    icone: `especial_${estilo}`,
    diz: `${primeira ? 'Toque em [especial] para soltar o especial: ' : '[especial] '}${HABILIDADES[estilo].diz}.`,
    botao: 'especial',
  }),
  // uma por estilo, quando a arma chega ao nível 3: o que o segundo especial faz e como se troca
  segundo: ({ estilo, modo }) => ({
    titulo: `Outro especial: ${SEGUNDAS[estilo].nome}`,
    icone: `especial2_${estilo}`,
    diz: `${SEGUNDAS[estilo].diz[0].toUpperCase()}${SEGUNDAS[estilo].diz.slice(1)}. ${modo === 'toque' ? 'Segure [especial] para trocar.' : '[trocarEspecial] troca.'}`,
    botao: 'especial',
  }),
  dash: ({ estilo }) => ({ titulo: `Golpe do dash: ${DO_DASH[estilo].nome}`, icone: 'dash', diz: `[rolar] e logo [atacar]: ${DO_DASH[estilo].diz}. Muda com a arma.`, botao: 'atacar' }),
  combo: ({ estilo }) => ({ titulo: 'Terceiro golpe seguido', icone: 'golpe', diz: `${FINAIS[estilo].diz[0].toUpperCase()}${FINAIS[estilo].diz.slice(1)}. Muda com a arma.` }),
  magia: ({ magia, modo }) => ({
    titulo: `Magia pronta: ${MAGIAS[magia].nome}`,
    icone: MAGIAS[magia].icone,
    diz: modo === 'toque' ? 'Toque em [magia] para soltar. Segure para escolher outra.' : '[magia] solta, [trocarMagia] troca e [roda] mostra todas. Acertar golpes enche a Linha.',
    botao: 'magia',
  }),
  congelado: ({ modo }) => ({ titulo: 'Congelou!', icone: 'magiaGeada', diz: `${modo === 'toque' ? 'Toque em ' : ''}[especial] agora: o golpe forte estilhaça o gelo e fere quem está em volta.`, botao: 'especial' }),
  vapor: () => ({ titulo: 'Virou vapor', icone: 'magiaBrasa', diz: 'Fogo e gelo se apagam. Para somar, use um de cada vez, ou o Raio com qualquer um.' }),
  esquiva: () => ({ titulo: 'Desvie na hora', icone: 'dash', diz: '[rolar] quando o golpe já vem caindo: volta o fôlego e o seu próximo golpe sai mais forte.', botao: 'rolar' }),
  segurar: ({ modo }) => ({ titulo: 'Especial cheio', icone: 'golpe', diz: `Segure ${modo === 'toque' ? '[atacar]' : '[especial]'} e solte: fere mais, vai mais longe e não gasta a recarga.`, botao: 'atacar' }),
};

// o especial, de um toque ou carregado
const soltou = (e) => (e.t === 'golpe' && e.n === 4) || (e.t === 'atirou' && !!e.forte) || e.t === 'guardou';
const FEZ = {
  estilo: soltou,
  segundo: (e) => e.t === 'trocouEspecial',
  dash: (e) => e.t === 'golpe' && e.n === 5,
  magia: (e) => e.t === 'magia',
  revide: (e) => e.t === 'revidou',
  esquiva: (e) => e.t === 'esquivou',
  congelado: (e) => e.t === 'estilhacou',
};

export class Licoes {
  constructor(painel) {
    this.p = painel;
    this.vistas = new Set(prefs.get('licoes') ?? []);
    this.fila = [];
    this.resta = 0;
    this.folga = 1.5;
    this.especiais = 0;
    this.titulo = el('b');
    this.texto = el('p');
    this.raiz = el('.licao', { hidden: true, role: 'status', 'data-teste': 'licao' }, (this.icone = imagem('golpe')), el('div', {}, this.titulo, this.texto));
  }
  // `chave` é a dica; com `:`, o que vem depois é de qual arma ela fala
  pedir(chave, jaJa = false) {
    if (this.vistas.has(chave) || this.fila.includes(chave) || this.agora === chave) return;
    if (jaJa) this.fila.unshift(chave);
    else this.fila.push(chave);
    if (jaJa) this.resta = this.folga = 0;
  }
  // o que aconteceu comigo
  viu(e) {
    // fez o que a dica pede: ela sai logo
    if (this.agora && FEZ[this.agora.split(':')[0]]?.(e)) this.resta = Math.min(this.resta, 1);
    const estilo = this.estilo ?? 'mao';
    if (e.t === 'esquivou') this.pedir('revide', true);
    else if (e.t === 'rolou') this.pedir('dash');
    else if (e.t === 'congelou') this.pedir('congelado', true);
    else if (e.t === 'vaporou') this.pedir('vapor');
    else if (e.t === 'ferido' && ['bicho', 'bandido', 'viajante', 'vampiro'].includes(e.causa)) this.pedir('esquiva');
    // de mão vazia só se fala dela quando a pessoa briga assim
    else if (e.t === 'golpe' && estilo === 'mao') this.pedir('estilo:mao');
    if (e.t === 'golpe' && e.n === 3) this.pedir('combo');
    if (soltou(e) && ++this.especiais >= 2) this.pedir('segurar');
  }
  atualizar(v, eu, { magia, modo, livre }) {
    const dt = Math.min(0.1, Math.max(0, v.tempo - (this.tempo ?? v.tempo)));
    this.tempo = v.tempo;
    const estilo = fichaArma(eu)?.estilo ?? 'mao';
    if (estilo !== this.estilo) {
      this.estilo = estilo;
      // a da arma que já saiu da mão não interessa mais
      this.fila = this.fila.filter((k) => !/^(estilo|segundo):/.test(k));
      if (estilo !== 'mao') this.pedir(`estilo:${estilo}`);
    }
    if (abriuSegundo(eu.mao) && !usaSegundo(eu.mao)) this.pedir(`segundo:${estilo}`);
    if ((eu.linha ?? 0) >= MAGIAS[magia].custo) this.pedir('magia');
    if (!livre) {
      this.raiz.hidden = true;
      return;
    }
    if (this.agora) {
      this.resta -= dt;
      this.raiz.hidden = this.resta <= 0;
      if (this.resta > 0) return;
      this.agora = null;
      this.folga = this.fila[0] === 'revide' ? 0 : FOLGA;
      this.#piscar(null);
    }
    if ((this.folga -= dt) > 0 || !this.fila.length) return;
    this.#mostrar(this.fila.shift(), { estilo, magia, modo, arma: eu.mao });
  }
  #mostrar(chave, c) {
    const [nome] = chave.split(':');
    const l = LICOES[nome]({ ...c, primeira: ![...this.vistas].some((k) => k.startsWith('estilo:')) });
    this.agora = chave;
    this.resta = DURA;
    this.vistas.add(chave);
    prefs.set('licoes', [...this.vistas]);
    this.icone.src = imagem(l.icone).src;
    this.titulo.textContent = l.titulo;
    this.texto.replaceChildren(...l.diz.split(/(\[\w+\])/).filter(Boolean).flatMap((t) => (t[0] === '[' ? this.#botao(t.slice(1, -1), c) : [t])));
    this.raiz.hidden = false;
    this.#piscar(c.modo === 'toque' ? l.botao : null);
  }
  // no toque, o desenho do botão da tela; nos outros, a tecla
  #botao(acao, { arma, magia, modo }) {
    if (modo !== 'toque') return glifo(acao, modo);
    return [imagem(TOQUE[acao] ?? (acao === 'especial' ? iconeDoEspecial(arma) : MAGIAS[magia].icone))];
  }
  #piscar(qual) {
    for (const b of this.p.botoes.children) b.classList.toggle('ensina', !!qual && b.classList.contains(qual));
  }
}
