// Em cima: retrato, corações, fome e Linha (no toque eles ficam na barra de baixo), e o relógio do dia. À direita: avisos e os objetivos do começo.
import { el, svg, imagemDaTroca } from './base.js';
import { juntarItens, nomeCom } from './textos.js';
import { QUEM } from '../../nucleo/dados/historia.js';
import { retratoBoneco } from './arte/boneco.js';
import { Barriga, Coracoes, fomeMaxDe } from './medidas.js';
import { vidaMaxDe } from '../../nucleo/nivel.js';
import { DIA, diaDe, faseDe } from '../../nucleo/dados/regras.js';
import { BILHETE, COMUM, Fila, PERIGO } from './fila.js';

const CALMARIA = 4000; // sem sinal de briga por este tempo, dá para ler um bilhete
const noToque = () => document.body.classList.contains('toque');
const DURA = { forte: 6000, boa: 4500 };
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
  // `embaixo`: { vida, fome }, os mesmos medidores na barra de baixo, para o toque
  constructor(embaixo) {
    this.embaixo = embaixo;
    this.cara = el('img.cara', { alt: '' });
    this.vida = new Coracoes('vida');
    this.fome = new Barriga('fome');
    this.linhaNivel = el('u');
    this.linhaCusto = el('i');
    this.linha = el('.barrinha.linha', { role: 'meter', ariaLabel: 'Linha', 'data-teste': 'linha' },
      this.linhaNivel, this.linhaCusto, el('span', {}, 'Linha'));
    this.quem = el('.quem-sou', {}, this.cara, el('.medidas', {}, this.vida.raiz, this.fome.raiz, this.linha));
    this.sol = relogio();
    this.fase = el('small');
    this.tempo = el('.relogio', {}, this.sol.raiz, this.fase);
    this.avisos = el('.avisos', { role: 'status' });
    this.objetivos = el('ul.objetivos', { hidden: true });
    this.pegos = el('.pegos', { role: 'status' }); // o que entrou na bolsa: no toque fica embaixo do relógio
    this.direita = el('.coluna', {}, this.objetivos, this.avisos, this.pegos);
    this.fila = new Fila();
    this.livre = false; // sem janela nem obra na frente
    this.briga = -Infinity;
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
  atualizar(v, objetivos, magia) {
    const { eu } = v;
    if (this.#mudou('skin', eu.skin)) this.cara.src = retratoBoneco(eu.skin, 128, true);
    const vida = Math.ceil(eu.vida);
    const vidaMax = vidaMaxDe(eu);
    if (this.#mudou('vida', `${vida}|${vidaMax}`)) for (const m of [this.vida, this.embaixo.vida]) m.mostrar(vida, vida, vidaMax);
    const fome = Math.ceil(eu.fome);
    const fomeMax = fomeMaxDe(eu);
    if (this.#mudou('fome', `${fome}|${fomeMax}`)) {
      const nivel = this.fome.mostrar(fome, fome, fomeMax);
      this.embaixo.fome.mostrar(fome, fomeMax);
      this.fome.nome.textContent = ['Comida', 'Com fome: não cura!', 'Vazia: sem fôlego!'][nivel];
      // avisa uma vez a cada degrau que desce; quem acabou de abrir o mundo já com fome também fica sabendo
      if (nivel > (this.fomeDita ?? 0))
        this.aviso(nivel === 2 ? 'Barriga vazia: a vida não volta e o fôlego demora. Coma algo.' : 'Com fome a vida não volta sozinha: coma algo da barra.', 'forte');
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
  // houve briga ou ameaça agora
  agitar() {
    this.briga = Date.now();
  }
  get calmo() {
    return this.livre && Date.now() - this.briga > CALMARIA;
  }
  // o próximo aviso com este texto, se vier logo, não aparece: já foi dito de outro jeito
  dispensar(texto) {
    this.dispensado = { texto, ate: Date.now() + 5000 };
  }
  // `tipo`: 'forte' é perigo ou problema, em vermelho; 'boa' é notícia boa ou importante, em dourado; sem tipo, o resto
  // `chave`: o aviso novo toma o lugar do anterior com a mesma
  aviso(texto, tipo = '', chave = texto) {
    if (this.dispensado?.texto === texto && Date.now() < this.dispensado.ate) {
      this.dispensado = null;
      return;
    }
    const a = el('p', { className: tipo, role: tipo === 'forte' ? 'alert' : null }, texto);
    a.dataset.t = chave;
    this.#avisar(a, DURA[tipo] ?? 3200, tipo === 'forte' ? PERIGO : COMUM, chave);
  }
  // itens catados somam numa linha só
  ganhou(i, n) {
    const igual = [...this.pegos.children].find((a) => a.dataset.i === i);
    const total = n + Number(igual?.dataset.n ?? 0);
    igual?.remove();
    const a = el('p.ganhou', {}, imagemDaTroca(i), `+${total} ${nomeCom(i, total)}`);
    a.dataset.i = i;
    a.dataset.n = total;
    this.#por(this.pegos, a, 2800);
  }
  // o que veio de um recipiente do mundo, num cartão só. No toque, sem o nome do recipiente e numa linha só
  achado(nome, itens, caiu) {
    const tipos = juntarItens(itens);
    const curto = noToque() && tipos.length > 1;
    const cheia = 'Bolsa cheia: o resto ficou no chão.';
    if (caiu && noToque()) this.aviso(cheia);
    const a = el(
      'p.achado',
      { 'data-teste': 'achado' },
      !noToque() && el('b', {}, nome),
      tipos.slice(0, curto ? 5 : undefined).map(([i, n]) => el('span', { title: nomeCom(i, n) }, imagemDaTroca(i), curto ? `${n}` : `${n > 1 ? `${n} ` : ''}${nomeCom(i, n)}`)),
      curto && tipos.length > 5 && el('span', {}, `+${tipos.length - 5}`),
      caiu && !noToque() && el('em', {}, cheia),
    );
    this.#por(this.pegos, a, 6000);
  }
  // um lugar visto pela primeira vez, um bilhete dos irmãos ou os dois no mesmo cartão
  conto({ nome, frase, bilhete }) {
    if (noToque()) {
      this.#contoNoToque(nome, frase, bilhete);
      return;
    }
    const a = el(
      'p.conto-novo',
      { 'data-teste': 'conto-novo' },
      el('b', {}, nome),
      frase && el('span', {}, frase),
      bilhete && el(`span.bilhete.${bilhete.de}`, {}, el('b', {}, `Bilhete: ${QUEM[bilhete.de]}`), bilhete.texto),
    );
    this.#por(this.avisos, a, bilhete ? 11000 : 6000);
  }
  // na tela pequena o lugar sai curto, e o bilhete vem depois, sozinho, quando não há briga. Ele já está no livro de todo jeito
  #contoNoToque(nome, frase, bilhete) {
    const de = bilhete && QUEM[bilhete.de];
    const resto = !frase ? `Um bilhete de ${de}, no livro.` : bilhete && !this.calmo ? `Bilhete de ${de}, no livro.` : frase;
    this.#avisar(el('p.lugar-novo', { 'data-teste': 'lugar-novo' }, el('b', {}, frase ? `${nome}:` : nome), ` ${frase ? resto : resto[0].toLowerCase() + resto.slice(1)}`), 4500, COMUM, `lugar:${nome}`);
    if (bilhete)
      this.#avisar(el(`p.bilhete.${bilhete.de}`, { 'data-teste': 'bilhete-novo' }, el('b', {}, `${de}:`), ` ${bilhete.texto}`), 7000, BILHETE, bilhete.texto);
  }
  #avisar(a, ms, peso, chave) {
    if (noToque()) {
      this.fila.por({ el: a, ms, peso, chave }, Date.now());
      this.girar();
      setTimeout(() => this.girar(), ms + 20); // sem mundo aberto ninguém chama a cada quadro
      return;
    }
    [...this.avisos.children].find((o) => o.dataset.t === chave)?.remove();
    this.#por(this.avisos, a, ms);
  }
  // a cada quadro: troca o aviso do toque quando chega a vez do próximo
  girar() {
    const a = this.fila.passo(Date.now(), this.calmo)?.el ?? null;
    if (a === this.naTela) return;
    this.naTela?.remove();
    this.naTela = a;
    if (a) this.avisos.replaceChildren(a);
  }
  #por(onde, a, ms) {
    onde.append(a);
    while (onde.children.length > 4) onde.firstChild.remove();
    setTimeout(() => a.remove(), ms);
  }
}
