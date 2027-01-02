// O que fica por cima do jogo. Cada parte mora no seu arquivo; aqui se junta tudo, a cada quadro.
import { nomeDoAndar } from '../andarDaObra.js';
import { GENTE } from '../../nucleo/dados/regras.js';
import { el, imagem, icone, nomeDe } from './base.js';
import { glifo } from '../entrada/glifos.js';
import { foco } from './foco.js';
import { rolar } from './rolagem.js';
import { medidas } from '../../nucleo/terreno.js';
import { porDica } from './dica.js';
import { ladoDeCa, noTerreo, vistaNoTerreo } from '../../nucleo/andares.js';
import { posicaoSeta, caixaDe } from './setas.js';
import { clarear } from '../perigo.js';
import { rotuloDoAlvo } from './textos.js';
import { usarAtlas } from './arte/icones.js';
import { Hud } from './hud.js';
import { Anel } from './anel.js';
import { Barra } from './barra.js';
import { Faixa } from './faixa.js';
import { FaixaDaOrdem } from './ordem.js';
import { Livro, usavel, ABAS, ABA_CIDADE, ABA_NIVEL, abaDaBancada } from './livro.js';
import { Janela } from './janela.js';
import { Diario } from './diario.js';
import { Conversa, Baloes } from './conversa.js';
import { Quadro } from './quadro.js';
import { lugaresDasMissoes } from './missoesTextos.js';
import { Roda, MAGIAS } from './roda.js';
import { gomosDe, nomeDaFaixa, podeAtitude } from './atitudes.js';
import { faixaDe } from '../../nucleo/fama.js';
import { Golpes } from './golpes.js';
import { Licoes } from './licoes.js';
import { Mapa } from './mapa.js';
import { Minimapa } from './minimapa.js';
import { SIMBOLOS, imagemDoDestino } from './marcadores.js';
import { ITENS, PECAS } from '../../nucleo/dados/itens.js';
import { pessoaDaCidade } from './cidadeTextos.js';
import { cabemInteiros, rotuloDoMorador } from './funcaoDoMorador.js';
import { amigoDe } from '../../nucleo/dados/viajantes.js';
import { OFICIOS } from '../../nucleo/dados/vilas/oficios.js';
import { cabeNo, duasMaos, inverterMaos, segundaArma } from '../../nucleo/maos.js';
import { ESTAMINA, PESADO } from '../../nucleo/dados/combate.js';
import { COISAS } from '../../nucleo/dados/biomas.js';

const CURSO = 52; // raio, em pixels, do curso da alavanca desenhada
// o chão da coisa aparece na tela, sem contar a beirada
const aVista = (cena, t) => {
  const p = cena.naTela(t.x, t.z, 0.3);
  return p.x > 24 && p.y > 24 && p.x < innerWidth - 24 && p.y < innerHeight - 24;
};

export class Painel {
  constructor(raiz, atlas, { mandar, construir, construirDoLivro, aoOrdem, aoCancelarOrdem, aoMenu, aoRoda, aoAtacar, aoBotao, som, controles }) {
    Object.assign(this, { raiz, mandar, construir, construirDoLivro, aoOrdem, som, controles, aoRoda, aoBotao });
    usarAtlas(atlas);
    this.visto = {};
    this.arrastando = false;
    this.mapa = new Mapa(this);
    this.barra = new Barra(this);
    this.hud = new Hud(this.barra);
    this.diario = new Diario();
    this.livro = new Livro(this);
    this.janela = new Janela(this);
    this.roda = new Roda(this);
    this.conversa = new Conversa(this);
    this.quadro = new Quadro(this);
    this.baloes = new Baloes();
    this.minimapa = new Minimapa(this.mapa, () => this.abrirMapa());
    this.alvo = el('.alvo', { hidden: true }, (this.alvoTecla = el('span')), (this.alvoTexto = el('span')), (this.alvoBarra = el('i')));
    this.mira = el('img.mira', { hidden: true, alt: '' });
    this.carga = el('.carga', { hidden: true }, el('i'));
    this.setas = el('.setas');
    this.nomes = el('.nomes');
    this.dica = el('.dica', { hidden: true });
    this.parado = el('.parado', { hidden: true, role: 'status', 'data-teste': 'parado' }, 'Mundo pausado');
    this.obraNome = el('.peca');
    this.obraDicas = el('.rodape');
    const bt = (nome, rotulo, ic) => el(`button.acao.${nome}`, { 'data-teste': nome, ariaLabel: rotulo }, imagem(ic), el('small'));
    this.btUsar = bt('usar', 'Usar', 'mao');
    this.btAtacar = bt('atacar', 'Atacar', 'golpe');
    this.outraMao = el('img.outra-mao', { alt: '', hidden: true, 'data-teste': 'outra-mao' }); // o que a esquerda faz junto: a segunda arma ou o escudo
    this.btAtacar.append(this.outraMao);
    this.btRolar = bt('rolar', 'Dash', 'dash');
    this.btMagia = bt('magia', 'Magia', 'magiaAgulha');
    this.linha = new Anel('linha-anel', 10); // quanto há de Linha, em volta do botão que a gasta
    this.btMagia.append(this.linha.raiz);
    this.btRoda = bt('roda', 'Roda de armas', 'roda');
    this.botoes = el('.botoes', {}, this.btUsar, this.btAtacar, this.btRolar, this.btMagia, this.btRoda);
    this.ordem = new FaixaDaOrdem(() => aoCancelarOrdem());
    this.golpes = new Golpes(this, this.btMagia);
    this.botoes.append(...this.golpes.partes);
    this.licoes = new Licoes(this);
    this.obra = el(
      '.obra',
      { hidden: true },
      el('.cabeca', {}, this.obraNome,
        (this.btAndar = el('button.andar-obra', { 'data-teste': 'andar-obra', hidden: true, tabIndex: -1, onclick: () => aoBotao('trocarAndar') }))),
      el(
        '.teclas',
        {},
        el('button.acao', { ariaLabel: 'Cancelar', onclick: () => aoBotao('cancelar') }, icone('fecha')),
        el('button.acao', { ariaLabel: 'Virar', onclick: () => aoBotao('girar') }, icone('gira')),
        (this.btCerto = el('button.acao.certo', { ariaLabel: 'Construir aqui', onclick: () => aoBotao('por') }, icone('certo'))),
        (this.btLixo = el('button.acao.lixo', { ariaLabel: 'Desmontar', onclick: () => aoBotao('desmontar') }, icone('lixo'))),
      ),
      (this.faixa = new Faixa(aoBotao)).raiz,
      this.obraDicas,
    );
    this.btFabricar = el(
      'button.canto',
      { 'data-teste': 'fabricar', ariaLabel: 'Livro', onclick: () => this.abrirFabrica() },
      imagem('livro'),
    );
    this.veu = el('.veu');
    this.morte = el(
      '.morte',
      { hidden: true, 'data-teste': 'morte' },
      el(
        '.rasgo.pag',
        {},
        el('h1', {}, 'Você morreu'),
        (this.morteCausa = el('p.causa')),
        (this.morteTexto = el('p')),
        (this.morteFio = el('p', { hidden: true, 'data-teste': 'morte-fio' })),
        (this.morteConta = el('p.conta')),
      ),
    );
    this.alavanca = el('.alavanca', { hidden: true }, el('i'));
    this.direcional = el('.direcional', { 'data-teste': 'direcional' }, el('i')); // o lugar fixo da alavanca, só no modo construção
    raiz.replaceChildren(
      this.veu,
      this.nomes,
      this.setas,
      this.mira,
      this.carga,
      this.alvo,
      this.hud.quem,
      el(
        '.topo',
        {},
        // no toque: um oitavo de volta por toque; arrastar o lado direito da tela gira à vontade
        el('button.canto.camera', { 'data-teste': 'camera', ariaLabel: 'Girar a câmera', onclick: () => controles.aoGirar?.(Math.PI / 4) }, icone('camera')),
        // de longe, normal e de perto, em roda; a pinça chega aos meios-termos
        el('button.canto.camera', { 'data-teste': 'zoom', ariaLabel: 'Aproximar ou afastar', onclick: () => controles.aoZoom?.(0) }, icone('lupa')),
        this.btFabricar,
        (this.btReforma = el('button.canto', { 'data-teste': 'reforma', ariaLabel: 'Modo construção', onclick: () => aoBotao('reforma') }, imagem('martelo'))),
        el('button.canto', { 'data-teste': 'menu', ariaLabel: 'Menu', onclick: aoMenu }, imagem('menu')),
        (this.salvo = el('.salvo', { role: 'status' })),
      ),
      this.hud.tempo,
      this.hud.direita,
      this.minimapa.raiz,
      this.dica,
      this.licoes.raiz,
      this.barra.raiz,
      this.baloes.raiz,
      this.botoes,
      this.obra,
      this.ordem.raiz,
      this.janela.raiz,
      this.conversa.raiz,
      this.quadro.raiz,
      this.livro.raiz,
      this.mapa.raiz,
      this.roda.raiz,
      this.morte,
      this.direcional,
      this.alavanca,
      this.parado,
    );
    controles.botao(
      this.btUsar,
      () => controles.usar(true),
      () => controles.usar(false),
    );
    // com a roda de atitudes aberta pelo botão, o mesmo dedo arrasta para o lado e escolhe ao soltar
    let desceu = null;
    this.btUsar.addEventListener('pointerdown', (e) => (desceu = { id: e.pointerId, x: e.clientX, y: e.clientY }));
    this.btUsar.addEventListener('pointermove', (e) => {
      if (e.pointerId !== desceu?.id || !this.roda.com || !this.roda.segurada) return;
      const [x, y] = [e.clientX - desceu.x, e.clientY - desceu.y];
      this.roda.apontar(Math.hypot(x, y) > 24 ? Math.atan2(y, x) : null);
    });
    controles.botao(
      this.btAtacar,
      () => {
        controles.atacando = true;
        aoAtacar(true);
      },
      () => {
        controles.atacando = false;
        aoAtacar(false);
      },
    );
    controles.botao(this.btRolar, () => aoBotao('rolar'), () => aoBotao('rolarSobe'));
    this.roda.ligarBotao(this.btRoda, () => aoBotao('rodaDesce'));
    // onde está na tela, ou null quando não aparece
    controles.direcional = () => {
      const r = this.direcional.getBoundingClientRect();
      return r.width ? { x: r.x + r.width / 2, y: r.y + r.height / 2, raio: r.width / 2 } : null;
    };
    controles.aoAlavanca = (a) => {
      this.direcional.classList.toggle('ativo', !!a);
      this.alavanca.hidden = !a;
      if (a) {
        this.alavanca.style.translate = `${a.x}px ${a.y}px`;
        this.alavanca.firstChild.style.translate = `${(a.dx * CURSO) / 1.2}px ${(a.dy * CURSO) / 1.2}px`;
      }
    };
    foco.aoMudar = (e) => this.livro.aberto && this.livro.focou(e);
  }

  aviso(texto, tipo = '', chave) {
    this.hud.aviso(texto, tipo, chave);
  }
  // tentou uma magia sem Linha: a barra treme e o aviso diz quanto falta
  semLinha(m) {
    this.hud.semLinha();
    this.btMagia.classList.remove('nega');
    void this.btMagia.offsetWidth;
    this.btMagia.classList.add('nega');
    this.aviso(`Falta Linha para ${m.nome}: acerte os bichos.`);
    const b = this.barra.raiz.querySelector('.feitico');
    b?.classList.remove('nega');
    void b?.offsetWidth;
    b?.classList.add('nega');
  }
  // dash, pesado ou corrida sem estamina
  semEstamina() {
    this.aviso('Sem estamina: espere ela voltar.');
  }
  // o especial não saiu: o botão treme e o aviso diz o motivo
  semEspecial(texto) {
    this.golpes.negar();
    this.aviso(texto, '', 'especial');
  }
  // fora do livro as barras de cima já estão à vista
  comeu(e) {
    if (this.livro.aberto) this.livro.sustento.comeu(e);
  }
  ganhou(i, n) {
    this.hud.ganhou(i, n);
  }
  achado(tipo, itens, caiu) {
    this.hud.achado(COISAS[tipo]?.nome ?? 'Achado', itens, caiu);
  }
  // um pedaço da história: { nome, frase, bilhete }, ou nada
  conto(c) {
    if (!c) return;
    this.hud.conto(c);
    if (c.bilhete) this.som('pagina');
  }
  // Toque ou clique usa; arrastar troca de lugar; botão direito ou dedo parado abre a ficha no livro. `k`: o espaço da bolsa, ou o nome do
  // lugar do que está em uso
  arrasto(k, aoTocar) {
    let tempo = null;
    let ini = null;
    let fantasma = null;
    let segurou = false;
    const fim = () => {
      clearTimeout(tempo);
      fantasma?.remove();
      fantasma = null;
      ini = null;
      this.arrastando = false;
    };
    const ficha = () => {
      fim();
      this.abrirBolsa(k);
    };
    return {
      oncontextmenu: (e) => {
        e.preventDefault();
        ficha();
      },
      onpointerdown: (e) => {
        if (e.button) return;
        segurou = false;
        this.arrastando = true;
        ini = [e.clientX, e.clientY];
        e.currentTarget.setPointerCapture(e.pointerId);
        tempo = setTimeout(() => {
          if (fantasma) return;
          segurou = true;
          ficha();
        }, 420);
      },
      onpointermove: (e) => {
        const coisa = typeof k === 'number' ? this.eu.bolsa[k] : this.eu[k];
        if (!ini || !coisa) return;
        if (!fantasma && Math.hypot(e.clientX - ini[0], e.clientY - ini[1]) > 12 && !segurou) {
          clearTimeout(tempo);
          fantasma = imagem(coisa.i);
          fantasma.className = 'fantasma';
          this.raiz.append(fantasma);
        }
        if (fantasma) fantasma.style.translate = `${e.clientX}px ${e.clientY}px`;
      },
      onpointerup: (e) => {
        const arrastou = fantasma;
        const tinha = ini;
        fim();
        if (!tinha || segurou) return;
        if (!arrastou) {
          aoTocar(false);
          return;
        }
        const em = document.elementFromPoint(e.clientX, e.clientY);
        const alvo = em?.closest('[data-k]');
        const lugar = em?.closest('[data-lugar]')?.dataset.lugar;
        if (lugar) this.porNoLugar(k, lugar);
        else if (alvo) this.mandar(typeof k === 'number' ? { t: 'trocar', a: k, b: Number(alvo.dataset.k) } : { t: 'tirar', m: k, k: Number(alvo.dataset.k) });
        else if (em?.id === 'jogo' && typeof k === 'number') this.mandar({ t: 'largar', k });
      },
      onpointercancel: fim,
      onclick: (e) => {
        if (e.detail === 0) aoTocar(true); // Enter no teclado ou A no controle
      },
    };
  }
  // leva o que está em `de` (espaço da bolsa ou lugar) para o lugar `l` da pessoa; se não serve ali, a tela diz
  porNoLugar(de, l) {
    if (de === l) return;
    const e = typeof de === 'number' ? this.eu.bolsa[de] : this.eu[de];
    if (!e) return;
    const maos = ['mao', 'esquerda'];
    if (typeof de === 'string' && maos.includes(de) && maos.includes(l) && inverterMaos({ ...this.eu })) this.mandar({ t: 'trocarMaos' });
    else if (typeof de === 'number' && cabeNo(l, e.i)) {
      if (l === 'mochila') this.usarEspaco(de);
      else this.mandar({ t: 'item', k: de, m: l });
    } else {
      this.som('nega');
      this.aviso(l === 'esquerda' && duasMaos(e) ? `${nomeDe(e.i)} ocupa as duas mãos: vai na direita.` : typeof de === 'string' && cabeNo(l, e.i) ? `Guarde ${nomeDe(e.i)} na bolsa antes de trocar de lugar.` : `${nomeDe(e.i)} não vai aí.`);
    }
  }
  usarEspaco(k) {
    const e = this.eu?.bolsa[k];
    if (!e) return;
    if (this.janela.aberta && this.janela.peca?.itens) {
      this.mandar({ t: 'guardar', id: this.janela.aberta, k });
      return;
    }
    const d = ITENS[e.i];
    if (usavel(d)) {
      if (d.mochila && this.eu.mochila) this.aviso('Você já usa uma mochila.');
      else this.mandar({ t: 'item', k });
    } else if (d.poe) {
      // o que só se usa no chão: já entra na mão do modo construção
      this.livro.fechar();
      this.construirDoLivro(d.poe);
    } else this.aviso(`${d.nome} é material: serve para fabricar no livro.`);
  }

  // ---- janelas
  abrirLivro(aba) {
    this.mapa.fechar();
    this.janela.fechar();
    this.conversa.fechar();
    this.quadro.fechar();
    this.roda.fechar(false);
    foco.esquecer();
    this.livro.abrir(aba);
  }
  abrirFabrica(sim = !this.livro.aberto) {
    if (sim) this.abrirLivro();
    else this.livro.fechar();
  }
  // pela bancada, o livro abre em algo que se faz nela, e não na Cidade ou no Nível que se viu por último
  abrirBancada() {
    this.abrirLivro(abaDaBancada(this.livro.aba));
  }
  abrirNivel() {
    if (this.livro.aberto && this.livro.aba === ABA_NIVEL) this.livro.fechar();
    else this.abrirLivro(ABA_NIVEL);
  }
  // a aba da cidade, numa das folhas dela: 'hoje', 'gente' ou 'casas'
  abrirCidade(folha = 'hoje', mais) {
    Object.assign(this.livro.cidade, { folha, certeza: null, ...mais });
    this.abrirLivro(ABA_CIDADE);
  }
  abrirMapa() {
    const tinha = this.mapa.aberto;
    this.fecharTudo();
    foco.esquecer();
    if (!tinha) this.mapa.abrir();
  }
  abrirBolsa(k) {
    this.abrirLivro(this.livro.aba);
    const de = typeof k === 'number' ? 'bolsa' : 'veste';
    this.livro.sel = { de, id: k };
    foco.nome = `${de}:${k}`;
  }
  abrirJanela(p) {
    this.mapa.fechar();
    this.livro.fechar();
    this.conversa.fechar();
    this.quadro.fechar();
    foco.esquecer();
    this.janela.abrir(p);
  }
  fecharJanela() {
    this.janela.fechar();
    this.conversa.fechar();
    this.quadro.fechar();
  }
  abrirViajante(id) {
    this.fecharTudo();
    foco.esquecer();
    this.conversa.abrir(id);
  }
  // a roda de atitudes, com a pessoa `id`. `segurada`: aberta segurando o botão de usar. Devolve se abriu
  abrirAtitudes(id, segurada = false) {
    const o = this.vista?.viajantes.find((q) => q.id === id);
    if (!podeAtitude(o, this.eu.id)) return false;
    this.fecharTudo();
    this.roda.abrirAtitudes(gomosDe(o, this.eu, this.vista.tempo), { id, nome: pessoaDaCidade(this.vista, id)?.nome ?? o.nome ?? 'Atitudes' }, segurada);
    return true;
  }
  abrirBanca(id) {
    this.fecharTudo();
    foco.esquecer();
    this.conversa.abrirBanca(id);
  }
  abrirQuadro(id) {
    this.fecharTudo();
    foco.esquecer();
    this.quadro.abrir(id);
  }
  get temJanela() {
    return this.mapa.aberto || this.livro.aberto || !!this.janela.aberta || !!this.conversa.aberta || !!this.quadro.aberta || this.roda.aberta;
  }
  // o que para o mundo de quem joga sozinho: o livro, o mapa e o baú
  get lendo() {
    return this.mapa.aberto || this.livro.aberto || (!!this.janela.aberta && this.janela.guarda);
  }
  // ferido com o livro ou uma janela aberta: borda vermelha, aviso e de volta ao jogo
  ferido() {
    if (!this.mapa.aberto && !this.livro.aberto && !this.janela.aberta && !this.conversa.aberta && !this.quadro.aberta) return;
    const oque = this.mapa.aberto ? 'o mapa' : this.livro.aberto ? 'o livro' : 'a janela';
    this.fecharTudo();
    clarear();
    this.aviso(`Você foi ferido! Fechei ${oque}.`, 'forte');
  }
  fecharTudo() {
    const tinha = this.temJanela;
    this.mapa.fechar();
    this.livro.fechar();
    this.janela.fechar();
    this.conversa.fechar();
    this.quadro.fechar();
    this.roda.fechar(false);
    return tinha;
  }
  aplicarRoda(escolha) {
    if (escolha) this.aoRoda(escolha);
  }
  // o que o controle e as setas pedem dentro de uma janela
  acao(acao, k) {
    const { livro, janela, mapa } = this;
    if (mapa.aberto) {
      const vira = { abaAnterior: ABAS.length - 2, abaProxima: 0 }[acao]; // do mapa se volta às abas do livro
      if (vira !== undefined) this.abrirLivro(vira);
      else if (acao === 'confirmar') mapa.confirmar();
      else if (acao === 'voltar') mapa.fechar();
      else if (acao === 'rolar2') mapa.arrastar(...k);
      else if (acao === 'zoomMapa') mapa.zoom(k);
      else if (acao === 'tirarMarca') mapa.tirar();
      else if (acao === 'simbolo') mapa.guardarComo(Object.keys(SIMBOLOS)[k]);
      return;
    }
    if (acao === 'mover') foco.mover(k);
    else if (acao === 'confirmar') foco.confirmar();
    else if (acao === 'voltar') {
      if (this.roda.aberta) this.roda.fechar(false);
      else if (!(livro.aberto && livro.desistir()) && !janela.voltar()) this.fecharTudo();
    } else if (acao === 'usarSlot') {
      if (livro.aberto) livro.usar();
      else if (janela.aberta) janela.dividir(foco.el);
    } else if (acao === 'largarSlot') {
      if (livro.aberto) livro.largar();
      else if (janela.aberta) janela.guardarTudo();
    } else if ((acao === 'abaAnterior' || acao === 'abaProxima') && livro.aberto) {
      foco.esquecer();
      livro.trocarAba(acao === 'abaProxima' ? 1 : -1);
    } else if (acao === 'rolar2') {
      rolar(foco.raiz(), k[1], foco.el);
    }
  }

  // ---- a cada quadro
  atualizar(v, { cena, alvo, segurando, obra, dist, objetivos, travado, carga, magia = 'agulha', parado, reforma, andar = null, ordem = null }) {
    const { eu } = v;
    this.eu = eu;
    this.vista = v;
    // foi embora ou caiu: não há mais com quem
    if (this.roda.aberta && this.roda.com && !podeAtitude(v.viajantes.find((q) => q.id === this.roda.com.id), eu.id)) this.roda.fechar(false);
    const modo = this.controles.modo;
    const poe = (nome, valor, fn) => {
      if (this.visto[nome] !== valor) {
        this.visto[nome] = valor;
        fn(valor);
      }
    };
    this.hud.atualizar(v, objetivos, MAGIAS[magia]);
    this.hud.livre = !obra && !reforma && !this.temJanela && !eu.morto && !eu.dorme;
    this.hud.girar();
    if (!eu.morto) this.conto(this.diario.chegar(v.terreno, eu));
    this.mapa.explorado.marcar(eu.x, noTerreo(eu.z));
    this.mapa.explorado.anotar(v.terreno, this.mapa.aberto && !this.visto.mapa);
    this.visto.mapa = this.mapa.aberto;
    const { destino } = this.mapa.marcadores;
    if (destino && !this.mapa.aberto && this.mapa.marcadores.chegou(eu, ladoDeCa(v.terreno, eu, destino))) this.aviso('Você chegou ao destino.');
    if (this.mapa.aberto) this.mapa.desenhar(vistaNoTerreo(v));
    if (!this.minimapa.raiz.hidden && !this.livro.aberto && !this.mapa.aberto) this.minimapa.atualizar(vistaNoTerreo(v), cena.camera, cena.noite, cena.minimapaCada);
    const temLinha = (eu.linha ?? 0) >= MAGIAS[magia].custo;
    const { sel, ini, cabem } = this.barra;
    const bolsa = `${eu.v}|${[eu.mao, eu.esquerda].map((e) => e?.u && Math.ceil(e.u))}|${sel}|${ini}|${cabem}|${modo}|${magia}|${temLinha}`;
    if (!this.arrastando) poe('bolsa', bolsa, () => this.barra.desenhar(eu, magia)); // refazer no meio do arrasto perderia o dedo
    poe('magia', `${magia}|${temLinha}`, () => {
      this.btMagia.firstChild.src = imagem(MAGIAS[magia].icone).src;
      this.btMagia.classList.toggle('vazio', !temLinha);
      this.linha.marcar(MAGIAS[magia].custo / 100);
    });
    // no toque, o botão sem uso agora sai da frente: magia sem nenhuma Linha, roda sem ter o que trocar
    poe('linha', Math.round(eu.linha ?? 0), (n) => {
      this.linha.por(n / 100);
      this.btMagia.classList.toggle('sem-uso', n <= 0);
    });
    poe('trocas', `${eu.v}|${(eu.linha ?? 0) > 0}`, () => {
      const armas = [eu.mao, ...eu.bolsa].filter((e) => e && (ITENS[e.i].mao || ITENS[e.i].escudo)).length;
      this.btRoda.classList.toggle('sem-uso', armas < 2 && !((eu.linha ?? 0) > 0));
      const outra = segundaArma(eu) ?? (ITENS[eu.esquerda?.i]?.escudo ? eu.esquerda : null);
      this.outraMao.hidden = !outra;
      if (outra) this.outraMao.src = imagem(outra.i).src;
    });
    poe('folego', (eu.estamina ?? ESTAMINA.max) >= ESTAMINA.dash, (da) => this.btRolar.classList.toggle('vazio', !da));
    const { oficinas = [] } = eu;
    if (this.visto.oficinas && oficinas.length > this.visto.oficinas.length)
      this.aviso(`${nomeDe(oficinas.find((o) => !this.visto.oficinas.includes(o)))} feita: agora você constrói longe dela, só com o material.`, 'boa');
    this.visto.oficinas = oficinas;
    poe('novos', this.diario.novos > 0, (tem) => {
      this.btFabricar.classList.toggle('tem-novo', tem);
      this.btFabricar.ariaLabel = tem ? 'Livro, com bilhete novo' : 'Livro';
    });
    this.golpes.atualizar(v, eu, magia, modo, poe);
    this.barra.nivel.mostrar(eu, modo);
    if (this.livro.aberto) this.livro.desenhar(v);
    if (this.janela.aberta) this.janela.desenhar(v, dist);
    if (this.conversa.aberta) this.conversa.desenhar(v);
    if (this.quadro.aberta) this.quadro.desenhar(v);
    this.baloes.atualizar(v, cena, this.temJanela);
    this.barra.raiz.hidden = this.mapa.aberto || this.livro.aberto || !!this.janela.peca?.itens || this.roda.aberta || !!reforma;

    this.parado.hidden = !parado;
    this.obra.hidden = !obra && !reforma;
    this.botoes.hidden = !!obra || !!reforma;
    this.licoes.atualizar(v, eu, { magia, modo, livre: !obra && !reforma && !this.temJanela && !eu.morto && !eu.dorme });
    this.ordem.mostrar(this.temJanela ? null : ordem, modo);
    this.controles.escolhendo = !!ordem;
    this.controles.construindo = !!obra;
    this.controles.reformando = !!reforma;
    this.#reforma(reforma, obra, alvo, modo, poe, andar);
    if (obra && !obra.move) {
      this.obra.classList.toggle('ruim', !obra.cabe);
      poe('obra', `${obra.tira?.id}|${obra.cobre?.length}|${obra.tipo}|${modo}|${eu.v}|${obra.cabe}|${obra.porque}|${obra.falta?.texto}|${obra.emCima}|${!!reforma}|${andar === null}`, () => {
        const d = PECAS[obra.tipo];
        this.obraNome.replaceChildren(
          imagem(obra.tipo),
          el('b', {}, obra.tira ? 'Tirar o telhado' : obra.cobre ? `${d.nome} · ${obra.cobre.length} ${obra.cobre.length > 1 ? 'quadrados' : 'quadrado'}` : obra.emCima ? `${d.nome} · em cima da outra` : d.nome),
          ...Object.entries(obra.tira ? {} : (obra.custo ?? d.receita)).map(([i, n]) => el(`span${obra.falta?.quais.includes(i) ? '.sem' : ''}`, { title: nomeDe(i) }, imagem(i), `${n}`)),
          el('em', { hidden: obra.cabe }, obra.porque),
        );
        const par = (a, t) => el('span', {}, ...glifo(a, modo), t);
        this.obraDicas.replaceChildren(
          ...(modo === 'toque'
            ? [el('span', {}, d.teto ? 'Toque onde quer cobrir' : 'Toque onde quer construir')]
            : [par(modo === 'controle' ? 'usar' : 'por', obra.tira ? 'Tirar' : d.planta ? 'Plantar' : 'Construir'), !d.teto && par('girar', 'Virar'), reforma && par('outra', 'Peça'), reforma && par('abaObra', 'Aba'), reforma && andar !== null && par('trocarAndar', 'Andar'), par('voltar', 'Cancelar')].filter(Boolean)),
        );
      });
    } else if (obra) {
      this.obra.classList.toggle('ruim', !obra.cabe);
      this.visto.obra = null;
    } else this.visto.obra = null;
    this.#abrirCaminho(obra, cena);
    this.alvo.hidden = !alvo || !!obra || this.temJanela;
    if (!this.alvo.hidden) {
      poe('alvo', `${alvo.texto}|${modo}`, () => {
        this.alvoTexto.textContent = rotuloDoAlvo(alvo);
        this.alvoTecla.replaceChildren(...glifo('usar', modo));
      });
      this.alvoBarra.style.width = `${segurando * 100}%`;
      this.#porAlvo(cena, eu, alvo);
    }
    // ao lado de árvore ou pedra, o botão mostra a ferramenta que vai trabalhar
    poe('ferramenta', alvo?.com ?? 'mao', (i) => (this.btUsar.firstChild.src = imagem(i).src));
    poe('usar', alvo?.curto ?? '', (t) => {
      if (t) this.btUsar.lastChild.textContent = t; // sem alvo o nome fica até o botão sumir
      this.btUsar.classList.toggle('vazio', !t);
      this.btUsar.classList.toggle('sem-uso', !t);
    });
    this.mira.hidden = !travado;
    if (travado) {
      const p = cena.naTela(travado.x, travado.z, 0.8);
      if (!this.mira.src) this.mira.src = imagem('alvo').src;
      this.mira.style.translate = `${p.x}px ${p.y}px`;
    }
    this.carga.hidden = !carga;
    if (carga) {
      const p = cena.naTela(eu.x, eu.z, 2.1);
      this.carga.style.translate = `${p.x}px ${p.y}px`;
      this.carga.firstChild.style.width = `${carga * 100}%`;
      this.carga.classList.toggle('vale', carga >= PESADO.minimo);
      this.carga.classList.toggle('cheia', carga >= 1);
    }

    this.#setas(v, cena);
    this.#nomes(v, cena);
    this.#morte(v);
    this.veu.style.opacity = eu.dorme ? 0.6 : Math.max(0, (25 - eu.vida) / 60);
    this.veu.classList.toggle('sono', !!eu.dorme);
    document.body.classList.toggle('avesso', cena.noite > 0.5);
    document.body.classList.toggle('lendo', this.livro.aberto || this.mapa.aberto);
  }
  // o modo construção: o nome do que está na mira ou na mão, o que há para fazer e o que cada botão faz
  #reforma(r, obra, alvo, modo, poe, andar) {
    this.obra.classList.toggle('reforma', !!r);
    document.body.classList.toggle('reformando', !!r);
    this.btReforma.classList.toggle('on', !!r);
    this.btLixo.hidden = !r || (!alvo && !obra?.move);
    this.btCerto.hidden = !!r && !obra;
    if (!r) {
      this.visto.reforma = null;
      return;
    }
    // em que andar se constrói; na caverna não há outro
    this.btAndar.hidden = andar === null;
    poe('andar', andar, (n) => {
      this.btAndar.textContent = nomeDoAndar(n);
      this.btAndar.ariaLabel = `${nomeDoAndar(n)}: trocar de andar`;
      this.btAndar.classList.toggle('alto', !!n);
    });
    const nova = obra && !obra.move ? obra.tipo : null;
    this.faixa.atualizar(r, nova, modo);
    if (nova) {
      this.visto.reforma = null;
      return;
    }
    const tipo = obra?.tipo ?? alvo?.p?.tipo;
    poe('reforma', `${tipo}|${!!obra}|${obra?.cabe}|${obra?.porque}|${modo}|${andar === null}`, () => {
      const sobe = andar === null ? [] : [['trocarAndar', 'Andar']];
      this.obraNome.replaceChildren(
        ...(tipo ? [imagem(tipo), el('b', {}, nomeDe(tipo))] : [imagem('martelo'), el('b', {}, 'Modo construção')]),
        el('em', { hidden: !obra || obra.cabe }, obra?.porque ?? ''),
      );
      const par = (a, t) => el('span', {}, ...glifo(a, modo), t);
      const usa = modo === 'controle' ? 'usar' : 'por';
      this.obraDicas.replaceChildren(
        ...(modo === 'toque'
          ? [el('span', {}, obra ? 'Arraste e confirme' : 'Escolha uma peça ou arraste uma construção')]
          : obra
            ? [par(usa, 'Pôr aqui'), par('girar', 'Virar'), par('desmontar', 'Desmontar'), ...sobe.map((s) => par(...s)), par('voltar', 'Devolver')]
            : [par(usa, modo === 'controle' ? 'Pegar' : 'Pegar e arrastar'), par('girar', 'Virar'), par('desmontar', 'Desmontar'), par('outra', 'Nova'), par('abaObra', 'Aba'), ...sobe.map((s) => par(...s)), par('voltar', 'Sair')]),
      );
    });
  }
  // Construindo, a barra e as listas ficam apagadas e deixam o ponteiro passar; o nome e as dicas da obra também se apagam
  // quando a prévia está atrás deles.
  #abrirCaminho(obra, cena) {
    document.body.classList.toggle('construindo', !!obra);
    if (!obra) return;
    const d = medidas(obra);
    const cantos = [[0, 0], [1, 0], [0, 1], [1, 1]].flatMap(([i, j]) => {
      const [x, z] = [obra.x + i * d.w, obra.z + j * d.h];
      return [cena.naTela(x, z), cena.naTela(x, z, 1)];
    });
    const xs = cantos.map((p) => p.x);
    const ys = cantos.map((p) => p.y);
    for (const e of [this.obraNome, this.obraDicas]) {
      const r = e.getBoundingClientRect();
      const atras = r.left < Math.max(...xs) && r.right > Math.min(...xs) && r.top < Math.max(...ys) && r.bottom > Math.min(...ys);
      e.classList.toggle('atras', atras);
    }
  }
  // o rótulo fica junto da coisa, sem tapar o boneco
  #porAlvo(cena, eu, alvo) {
    const pe = cena.naTela(eu.x, eu.z);
    const topo = cena.naTela(eu.x, eu.z, 2.1).y;
    const meia = (pe.y - topo) * 0.36;
    const p = porDica({
      em: cena.naTela(alvo.x, alvo.z, alvo.alto ?? 0.9),
      pe: cena.naTela(alvo.x, alvo.z),
      largura: this.alvo.offsetWidth,
      altura: this.alvo.offsetHeight,
      boneco: { esq: pe.x - meia, dir: pe.x + meia, topo, base: pe.y },
      tela: { largura: innerWidth, altura: innerHeight },
    });
    this.alvo.style.translate = `${p.x}px ${p.y}px`;
  }
  // setas para o destino, a trouxa e a cama, quando estão longe
  #setas(v, cena) {
    const { eu } = v;
    const { destino } = this.mapa.marcadores;
    const pontos = [
      destino && { ...ladoDeCa(v.terreno, eu, { x: destino.x, z: destino.z }), ic: 'destino', src: imagemDoDestino, nome: destino.nome ?? 'destino' },
      ...eu.trouxas.map((t) => ({ ...t, ...ladoDeCa(v.terreno, eu, t), ic: 'trouxa', nome: 'suas coisas' })),
      eu.cama && { ...eu.cama, ...ladoDeCa(v.terreno, eu, eu.cama), ic: 'barraca', nome: 'sua cama' },
      // de onde vem o ataque à cidade
      ...(v.cidade?.ataque?.para && v.cidade.ataque.fase !== 'foge' ? [{ x: v.cidade.ataque.para[0], z: v.cidade.ataque.para[1], ...ladoDeCa(v.terreno, eu, { x: v.cidade.ataque.para[0], z: v.cidade.ataque.para[1] }), ic: 'espadaPedra', nome: 'o bando' }] : []),
      // para onde as missões mandam
      ...lugaresDasMissoes(v).map((o) => ({ ...o, ...ladoDeCa(v.terreno, eu, o) })),
    ].filter(Boolean);
    while (this.setas.children.length < pontos.length) this.setas.append(el('.seta', {}, el('i'), el('img', { alt: '' }), el('span')));
    let tapados = null;
    const raio = pontos.length ? 4.6 * parseFloat(getComputedStyle(document.documentElement).fontSize) : 0;
    [...this.setas.children].forEach((s, k) => {
      const t = pontos[k];
      const d = t ? Math.hypot(t.x - eu.x, t.z - eu.z) : 0;
      // com a coisa à vista não há o que apontar
      s.hidden = !t || d < 3 || this.temJanela || !!eu.morto || aVista(cena, t);
      if (s.hidden) return;
      const a = Math.atan2(t.z - eu.z, t.x - eu.x) + (cena.angulo ?? 0); // ângulo na tela
      tapados ??= this.#tapados();
      const p = posicaoSeta({ a, tela: { largura: innerWidth, altura: innerHeight }, raio, tapados });
      tapados.push(caixaDe(p, raio * 0.8)); // duas setas para o mesmo lado não se cobrem
      s.style.translate = `${p.x}px ${p.y}px`;
      s.firstChild.style.rotate = `${a}rad`;
      if (s.children[1].dataset.ic !== t.ic) {
        s.children[1].dataset.ic = t.ic;
        s.children[1].src = t.src?.() ?? imagem(t.ic).src;
      }
      s.lastChild.textContent = `${Math.round(d)} m`;
      s.title = t.nome;
    });
  }
  // o que a pessoa escolheu nos Ajustes; o resto do painel abre espaço pelo `data-mapa` (estilo/painel.css)
  arrumarMapa(mostra, lugar = 'baixo-esq', tamanho = 1, norteFixo = false) {
    this.minimapa.norteFixo = norteFixo;
    this.minimapa.raiz.hidden = !mostra;
    this.raiz.dataset.mapa = mostra ? lugar : '';
    this.raiz.style.setProperty('--zoom-mapa', tamanho);
  }
  // o que já está em cima do jogo e não pode cobrir uma seta
  #tapados() {
    const sobre = '.quem-sou, .corpo-barra > *, .cinto .nivel, .minimapa, .barrinha.linha span, .relogio, .relogio small, .topo, .objetivos li, .avisos p, .pegos p, .cinto, .cinto .sobra small, .botoes .acao, '
      + '.obra > *, .obra .cabeca > *, .alvo, .dica';
    return [...this.raiz.querySelectorAll(sobre)].map((e) => e.getBoundingClientRect()).filter((r) => r.width && r.height);
  }
  #nomes(v, cena) {
    // dos outros da sala só chega a faixa da fama, e só quando há o que dizer
    const outros = v.jogadores.filter((j) => j.id !== v.eu.id && j.on && !j.morto).map((j) => {
      const faixa = j.faixa ?? faixaDe(j).id;
      return faixa === 'desconhecido' ? j : { ...j, nome: `${j.nome} · ${nomeDaFaixa(faixa)}` };
    });
    // os meus aliados, pelo nome, e os meus amigos levam nome e vida, como quem está na sala: sem isso, o bandido amigo parece um bandido qualquer
    for (const a of v.viajantes) if (amigoDe(a, v.eu.id) && !a.mora) outros.push({ ...a, ...(a.dono === v.eu.id && a.nome && { funcao: 'Aliado' }), nome: a.dono === v.eu.id ? a.nome : a.briga === v.eu.id ? 'Furioso' : 'Amigo' });
    // quem mora na cidade, ou pede para morar, tem nome, com a função na frente
    for (const a of v.viajantes) {
      const g = a.mora && (a.dono === v.eu.id || a.caido || Math.hypot(a.x - v.eu.x, a.z - v.eu.z) < 10) && pessoaDaCidade(v, a.id);
      if (g) outros.push({ ...a, ...rotuloDoMorador(g, a, v.cidade, v.tempo) });
    }
    // quem manda no ataque à cidade: derrubá-lo acaba com ele
    for (const a of v.viajantes) if (a.chefe) outros.push({ ...a, nome: 'Chefe' });
    // quem uma missão pôs no mundo
    for (const a of v.viajantes) if (a.missao) outros.push({ ...a, nome: a.nome });
    // o guarda da vila se reconhece de perto
    for (const a of v.viajantes) if (a.papel === 'guarda' && Math.hypot(a.x - v.eu.x, a.z - v.eu.z) < 10) outros.push({ ...a, nome: 'Guarda' });
    // e quem presta serviço na cidade, pelo ofício
    for (const a of v.viajantes) if (a.oficio && Math.hypot(a.x - v.eu.x, a.z - v.eu.z) < 11) outros.push({ ...a, nome: OFICIOS[a.oficio].nome });
    // o golem machucado mostra quanto falta para cair
    for (const g of v.golens) if (g.vida < 100 && Math.hypot(g.x - v.eu.x, g.z - v.eu.z) < 16) outros.push({ ...g, nome: 'Golem', alto: 2.75 });
    // quem viu o que eu fiz e corre para contar: o aviso toma o lugar do nome
    for (const a of v.viajantes) {
      if (a.avisa?.j !== v.eu.id) continue;
      const k = outros.findIndex((o) => o.id === a.id);
      const nome = `Vai contar! ${Math.max(0, Math.ceil(a.avisa.ate - v.tempo))} s`;
      outros.splice(k < 0 ? outros.length : k, k < 0 ? 0 : 1, { ...a, nome, viu: true });
    }
    while (this.nomes.children.length < outros.length) this.nomes.append(el('span', {}, el('b', {}, el('em', {}, icone('camera'), el('u')), el('u')), el('i', {}, el('u'))));
    const rotulos = [];
    [...this.nomes.children].forEach((n, k) => {
      const j = outros[k];
      n.hidden = !j || this.temJanela;
      if (n.hidden) return;
      const c = cena.corpos.get(j.id) ?? j;
      const p = cena.naTela(c.x, c.z, j.alto ?? 2.05);
      n.style.translate = `${p.x}px ${p.y}px`;
      n.classList.toggle('viu', !!j.viu);
      n.lastChild.hidden = !!j.viu || (!!j.vila || !!j.mora) && j.vida >= 100; // gente da vila inteira só mostra o nome
      n.lastChild.firstChild.style.width = `${(j.vida / (j.vidaMax ?? GENTE.vida)) * 100}%`;
      rotulos.push(this.#medirNome(n, j, p, Math.hypot(c.x - v.eu.x, c.z - v.eu.z)));
    });
    const inteiros = cabemInteiros(rotulos);
    for (const r of rotulos) r.n.classList.toggle('curto', !inteiros.has(r));
  }
  // escreve o nome e diz quanto ele ocupa com e sem a função. Medir refaz a conta da página: só quando muda o que está escrito ou a tela
  #medirNome(n, j, p, d) {
    const [b] = n.children;
    const [funcao, nome] = b.children;
    const chave = `${j.funcao ?? ''}|${j.auto ?? ''}|${j.nome}|${n.lastChild.hidden}|${innerWidth}|${innerHeight}|${document.documentElement.style.getPropertyValue('--tamanho')}`;
    const era = n.medida?.id === j.id && !n.classList.contains('curto');
    if (n.medida?.chave !== chave) {
      funcao.hidden = !j.funcao;
      funcao.firstChild.style.display = j.auto ? '' : 'none';
      funcao.lastChild.textContent = j.funcao ? `${j.funcao} ` : '';
      nome.textContent = j.nome;
      n.classList.remove('curto');
      n.medida = { chave, inteiro: b.offsetWidth, curto: nome.offsetWidth, h: n.offsetHeight };
    }
    n.medida.id = j.id;
    return { ...n.medida, n, x: p.x, y: p.y, d, era };
  }
  #morte(v) {
    const { eu } = v;
    this.morte.hidden = !eu.morto;
    if (!eu.morto) return;
    const t = eu.trouxas.at(-1);
    const dia = this.hud.sol.dia.textContent;
    this.morteCausa.textContent = `${this.causa ?? 'A noite levou você'} · dia ${dia}`;
    this.morteTexto.textContent = t
      ? `Suas coisas ficaram numa trouxa em ${Math.round(t.x)}, ${Math.round(t.z)}. O mapa mostra onde.`
      : 'Você não carregava nada.';
    const { fio, sumiu } = this.caiu ?? {};
    this.morteFio.hidden = !fio && !sumiu;
    this.morteFio.textContent = [fio && `${fio} m de fio estão na trouxa: se você morrer de novo antes de buscar, eles se perdem.`, sumiu && `Os ${sumiu} m da trouxa de antes se perderam.`, 'Seu nível continua.'].filter(Boolean).join(' ');
    this.morteConta.textContent = `Voltando em ${Math.ceil(eu.morto)}…`;
  }
}
