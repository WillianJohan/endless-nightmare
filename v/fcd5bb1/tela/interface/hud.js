// Em cima: retrato, corações, fome, Linha e o relógio do dia. À direita: avisos e os objetivos do começo.
import { el, svg, imagem } from './base.js';
import { juntarItens, nomeCom } from './textos.js';
import { retratoBoneco } from './arte/boneco.js';
import { CURA, DIA, diaDe, faseDe } from '../../nucleo/dados/regras.js';

const CORACAO = 'M20 35C6 25 2 18 2 12C2 6 6 2 11 2C15 2 18 4 20 8C22 4 25 2 29 2C34 2 38 6 38 12C38 18 34 25 20 35Z';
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

// 0 bem, 1 com fome, 2 vazia: a vida não volta de jeito nenhum
export const nivelDaFome = (fome) => (fome <= 0 ? 2 : fome <= 25 ? 1 : 0);

export class Hud {
  constructor() {
    this.cara = el('img.cara', { alt: '' });
    this.coracoes = Array.from({ length: 5 }, () => {
      const cheio = svg('path', { d: CORACAO, class: 'cheio' });
      const c = svg('svg', { viewBox: '-2 -2 44 41', class: 'coracao' }, svg('path', { d: CORACAO, class: 'vazio' }), cheio,
        svg('path', { d: CORACAO, class: 'borda' }));
      return { c, cheio };
    });
    this.vida = el('.coracoes', { role: 'meter', ariaLabel: 'Vida', 'data-teste': 'vida' }, this.coracoes.map((h) => h.c));
    this.fomeNivel = el('u');
    this.fomeRisco = el('i'); // daqui para cima a vida volta
    this.fomeRisco.style.left = `${CURA.fome * 100}%`;
    this.fomeNome = el('span', {}, 'Comida');
    this.fome = el('.barrinha.fome', { role: 'meter', ariaLabel: 'Comida na barriga', 'data-teste': 'fome' }, this.fomeNivel,
      this.fomeRisco, this.fomeNome);
    this.linhaNivel = el('u');
    this.linhaCusto = el('i');
    this.linha = el('.barrinha.linha', { role: 'meter', ariaLabel: 'Linha', 'data-teste': 'linha' },
      this.linhaNivel, this.linhaCusto, el('span', {}, 'Linha'));
    this.quem = el('.quem-sou', {}, this.cara, el('.medidas', {}, this.vida, this.fome, this.linha));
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
  semLinha() {
    this.linha.classList.remove('nega');
    void this.linha.offsetWidth; // recomeça a animação
    this.linha.classList.add('nega');
  }
  atualizar(v, objetivos, magia) {
    const { eu } = v;
    if (this.#mudou('skin', eu.skin)) this.cara.src = retratoBoneco(eu.skin, 128, true);
    const vida = Math.ceil(eu.vida);
    if (this.#mudou('vida', vida)) {
      this.coracoes.forEach((h, i) => {
        const k = Math.max(0, Math.min(1, (vida - i * 20) / 20));
        h.cheio.style.clipPath = `inset(0 ${(1 - k) * 100}% 0 0)`;
      });
      this.vida.ariaValueNow = vida;
      this.vida.classList.toggle('pouco', vida <= 25);
    }
    const fome = Math.ceil(eu.fome);
    if (this.#mudou('fome', fome)) {
      this.fomeNivel.style.width = `${fome}%`;
      this.fome.ariaValueNow = fome;
      const nivel = nivelDaFome(fome);
      this.fome.classList.toggle('pouco', nivel > 0);
      this.fome.classList.toggle('vazia', nivel === 2);
      this.fomeNome.textContent = ['Comida', 'Com fome!', 'Vazia: não cura!'][nivel];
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
  aviso(texto, tipo = '') {
    if (this.dispensado?.texto === texto && Date.now() < this.dispensado.ate) {
      this.dispensado = null;
      return;
    }
    const igual = [...this.avisos.children].find((a) => a.dataset.t === texto);
    igual?.remove();
    const a = el('p', { className: tipo }, texto);
    a.dataset.t = texto;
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
  #por(a, ms) {
    this.avisos.append(a);
    while (this.avisos.children.length > 4) this.avisos.firstChild.remove();
    setTimeout(() => a.remove(), ms);
  }
}
