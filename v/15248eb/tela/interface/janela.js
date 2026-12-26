// A janela de uma construção: baú, fogueira, lampião e cama, no mesmo pano do livro.
import { el, espaco, imagem, icone, nomeDe } from './base.js';
import { glifo } from '../entrada/glifos.js';
import { ITENS, PECAS } from '../../nucleo/dados/itens.js';
import { ehNoite } from '../../nucleo/dados/regras.js';
import { contar, por } from '../../nucleo/bolsa.js';
import { quantoRende } from './textos.js';

const min = (s) =>
  s === Infinity
    ? 'para sempre'
    : s >= 60
      ? `${Math.floor(s / 60)} min ${String(Math.floor(s % 60)).padStart(2, '0')} s`
      : `${Math.ceil(s)} s`;

export class Janela {
  constructor(painel) {
    this.p = painel;
    this.aberta = null;
    this.peca = null;
    this.titulo = el('h1');
    this.corpo = el('.corpo');
    this.dicas = el('.rodape');
    this.raiz = el(
      '.camada.veujanela',
      { hidden: true, 'data-camada': '' },
      el(
        'section.janela.pag',
        { 'data-teste': 'janela' },
        this.titulo,
        el('button.fecha', { ariaLabel: 'Fechar', 'data-foco': 'fechar', onclick: () => this.fechar() }, icone('fecha')),
        this.corpo,
      ),
      this.dicas,
    );
  }
  abrir(p) {
    this.aberta = p.id;
    this.guarda = !!PECAS[p.tipo].guarda;
    // o que assa tem tamanho fixo: o painel não pula quando a lista muda ou o forno começa
    this.raiz.classList.toggle('cozinha', !!PECAS[p.tipo].cozinha);
    this.raiz.hidden = true; // só aparece já desenhada: o foco cai no primeiro item, não no X
    this.visto = null;
  }
  fechar() {
    this.aberta = null;
    this.peca = null;
    this.raiz.hidden = true;
  }
  // Y num baú: guarda tudo o que ele já tem
  guardarTudo() {
    const { peca } = this;
    if (!peca?.itens) return;
    const tem = new Set(peca.itens.filter(Boolean).map((e) => e.i));
    this.p.eu.bolsa.forEach((e, k) => {
      if (e && tem.has(e.i)) this.p.mandar({ t: 'guardar', id: this.aberta, k });
    });
  }
  // passa um lado inteiro para o outro; o que não couber fica onde está
  passarTudo(t) {
    const { peca } = this;
    if (!peca?.itens) return;
    const [de, para] = t === 'guardar' ? [this.p.eu.bolsa, peca.itens] : [peca.itens, this.p.eu.bolsa];
    const depois = para.map((o) => o && { ...o });
    const sobrou = de.filter(Boolean).filter((e) => por(depois, { ...e })).length;
    de.map((e, k) => e && k).filter((k) => k !== null).forEach((k) => this.p.mandar({ t, id: this.aberta, k }));
    if (sobrou) this.p.aviso('Não coube tudo.');
  }
  dividir(el) {
    const [de, k] = (el?.dataset.foco ?? '').split(':');
    if (de === 'bolsa') this.p.mandar({ t: 'dividir', k: Number(k) });
  }
  // o que o controle pega ao abrir: o primeiro item guardado, ou o primeiro da bolsa
  #primeiro(itens, bolsa) {
    if (!itens) return this.corpo.querySelector('button');
    const la = itens.findIndex(Boolean);
    const ca = bolsa.findIndex(Boolean);
    const nome = la >= 0 ? `bau:${la}` : ca >= 0 ? `bolsa:${ca}` : 'bau:0';
    return this.corpo.querySelector(`[data-foco="${nome}"]`);
  }
  desenhar(v, dist) {
    const p = v.terreno.peca(this.aberta);
    const { eu } = v;
    if (!p || dist(p) > 2.3 || eu.morto) {
      this.fechar();
      return;
    }
    this.peca = p;
    this.raiz.hidden = false;
    const d = PECAS[p.tipo];
    const resta = d.luz ? v.terreno.resta(p, v.tempo) : 0;
    const acesa = d.luz && v.terreno.acesa(p, v.tempo);
    const modo = this.p.controles.modo;
    const versao = v.terreno.versoes.get(p.id.split('|')[0]);
    const chave = `${versao}|${eu.v}|${acesa}|${ehNoite(v.tempo)}|${eu.cozinha?.id === p.id}|${eu.dorme}|${modo}`;
    if (this.visto !== chave && !this.p.arrastando) {
      this.visto = chave;
      this.titulo.textContent = d.nome;
      this.raiz.classList.toggle('bau', !!d.guarda);
      const partes = [];
      const fila = (titulo, l, faz) =>
        l.length &&
        el(
          'div',
          {},
          el('h3', {}, titulo),
          el(
            '.fila',
            {},
            l.map(([i, rot]) =>
              el(
                'button.opcao',
                { 'data-teste': 'opcao', 'data-foco': `op:${titulo}:${i}`, onclick: () => faz(i) },
                el('span.s', {}, imagem(i), el('b', {}, contar(eu.bolsa, i))),
                el('span.nome', {}, nomeDe(i)),
                el('small', {}, rot),
              ),
            ),
          ),
        );
      const naBolsa = () => [...new Set(eu.bolsa.filter(Boolean).map((e) => e.i))];
      if (d.luz) {
        partes.push((this.fogo = el('.fogo', {}, el('.trilho', {}, el('i')), el('p'))));
        const serve = d.luz.sempre ? [] : naBolsa().filter((i) => (d.luz.so ? d.luz.so[i] : ITENS[i].queima));
        this.rende = serve.map((i) => [i, (d.luz.so ?? {})[i] ?? ITENS[i].queima]);
        partes.push(
          fila(
            'Alimentar',
            this.rende.map(([i, s]) => [i, `+${s} s`]),
            (i) => this.p.mandar({ t: 'abastecer', id: p.id, i }),
          ),
        );
        if (!serve.length && !d.luz.sempre)
          partes.push(el('p', {}, d.luz.so ? 'Queima só resina.' : 'Queima graveto, capim, tora, carvão e resina.'));
      }
      if (d.cozinha) {
        const crus = naBolsa().filter((i) => ITENS[i].assa);
        if (acesa)
          partes.push(
            fila(
              'Assar (5 s cada)',
              crus.map((i) => [i, 'no fogo']),
              (i) => this.p.mandar({ t: 'cozinhar', id: p.id, i }),
            ),
          );
        partes.push((this.assando = el('.assando.vago', {}, el('span'), el('.trilho', {}, el('i')))));
      }
      if (d.guarda) {
        const lado = (titulo, lista, nome, mover, cabe) =>
          el(
            '.lado',
            {},
            el('h3', {}, titulo),
            el(
              `.grade${lista.length > 28 ? '.triplo' : lista.length > 24 ? '.muita' : ''}`,
              {},
              lista.map((e, k) =>
                espaco(e, {
                  props: {
                    'data-foco': `${nome}:${k}`,
                    'data-teste': nome === 'bau' ? 'guardado' : 'bolso',
                    onclick: () => {
                      if (!e) return;
                      // o baú ou a bolsa cheios não engolem o item
                      if (por(cabe.map((o) => o && { ...o }), { ...e })?.n === e.n) this.p.aviso('Não cabe.');
                      else this.p.mandar({ t: mover, id: p.id, k });
                    },
                  },
                }),
              ),
            ),
          );
        partes.push(
          el(
            '.linha.arruma',
            {},
            el('button.fazer', { 'data-foco': 'organizar', 'data-teste': 'organizar', onclick: () => this.p.mandar({ t: 'organizar', id: p.id }) }, 'Organizar'),
            el('button.fazer', { 'data-foco': 'iguais', 'data-teste': 'guardar-iguais', onclick: () => this.guardarTudo() }, 'Guardar iguais'),
            el('button.fazer', { 'data-foco': 'tudo', 'data-teste': 'guardar-tudo', onclick: () => this.passarTudo('guardar') }, 'Guardar tudo'),
            el('button.fazer', { 'data-foco': 'pegar-tudo', 'data-teste': 'pegar-tudo', onclick: () => this.passarTudo('pegar') }, 'Pegar tudo'),
          ),
          el('.doislados', {}, lado('Guardado', p.itens, 'bau', 'pegar', eu.bolsa), lado('Bolsa', eu.bolsa, 'bolsa', 'guardar', p.itens)),
        );
      }
      if (d.camas)
        partes.push(
          eu.dorme === p.id
            ? el('button.fazer', { 'data-foco': 'dormir', onclick: () => this.p.mandar({ t: 'acordar' }) }, 'Acordar')
            : el(
                'button.fazer',
                { 'data-foco': 'dormir', 'data-teste': 'dormir', onclick: () => this.p.mandar({ t: 'dormir', id: p.id }) },
                'Dormir e renascer aqui',
              ),
        );
      this.corpo.replaceChildren(...partes.filter(Boolean));
      this.#primeiro(d.guarda ? p.itens : null, eu.bolsa)?.setAttribute('data-foco-inicial', 'true');
      // ação sem tecla nesse aparelho (dividir no mouse é pela ficha) não vira dica
      const par = (a, t) => glifo(a, modo).length && el('span', {}, ...glifo(a, modo), t);
      this.dicas.replaceChildren(
        ...(modo === 'toque'
          ? []
          : d.guarda
            ? [par('confirmar', 'Mover'), par('usarSlot', 'Dividir'), par('largarSlot', 'Guardar iguais'), par('voltar', 'Fechar')]
            : [par('confirmar', 'Escolher'), par('voltar', 'Fechar')]).filter(Boolean),
      );
    }
    if (d.luz) {
      this.fogo.lastChild.textContent = d.luz.sempre
        ? 'Nunca apaga.'
        : resta <= 0
          ? 'Apagada.'
          : `${d.luz.noite && !acesa ? 'Acende à noite. Dura' : 'Dura mais'} ${min(resta)}`;
      // o fogo quase cheio engole a lenha inteira: o botão diz quanto ela vai render agora
      for (const [i, s] of this.rende ?? []) {
        const diz = this.corpo.querySelector(`[data-foco="op:Alimentar:${i}"] small`);
        const t = quantoRende(s, resta, d.luz.max);
        if (diz && diz.textContent !== t) diz.textContent = t;
      }
      this.fogo.querySelector('i').style.width = `${d.luz.sempre ? 100 : Math.min(100, (resta / d.luz.max) * 100)}%`;
    }
    if (d.cozinha) {
      const c = eu.cozinha?.id === p.id && eu.cozinha;
      this.assando.classList.toggle('vago', !c); // some sem ceder o lugar
      if (c) {
        this.assando.firstChild.textContent = `Assando ${nomeDe(c.i).toLowerCase()}`;
        this.assando.querySelector('i').style.width = `${(1 - c.t / c.cada) * 100}%`;
      }
    }
  }
}
