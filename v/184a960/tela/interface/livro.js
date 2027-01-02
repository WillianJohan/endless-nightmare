// O livro costurado: abas na beirada (categorias de fabricar e o mapa), a receita na página esquerda e a bolsa na direita.
import { corDe, el, espaco, imagem, icone, nomeDe, ESTILOS_NOMES } from './base.js';
import { glifo } from '../entrada/glifos.js';
import { retratoBoneco } from './arte/boneco.js';
import { ITENS, PECAS } from '../../nucleo/dados/itens.js';
import { fraseDaArma } from '../../nucleo/dados/habilidades.js';
import { contar, temTudo, espacosCom, usosMax } from '../../nucleo/bolsa.js';
import { cabeNo, duasMaos, inverterMaos, lugarDe, maosDe } from '../../nucleo/maos.js';
import { ARMADURA, CAMPOS, DIA, LUGARES } from '../../nucleo/dados/regras.js';
import { bausPerto, obraLivre, oficinaDe, oficinasPerto, tudoDe } from '../../nucleo/comandos.js';
import { aceitaPonta, encantoDe } from '../../nucleo/encantos.js';
import { escolhendo, gasta, nivelDe, usaSegundo } from '../../nucleo/armas.js';
import { escolhaDoEspecial, linhasDaArma } from './nivelDaArma.js';
import { PONTA } from '../../nucleo/dados/diamante.js';
import { Sustento } from './sustento.js';
import { agrupar, estiloNoLivro, tudoDaAba } from './receitas.js';
import { BILHETES, QUEM } from '../../nucleo/dados/historia.js';
import { fraseDe, nomeDoLugar } from './diario.js';
import { paginasDeNivel } from './nivel.js';
import { estadoDaCidade, paginasDaCidade } from './cidade.js';
import { nomeCom, ritmoDe, sobraAoFabricar, verboDe } from './textos.js';

const ritmo = (s) => `${s < 0.35 ? 'rápido' : s < 0.55 ? 'médio' : 'lento'} (${String(s).replace('.', ',')} s)`;

export const ABAS = [
  ['Ferramentas', 'machado', tudoDaAba('Ferramentas')],
  ['Armas', 'espadaPedra', tudoDaAba('Armas')],
  ['Luz', 'fogueira', tudoDaAba('Luz')],
  ['Construção', 'telhadoMadeira', tudoDaAba('Construção')],
  ['Base', 'bau', tudoDaAba('Base')],
  ['Oficina', 'bancada', tudoDaAba('Oficina')],
  ['Comida', 'carneAssada', tudoDaAba('Comida')],
  ['Cura e roupa', 'curativo', tudoDaAba('Cura e roupa')],
  ['Cidade', 'carretelMestre', []], // a cidade de quem joga (./cidade.js)
  ['Nível', 'nivel', []], // também não fabrica: é onde o nível vira evolução (./nivel.js)
  ['História', 'bilhete', []], // não fabrica nada: mostra os bilhetes e os lugares do diário
  ['Mapa', 'mapa', null],
];
const OFICINAS = ['bancada', 'fornalha', 'bigorna', 'caldeirao', 'varal'];
const UMA = {
  bancada: 'uma bancada',
  fornalha: 'uma fornalha',
  bigorna: 'uma bigorna',
  caldeirao: 'um caldeirão',
  varal: 'um varal de carne',
};
const SO_ARTESAO = 'Só um artesão faz.';
const receitasDe = (d) => (d.receita ? [d.receita, ...(d.outras ?? [])] : []);
const duracao = (s) => (s >= 60 ? `${Math.round(s / 60)} min` : `${s} s`);
const emDias = (s) => (s > DIA.total ? `a cada ${Math.round(s / DIA.total)} dias` : 'por dia');
const protege = (d) => ARMADURA.map((l) => d[l]).find(Boolean);
// as peças somadas: cada uma corta do que as outras deixam passar
const defesaDe = (eu) => Math.round(100 * (1 - ARMADURA.reduce((p, l) => p * (1 - (ITENS[eu[l]?.i]?.[l] ?? 0)), 1)));
// os lugares em volta do boneco: campo, nome e a marca d'água do lugar vazio
const EM_VOLTA = [
  ['mao', 'Direita', 'espadaPedra'],
  ['esquerda', 'Esquerda', 'escudoMadeira'],
  ['machado', 'Machado', 'machado'],
  ['picareta', 'Picareta', 'picareta'],
  ['cabeca', 'Cabeça', 'gorro'],
  ['corpo', 'Corpo', 'colete'],
  ['pes', 'Pés', 'botas'],
  ['capa', 'Capa', 'capaViagem'],
  ['mochila', 'Costas', 'mochila'],
];
// o nome por extenso de cada campo, e o que ele aceita, para quem toca num vazio
const CAMPO = {
  mao: ['Mão direita', 'A arma com que você luta.'],
  esquerda: ['Mão esquerda', 'Tocha, lampião, escudo ou outra arma de uma mão.'],
  machado: ['Machado', 'Corta árvore daqui, sem você largar a arma.'],
  picareta: ['Picareta', 'Quebra pedra daqui, sem você largar a arma.'],
};
const efeito = (d, id) =>
  [
    d.mao?.estilo && ['Estilo', ESTILOS_NOMES[d.mao.estilo]],
    d.mao?.dano && ['Dano', d.mao.dano],
    (d.mao?.estilo || d.esquerda) && ['Mãos', maosDe(id) === 2 ? 'duas' : 'uma'],
    d.escudo && ['Segura', `${Math.round(d.escudo.segura * 100)}% da frente`],
    d.forca && ['Dano', `+${Math.round((d.forca.dano - 1) * 100)}%`],
    d.forca && ['Dura', duracao(d.forca.dura)],
    ritmoDe(d.mao) && ['Ritmo', ritmo(ritmoDe(d.mao))],
    d.contraAvesso && ['Contra o avesso', `×${String(d.contraAvesso).replace('.', ',')}`],
    d.golpes && [d.mina ? 'Pedra quebra em' : 'Árvore cai em', `${d.golpes} batidas`],
    protege(d) && ['Protege', `${Math.round(protege(d) * 100)}%`],
    d.noite && ['Dos mutantes', `${Math.round(d.noite * 100)}%`],
    d.esquiva && ['Esquiva', `volta ${Math.round((1 - d.esquiva) * 100)}% antes`],
    d.nada && ['Nado', `+${Math.round((d.nada - 1) * 100)}%`],
    d.anda && ['Passo', `+${Math.round((d.anda - 1) * 100)}%`],
    d.folego && ['Corrida cansa', `${Math.round((1 - d.folego) * 100)}% menos`],
    d.gastaFome && ['Fome', `${Math.round((1 - d.gastaFome) * 100)}% mais devagar`],
    d.linha && ['Linha', `+${Math.round((d.linha - 1) * 100)}%`],
    d.poupa && ['Ferramenta gasta', `${Math.round((1 - d.poupa) * 100)}% menos`],
    d.discreto && ['Bicho nota', `${Math.round((1 - d.discreto) * 100)}% mais de perto`],
    d.quente && ['Nevasca', 'aquece'],
    d.seca && ['Chuva', 'não apaga a tocha'],
    d.mochila && ['Bolsa', `${espacosCom({ i: id })} espaços`],
    d.usos && !d.w && ['Uso', d.usos],
    d.dura && ['Dura', duracao(d.dura)],
    d.come?.fome && ['Fome', `+${d.come.fome}`],
    d.come?.vida && ['Vida', d.come.vida > 0 ? `+${d.come.vida}` : d.come.vida],
    d.queima && ['Queima', `${d.queima} s`],
    d.luz && ['Luz', d.luz.raio ?? d.luz],
    d.fere && ['Fere', `${d.fere}, ${d.usos} vezes`],
    d.porta && ['Porta', 'abre e fecha'],
    d.colhe && [
      'Colhe',
      `${Object.entries(d.colhe.da).map(([i, n]) => `${n} ${nomeCom(i, n).toLowerCase()}`).join(' e ')} ${emDias(d.colhe.cada)}`,
    ],
    d.costura && ['Repete', `a cada ${d.costura} s`],
    d.torre && ['Dano', `${d.torre.dano}, até ${d.torre.alcance} blocos`],
    d.evolui && ['Evolui para', PECAS[d.evolui].nome.toLowerCase()],
    d.camas && ['Camas', d.camas],
    d.guarda && ['Guarda', d.guarda],
    d.vida && !d.come && !d.piso && !d.teto && ['Resiste', d.vida],
  ].filter(Boolean);
const texto = (d) =>
  d.diz ??
  (d.assa ? 'Assar no fogo deixa melhor.' : d.come ? 'Mata a fome.' : d.mao ? (d.mao.estilo ? '' : 'Serve de arma.') : d.pilha ? 'Serve de material.' : '');
export const ABA_CIDADE = ABAS.findIndex(([n]) => n === 'Cidade');
// a aba em que o livro abre na bancada: a última vista, se ela tem o que fazer ali; senão, a primeira
export const abaDaBancada = (aba) => (ABAS[aba][2]?.some((i) => oficinaDe(PECAS[i] ?? ITENS[i]) === 'bancada') ? aba : 0);
export const ABA_NIVEL = ABAS.findIndex(([n]) => n === 'Nível');
export const usavel = (d) => !!(d.come || d.forca || d.racao || LUGARES.some((l) => d[l]));

export class Livro {
  constructor(painel) {
    this.p = painel;
    this.aba = 0;
    this.sel = null; // o que a ficha mostra: { de: 'rec' | 'bolsa' | 'veste', id }
    this.detalhes = false; // no celular a ficha da receita é curta; isto a abre inteira
    this.pego = null; // espaço da bolsa que o controle está levando
    this.abas = el('nav.abas', { ariaLabel: 'Abas' });
    this.esq = el('section.pag.esq');
    this.dir = el('section.pag.dir');
    this.sustento = new Sustento();
    this.cidade = estadoDaCidade();
    this.dicas = el('.rodape');
    this.raiz = el(
      '.camada.veulivro',
      { hidden: true, 'data-camada': '', 'data-teste': 'livro' },
      el('.livro', {}, this.abas, this.esq, this.dir, this.sustento.raiz),
      this.dicas,
    );
    this.visto = null;
  }
  get aberto() {
    return !this.raiz.hidden;
  }
  abrir(aba = this.aba) {
    // o mapa tem a tela só dele
    if (ABAS[aba][2] === null) {
      this.p.abrirMapa();
      return;
    }
    // sem a página velha, o foco espera a nova em vez de cair num botão que vai sumir
    for (const e of [this.abas, this.esq, this.dir]) e.replaceChildren();
    this.aba = aba;
    this.raiz.hidden = false;
    this.estilo = null;
    this.sel = null;
    this.pego = null;
    this.visto = null;
  }
  fechar() {
    this.raiz.hidden = true;
    this.pego = null;
    this.sustento.limpar();
  }
  trocarAba(passo) {
    this.abrir((this.aba + passo + ABAS.length) % ABAS.length);
  }
  // o foco andou: a ficha acompanha
  focou(e) {
    const [de, id] = (e.dataset.foco ?? '').split(':');
    if (!['rec', 'bolsa', 'veste'].includes(de)) return;
    this.#escolher(de, de === 'bolsa' ? Number(id) : id);
  }
  #escolher(de, id) {
    if (this.sel?.de === de && this.sel.id === id) return;
    this.sel = { de, id };
    this.#marcar();
    this.#ficha();
  }
  #marcar() {
    for (const e of this.raiz.querySelectorAll('.s.on, .s.levando')) e.classList.remove('on', 'levando');
    if (this.sel) this.raiz.querySelector(`[data-foco="${this.sel.de}:${this.sel.id}"]`)?.classList.add('on');
    if (this.pego !== null) this.raiz.querySelector(`[data-foco="bolsa:${this.pego}"]`)?.classList.add('levando');
  }
  #coisa() {
    const { de, id } = this.sel ?? {};
    return de === 'bolsa' ? this.p.eu.bolsa[id] : de === 'veste' ? this.p.eu[id] : null;
  }
  // tocar num lugar do boneco escolhe; com o controle levando um item, põe ele ali
  #lugar(m, deTecla) {
    if (!deTecla || this.pego === null || this.p.controles.modo !== 'controle') return this.#escolher('veste', m);
    this.p.porNoLugar(this.pego, m);
    this.pego = null;
    this.sel = { de: 'veste', id: m };
    this.#marcar();
    this.#ficha();
    this.#dicas();
  }
  // confirmar num bolso: o controle pega e solta; o mouse só escolhe (arrastar troca de lugar)
  bolso(k, deTecla) {
    if (deTecla && this.p.controles.modo === 'controle') {
      if (this.pego === null) {
        if (this.p.eu.bolsa[k]) this.pego = k;
      } else {
        if (this.pego !== k) this.p.mandar({ t: 'trocar', a: this.pego, b: k });
        this.pego = null;
      }
      this.sel = { de: 'bolsa', id: k };
      this.#marcar();
      this.#ficha();
      this.#dicas();
    } else this.#escolher('bolsa', k);
  }
  desistir() {
    if (this.pego === null) return false;
    this.pego = null;
    this.#marcar();
    this.#dicas();
    return true;
  }
  usar() {
    const { de, id } = this.sel ?? {};
    if (de === 'bolsa') this.p.usarEspaco(id);
    else if (de === 'veste' && this.p.eu[id]) this.p.mandar({ t: 'tirar', m: id });
    else if (de === 'rec') this.fazer(id);
  }
  largar() {
    if (this.sel?.de === 'bolsa' && this.p.eu.bolsa[this.sel.id]) this.p.mandar({ t: 'largar', k: this.sel.id });
  }
  fazer(i) {
    const d = PECAS[i] ?? ITENS[i];
    const nega = (t) => {
      this.p.som('nega');
      this.p.aviso(t);
    };
    if (!d.receita) return nega(`${d.nome} não se fabrica: ache ou asse.`);
    const falta = d.artesao ? SO_ARTESAO : this.#semOficina(d);
    if (falta) return nega(falta);
    if (!receitasDe(d).some((r) => temTudo(tudoDe(this.p.eu, this.baus), r))) return nega(`Falta material para ${d.nome.toLowerCase()}.`);
    if (PECAS[i]) {
      this.fechar();
      this.p.construirDoLivro(i);
    } else {
      const sobra = sobraAoFabricar(this.p.eu, i, this.baus);
      this.p.mandar({ t: 'fabricar', i });
      if (sobra) {
        this.p.aviso(`Bolsa cheia: ${nomeCom(i, sobra.n).toLowerCase()} no chão, aos seus pés.`);
        // o mundo ainda vai contar a mesma coisa (eventos.js): uma vez basta
        this.p.hud.dispensar(`Bolsa cheia: ${d.nome} ficou no chão, no seu pé.`);
      }
    }
  }

  #verEstilo(estilo, primeira) {
    this.estilo = estilo;
    this.sel = { de: 'rec', id: primeira };
    this.visto = null; // redesenha no próximo quadro
  }
  // construção que pede uma oficina que a pessoa já fez um dia: vale em qualquer lugar
  #jaFez(d) {
    return Object.values(PECAS).includes(d) && obraLivre(this.p.eu, d);
  }
  // o que falta na oficina, ou null se dá para fazer aqui
  #semOficina(d) {
    const q = oficinaDe(d);
    if (!q || this.perto[q] === 'perto' || this.#jaFez(d)) return null;
    return this.perto[q] === 'apagada'
      ? `A ${PECAS[q].nome.toLowerCase()} está apagada: ponha lenha.`
      : `Chegue perto de ${UMA[q]}.`;
  }

  desenhar(v) {
    const eu = v.eu;
    this.sustento.mostrar(eu, this.sel?.de === 'bolsa' ? ITENS[eu.bolsa[this.sel.id]?.i]?.come : null);
    this.perto = oficinasPerto(v.terreno, eu, OFICINAS, v.tempo);
    this.baus = bausPerto(v.terreno, eu);
    const cofres = this.baus.map((p) => `${p.id}:${v.terreno.versoes.get(p.id.split('|')[0])}`).join();
    const modo = this.p.controles.modo;
    const { diario } = this.p;
    let chave = `${diario.versao}|${cofres}|${this.aba}|${JSON.stringify(this.perto)}|${eu.v}|${eu.skin}|${modo}|${[eu.mao, eu.esquerda].map((e) => e?.u && Math.ceil(e.u))}`;
    const [nome, , lista] = ABAS[this.aba];
    if (nome === 'Nível') chave += `|${eu.nivel}|${eu.pontos}`;
    if (nome === 'Cidade') chave = `${this.aba}|${eu.v}|${modo}|${diario.versao}|${JSON.stringify(this.cidade)}|${JSON.stringify(v.cidade ?? null)}`;
    if (this.visto === chave) return;
    if (this.p.arrastando) return;
    if (nome === 'Cidade' && this.visto && document.activeElement?.matches('.livro input')) return; // o que se escreve não some
    this.visto = chave;
    if (nome === 'História') diario.ler();
    this.abas.replaceChildren(
      ...ABAS.map(([n, ic], k) =>
        el(
          `button.aba${n === 'História' && diario.novos ? '.tem-novo' : ''}`,
          {
            ariaLabel: n,
            title: n,
            ariaPressed: String(k === this.aba),
            'data-foco': `aba:${k}`,
            onclick: () => this.abrir(k),
          },
          imagem(ic),
        ),
      ),
    );
    this.#dicas();
    this.sustento.raiz.hidden = ['História', 'Nível', 'Cidade'].includes(nome); // ali não se come nada
    if (nome === 'Nível') {
      this.olho?.disconnect();
      this.ficha = null;
      const { esq, dir } = paginasDeNivel(this.p, eu, this.#fecha());
      this.esq.replaceChildren(...esq);
      this.dir.replaceChildren(...dir);
      return;
    }
    if (nome === 'Cidade') {
      this.#cidade(v);
      return;
    }
    if (nome === 'História') {
      this.#historia(diario);
      return;
    }
    const todos = agrupar(nome, lista);
    // são armas demais para uma lista só: aparece um estilo por vez, a começar pelo da arma na mão
    const porEstilo = nome === 'Armas';
    if (porEstilo) this.estilo ??= estiloNoLivro(eu.mao?.i);
    const grupos = porEstilo ? todos.filter(([t]) => t === this.estilo) : todos;
    const primeiro = grupos[0][1][0];
    if (!this.sel) this.sel = { de: 'rec', id: primeiro };
    // redesenhar não pode levar a lista de volta para o começo
    const rolado = this.rolado === nome ? this.esq.querySelector('.receitas')?.scrollTop : 0;
    const corrido = this.esq.querySelector('.atalhos')?.scrollLeft ?? 0;
    this.rolado = nome;
    const receita = (i) => {
      const d = PECAS[i] ?? ITENS[i];
      const pode = !d.artesao && !this.#semOficina(d) && receitasDe(d).some((r) => temTudo(tudoDe(eu, this.baus), r));
      return el(
        `button.s.receita${pode ? '.pode' : d.receita ? '.nao' : '.pode'}`,
        {
          'data-teste': 'receita',
          'data-foco': `rec:${i}`,
          ariaLabel: d.nome,
          title: d.nome,
          'data-foco-inicial': i === primeiro,
          onclick: (e) => {
            // confirmar de novo no que já está escolhido costura
            if (e.detail === 0 && this.sel?.de === 'rec' && this.sel.id === i) this.fazer(i);
            else this.#escolher('rec', i);
          },
        },
        imagem(i),
        el('span.oculto', {}, d.nome),
      );
    };
    const receitas = el(
      '.receitas',
      {},
      grupos.map(([titulo, ids]) => el('.grupo', {}, el('h3', {}, titulo), el('.itens', {}, ids.map(receita)))),
    );
    const atalhos = porEstilo && el(
      '.atalhos',
      { role: 'group', ariaLabel: 'Tipo de arma' },
      todos.map(([t, ids]) =>
        el('button.atalho', { title: t, ariaLabel: t, ariaPressed: String(t === this.estilo), 'data-teste': 'atalho', 'data-foco': `estilo:${t}`, onclick: () => this.#verEstilo(t, ids[0]) }, imagem(ids[Math.min(2, ids.length - 1)])),
      ),
    );
    this.esq.replaceChildren(el('h1', {}, nome, this.baus.length > 0 && el('small.debaus', { 'data-teste': 'de-baus' }, `com ${this.baus.length > 1 ? `${this.baus.length} baús` : 'o baú'} em volta`)), atalhos || '', this.#comAviso(receitas), (this.ficha = el('.ficha')));
    receitas.scrollTop = rolado;
    // no celular a faixa de armas corre de lado: fica onde estava, com o escolhido à vista
    if (atalhos) {
      atalhos.scrollLeft = corrido;
      const e = atalhos.querySelector('[aria-pressed=true]');
      if (e) atalhos.scrollLeft = Math.max(Math.min(corrido, e.offsetLeft - atalhos.offsetLeft), e.offsetLeft - atalhos.offsetLeft + e.offsetWidth - atalhos.clientWidth);
    }
    this.dir.replaceChildren(
      el('h1', {}, 'Bolsa'),
      this.#fecha(),
      el(
        '.equipado',
        {},
        el('.retrato', {}, el('img', { src: retratoBoneco(eu.skin, 256, false, false, Object.fromEntries(LUGARES.filter((l) => l !== 'machado' && l !== 'picareta').map((l) => [l, eu[l]?.i]))), alt: '' })),
        ...EM_VOLTA.map(([m, rotulo, marca]) => {
          // arma de duas mãos aparece apagada também na esquerda
          const ocupada = m === 'esquerda' && !eu.esquerda && duasMaos(eu.mao);
          return el(
            `.lugar.${m}`,
            {},
            espaco(eu[m], {
              marca: ocupada ? eu.mao.i : marca,
              vazio: `${CAMPO[m]?.[0] ?? rotulo}${ocupada ? ', ocupada pela arma de duas mãos' : ''}`,
              classe: ocupada ? '.ocupada' : '',
              props: { 'data-foco': `veste:${m}`, 'data-teste': `veste-${m}`, 'data-lugar': m, ...this.p.arrasto(m, (tecla) => this.#lugar(m, tecla)) },
            }),
            el('small', {}, rotulo),
          );
        }),
        el('.defesa', { 'data-teste': 'defesa' }, 'Defesa ', el('b', {}, `${defesaDe(eu)}%`)),
      ),
      el(
        `.grade${eu.bolsa.length > 28 ? '.enorme.imensa' : eu.bolsa.length > 20 ? '.enorme' : eu.bolsa.length > 15 ? '.cheia' : ''}`,
        {},
        eu.bolsa.map((e, k) => {
          const q = espaco(e, {
            props: { 'data-foco': `bolsa:${k}`, 'data-teste': 'bolso', ...this.p.arrasto(k, (tecla) => this.bolso(k, tecla)) },
          });
          q.dataset.k = k;
          return q;
        }),
      ),
    );
    this.#marcar();
    this.#ficha();
  }
  // a mesma folha redesenhada fica onde estava; outra folha, ou outra pessoa, começa do alto
  #cidade(v) {
    this.olho?.disconnect();
    this.ficha = null;
    const muda = (o) => {
      Object.assign(this.cidade, o);
      this.visto = null;
    };
    const { folha, gente, casa } = this.cidade;
    const onde = { esq: `cidade:${folha}`, dir: `cidade:${folha}:${gente}:${casa}` };
    const paginas = paginasDaCidade(this.p, v, this.cidade, muda, this.#fecha());
    for (const lado of ['esq', 'dir']) {
      const antes = this.rolada?.[lado] === onde[lado] ? this[lado].querySelector('.contos')?.scrollTop : 0;
      this[lado].replaceChildren(...paginas[lado]);
      const lista = this[lado].querySelector('.contos');
      if (lista && antes) lista.scrollTop = antes;
    }
    this.rolada = onde;
  }
  // à esquerda, os bilhetes na ordem em que chegaram; à direita, a frase de cada tipo de lugar já visitado
  #historia(diario) {
    this.olho?.disconnect();
    this.ficha = null;
    const falta = BILHETES.length - diario.bilhetes;
    const lista = (...filhos) => el('.contos', {}, ...filhos);
    this.esq.replaceChildren(
      el('h1', {}, 'Bilhetes', el('small.debaus', { 'data-teste': 'bilhetes' }, `${diario.bilhetes} de ${BILHETES.length}`)),
      lista(
        BILHETES.slice(0, diario.bilhetes).map((b, k) =>
          el(`.bilhete.${b.de}`, { tabIndex: 0, 'data-foco': `bilhete:${k}`, 'data-foco-inicial': k === diario.bilhetes - 1 }, el('b', {}, QUEM[b.de]), el('p', {}, b.texto)),
        ),
        falta > 0 && el('p.faltam', {}, `${falta === 1 ? 'Falta 1' : `Faltam ${falta}`}. Eles ficam nos lugares do mapa, e às vezes um duende derrubado larga um.`),
      ),
    );
    this.dir.replaceChildren(
      el('h1', {}, 'Lugares'),
      this.#fecha(),
      lista(
        diario.tipos.length
          ? diario.tipos.map((t) => el('.passei', { tabIndex: 0, 'data-foco': `passei:${t}` }, el('b', {}, nomeDoLugar(t)), el('p', {}, fraseDe(t))))
          : el('p.faltam', {}, 'Os lugares em que você pisar aparecem aqui.'),
      ),
    );
    // abre no bilhete mais novo
    const contos = this.esq.querySelector('.contos');
    contos.scrollTop = contos.scrollHeight;
  }
  // a lista cortada mostra que continua: um aviso no pé dela, que também rola
  #comAviso(receitas) {
    const mais = el(
      'button.mais-abaixo',
      {
        hidden: true,
        tabIndex: -1,
        'data-teste': 'mais-abaixo',
        onclick: () => receitas.scrollBy({ top: receitas.clientHeight * 0.8, behavior: 'smooth' }),
      },
      'Mais abaixo ▼',
    );
    const ver = () => (mais.hidden = receitas.scrollHeight - receitas.scrollTop - receitas.clientHeight < 8);
    receitas.addEventListener('scroll', ver, { passive: true });
    this.olho?.disconnect();
    this.olho = new ResizeObserver(ver); // a ficha cresce e a janela muda de tamanho
    this.olho.observe(receitas);
    return el('.rolagem', {}, receitas, mais);
  }
  #fecha() {
    return el('button.fecha', { ariaLabel: 'Fechar', 'data-foco': 'fechar', onclick: () => this.fechar() }, icone('fecha'));
  }
  #ficha() {
    if (!this.ficha || !this.sel) return;
    const { eu, controles } = this.p;
    const modo = controles.modo;
    const coisa = this.#coisa();
    const id = this.sel.de === 'rec' ? this.sel.id : coisa?.i;
    if (!id) {
      const [nome, aceita] = (this.sel.de === 'veste' && CAMPO[this.sel.id]) || [];
      const diz = this.sel.id === 'esquerda' && duasMaos(eu.mao) ? `${nomeDe(eu.mao.i)} ocupa as duas mãos.` : aceita;
      this.ficha.replaceChildren(el('p.vazia', { 'data-teste': 'lugar-vazio' }, nome ? `${nome}: ${diz[0].toLowerCase()}${diz.slice(1)}` : this.sel.de === 'veste' ? 'Nada aqui.' : 'Bolso vazio.'));
      return;
    }
    this.ficha.classList.toggle('curta', this.sel.de === 'rec' && !this.detalhes);
    const d = this.sel.de === 'rec' ? (PECAS[id] ?? ITENS[id]) : ITENS[id];
    const encanto = this.sel.de !== 'rec' && encantoDe(coisa);
    const cabeca = el(
      '.det',
      {},
      el('.grande-ic', {}, imagem(id)),
      el(
        'div',
        {},
        el('h2', {}, d.nome, d.rende ? ` (${d.rende})` : ''),
        texto(d) && el('p', {}, texto(d)),
        !PECAS[id] && fraseDaArma(id) && el('p.habilidade', { 'data-teste': 'habilidade' }, fraseDaArma(id, usaSegundo(coisa))),
        encanto && el('p.encantada', { 'data-teste': 'encanto', style: { '--cor': corDe(encanto) } }, el('b', {}, `${encanto.nome}: `), encanto.diz),
        this.sel.de !== 'rec' && nivelDe(coisa) > 1 &&
          el('.evoluida', { 'data-teste': 'evoluida' }, el('b', {}, `Nível ${nivelDe(coisa)}`), escolhendo(coisa) && ' · falta escolher um atributo',
            gasta(coisa) && el('p', { 'data-teste': 'gasta' }, 'Gasta: bate fraco até o conserto, na bancada de imbuir ou no ferreiro.'),
            el('ul.atributos', {}, linhasDaArma(coisa)),
            escolhaDoEspecial(coisa, (q) => this.p.mandar({ t: 'trocarEspecial', k: this.sel.id, i: id, q }))),
        coisa?.ponta && this.sel.de !== 'rec' && el('p.encantada', { 'data-teste': 'ponta', style: { '--cor': '#8fe4f4' } }, el('b', {}, 'Ponta de diamante: '), `aguenta ${usosMax(coisa)} usos em vez de ${d.usos}.`),
        el(
          'p.stat',
          {},
          efeito(d, id).flatMap(([n, q]) => [el('span.par', {}, `${n} `, el('b', {}, q)), ' ']),
        ),
      ),
    );
    if (this.sel.de !== 'rec') {
      const acao = (rotulo, a, fn, teste) =>
        el('button.fazer', { 'data-foco': `acao:${a}`, 'data-teste': teste, onclick: fn }, ...glifo(a, modo), rotulo);
      this.ficha.replaceChildren(
        cabeca,
        el(
          '.acoes',
          {},
          this.sel.de === 'veste'
            ? [
                acao('Guardar', 'usarSlot', () => this.usar()),
                ['mao', 'esquerda'].includes(this.sel.id) && inverterMaos({ ...eu }) &&
                  el('button.fazer', { 'data-foco': 'acao:trocar-maos', 'data-teste': 'trocar-maos', onclick: () => this.p.mandar({ t: 'trocarMaos' }) }, 'Trocar de mão'),
                CAMPOS.includes(this.sel.id) && this.#botaoDaPonta(coisa, this.sel.id),
              ]
            : [
                this.#botaoDaPonta(coisa, this.sel.id),
                usavel(d) && acao(d.come || d.forca ? 'Usar' : d.racao ? 'Segurar' : 'Equipar', 'usarSlot', () => this.usar(), 'usar-item'),
                this.#outraMao(id),
                d.poe &&
                  el('button.fazer', { 'data-foco': 'acao:colocar', 'data-teste': 'colocar-item',
                    onclick: () => {
                      this.fechar();
                      this.p.construirDoLivro(d.poe);
                    } },
                    'Colocar'),
                acao('Soltar', 'largarSlot', () => this.largar(), 'soltar-item'),
                coisa.n > 1 &&
                  el('button.fazer.menorzinho', { 'data-foco': 'acao:dividir',
                    onclick: () => this.p.mandar({ t: 'dividir', k: this.sel.id }) },
                    'Dividir'),
              ],
        ),
      );
      return;
    }
    const tem = tudoDe(eu, this.baus).filter(Boolean);
    const custo = (receita) =>
      Object.entries(receita).map(([m, n]) => {
        const q = contar(tem, m);
        return el(
          `.s.custo${q >= n ? '.ok' : '.falta'}`,
          { title: nomeDe(m), ariaLabel: `${nomeDe(m)}: ${q} de ${n}`, role: 'img' },
          imagem(m),
          el('b', {}, `${Math.min(q, 99)}/${n}`),
        );
      });
    const pode = !d.artesao && !this.#semOficina(d) && receitasDe(d).some((r) => temTudo(tem, r));
    cabeca.append(
      el('button.detalhes', { tabIndex: -1, 'data-teste': 'detalhes', ariaLabel: this.detalhes ? 'Menos detalhes' : 'Mais detalhes', ariaExpanded: String(this.detalhes),
        onclick: () => {
          this.detalhes = !this.detalhes;
          this.#ficha();
        } }, this.detalhes ? '▼' : '▲'),
    );
    this.ficha.replaceChildren(
      cabeca,
      this.#oficina(d),
      el(
        '.fundo',
        {},
        receitasDe(d).flatMap((r, k) => [k > 0 && el('em.ou', {}, 'ou'), ...custo(r)]),
        d.receita && !d.artesao &&
          el(
            `button.fazer${pode ? '' : '.nao'}`,
            { 'data-teste': 'costurar', 'data-foco': 'costurar', ariaDisabled: String(!pode), onclick: () => this.fazer(id) },
            ...glifo('confirmar', modo === 'teclado' ? 'toque' : modo),
            verboDe(id),
          ),
      ),
    );
    // o botão só aparece se há o que abrir
    const diz = cabeca.querySelector('.grande-ic + div');
    cabeca.querySelector('.detalhes').hidden = !this.detalhes && diz.scrollHeight <= diz.clientHeight + 1;
    if (pode && !PECAS[id] && sobraAoFabricar(eu, id, this.baus))
      this.ficha.querySelector('.fundo').before(el('p.cheia', { 'data-teste': 'bolsa-cheia' }, 'Bolsa cheia: vai cair no chão.'));
  }
  // o outro lugar em que o item também serve: a arma leve na esquerda, e a ferramenta na direita, para lutar com ela
  #outraMao(i) {
    const padrao = lugarDe(i);
    const m = padrao === 'mao' ? 'esquerda' : 'mao';
    if (!['mao', 'machado', 'picareta'].includes(padrao) || !cabeNo(m, i)) return null;
    return el('button.fazer', { 'data-foco': 'acao:outra-mao', 'data-teste': 'outra-mao-item', onclick: () => this.p.porNoLugar(this.sel.id, m) }, CAMPO[m][0]);
  }
  // a arma sem ponta ganha a dela perto da bigorna, se há diamante
  #botaoDaPonta(e, k) {
    if (!aceitaPonta(e) || e.ponta || this.perto.bigorna !== 'perto' || !temTudo(tudoDe(this.p.eu, this.baus), PONTA.custo)) return null;
    return el('button.fazer', { 'data-foco': 'acao:ponta', 'data-teste': 'por-ponta', onclick: () => this.p.mandar({ t: 'porPonta', k, i: e.i }) }, imagem('diamante'), 'Ponta (1)');
  }
  // onde a receita se faz e se isso está por perto
  #oficina(d) {
    if (!d.receita) return el('p.oficina', {}, 'Não se fabrica: ache ou asse.');
    if (d.artesao) return el('p.oficina.falta', { 'data-teste': 'so-artesao' }, imagem('bancada'), el('span', {}, `${SO_ARTESAO} Encomende ao da sua cidade.`));
    const q = oficinaDe(d);
    if (!q || this.#jaFez(d)) return el('p.oficina', {}, 'Se faz em qualquer lugar.');
    const como = this.perto[q];
    const nome = PECAS[q].nome;
    const fogo = PECAS[q].luz ? ' e acesa' : '';
    const diz =
      como === 'perto' ? `${nome}: em volta${fogo}` : como === 'apagada' ? `${nome}: apagada` : `${nome}: nenhuma por perto`;
    return el(
      `p.oficina.${como === 'perto' ? 'tem' : 'falta'}`,
      { 'data-teste': 'oficina' },
      imagem(q),
      el('span', {}, q === 'caldeirao' || q === 'varal' ? diz.replace('nenhuma', 'nenhum') : diz),
    );
  }
  #dicas() {
    const modo = this.p.controles.modo;
    const par = (a, t) => glifo(a, modo).length && el('span', {}, ...glifo(a, modo), t);
    if (modo === 'toque') this.dicas.replaceChildren();
    else if (this.pego !== null) this.dicas.replaceChildren(par('confirmar', 'Colocar aqui'), par('voltar', 'Devolver'));
    else
      this.dicas.replaceChildren(
        ...[par('confirmar', 'Escolher'), par('usarSlot', 'Usar'), par('largarSlot', 'Soltar'),
          par('voltar', 'Fechar'), par('aba', 'Trocar aba')]
          .filter(Boolean),
      );
  }
}
