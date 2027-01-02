// A janela de uma construção: baú, fogueira, lampião e cama, no mesmo pano do livro.
import { el, espaco, imagem, icone, nomeDe } from './base.js';
import { glifo } from '../entrada/glifos.js';
import { foco } from './foco.js';
import { comRolagem } from './rolagem.js';
import { ITENS, PECAS } from '../../nucleo/dados/itens.js';
import { LETRAS, ehNoite } from '../../nucleo/dados/regras.js';
import { contar, por } from '../../nucleo/bolsa.js';
import { pilhaDe } from '../../nucleo/nivel.js';
import { andou, receitaDoFogo } from '../../nucleo/forno.js';
import { trabalha } from '../../nucleo/circuito.js';
import { quantoDura } from '../../nucleo/clima.js';
import { ladoDoCesto } from './cesto.js';
import { botaoDaEtiqueta, folhaDaEtiqueta, marcarCor } from './etiqueta.js';
import { chaveDeImbuir, ladoDeImbuir } from './imbuir.js';
import { ladoDaCostura, ladoDaTorre, ladoDeEvoluir, materialPerto, quantoCosturou } from './oficina.js';
import { cabeNela } from '../../nucleo/maquinas.js';
import { quantoRende } from './textos.js';
import { CUIDA } from '../../nucleo/dados/trabalhos.js';
import { nomeDoArmazem } from './cidadeTextos.js';
import { camaDaTaverna, temQuarto } from '../../nucleo/vilas/oficios.js';

const min = (s) =>
  s === Infinity
    ? 'para sempre'
    : s >= 60
      ? `${Math.floor(s / 60)} min ${String(Math.floor(s % 60)).padStart(2, '0')} s`
      : `${Math.ceil(s)} s`;

const MOLHA = { chuva: 'a chuva', temporal: 'o temporal', neve: 'a neve', nevasca: 'a nevasca' };

export class Janela {
  constructor(painel) {
    this.p = painel;
    this.aberta = null;
    this.peca = null;
    this.titulo = el('h1');
    this.corpo = comRolagem(el('.corpo'));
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
    // o que para o mundo de quem joga sozinho
    this.guarda = !!(PECAS[p.tipo].guarda || PECAS[p.tipo].imbui || PECAS[p.tipo].cesto);
    this.escolhendo = false; // a lista de receitas da Costuradeira está aberta
    this.nomeando = null; // o Pontinho que está ganhando nome
    this.etiquetando = false; // a folha de nome e cor está no lugar do que há dentro
    this.imbuir = { aba: 'nivel', arma: null, encanto: null, atributo: null };
    // o que assa tem tamanho fixo: o painel não pula quando a lista muda ou o forno começa
    this.raiz.classList.toggle('cozinha', !!PECAS[p.tipo].forno);
    this.raiz.hidden = true; // só aparece já desenhada: o foco cai no primeiro item, não no X
    this.visto = null;
  }
  fechar() {
    this.aberta = null;
    this.peca = null;
    this.raiz.hidden = true;
  }
  etiquetar(sim) {
    this.etiquetando = sim;
    this.cores = null;
    this.visto = null;
    foco.nome = sim ? 'nome-peca' : 'etiqueta';
  }
  // voltar sai primeiro da folha de nome e cor. Devolve se havia o que fechar aqui dentro
  voltar() {
    if (!this.aberta || !this.etiquetando) return false;
    this.etiquetar(false);
    return true;
  }
  // Y num baú: guarda tudo o que ele já tem
  guardarTudo() {
    const { peca } = this;
    if (!peca?.itens || this.etiquetando) return;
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
    const serve = (e) => e && (t !== 'guardar' || cabeNela(peca, e.i, e.n)); // a máquina só engole o que usa
    const sobrou = de.filter(serve).filter((e) => por(depois, { ...e }, t === 'pegar' ? pilhaDe(this.p.eu, e.i) : undefined)).length;
    de.map((e, k) => (serve(e) ? k : null)).filter((k) => k !== null).forEach((k) => this.p.mandar({ t, id: this.aberta, k }));
    if (sobrou) this.p.aviso('Não coube tudo.');
  }
  dividir(el) {
    if (this.etiquetando) return;
    const [de, k] = (el?.dataset.foco ?? '').split(':');
    if (de === 'bolsa') this.p.mandar({ t: 'dividir', k: Number(k) });
  }
  // o que o controle pega ao abrir: o primeiro item guardado, ou o primeiro da bolsa
  #primeiro(itens, bolsa) {
    if (!itens) return this.corpo.querySelector('button');
    const la = itens.findIndex(Boolean);
    const ca = bolsa.findIndex(Boolean);
    const nome = la >= 0 ? `bau:${la}` : ca >= 0 ? `bolsa:${ca}` : 'bau:0';
    return this.corpo.querySelector(`[data-foco="${nome}"]`) ?? this.corpo.querySelector('button'); // a Costuradeira sem receita não mostra baú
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
    const semLenha = d.luz?.sempre || d.luz?.fraca || !!p.vila; // o fogo da vila não se alimenta
    const resta = d.luz ? v.terreno.resta(p, v.tempo) : 0;
    const dura = d.luz && quantoDura(v.terreno, p, v.tempo); // com a chuva que está caindo, menos que `resta`
    const acesa = d.luz && v.terreno.acesa(p, v.tempo);
    const modo = this.p.controles.modo;
    const versao = v.terreno.versoes.get(p.id.split('|')[0]);
    const parada = (d.minera || d.derrete || d.costura || d.torre) && !trabalha(v.terreno, p);
    const armazem = d.armazem && v.cidade?.armazens?.find((a) => a.p === p.id); // null fora da área da cidade
    // escrevendo (a plaquinha, o nome de um Pontinho ou do baú), nada se redesenha: o texto se perderia
    const chave = d.escreve || this.nomeando || this.etiquetando ? `${p.id}|${this.nomeando}|${this.etiquetando}` : `${parada}|${versao}|${eu.v}|${acesa}|${ehNoite(v.tempo)}|${eu.dorme}|${modo}|${materialPerto(v.terreno, eu, p.tipo)}${d.armazem ? `|${armazem?.cuida}|${armazem?.nome}` : ''}${d.imbui ? `|${chaveDeImbuir(this.imbuir, v.terreno, eu)}` : ''}`;
    if (this.visto !== chave && !this.p.arrastando) {
      this.visto = chave;
      this.titulo.replaceChildren(p.nome || (armazem ? nomeDoArmazem(armazem) : d.nome), p.nome ? el('small.que', {}, d.nome) : '', (!this.etiquetando && botaoDaEtiqueta(this, p)) || '');
      this.raiz.classList.toggle('etiquetando', this.etiquetando);
      this.raiz.classList.toggle('bau', !!d.guarda);
      this.raiz.classList.toggle('imbui', !!d.imbui);
      this.raiz.classList.toggle('cesto', !!d.cesto);
      const partes = [];
      if (this.etiquetando) {
        this.corpo.replaceChildren(...folhaDaEtiqueta(this, p));
        this.#dicas(modo, [['confirmar', 'Escolher'], ['voltar', 'Voltar']]);
        return;
      }
      if (parada) partes.push(el('p.pelofio', { 'data-teste': 'pelo-fio' }, 'Parada pelo fio: ligue o fio que passa embaixo dela.'));
      if (d.cesto) partes.push(...ladoDoCesto(this, p, v.terreno, eu));
      this.costura = null;
      if (d.costura) partes.push(...ladoDaCostura(this, p, v.terreno));
      if (d.torre) partes.push(ladoDaTorre(p));
      if (!d.luz) partes.push(ladoDeEvoluir(this, p, v.terreno, eu));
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
        const serve = semLenha ? [] : naBolsa().filter((i) => (d.luz.so ? d.luz.so[i] : ITENS[i].queima));
        this.rende = serve.map((i) => [i, (d.luz.so ?? {})[i] ?? ITENS[i].queima]);
        partes.push(
          fila(
            'Alimentar',
            this.rende.map(([i, s]) => [i, `+${s} s`]),
            (i) => this.p.mandar({ t: 'abastecer', id: p.id, i }),
          ),
        );
        if (!serve.length && !semLenha)
          partes.push(el('p', {}, d.luz.so ? 'Queima só resina.' : 'Queima graveto, capim, tora, carvão e resina.'));
        partes.push(ladoDeEvoluir(this, p, v.terreno, eu));
      }
      if (d.forno) {
        const crus = naBolsa().filter((i) => receitaDoFogo(p.tipo, i));
        const lugares = p.forno ?? Array(d.forno).fill(null);
        partes.push(el('h3', { 'data-lado': 'assa' }, acesa ? 'No fogo: fica pronto sozinho' : 'No fogo (apagado)'));
        partes.push((this.forno = el('.forno', {}, lugares.map((l, k) => this.#lugar(p, l, k)))));
        // o lado de pôr no fogo tem a mesma altura com ou sem o que pôr: a janela não pula quando a última carne entra
        const poe =
          fila(
            'Pôr no fogo',
            crus.map((i) => {
              const r = receitaDoFogo(p.tipo, i);
              return [i, r.usa > 1 ? `${r.usa} viram ${r.rende}` : 'tudo'];
            }),
            (i) => this.p.mandar({ t: 'cozinhar', id: p.id, i }),
          ) ||
          el('div', {}, el('h3', {}, 'Pôr no fogo'), el('p', {}, d.derrete ? 'Traga minério, sucata, tora ou comida crua.' : 'Traga carne, peixe, fruta ou cogumelo.'));
        poe.classList.add('porfogo');
        partes.push(poe);
      }
      if (d.guarda && !(d.costura && (!p.faz || this.escolhendo))) {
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
                      if (mover === 'guardar' && !cabeNela(p, e.i, e.n)) this.p.aviso(d.costura && contar(p.itens, e.i) ? 'Ela já tem bastante disso.' : 'Ela não usa isso.');
                      else if (por(cabe.map((o) => o && { ...o }), { ...e }, mover === 'pegar' ? pilhaDe(eu, e.i) : undefined)?.n === e.n) this.p.aviso('Não cabe.');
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
          d.armazem &&
            el(
              '.linha.do-armazem',
              {},
              el('p', { 'data-teste': 'do-armazem' }, armazem ? `Os moradores guardam e pegam aqui: ${CUIDA[armazem.cuida].nome.toLowerCase()}.` : 'Fora da área da cidade: os moradores não usam.'),
              armazem && el('button.fazer', { 'data-foco': 'regra-do-armazem', 'data-teste': 'regra-do-armazem', onclick: () => this.p.abrirCidade('armazens', { armazem: armazem.id }) }, 'Escolher o que guarda'),
            ),
          p.vila && el('p', {}, 'Este baú é da vila. O que você guardar continua seu; pegar o resto com alguém vendo é roubo.'),
          el('.doislados', {}, lado('Guardado', p.itens, 'bau', 'pegar', eu.bolsa), lado('Bolsa', eu.bolsa, 'bolsa', 'guardar', p.itens)),
        );
      }
      if (d.imbui) partes.push(...ladoDeImbuir(this.p, this.imbuir, p, v.terreno, eu));
      if (d.escreve) {
        const campo = el('input.recado', {
          value: p.texto ?? '',
          maxLength: LETRAS,
          autocomplete: 'off',
          placeholder: 'Seu aviso',
          ariaLabel: 'Texto da plaquinha',
          'data-rotulo': 'Texto da plaquinha',
          'data-foco': 'recado',
          'data-teste': 'recado',
        });
        partes.push(
          el(
            'form.linha.escreve',
            {
              onsubmit: (e) => {
                e.preventDefault();
                this.p.mandar({ t: 'escrever', id: p.id, texto: campo.value });
                campo.blur();
                this.fechar();
              },
            },
            campo,
            el('button.fazer', { type: 'submit', 'data-foco': 'escrever', 'data-teste': 'escrever' }, 'Escrever'),
          ),
        );
      }
      const taverna = d.camas && camaDaTaverna(v.terreno, p);
      if (taverna) partes.push(el('p', {}, temQuarto(eu, taverna, v.tempo) ? 'Sua cama está paga até amanhecer.' : 'Cama da taverna: acerte antes com o taverneiro, no balcão.'));
      if (d.camas)
        partes.push(
          eu.dorme === p.id
            ? el('button.fazer', { 'data-foco': 'dormir', onclick: () => this.p.mandar({ t: 'acordar' }) }, 'Acordar')
            : el(
                'button.fazer',
                { 'data-foco': 'dormir', 'data-foco-inicial': 'true', 'data-teste': 'dormir', onclick: () => this.p.mandar({ t: 'dormir', id: p.id }) },
                'Dormir e renascer aqui',
              ),
        );
      // no fogo, a lenha fica de um lado e o que assa do outro: cabe inteiro no celular deitado
      const cheias = partes.filter(Boolean);
      if (d.forno) {
        const k = cheias.findIndex((e) => e.dataset?.lado === 'assa');
        this.corpo.replaceChildren(el('.metade', {}, cheias.slice(0, k)), el('.metade', {}, cheias.slice(k)));
      } else this.corpo.replaceChildren(...cheias);
      this.#primeiro(d.guarda ? p.itens : null, eu.bolsa)?.setAttribute('data-foco-inicial', 'true');
      this.#dicas(modo, d.guarda
        ? [['confirmar', 'Mover'], ['usarSlot', 'Dividir'], ['largarSlot', 'Guardar iguais'], ['voltar', 'Fechar']]
        : [['confirmar', 'Escolher'], ['voltar', 'Fechar']]);
    }
    if (this.etiquetando) return marcarCor(this, p);
    if (d.luz) {
      this.fogo.lastChild.textContent = semLenha
        ? d.luz.fraca && !d.luz.sempre ? `Dura mais ${min(resta)}` : 'Nunca apaga.'
        : resta <= 0
          ? 'Apagada.'
          : `${d.luz.noite && !acesa ? 'Acende à noite. Dura' : 'Dura mais'} ${min(dura.s)}${dura.molha ? `: ${MOLHA[dura.molha]} gasta o fogo mais rápido.` : ''}`;
      // o fogo quase cheio engole a lenha inteira: o botão diz quanto ela vai render agora
      for (const [i, s] of this.rende ?? []) {
        const diz = this.corpo.querySelector(`[data-foco="op:Alimentar:${i}"] small`);
        const t = quantoRende(s, resta, d.luz.max);
        if (diz && diz.textContent !== t) diz.textContent = t;
      }
      this.fogo.querySelector('i').style.width = `${semLenha && !d.luz.fraca ? 100 : Math.min(100, (resta / d.luz.max) * 100)}%`;
    }
    if (this.costura) this.costura.firstChild.style.width = `${quantoCosturou(v.terreno, p, v.tempo) * 100}%`;
    if (d.forno)
      p.forno?.forEach((l, k) => {
        const barra = l && this.forno.children[k]?.querySelector('.trilho i');
        if (barra) barra.style.width = `${andou(p.tipo, l, v.tempo) * 100}%`;
      });
  }
  // ação sem tecla nesse aparelho (dividir no mouse é pela ficha) não vira dica
  #dicas(modo, pares) {
    const par = ([a, t]) => glifo(a, modo).length > 0 && el('span', {}, ...glifo(a, modo), t);
    this.dicas.replaceChildren(...(modo === 'toque' ? [] : pares.map(par).filter(Boolean)));
  }
  // um lugar do fogo: o que falta à esquerda, a barra no meio e o pronto à direita. Tocar pega o pronto (ou o cru de volta)
  #lugar(p, l, k) {
    if (!l) return el('.lugarfogo.vago', {}, el('span.s'), el('.trilho', {}, el('i')), el('span.s'));
    const r = receitaDoFogo(p.tipo, l.i);
    const falta = !l.feito && l.n < r.usa;
    return el(
      'button.lugarfogo',
      {
        'data-foco': `fogo:${k}`,
        'data-teste': 'no-fogo',
        ariaLabel: l.feito ? `Pegar ${l.feito} ${nomeDe(r.da)}` : `Tirar ${l.n} ${nomeDe(l.i)}`,
        onclick: () => this.p.mandar({ t: 'tirarDoFogo', id: p.id, k }),
      },
      el('span.s', {}, l.n > 0 && imagem(l.i), l.n > 0 && el('b', {}, l.n)),
      falta ? el('small', {}, `Faltam ${r.usa - l.n}`) : el('.trilho', {}, el('i')),
      el(`span.s${l.feito ? '.pronto' : ''}`, {}, l.feito > 0 && imagem(r.da), l.feito > 0 && el('b', {}, l.feito)),
    );
  }
}
