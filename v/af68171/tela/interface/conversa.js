// Falar com um viajante: a fala dele, as trocas, a comida e o convite para vir junto; na cilada, a conta e as três saídas. E os balões
// do que dizem no mundo.
import { el, imagem, icone, nomeDe } from './base.js';
import { glifo } from '../entrada/glifos.js';
import { ITENS } from '../../nucleo/dados/itens.js';
import { TIPOS } from '../../nucleo/dados/gente.js';
import { VILAS } from '../../nucleo/dados/vilas/indice.js';
import { COBRANCA } from '../../nucleo/dados/conversas.js';
import { TROCAS, VIAJANTE, amigoDe, comNome, escuta, falasPara } from '../../nucleo/dados/viajantes.js';
import { OFICIOS } from '../../nucleo/dados/vilas/oficios.js';
import { contar } from '../../nucleo/bolsa.js';
import { partesDaFeira } from './feira.js';
import { servicoDe } from './servicos.js';

const nomeDaTroca = (i, n) => (i === 'nivel' ? (n > 1 ? 'níveis' : 'nível') : nomeDe(i));
const quantoTem = (eu, i) => (i === 'nivel' ? eu.nivel : contar(eu.bolsa, i));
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
    const comAliado = !aliado && v.viajantes.some((q) => q.dono === eu.id);
    const { cobra } = o;
    if (this.prazo && cobra) this.prazo.textContent = this.quanto(cobra, v.tempo);
    const chave = `${cobra ? `${cobra.nivel}${cobra.item}` : ''}|${eu.nivel}|${o.humor}|${o.dono}|${o.fala}|${amigo}|${bravo}|${o.indo}|${o.ofertas}|${comAliado}|${o.deve?.[eu.id] ?? ''}|${this.entrega}|${eu.v}|${modo}${o.oficio ? `|${o.atende}|${this.escolha.k}|${eu.quarto?.ate > v.tempo}` : ''}`;
    if (this.visto === chave) return;
    this.visto = chave;
    const manda = (c) => () => this.p.mandar({ ...c, id: o.id });
    this.titulo.textContent = aliado ? 'Aliado' : amigo ? 'Amigo' : o.oficio ? OFICIOS[o.oficio].nome : o.vila ? (o.papel === 'guarda' ? 'Guarda' : 'Morador') : TIPOS[o.humor].nome;
    const lista = falasPara(o, eu.id);
    // na cilada ele só fala da conta; no assalto, continua com a fala dele
    const diz = cobra?.n !== undefined ? COBRANCA[o.humor][cobra.n] : comNome(lista[o.fala % lista.length], eu.nome);
    const partes = [el('p.fala', { 'data-teste': 'fala' }, `“${diz}”`)];
    if (cobra) partes.push(this.#conta(cobra, eu, v.tempo, manda));
    else this.prazo = this.cobrouEm = null;
    if (cobra?.n !== undefined) return this.#mostrar(partes, modo);

    if (o.deve?.[eu.id]) return this.#mostrar([...partes, this.#estrago(o, eu, manda)], modo);

    const servico = o.oficio && servicoDe(this.p, o, eu, v.tempo, this.escolha);
    if (servico) partes.push(servico);
    if (o.ofertas.length && !bravo)
      partes.push(
        el(
          'div',
          {},
          el('h3', {}, 'Trocas'),
          el(
            '.trocas',
            {},
            o.ofertas.map(([t, resta], k) => {
              const { da, leva } = TROCAS[t];
              const tem = quantoTem(eu, da[0]);
              const lado = ([i, n]) => el('span.lado-troca', {}, imagem(i), el('span', {}, el('b', {}, n), ` ${nomeDaTroca(i, n)}`));
              return el(
                `button.troca${resta && tem >= da[1] ? '' : '.nao'}`,
                {
                  'data-foco': `troca:${k}`,
                  'data-teste': 'troca',
                  ariaLabel: `Dar ${da[1]} ${nomeDaTroca(...da)} e receber ${leva[1]} ${nomeDaTroca(...leva)}`,
                  onclick: () => {
                    if (!resta) this.p.aviso('Acabou o que ele tinha.');
                    else if (quantoTem(this.p.eu, da[0]) < da[1]) this.p.aviso(`Falta ${nomeDaTroca(da[0], 1).toLowerCase()}.`);
                    else this.p.mandar({ t: 'negociar', id: o.id, k });
                  },
                },
                lado(da),
                el('i.vira', { ariaLabel: 'por' }),
                lado(leva),
                el('small', {}, resta ? `você tem ${tem} · restam ${resta}` : 'acabou'),
              );
            }),
          ),
        ),
      );

    if (o.vila) return this.#mostrar(o.papel === 'guarda' ? [...partes, this.#caguetar(o, eu, manda)] : partes, modo);

    const comida = [...new Set(eu.bolsa.filter((e) => e && ITENS[e.i].come).map((e) => e.i))];
    partes.push(
      el(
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
                  imagem(i),
                  el('b', {}, contar(eu.bolsa, i)),
                ),
              ),
            )
          : el('p', {}, 'Você não tem comida.'),
      ),
    );

    if (aliado) partes.push(el('button.fazer', { 'data-foco': 'dispensar', 'data-teste': 'dispensar', onclick: manda({ t: 'dispensar' }) }, 'Pode ir'));
    else {
      const porque = !amigo ? (TIPOS[o.humor].jeito === 'assalta' ? 'Só com amigo. Divida a comida, mais de uma vez.' : 'Só com amigo. Dê comida, troque ou converse.') : bravo ? 'Ele está bravo. Comida ajuda.' : o.indo ? 'Agora ele tem o que fazer.' : comAliado ? 'Você já tem um aliado.' : '';
      partes.push(
        el(
          '.convite',
          {},
          el(
            `button.fazer${porque ? '.nao' : ''}`,
            { 'data-foco': 'chamar', 'data-teste': 'chamar', onclick: () => (porque ? this.p.aviso(porque) : manda({ t: 'chamar' })()) },
            'Vem comigo',
          ),
          porque && el('small', {}, porque),
        ),
      );
    }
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
  // entregar um bandido: pede para confirmar, porque não tem volta
  #caguetar(o, eu, manda) {
    const { nivel, itens } = VILAS[o.vila].povo.recompensa;
    const premio = [['nivel', nivel], ...itens].filter(([, n]) => n).map(([i, n]) => `${n} ${nomeDaTroca(i, n).toLowerCase()}`).join(' e ');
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
          const certeza = this.entrega === s.id;
          return el(
            'button.fazer',
            { 'data-foco': `caguetar:${s.id}`, 'data-teste': 'entregar', onclick: () => (certeza ? manda({ t: 'caguetar', quem: s.id })() : void (this.entrega = s.id)) },
            certeza ? `Entregar mesmo? (${nome})` : nome,
          );
        }),
      ),
      el('small', {}, lista.length ? `Você ganha ${premio}, e ele vira seu inimigo para sempre.` : `Você não tem quem entregar. Quem te assaltar, ou um amigo bandido, vale ${premio}.`),
    );
  }
  // a conta e as três saídas: pagar com nível ou com item, blefar, brigar
  #conta(cobra, eu, tempo, manda) {
    this.cobrouEm ??= performance.now();
    const com = (fn) => () => performance.now() - this.cobrouEm > FOLGA && fn();
    const { nivel, item } = cobra;
    const pagar = (qual, i, n) => {
      const tem = quantoTem(eu, i) >= n;
      return el(
        `button.fazer${tem ? '' : '.nao'}`,
        { 'data-foco': `pagar:${qual}`, 'data-teste': `pagar-${qual}`, onclick: com(() => (tem ? manda({ t: 'pagar', com: qual })() : this.p.aviso('Você já não tem o que ele quer.'))) },
        imagem(i), `Dar ${n} ${nomeDaTroca(i, n)}`,
      );
    };
    this.prazo = el('small', { 'data-teste': 'prazo' }, this.quanto(cobra, tempo));
    return el(
      '.cobranca',
      { 'data-teste': 'cobranca' },
      el('h3', {}, 'Para deixar você passar'),
      el(
        '.saidas',
        {},
        nivel > 0 && pagar('nivel', 'nivel', nivel),
        item && pagar('item', ...item),
        el('button.fazer', { 'data-foco': 'blefar', 'data-teste': 'blefar', onclick: com(manda({ t: 'blefar' })) }, 'Blefar'),
        el('button.fazer', { 'data-foco': 'encarar', 'data-teste': 'encarar', onclick: com(manda({ t: 'encarar' })) }, 'Brigar'),
      ),
      el('small', {}, 'O blefe cola mais com arma boa na mão, nível alto e companhia; ferido, cola menos.'),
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
