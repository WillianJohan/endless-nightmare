// Em cima: retrato, corações, fome, estamina, Linha e o relógio do dia. À direita: avisos e os objetivos do começo.
import { el, svg, imagem } from './base.js';
import { juntarItens, nomeCom } from './textos.js';
import { QUEM } from '../../nucleo/dados/historia.js';
import { retratoBoneco } from './arte/boneco.js';
import { Barriga, Coracoes } from './medidas.js';
import { vidaMaxDe } from '../../nucleo/nivel.js';
import { ESTAMINA } from '../../nucleo/dados/combate.js';
import { DIA, diaDe, faseDe } from '../../nucleo/dados/regras.js';

const COR_FASE = ['#f2c14e', '#d9703a', '#5a3a86'];
const relogio = () => {
  const r = 37;
  const volta = 2 * Math.PI * r;
  let de = 0;
  const arcos = [DIA.claro, DIA.entardecer, DIA.noite].map((s, i) => {
    const t = (s / DIA.total) * volta;
    const a = svg('circle', {
      r,
      fill: 'none',
      stroke: COR_FASE[i],
      'stroke-width': 13,
      'stroke-dasharray': `${t} ${volta}`,
      'stroke-dashoffset': -de,
      transform: 'rotate(-90)',
    });
    de += t;
    return a;
  });
  const agulha = svg('path', { d: 'M0 -48 V-24', stroke: '#fff6e2', 'stroke-width': 6, 'stroke-linecap': 'round' });
  const dia = svg('text', { y: 17, 'text-anchor': 'middle', 'font-size': 23, fill: '#17101c' });
  const rotulo = svg('text', { y: -3, 'text-anchor': 'middle', 'font-size': 13, fill: '#17101c' });
  rotulo.textContent = 'DIA';
  const raiz = svg(
    'svg',
    { viewBox: '-50 -50 100 100', class: 'sol' },
    svg('circle', { r: 47, fill: '#17101c' }),
    arcos,
    agulha,
    svg('circle', { r: 27, fill: '#f3e3c3' }),
    rotulo,
    dia,
  );
  return { raiz, agulha, dia };
};

export class Hud {
  constructor() {
    this.cara = el('img.cara', { alt: '' });
    this.vida = new Coracoes('vida');
    this.fome = new Barriga('fome');
    this.linhaNivel = el('u');
    this.linhaCusto = el('i');
    this.linha = el('.barrinha.linha', { role: 'meter', ariaLabel: 'Linha', 'data-teste': 'linha' },
      this.linhaNivel, this.linhaCusto, el('span', {}, 'Linha'));
    this.folegoNivel = el('u');
    this.folegoCusto = el('i'); // daqui para baixo o dash não sai
    this.folego = el('.barrinha.estamina', { role: 'meter', ariaLabel: 'Estamina', 'data-teste': 'estamina' },
      this.folegoNivel, this.folegoCusto, el('span', {}, 'Estamina'));
    this.quem = el('.quem-sou', {}, this.cara, el('.medidas', {}, this.vida.raiz, this.fome.raiz, this.folego, this.linha));
    this.sol = relogio();
    this.fase = el('small');
    this.tempo = el('.relogio', {}, this.sol.raiz, this.fase);
    this.avisos = el('.avisos', { role: 'status' });
    this.objetivos = el('ul.objetivos', { hidden: true });
    this.direita = el('.coluna', {}, this.objetivos, this.avisos);
    this.visto = {};
  }
  #mudou(nome, valor) {
    if (this.visto[nome] === valor) return false;
    this.visto[nome] = valor;
    return true;
  }
  #negar(barra) {
    barra.classList.remove('nega');
    void barra.offsetWidth; // recomeça a animação
    barra.classList.add('nega');
  }
  semLinha() {
    this.#negar(this.linha);
  }
  semEstamina() {
    this.#negar(this.folego);
  }
  atualizar(v, objetivos, magia) {
    const { eu } = v;
    if (this.#mudou('skin', eu.skin)) this.cara.src = retratoBoneco(eu.skin, 128, true);
    const vida = Math.ceil(eu.vida);
    const vidaMax = vidaMaxDe(eu);
    if (this.#mudou('vida', `${vida}|${vidaMax}`)) this.vida.mostrar(vida, vida, vidaMax);
    const fome = Math.ceil(eu.fome);
    if (this.#mudou('fome', fome)) {
      const nivel = this.fome.mostrar(fome);
      this.fome.nome.textContent = ['Comida', 'Com fome!', 'Vazia: não cura!'][nivel];
      // avisa uma vez a cada degrau que desce; quem acabou de abrir o mundo já com fome também fica sabendo
      if (nivel > (this.fomeDita ?? 0))
        this.aviso(nivel === 2 ? 'Barriga vazia: sua vida não volta até você comer.' : 'A comida está acabando: coma algo da barra.', 'forte');
      this.fomeDita = nivel;
    }
    const linha = Math.round(eu.linha ?? 0);
    if (this.#mudou('linha', linha)) {
      this.linhaNivel.style.width = `${linha}%`;
      this.linha.ariaValueNow = linha;
    }
    const max = eu.estaminaMax ?? ESTAMINA.max;
    const tem = eu.estamina ?? max;
    // quem evoluiu a estamina tem a barra mais comprida
    if (this.#mudou('folegoMax', max)) {
      this.folego.style.setProperty('--cabe', max / ESTAMINA.max);
      this.folego.ariaValueMax = max;
      this.folegoCusto.style.left = `${(ESTAMINA.dash / max) * 100}%`;
    }
    const folego = Math.round((tem / max) * 200) / 2;
    if (this.#mudou('folego', folego)) {
      this.folegoNivel.style.width = `${folego}%`;
      this.folego.ariaValueNow = Math.round(tem);
    }
    const nome = eu.cansado ? 'cansado' : tem < ESTAMINA.dash ? 'falta' : '';
    if (this.#mudou('folegoNome', nome)) {
      this.folego.classList.toggle('falta', !!nome);
      this.folego.classList.toggle('cansado', nome === 'cansado');
      this.folego.lastChild.textContent = nome === 'cansado' ? 'Cansado!' : 'Estamina';
      if (nome === 'cansado') this.semEstamina();
    }
    // o risco na barra é quanto a magia escolhida pede
    if (magia && this.#mudou('custo', `${magia.custo}|${linha >= magia.custo}`)) {
      this.linhaCusto.style.left = `${magia.custo}%`;
      this.linha.classList.toggle('falta', linha < magia.custo);
    }
    const h = v.tempo % DIA.total;
    if (this.#mudou('hora', Math.floor(h))) {
      const fase = faseDe(v.tempo);
      const ate = fase === 'dia' ? DIA.claro : fase === 'entardecer' ? DIA.claro + DIA.entardecer : DIA.total;
      const falta = ate - h;
      const nome = fase === 'dia' ? 'Entardece em' : fase === 'entardecer' ? 'Anoitece em' : 'Amanhece em';
      this.fase.textContent = `${nome} ${Math.floor(falta / 60)}:${String(Math.floor(falta % 60)).padStart(2, '0')}`;
      this.sol.agulha.setAttribute('transform', `rotate(${(h / DIA.total) * 360})`);
      this.sol.dia.textContent = diaDe(v.tempo);
    }
    const chave = JSON.stringify(objetivos);
    if (this.#mudou('obj', chave)) {
      this.objetivos.hidden = !objetivos?.length;
      this.objetivos.replaceChildren(...(objetivos ?? []).map((o) => el(`li${o.feito ? '.feito' : ''}`, {}, el('i'), o.texto)));
    }
  }
  // o próximo aviso com este texto, se vier logo, não aparece: já foi dito de outro jeito
  dispensar(texto) {
    this.dispensado = { texto, ate: Date.now() + 5000 };
  }
  // `chave`: o aviso novo toma o lugar do anterior com a mesma
  aviso(texto, tipo = '', chave = texto) {
    if (this.dispensado?.texto === texto && Date.now() < this.dispensado.ate) {
      this.dispensado = null;
      return;
    }
    const igual = [...this.avisos.children].find((a) => a.dataset.t === chave);
    igual?.remove();
    const a = el('p', { className: tipo }, texto);
    a.dataset.t = chave;
    this.#por(a, tipo === 'forte' ? 6000 : 3200);
  }
  // itens catados somam numa linha só
  ganhou(i, n) {
    const igual = [...this.avisos.children].find((a) => a.dataset.i === i);
    const total = n + Number(igual?.dataset.n ?? 0);
    igual?.remove();
    const a = el('p.ganhou', {}, imagem(i), `+${total} ${nomeCom(i, total)}`);
    a.dataset.i = i;
    a.dataset.n = total;
    this.#por(a, 2800);
  }
  // o que veio de um recipiente do mundo, num cartão só
  achado(nome, itens, caiu) {
    const a = el(
      'p.achado',
      { 'data-teste': 'achado' },
      el('b', {}, nome),
      juntarItens(itens).map(([i, n]) => el('span', {}, imagem(i), `${n > 1 ? `${n} ` : ''}${nomeCom(i, n)}`)),
      caiu && el('em', {}, 'Bolsa cheia: o resto ficou no chão.'),
    );
    this.#por(a, 6000);
  }
  // um lugar visto pela primeira vez, um bilhete dos irmãos ou os dois no mesmo cartão
  conto({ nome, frase, bilhete }) {
    const a = el(
      'p.conto-novo',
      { 'data-teste': 'conto-novo' },
      el('b', {}, nome),
      frase && el('span', {}, frase),
      bilhete && el(`span.bilhete.${bilhete.de}`, {}, el('b', {}, `Bilhete: ${QUEM[bilhete.de]}`), bilhete.texto),
    );
    this.#por(a, bilhete ? 11000 : 6000);
  }
  #por(a, ms) {
    this.avisos.append(a);
    while (this.avisos.children.length > 4) this.avisos.firstChild.remove();
    setTimeout(() => a.remove(), ms);
  }
}
