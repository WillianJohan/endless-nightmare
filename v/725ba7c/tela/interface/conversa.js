// Falar com alguém: em cima quem é e o que diz, no meio o que se troca, e embaixo uma fileira de botões. O que se pode fazer são as ações
// registradas (acoesDaConversa.js). Na cilada, a conta
// e as três saídas; a quem deve à vila, o estrago. E os balões do que dizem no mundo.
import { el, imagemDaTroca, icone } from './base.js';
import { comRolagem } from './rolagem.js';
import { glifo } from '../entrada/glifos.js';
import { TIPOS } from '../../nucleo/dados/gente.js';
import { VILAS } from '../../nucleo/dados/vilas/indice.js';
import { FALAS_DO_BANDO } from '../../nucleo/dados/ataque.js';
import { COBRANCA } from '../../nucleo/dados/conversas.js';
import { VIAJANTE, amigoDe, comNome, escuta, falasPara } from '../../nucleo/dados/viajantes.js';
import { OFICIOS } from '../../nucleo/dados/vilas/oficios.js';
import { partesDaFeira } from './feira.js';
import { nomeDaTroca, quantoTem } from './trocas.js';
import { botoesDasAcoes, chaveDasAcoes, desenharAcoes } from './acoesDaConversa.js';
import { falasDoMorador } from '../../nucleo/dados/falasDosMoradores.js';
import { humorDe, pessoaDaCidade, trabalhoDe } from './cidadeTextos.js';
import { retratoBoneco } from './arte/boneco.js';
import { calarNaConversa, viuVoce } from './atitudes.js';
import './conversas/indice.js';

const FOLGA = 600; // ms sem aceitar toque quando a conta aparece no lugar das trocas, para ninguém pagar sem querer

export class Conversa {
  constructor(painel) {
    this.p = painel;
    this.aberta = null;
    this.cara = el('img.cara-dele', { alt: '', draggable: false });
    this.titulo = el('h1');
    this.papel = el('span.papel-dele', { 'data-teste': 'quem-e' });
    this.fala = el('p.fala', { 'data-teste': 'fala' });
    this.corpo = comRolagem(el('.corpo'));
    this.pe = el('footer.pe-conversa');
    this.dicas = el('.rodape');
    this.raiz = el(
      '.camada.veujanela.conversa',
      { hidden: true, 'data-camada': '' },
      el(
        'section.janela.pag',
        { 'data-teste': 'conversa' },
        el('header.topo-conversa', {}, this.cara, el('div', {}, el('.nome-dele', {}, this.titulo, this.papel), this.fala)),
        el('button.fecha', { ariaLabel: 'Fechar', 'data-foco': 'fechar', onclick: () => this.fechar() }, icone('fecha')),
        this.corpo,
        this.pe,
      ),
      this.dicas,
    );
  }
  // a banca da vila de duendes usa esta mesma janela (feira.js)
  abrirBanca(id) {
    Object.assign(this, { aberta: id, banca: true, visto: null, pediu: performance.now() });
    this.raiz.hidden = true;
    if (this.p.mandar({ t: 'verBanca', id }) === false) this.fechar();
  }
  abrir(id) {
    this.aberta = id;
    this.banca = false;
    this.cobrouEm = null;
    this.entrega = null; // quem se vai caguetar, à espera da confirmação
    this.estado = {}; // o que as ações guardam enquanto a conversa dura
    this.escolha = { k: null }; // o que se vai deixar com o ferreiro
    this.raiz.hidden = true; // só aparece já desenhada: o foco cai no primeiro item
    this.visto = null;
    this.p.mandar({ t: 'conversar', id });
  }
  fechar() {
    this.aberta = null;
    this.raiz.hidden = true;
  }
  desenhar(v) {
    if (this.banca) {
      const partes = partesDaFeira(this, v);
      return partes && this.#mostrar(partes, this.p.controles.modo);
    }
    const { eu } = v;
    const o = v.viajantes.find((q) => q.id === this.aberta);
    if (!o || !escuta(o, eu.id) || eu.morto || Math.hypot(o.x - eu.x, o.z - eu.z) > VIAJANTE.conversa + 0.4) return this.fechar();
    this.raiz.hidden = false;
    const modo = this.p.controles.modo;
    const aliado = o.dono === eu.id;
    const amigo = amigoDe(o, eu.id);
    const bravo = o.bravo.includes(eu.id);
    const turmaCheia = !aliado && v.viajantes.filter((q) => q.dono === eu.id).length >= VIAJANTE.aliados;
    const { cobra } = o;
    const g = o.mora ? pessoaDaCidade(v, o.id) : null; // quem ele é na cidade de quem joga
    const lista = o.mora ? falasDoMorador(g) : falasPara(o, eu.id);
    if (this.prazo && cobra) this.prazo.textContent = this.quanto(cobra, v.tempo);
    const manda = (pedido) => () => this.p.mandar({ ...pedido, id: o.id });
    const c = { o, eu, v, p: this.p, conversa: this, estado: this.estado, manda, aliado, amigo, bravo, turmaCheia };
    const chave = `${cobra ? `${cobra.fio}${cobra.item}` : ''}|${eu.fio}|${o.humor}|${o.skin}|${g ? `${trabalhoDe(g)}${humorDe(g.animo)}` : ''}|${o.dono}|${o.fala}|${amigo}|${bravo}|${o.indo}|${o.ofertas}|${turmaCheia}|${o.deve?.[eu.id] ?? ''}|${eu.v}|${modo}|${g?.nome ?? ''}|${lista[o.fala % lista.length]}|${chaveDasAcoes(c)}`;
    if (this.visto === chave) return;
    this.visto = chave;
    const papel = aliado ? 'Aliado' : amigo ? 'Amigo' : o.oficio ? OFICIOS[o.oficio].nome : o.mora ? 'Morador' : o.vila ? (o.papel === 'guarda' ? 'Guarda' : 'Morador') : TIPOS[o.humor].nome;
    const nome = g?.nome ?? o.nome;
    const sobre = g
      ? [g.pede ? 'De passagem' : aliado ? 'Seu aliado' : amigo ? 'Seu amigo' : 'Morador', ...(g.pede ? [] : [trabalhoDe(g), `Humor: ${humorDe(g.animo).toLowerCase()}`])]
      : [o.chefe ? 'Chefe do bando' : nome ? papel : (aliado || amigo) && TIPOS[o.humor]?.nome];
    this.#quem(nome ?? papel, sobre.filter(Boolean), retratoBoneco(o.skin, 192, true));
    // na cilada ele só fala da conta; no assalto, continua com a fala dele
    const daCobranca = FALAS_DO_BANDO[v.cidade?.ataque?.quem === 'vigilia' ? 'vigiliaCobra' : 'cobra'];
    const diz = cobra?.cidade ? daCobranca[Number(o.id.slice(1)) % daCobranca.length] : cobra?.n !== undefined ? COBRANCA[o.humor][cobra.n] : comNome(lista[o.fala % lista.length], eu.nome);
    this.fala.textContent = `“${diz}”`;
    const partes = [];
    if (cobra) partes.push(this.#conta(cobra, eu, v.tempo, manda));
    else this.prazo = this.cobrouEm = null;
    if (cobra?.n !== undefined || cobra?.cidade) return this.#mostrar(partes, modo);

    if (o.deve?.[eu.id]) return this.#mostrar([...partes, viuVoce(c) && calarNaConversa(c), this.#estrago(o, eu, manda)].filter(Boolean), modo);

    partes.push(...desenharAcoes(c));
    this.#mostrar(partes, modo, this.#botoes(c));
  }
  quanto(cobra, tempo) {
    return `Ele espera mais ${Math.max(0, Math.ceil(cobra.ate - tempo))} s. Demorar ou fugir é briga.`;
  }
  // o que se deve à vila: com o que dá para pagar
  #estrago(o, eu, manda) {
    const { fio, itens } = VILAS[o.vila].povo.aceita;
    const deve = o.deve[eu.id];
    return el(
      '.cobranca',
      { 'data-teste': 'estrago' },
      el('h3', {}, 'Pagar o estrago'),
      el(
        '.saidas',
        {},
        [['fio', fio], ...itens].map(([i, cada]) => {
          const n = cada * deve;
          const tem = quantoTem(eu, i) >= n;
          return el(
            `button.fazer${tem ? '' : '.nao'}`,
            { 'data-foco': `indenizar:${i}`, 'data-teste': `indenizar-${i}`, onclick: () => (tem ? manda({ t: 'indenizar', com: i })() : this.p.aviso(`Falta ${nomeDaTroca(i, 1).toLowerCase()}.`)) },
            imagemDaTroca(i), `Dar ${n} ${nomeDaTroca(i, n)}`,
          );
        }),
      ),
      el('small', {}, 'Escolha um. Depois disso a vila abre as portas e volta a negociar.'),
    );
  }
  // a conta e as três saídas: pagar com fio ou com item, blefar, brigar
  #conta(cobra, eu, tempo, manda) {
    this.cobrouEm ??= performance.now();
    const com = (fn) => () => performance.now() - this.cobrouEm > FOLGA && fn();
    const { fio, item, cidade } = cobra;
    const pagar = (qual, i, n) => {
      const daCidade = !!cidade && qual === 'item'; // a coisa sai dos baús dela
      const tem = daCidade || quantoTem(eu, i) >= n;
      return el(
        `button.fazer${tem ? '' : '.nao'}`,
        { 'data-foco': `pagar:${qual}`, 'data-teste': `pagar-${qual}`, onclick: com(() => (tem ? manda({ t: 'pagar', com: qual })() : this.p.aviso('Você já não tem o que ele quer.'))) },
        imagemDaTroca(i), `Dar ${n} ${nomeDaTroca(i, n)}${daCidade ? ' da cidade' : ''}`,
      );
    };
    this.prazo = el('small', { 'data-teste': 'prazo' }, this.quanto(cobra, tempo));
    return el(
      '.cobranca',
      { 'data-teste': 'cobranca' },
      el('h3', {}, cidade ? 'Para deixar a cidade em paz' : 'Para deixar você passar'),
      el(
        '.saidas',
        {},
        fio > 0 && pagar('fio', 'fio', fio),
        item && pagar('item', ...item),
        el('button.fazer', { 'data-foco': 'blefar', 'data-teste': 'blefar', onclick: com(manda({ t: 'blefar' })) }, 'Blefar'),
        el('button.fazer', { 'data-foco': 'encarar', 'data-teste': 'encarar', onclick: com(manda({ t: 'encarar' })) }, 'Brigar'),
      ),
      el('small', {}, `O blefe cola mais com arma boa na mão, nível alto e companhia${cidade ? ', e com soldados de pé' : ''}; ferido, cola menos.`),
      this.prazo,
    );
  }
  // a fileira de baixo: todos do mesmo tamanho, e uma linha só para dizer por que algum está apagado
  #botoes(c) {
    const todos = botoesDasAcoes(c);
    if (!todos.length) return [];
    const aberto = (b) => b.painel && c.estado.painel === b.acao;
    const aperta = (b) => () => {
      if (b.porque) c.p.aviso(b.porque);
      else if (b.painel) c.estado.painel = aberto(b) ? null : b.acao;
      else b.aperta();
    };
    const porques = todos.filter((b) => b.porque);
    return [
      el('.acoes-dele', {}, todos.map((b) =>
        el(
          `button.acao-dele${b.porque ? '.nao' : ''}`,
          { 'data-foco': b.foco ?? b.teste, 'data-teste': b.teste, ariaDisabled: b.porque ? 'true' : null, ariaExpanded: b.painel ? String(aberto(b)) : null, onclick: aperta(b) },
          imagemDaTroca(b.icone), el('span', {}, b.nome),
        ))),
      porques.length > 0 && el('p.porque', { 'data-teste': 'porque' }, porques.map((b) => el('span', {}, el('b', {}, `${b.nome}: `), b.porque))),
    ].filter(Boolean);
  }
  #quem(nome, sobre, cara) {
    this.titulo.textContent = nome;
    this.papel.textContent = sobre.join(' · ');
    this.cara.hidden = !cara;
    if (cara && this.cara.src !== cara) this.cara.src = cara;
  }
  // a banca não tem rosto: só o nome e a fala
  banqueiro(nome, fala) {
    this.#quem(nome, []);
    this.fala.textContent = `“${fala}”`;
  }
  #mostrar(partes, modo, pe = []) {
    this.corpo.replaceChildren(...partes);
    this.corpo.hidden = !partes.length;
    this.pe.replaceChildren(...pe);
    this.pe.hidden = !pe.length;
    this.raiz.querySelector('.troca:not(.nao), .comida, .corpo .fazer, .corpo .s, .acao-dele')?.setAttribute('data-foco-inicial', 'true');
    const par = (a, t) => glifo(a, modo).length && el('span', {}, ...glifo(a, modo), t);
    this.dicas.replaceChildren(...(modo === 'toque' ? [] : [par('confirmar', 'Escolher'), par('voltar', 'Fechar')]).filter(Boolean));
  }
}

const DURA = 3200; // ms de um balão no ar

export class Baloes {
  constructor() {
    this.raiz = el('.baloes');
    this.vivos = new Map(); // id do viajante ou do bicho -> { no, ate }
  }
  dizer(id, texto, tipo = '') {
    this.vivos.get(id)?.no.remove();
    const no = el(`p.balao${tipo && `.${tipo}`}`, { hidden: true, 'data-teste': 'balao' }, texto);
    this.raiz.append(no);
    this.vivos.set(id, { no, ate: performance.now() + DURA });
  }
  atualizar(v, cena, tapado) {
    for (const [id, b] of this.vivos) {
      const gente = v.viajantes.find((q) => q.id === id);
      const o = gente ?? v.bichos.find((q) => q.id === id && !q.sumido);
      if (performance.now() > b.ate) {
        b.no.remove();
        this.vivos.delete(id);
        continue;
      }
      b.no.hidden = !o || tapado;
      if (b.no.hidden) continue;
      const c = cena.viajantes.corpo(id) ?? o;
      const p = cena.naTela(c.x, c.z, gente ? 2.5 : 1.9);
      // o balão não sai da tela
      const meia = b.no.offsetWidth / 2 + 4;
      b.no.style.translate = `${Math.min(innerWidth - meia, Math.max(meia, p.x))}px ${Math.max(b.no.offsetHeight + 4, p.y)}px`;
    }
  }
}
