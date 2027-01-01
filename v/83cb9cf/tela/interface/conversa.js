// Falar com um viajante: a fala dele e o que se pode fazer com ele, que são as ações registradas (acoesDaConversa.js). Na cilada, a conta
// e as três saídas; a quem deve à vila, o estrago. E os balões do que dizem no mundo.
import { el, imagem, icone } from './base.js';
import { glifo } from '../entrada/glifos.js';
import { TIPOS } from '../../nucleo/dados/gente.js';
import { VILAS } from '../../nucleo/dados/vilas/indice.js';
import { FALAS_DO_BANDO } from '../../nucleo/dados/ataque.js';
import { COBRANCA } from '../../nucleo/dados/conversas.js';
import { VIAJANTE, amigoDe, comNome, escuta, falasPara } from '../../nucleo/dados/viajantes.js';
import { OFICIOS } from '../../nucleo/dados/vilas/oficios.js';
import { partesDaFeira } from './feira.js';
import { nomeDaTroca, quantoTem } from './trocas.js';
import { chaveDasAcoes, desenharAcoes } from './acoesDaConversa.js';
import { falasDoMorador } from '../../nucleo/dados/falasDosMoradores.js';
import { pessoaDaCidade } from './cidadeTextos.js';
import { calarNaConversa, viuVoce } from './atitudes.js';
import './conversas/indice.js';

const FOLGA = 600; // ms sem aceitar toque quando a conta aparece no lugar das trocas, para ninguém pagar sem querer

export class Conversa {
  constructor(painel) {
    this.p = painel;
    this.aberta = null;
    this.titulo = el('h1');
    this.corpo = el('.corpo');
    this.dicas = el('.rodape');
    this.raiz = el(
      '.camada.veujanela.conversa',
      { hidden: true, 'data-camada': '' },
      el(
        'section.janela.pag',
        { 'data-teste': 'conversa' },
        this.titulo,
        el('button.fecha', { ariaLabel: 'Fechar', 'data-foco': 'fechar', onclick: () => this.fechar() }, icone('fecha')),
        this.corpo,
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
    const chave = `${cobra ? `${cobra.nivel}${cobra.item}` : ''}|${eu.nivel}|${o.humor}|${o.dono}|${o.fala}|${amigo}|${bravo}|${o.indo}|${o.ofertas}|${turmaCheia}|${o.deve?.[eu.id] ?? ''}|${eu.v}|${modo}|${g?.nome ?? ''}|${lista[o.fala % lista.length]}|${chaveDasAcoes(c)}`;
    if (this.visto === chave) return;
    this.visto = chave;
    this.titulo.textContent = aliado ? 'Aliado' : amigo ? 'Amigo' : o.oficio ? OFICIOS[o.oficio].nome : o.mora ? 'Morador' : o.vila ? (o.papel === 'guarda' ? 'Guarda' : 'Morador') : TIPOS[o.humor].nome;
    if (g) this.titulo.textContent = `${g.nome}, ${g.pede ? 'de passagem' : aliado ? 'aliado' : amigo ? 'seu amigo' : 'morador'}`;
    if (o.nome) this.titulo.textContent = `${o.nome}, ${o.chefe ? 'o chefe do bando' : this.titulo.textContent.toLowerCase()}`;
    // na cilada ele só fala da conta; no assalto, continua com a fala dele
    const daCobranca = FALAS_DO_BANDO[v.cidade?.ataque?.quem === 'vigilia' ? 'vigiliaCobra' : 'cobra'];
    const diz = cobra?.cidade ? daCobranca[Number(o.id.slice(1)) % daCobranca.length] : cobra?.n !== undefined ? COBRANCA[o.humor][cobra.n] : comNome(lista[o.fala % lista.length], eu.nome);
    const partes = [el('p.fala', { 'data-teste': 'fala' }, `“${diz}”`)];
    if (cobra) partes.push(this.#conta(cobra, eu, v.tempo, manda));
    else this.prazo = this.cobrouEm = null;
    if (cobra?.n !== undefined || cobra?.cidade) return this.#mostrar(partes, modo);

    if (o.deve?.[eu.id]) return this.#mostrar([...partes, viuVoce(c) && calarNaConversa(c), this.#estrago(o, eu, manda)].filter(Boolean), modo);

    partes.push(...desenharAcoes(c));
    this.#mostrar(partes, modo);
  }
  quanto(cobra, tempo) {
    return `Ele espera mais ${Math.max(0, Math.ceil(cobra.ate - tempo))} s. Demorar ou fugir é briga.`;
  }
  // o que se deve à vila: com o que dá para pagar
  #estrago(o, eu, manda) {
    const { nivel, itens } = VILAS[o.vila].povo.aceita;
    const deve = o.deve[eu.id];
    return el(
      '.cobranca',
      { 'data-teste': 'estrago' },
      el('h3', {}, 'Pagar o estrago'),
      el(
        '.saidas',
        {},
        [['nivel', nivel], ...itens].map(([i, cada]) => {
          const n = cada * deve;
          const tem = quantoTem(eu, i) >= n;
          return el(
            `button.fazer${tem ? '' : '.nao'}`,
            { 'data-foco': `indenizar:${i}`, 'data-teste': `indenizar-${i}`, onclick: () => (tem ? manda({ t: 'indenizar', com: i })() : this.p.aviso(`Falta ${nomeDaTroca(i, 1).toLowerCase()}.`)) },
            imagem(i), `Dar ${n} ${nomeDaTroca(i, n)}`,
          );
        }),
      ),
      el('small', {}, 'Escolha um. Depois disso a vila abre as portas e volta a negociar.'),
    );
  }
  // a conta e as três saídas: pagar com nível ou com item, blefar, brigar
  #conta(cobra, eu, tempo, manda) {
    this.cobrouEm ??= performance.now();
    const com = (fn) => () => performance.now() - this.cobrouEm > FOLGA && fn();
    const { nivel, item, cidade } = cobra;
    const pagar = (qual, i, n) => {
      const daCidade = !!cidade && qual === 'item'; // a coisa sai dos baús dela
      const tem = daCidade || quantoTem(eu, i) >= n;
      return el(
        `button.fazer${tem ? '' : '.nao'}`,
        { 'data-foco': `pagar:${qual}`, 'data-teste': `pagar-${qual}`, onclick: com(() => (tem ? manda({ t: 'pagar', com: qual })() : this.p.aviso('Você já não tem o que ele quer.'))) },
        imagem(i), `Dar ${n} ${nomeDaTroca(i, n)}${daCidade ? ' dos baús' : ''}`,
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
        nivel > 0 && pagar('nivel', 'nivel', nivel),
        item && pagar('item', ...item),
        el('button.fazer', { 'data-foco': 'blefar', 'data-teste': 'blefar', onclick: com(manda({ t: 'blefar' })) }, 'Blefar'),
        el('button.fazer', { 'data-foco': 'encarar', 'data-teste': 'encarar', onclick: com(manda({ t: 'encarar' })) }, 'Brigar'),
      ),
      el('small', {}, `O blefe cola mais com arma boa na mão, nível alto e companhia${cidade ? ', e com soldados de pé' : ''}; ferido, cola menos.`),
      this.prazo,
    );
  }
  #mostrar(partes, modo) {
    this.corpo.replaceChildren(...partes);
    this.corpo.querySelector('.troca, .comida, .fazer')?.setAttribute('data-foco-inicial', 'true');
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
