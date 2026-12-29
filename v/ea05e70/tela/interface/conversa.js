// Falar com um viajante: a fala dele, as trocas, a comida e o convite para vir junto. E os balões do que dizem no mundo.
import { el, imagem, icone, nomeDe } from './base.js';
import { glifo } from '../entrada/glifos.js';
import { ITENS } from '../../nucleo/dados/itens.js';
import { TROCAS, VIAJANTE, amigoDe, comNome, escuta, falasPara } from '../../nucleo/dados/viajantes.js';
import { contar } from '../../nucleo/bolsa.js';

const TITULOS = { amigo: 'Viajante', desconfiado: 'Viajante desconfiado', bandido: 'Bandido' };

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
  abrir(id) {
    this.aberta = id;
    this.raiz.hidden = true; // só aparece já desenhada: o foco cai no primeiro item
    this.visto = null;
    this.p.mandar({ t: 'conversar', id });
  }
  fechar() {
    this.aberta = null;
    this.raiz.hidden = true;
  }
  desenhar(v) {
    const { eu } = v;
    const o = v.viajantes.find((q) => q.id === this.aberta);
    if (!o || !escuta(o, eu.id) || eu.morto || Math.hypot(o.x - eu.x, o.z - eu.z) > VIAJANTE.conversa + 0.4) return this.fechar();
    this.raiz.hidden = false;
    const modo = this.p.controles.modo;
    const aliado = o.dono === eu.id;
    const amigo = amigoDe(o, eu.id);
    const bravo = o.bravo.includes(eu.id);
    const comAliado = !aliado && v.viajantes.some((q) => q.dono === eu.id);
    const chave = `${o.humor}|${o.dono}|${o.fala}|${amigo}|${bravo}|${o.indo}|${o.ofertas}|${comAliado}|${eu.v}|${modo}`;
    if (this.visto === chave) return;
    this.visto = chave;
    const manda = (c) => () => this.p.mandar({ ...c, id: o.id });
    this.titulo.textContent = aliado ? 'Aliado' : amigo ? 'Amigo' : TITULOS[o.humor];
    const lista = falasPara(o, eu.id);
    const partes = [el('p.fala', { 'data-teste': 'fala' }, `“${comNome(lista[o.fala % lista.length], eu.nome)}”`)];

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
              const tem = contar(eu.bolsa, da[0]);
              const lado = ([i, n]) => el('span.lado-troca', {}, imagem(i), el('span', {}, el('b', {}, n), ` ${nomeDe(i)}`));
              return el(
                `button.troca${resta && tem >= da[1] ? '' : '.nao'}`,
                {
                  'data-foco': `troca:${k}`,
                  'data-teste': 'troca',
                  ariaLabel: `Dar ${da[1]} ${nomeDe(da[0])} e receber ${leva[1]} ${nomeDe(leva[0])}`,
                  onclick: () => {
                    if (!resta) this.p.aviso('Acabou o que ele tinha.');
                    else if (contar(this.p.eu.bolsa, da[0]) < da[1]) this.p.aviso(`Falta ${nomeDe(da[0]).toLowerCase()}.`);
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
      const porque = !amigo ? (o.humor === 'bandido' ? 'Só com amigo. Divida a comida, mais de uma vez.' : 'Só com amigo. Dê comida, troque ou converse.') : bravo ? 'Ele está bravo. Comida ajuda.' : o.indo ? 'Agora ele tem o que fazer.' : comAliado ? 'Você já tem um aliado.' : '';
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
