// O que fica por cima do jogo: vida, fome, relógio, bolsa, fabricar, janelas das construções e avisos.
import { el, icone } from './base.js';
import { ITENS, PECAS } from '../../nucleo/dados/itens.js';
import { DIA, GENTE, diaDe, faseDe, ehNoite } from '../../nucleo/dados/regras.js';
import { contar, temTudo } from '../../nucleo/bolsa.js';
import { temBancada, tudoDe } from '../../nucleo/comandos.js';
import { recorte } from '../cena/arte/atlas.js';

const ABAS = [
  ['Ferramentas', ['machado', 'tocha', 'curativo', 'mochila', 'flecha']],
  ['Luz', ['fogueira', 'fogueiraPedra', 'lampiao', 'farol']],
  ['Armas', ['espadaMadeira', 'espadaPedra', 'espadaNavalha', 'lanca', 'arco', 'flecha', 'frasco', 'colete', 'armadura']],
  ['Base', ['bancada', 'bau', 'barraca', 'casa', 'cerca', 'portao', 'armadilha']],
];
const DIAS_NOME = { dia: 'Dia', entardecer: 'Entardecer', noite: 'Noite' };
const min = (s) => (s === Infinity ? 'para sempre' : s >= 60 ? `${Math.floor(s / 60)} min ${String(Math.floor(s % 60)).padStart(2, '0')} s` : `${Math.ceil(s)} s`);

export class Painel {
  constructor(raiz, atlas, { mandar, construir, aoMenu, som, controles }) {
    Object.assign(this, { raiz, atlas, mandar, construir, som, controles });
    this.fotos = new Map(); this.aba = 0; this.visto = {};
    const barra = (nome, ic) => { const nivel = el('i'); const num = el('b'); const caixa = el(`.medidor.${nome}`, { role: 'meter', 'aria-label': nome === 'vida' ? 'Vida' : 'Fome' }, nivel, icone(ic), num); return { caixa, nivel, num }; };
    this.vida = barra('vida', 'vida'); this.fome = barra('fome', 'fome');
    this.relogio = el('.relogio', {}, this.ponteiro = el('i'), el('span', {}, this.dia = el('b'), this.fase = el('small')));
    this.avisos = el('.avisos', { role: 'status' });
    this.alvo = el('.alvo', { hidden: true }, this.alvoTecla = el('kbd', {}, 'E'), this.alvoTexto = el('span'), this.alvoBarra = el('i'));
    this.setas = el('.setas'); this.nomes = el('.nomes');
    this.espacos = el('.espacos'); this.veste = el('.veste');
    this.bolsa = el('.bolsa', {}, this.veste, this.espacos);
    this.dica = el('.dica', { hidden: true });
    this.fabrica = el('section.fabrica.papel', { hidden: true, 'aria-label': 'Fabricar' });
    this.janela = el('section.janela.papel', { hidden: true });
    this.botoes = el('.botoes', {},
      this.btUsar = el('button.usar', { ariaLabel: 'Usar' }, icone('mao'), el('small')),
      this.btAtacar = el('button.atacar', { ariaLabel: 'Atacar' }, icone('espada')));
    this.obra = el('.obra', { hidden: true }, el('button', { ariaLabel: 'Cancelar', onclick: () => construir(null) }, icone('fecha')), el('button', { ariaLabel: 'Virar', onclick: () => construir('girar') }, icone('gira')), el('button.certo', { ariaLabel: 'Construir aqui', onclick: () => construir('por') }, icone('certo')));
    this.btFabricar = el('button.canto', { ariaLabel: 'Fabricar', onclick: () => this.abrirFabrica() }, icone('martelo'), el('small', {}, 'C'));
    this.veu = el('.veu');
    this.morte = el('.morte', { hidden: true }, el('h2', {}, 'Você morreu'), this.morteTexto = el('p'));
    this.alavanca = el('.alavanca', { hidden: true }, el('i'));
    raiz.replaceChildren(this.veu, this.nomes, this.setas, this.alvo,
      el('.topo', {}, this.btFabricar, el('button.canto', { ariaLabel: 'Menu', onclick: aoMenu }, icone('menu')), this.salvo = el('.salvo', { role: 'status' })),
      el('.estado', {}, this.vida.caixa, this.fome.caixa, this.relogio), this.avisos, this.dica, this.fabrica, this.janela, this.bolsa, this.botoes, this.obra, this.morte, this.alavanca);
    controles.botao(this.btUsar, () => controles.usar(true), () => controles.usar(false));
    controles.botao(this.btAtacar, () => { controles.atacando = true; }, () => { controles.atacando = false; });
    controles.aoAlavanca = (a) => { this.alavanca.hidden = !a; if (a) { this.alavanca.style.translate = `${a.x}px ${a.y}px`; this.alavanca.firstChild.style.translate = `${a.dx * 44}px ${a.dy * 44}px`; } };
  }
  foto(nome) { let f = this.fotos.get(nome); if (!f) { f = recorte(this.atlas, nome); this.fotos.set(nome, f); } return f; }
  img(i) { return el('img', { src: this.foto(PECAS[i] ? `c_${i}` : `i_${i}`), alt: '', draggable: false }); }

  aviso(texto, tipo = '') {
    const igual = [...this.avisos.children].find((a) => a.dataset.t === texto);
    igual?.remove();
    const a = el('p', { className: tipo }, texto); a.dataset.t = texto; this.avisos.append(a);
    while (this.avisos.children.length > 4) this.avisos.firstChild.remove();
    setTimeout(() => a.remove(), tipo === 'forte' ? 6000 : 3200);
  }

  // ---- bolsa
  #quadro(e, op = {}) {
    const d = e && ITENS[e.i]; const max = d && (d.usos ?? d.dura);
    return el('button.quadro', { title: e ? d.nome : op.vazio ?? '', ariaLabel: e ? `${d.nome}${e.n > 1 ? `, ${e.n}` : ''}` : op.vazio ?? 'Espaço vazio', ...op.eventos }, e ? this.img(e.i) : op.marca && el('span.marca', {}, op.marca), e?.n > 1 && el('b', {}, e.n), max && el('i.uso', { style: { width: `${Math.max(4, (e.u / max) * 100)}%` } }), op.tecla && el('kbd', {}, op.tecla));
  }
  #arrasto(k) { // tocar usa; segurar ou botão direito abre as opções; arrastar troca de lugar
    let tempo = null; let ini = null; let fantasma = null; let segurou = false;
    const fim = () => { clearTimeout(tempo); fantasma?.remove(); fantasma = null; ini = null; this.arrastando = false; };
    return {
      oncontextmenu: (e) => { e.preventDefault(); fim(); this.opcoes(k); },
      onpointerdown: (e) => {
        if (e.button) return;
        segurou = false; this.arrastando = true; ini = [e.clientX, e.clientY]; e.currentTarget.setPointerCapture(e.pointerId);
        tempo = setTimeout(() => { if (!fantasma) { segurou = true; this.arrastando = false; this.opcoes(k); } }, 420);
      },
      onpointermove: (e) => {
        const eu = this.eu;
        if (!ini || !eu.bolsa[k]) return;
        if (!fantasma && Math.hypot(e.clientX - ini[0], e.clientY - ini[1]) > 12 && !segurou) { clearTimeout(tempo); fantasma = this.img(eu.bolsa[k].i); fantasma.className = 'fantasma'; this.raiz.append(fantasma); }
        if (fantasma) fantasma.style.translate = `${e.clientX}px ${e.clientY}px`;
      },
      onpointerup: (e) => {
        const arrastou = fantasma; const tinha = ini; fim();
        if (!tinha || segurou) return;
        if (!arrastou) { this.usarEspaco(k); return; }
        const alvo = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-k]');
        if (alvo) this.mandar({ t: 'trocar', a: k, b: Number(alvo.dataset.k) });
        else if (!document.elementFromPoint(e.clientX, e.clientY)?.closest('.papel, .bolsa')) this.mandar({ t: 'largar', k });
      },
      onpointercancel: fim,
      onclick: (e) => { if (e.detail === 0) this.usarEspaco(k); }, // Enter no teclado
    };
  }
  usarEspaco(k) {
    const e = this.eu?.bolsa[k];
    if (!e) return;
    if (this.aberta && this.peca?.itens) { this.mandar({ t: 'guardar', id: this.aberta, k }); return; }
    const d = ITENS[e.i];
    if (d.come || d.mao || d.corpo || d.mochila) { if (d.mochila && this.eu.mochila) this.aviso('Você já usa uma mochila.'); else this.mandar({ t: 'item', k }); } else this.aviso(`${d.nome} serve para fabricar.`);
  }
  opcoes(k) {
    const e = this.eu.bolsa[k];
    if (!e) return;
    const d = ITENS[e.i]; const fecha = (c) => () => { this.fecharOpcoes(); if (c) this.mandar(c); };
    this.fecharOpcoes();
    const efeito = [d.come && (d.come.fome ? `Fome +${d.come.fome}` : ''), d.come && d.come.vida && `Vida ${d.come.vida > 0 ? '+' : ''}${d.come.vida}`, d.mao && `Dano ${d.mao.dano}`, d.queima && `Queima ${d.queima} s`].filter(Boolean).join(' · ');
    this.menu = el('.opcoes.papel', {}, el('h3', {}, d.nome), (efeito || d.diz) && el('p', {}, [efeito, d.diz].filter(Boolean).join('. ')),
      (d.come || d.mao || d.corpo || d.mochila) && el('button', { onclick: () => { this.fecharOpcoes(); this.usarEspaco(k); } }, d.come ? 'Usar' : 'Equipar'),
      e.n > 1 && el('button', { onclick: fecha({ t: 'dividir', k }) }, 'Dividir ao meio'),
      el('button', { onclick: fecha({ t: 'largar', k }) }, 'Largar no chão'), el('button', { onclick: fecha() }, 'Fechar'));
    this.raiz.append(this.menu);
  }
  fecharOpcoes() { this.menu?.remove(); this.menu = null; }

  #desenharBolsa(eu) {
    const lugar = (m, vazio, marca) => this.#quadro(eu[m], { vazio, marca, eventos: { onclick: () => eu[m] && this.mandar({ t: 'tirar', m }) } });
    this.veste.replaceChildren(lugar('mao', 'Mão', 'mão'), lugar('corpo', 'Corpo', 'corpo'), lugar('mochila', 'Mochila', 'costas'));
    this.espacos.replaceChildren(...eu.bolsa.map((e, k) => { const q = this.#quadro(e, { tecla: k < 8 ? k + 1 : null, eventos: this.#arrasto(k) }); q.dataset.k = k; return q; }));
    this.raiz.classList.toggle('dupla', eu.bolsa.length > GENTE.espacos);
  }

  // ---- fabricar
  abrirFabrica(sim = this.fabrica.hidden) { this.fabrica.hidden = !sim; if (sim) { this.fecharJanela(); this.fecharOpcoes(); this.visto.fab = null; } }
  #desenharFabrica(eu, terreno) {
    const banca = temBancada(terreno, eu); const tem = tudoDe(eu);
    const chave = `${this.aba}|${banca}|${eu.v}`;
    if (this.visto.fab === chave) return;
    this.visto.fab = chave;
    const rolagem = this.fabrica.querySelector('.receitas')?.scrollTop ?? 0;
    const cartao = (i) => {
      const d = PECAS[i] ?? ITENS[i]; const falta = d.banca && !banca; const pode = !falta && temTudo(tem, d.receita);
      return el(`button.receita${pode ? '.pode' : ''}`, { ariaDisabled: !pode, onclick: () => {
        if (falta) { this.som('nega'); this.aviso('Chegue perto de uma bancada.'); return; }
        if (!pode) { this.som('nega'); this.aviso(`Falta material para ${d.nome.toLowerCase()}.`); return; }
        if (PECAS[i]) { this.abrirFabrica(false); this.construir(i); } else this.mandar({ t: 'fabricar', i });
      } }, this.img(i), el('div', {}, el('strong', {}, d.nome, d.rende ? ` (${d.rende})` : ''), el('p', {}, d.diz ?? (d.mao ? `Dano ${d.mao.dano}.` : '')), el('.custo', {}, Object.entries(d.receita).map(([m, n]) => { const q = contar(tem.filter(Boolean), m); return el(`span${q >= n ? '' : '.falta'}`, { title: ITENS[m].nome, ariaLabel: `${ITENS[m].nome}: ${q} de ${n}` }, this.img(m), `${Math.min(q, 99)}/${n}`); }), falta && el('em', {}, 'pede bancada'))));
    };
    this.fabrica.replaceChildren(el('header', {}, el('h2', {}, 'Fabricar'), el('button.fecha', { ariaLabel: 'Fechar', onclick: () => this.abrirFabrica(false) }, icone('fecha'))),
      el('nav', {}, ABAS.map(([n], k) => el('button', { ariaPressed: String(k === this.aba), onclick: () => { this.aba = k; this.visto.fab = null; } }, n))),
      el('.receitas', {}, ABAS[this.aba][1].map(cartao)));
    this.fabrica.querySelector('.receitas').scrollTop = rolagem;
  }

  // ---- janela de uma construção
  abrirJanela(p) { this.aberta = p.id; this.janela.hidden = false; this.visto.jan = null; this.abrirFabrica(false); this.fecharOpcoes(); }
  fecharJanela() { this.aberta = null; this.peca = null; this.janela.hidden = true; }
  #desenharJanela(v, dist) {
    const p = v.terreno.peca(this.aberta); const { eu } = v;
    if (!p || dist(p) > 2.3 || eu.morto) { this.fecharJanela(); return; }
    this.peca = p;
    const d = PECAS[p.tipo]; const resta = d.luz ? v.terreno.resta(p, v.tempo) : 0; const acesa = d.luz && v.terreno.acesa(p, v.tempo);
    const chave = `${v.terreno.versoes.get(p.id.split('|')[0])}|${eu.v}|${acesa}|${ehNoite(v.tempo)}|${eu.cozinha?.id === p.id}|${eu.dorme}`;
    if (this.visto.jan !== chave) {
      this.visto.jan = chave;
      const partes = [el('header', {}, el('h2', {}, d.nome), el('button.fecha', { ariaLabel: 'Fechar', onclick: () => this.fecharJanela() }, icone('fecha')))];
      const fila = (titulo, l, faz) => l.length && el('div', {}, el('h3', {}, titulo), el('.fila', {}, l.map(([i, rot]) => el('button.quadro.largo', { onclick: () => faz(i) }, this.img(i), el('b', {}, contar(eu.bolsa, i)), el('small', {}, rot)))));
      if (d.luz) {
        partes.push(this.tempoFogo = el('p.tempo'));
        const serve = d.luz.sempre ? [] : [...new Set(eu.bolsa.filter(Boolean).map((e) => e.i))].filter((i) => (d.luz.so ? d.luz.so[i] : ITENS[i].queima));
        partes.push(fila('Alimentar', serve.map((i) => [i, `+${(d.luz.so ?? {})[i] ?? ITENS[i].queima} s`]), (i) => this.mandar({ t: 'abastecer', id: p.id, i })));
        if (!serve.length && !d.luz.sempre) partes.push(el('p', {}, d.luz.so ? 'Queima só resina.' : 'Queima graveto, capim, tora e resina.'));
      }
      if (d.cozinha) {
        const crus = [...new Set(eu.bolsa.filter(Boolean).map((e) => e.i))].filter((i) => ITENS[i].assa);
        if (acesa) partes.push(fila('Assar (5 s cada)', crus.map((i) => [i, ITENS[i].nome]), (i) => this.mandar({ t: 'cozinhar', id: p.id, i })));
        partes.push(this.assando = el('.assando', { hidden: true }, el('span'), el('.trilho', {}, el('i'))));
      }
      if (d.guarda) partes.push(el('p', {}, 'Toque num item da bolsa para guardar.'), el('.espacos.guarda', {}, p.itens.map((e, k) => this.#quadro(e, { eventos: { onclick: () => e && this.mandar({ t: 'pegar', id: p.id, k }) } }))));
      if (d.camas) partes.push(eu.dorme === p.id ? el('button.grande', { onclick: () => this.mandar({ t: 'acordar' }) }, 'Acordar') : el('button.grande', { onclick: () => this.mandar({ t: 'dormir', id: p.id }) }, 'Dormir e renascer aqui'));
      this.janela.replaceChildren(...partes.filter(Boolean));
    }
    if (d.luz) this.tempoFogo.textContent = d.luz.sempre ? 'Nunca apaga.' : resta <= 0 ? 'Apagada.' : `${d.luz.noite && !acesa ? 'Acende à noite. Dura' : 'Dura mais'} ${min(resta)}`;
    if (d.cozinha) { const c = eu.cozinha?.id === p.id && eu.cozinha; this.assando.hidden = !c; if (c) { this.assando.firstChild.textContent = `Assando ${ITENS[c.i].nome.toLowerCase()}`; this.assando.querySelector('i').style.width = `${(1 - c.t / c.cada) * 100}%`; } }
  }
  get temJanela() { return !this.fabrica.hidden || !!this.aberta || !!this.menu; }
  fecharTudo() { const tinha = this.temJanela; this.abrirFabrica(false); this.fecharJanela(); this.fecharOpcoes(); return tinha; }

  // ---- a cada quadro
  atualizar(v, { cena, alvo, segurando, obra, dist, dica }) {
    const { eu } = v; this.eu = eu;
    const poe = (nome, valor, fn) => { if (this.visto[nome] !== valor) { this.visto[nome] = valor; fn(valor); } };
    for (const m of ['vida', 'fome']) poe(m, Math.ceil(eu[m]), (n) => { this[m].num.textContent = n; this[m].nivel.style.height = `${n}%`; this[m].caixa.classList.toggle('pouco', n <= 25); this[m].caixa.ariaValueNow = n; });
    const fase = faseDe(v.tempo); const dia = diaDe(v.tempo);
    poe('dia', dia, (n) => { this.dia.textContent = `Dia ${n}`; });
    const h = v.tempo % DIA.total; const falta = fase === 'dia' ? DIA.claro - h : fase === 'entardecer' ? DIA.claro + DIA.entardecer - h : DIA.total - h;
    poe('fase', `${DIAS_NOME[fase]} · ${Math.floor(falta / 60)}:${String(Math.floor(falta % 60)).padStart(2, '0')}`, (t) => { this.fase.textContent = t; });
    this.ponteiro.style.rotate = `${(h / DIA.total) * 360}deg`;
    const bolsa = `${eu.v}|${eu.mao?.u && Math.ceil(eu.mao.u)}`;
    if (!this.arrastando) poe('bolsa', bolsa, () => this.#desenharBolsa(eu)); // refazer no meio do arrasto perderia o dedo
    if (!this.fabrica.hidden) this.#desenharFabrica(eu, v.terreno);
    if (this.aberta) this.#desenharJanela(v, dist);

    this.obra.hidden = !obra; this.botoes.hidden = !!obra; this.controles.construindo = !!obra;
    this.alvo.hidden = !alvo || !!obra;
    if (alvo) {
      const p = cena.naTela(alvo.x, alvo.z, alvo.alto ?? 0.9);
      this.alvo.style.translate = `${p.x}px ${p.y}px`;
      poe('alvo', alvo.texto, (t) => { this.alvoTexto.textContent = t; });
      this.alvoBarra.style.width = `${segurando * 100}%`;
    }
    poe('usar', alvo?.curto ?? '', (t) => { this.btUsar.lastChild.textContent = t; this.btUsar.classList.toggle('vazio', !t); });

    // setas para a trouxa e para a cama, quando estão fora da tela
    const pontos = [...eu.trouxas.map((t) => ({ ...t, tipo: 'trouxa', nome: 'suas coisas' })), eu.cama && { ...eu.cama, tipo: 'cama', nome: 'sua cama' }].filter(Boolean);
    while (this.setas.children.length < pontos.length) this.setas.append(el('.seta', {}, el('i'), el('img', { alt: '' }), el('span')));
    [...this.setas.children].forEach((s, k) => {
      const t = pontos[k]; const d = t ? Math.hypot(t.x - eu.x, t.z - eu.z) : 0;
      s.hidden = !t || d < 9; if (s.hidden) return;
      const a = Math.atan2(t.z - eu.z, t.x - eu.x); const rx = innerWidth / 2 - 74; const ry = innerHeight / 2 - 110;
      const q = Math.min(rx / Math.abs(Math.cos(a) || 1e-6), ry / Math.abs(Math.sin(a) || 1e-6));
      s.style.translate = `${innerWidth / 2 + Math.cos(a) * q}px ${innerHeight / 2 + Math.sin(a) * q}px`;
      s.firstChild.style.rotate = `${a}rad`; const foto = this.foto(t.tipo === 'trouxa' ? 'i_trouxa' : 'c_barraca'); if (s.children[1].src !== foto) s.children[1].src = foto; s.lastChild.textContent = `${Math.round(d)} m`; s.title = t.nome;
    });
    // nomes dos amigos
    const outros = v.jogadores.filter((j) => j.id !== eu.id && j.on && !j.morto);
    while (this.nomes.children.length < outros.length) this.nomes.append(el('span', {}, el('b'), el('i', {}, el('u'))));
    [...this.nomes.children].forEach((n, k) => { const j = outros[k]; n.hidden = !j; if (!j) return; const c = cena.corpos.get(j.id) ?? j; const p = cena.naTela(c.x, c.z, 2.05); n.style.translate = `${p.x}px ${p.y}px`; if (n.firstChild.textContent !== j.nome) n.firstChild.textContent = j.nome; n.lastChild.firstChild.style.width = `${j.vida}%`; });

    poe('dica', dica ?? '', (t) => { this.dica.hidden = !t; this.dica.textContent = t; });
    this.morte.hidden = !eu.morto;
    if (eu.morto) this.morteTexto.textContent = `Suas coisas ficaram onde você caiu. Voltando em ${Math.ceil(eu.morto)}…`;
    this.veu.style.opacity = eu.escuro > 0 ? Math.min(0.85, 0.35 + eu.escuro * 0.12) : eu.dorme ? 0.6 : Math.max(0, (25 - eu.vida) / 60);
    this.veu.classList.toggle('sono', !!eu.dorme);
  }
}
