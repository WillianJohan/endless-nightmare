// Telas fora do jogo: começo, escolha do boneco, mundos, entrar com amigo, pausa, ajustes e perguntas.
import { el, imagem } from './base.js';
import { comRolagem } from './rolagem.js';
import { foco } from './foco.js';
import { LUGARES, lugaresPara } from './minimapa.js';
import { NIVEIS, ORDEM } from '../cena/qualidade.js';
import { retratoBoneco } from './arte/boneco.js';
import { criarCinema } from './cinema.js';
import { fecharTeclado } from './teclado.js';
import { SKINS, NOMES_SKIN, codigoDe, ehSorteado, nomeDaSkin, skinValida, sortearBoneco } from '../../nucleo/dados/skins.js';
import { MODOS, PADRAO } from '../../nucleo/dados/dificuldade.js';
import { modoValido } from '../../nucleo/dificuldade.js';
import { avatarDoHub, efeitosPadrao, prefs, tamanhoPadrao } from '../salvar.js';

const CONTROLES = {
  teclado: [
    ['Andar', 'WASD ou setas'],
    ['Dash', 'espaço ou Shift; segure para correr. Gasta estamina'],
    ['Golpe', 'J ou clique; segure para o pesado'],
    ['Pesado e magia', 'K e L; O troca de magia'],
    ['Trocar o especial', 'P, com a arma no nível 3'],
    ['Pegar, cortar, usar', 'E (segure para desmontar)'],
    ['Roda de armas e magias', 'segure Q e aponte com a direção'],
    ['Usar item', '1 a 9 e 0; V mostra os outros'],
    ['Livro', 'Tab ou C. Dentro: setas e J'],
    ['Subir de nível', 'N, ou clique na barra do fio, embaixo'],
    ['Mapa', 'M. Clique marca o destino; ou ande com WASD e marque com J'],
    ['Construir', 'J põe, setas afastam, R vira'],
    ['Modo construção', 'B liga e desliga; arraste o que já está de pé, ou escolha embaixo; V troca de aba e T, de andar'],
    ['Travar a mira', 'T ou botão do meio'],
    ['Câmera', 'Z e X giram, G inclina; ou arraste com o botão direito'],
    ['Aproximar e afastar', 'roda do mouse, ou + e −'],
  ],
  controle: [
    ['Andar', 'analógico esquerdo'],
    ['Câmera', 'analógico direito: os lados giram, cima e baixo aproximam; aperte ele para inclinar'],
    ['Pegar e usar', 'A (segure para desmontar)'],
    ['Dash', 'B; segure para correr. Gasta estamina'],
    ['Golpe e pesado', 'X, e segure Y'],
    ['Travar a mira e magia', 'LT e RT; direcional para cima e para baixo troca de magia'],
    ['Roda de armas e magias', 'segure LB'],
    ['Trocar o especial', 'segure LB e aperte Y, com a arma no nível 3'],
    ['Usar o escolhido na barra', 'direcional para os lados e RB'],
    ['Livro e mapa', 'View; segure para o mapa. Nele, A marca o destino'],
    ['Subir de nível', 'no livro, a aba da bolinha azul'],
    ['Modo construção', 'aperte o analógico esquerdo. LB e RB passam de peça, LT e RT de aba; aperte o direito para trocar de andar'],
    ['Pausa', 'Menu'],
  ],
  toque: [
    ['Andar', 'arraste o lado esquerdo'],
    ['Girar e inclinar a câmera', 'arraste o lado direito para os lados, e para cima ou para baixo'],
    ['Aproximar e afastar', 'pinça com dois dedos. Os Ajustes põem botões de girar e aproximar na tela'],
    ['Golpe pesado', 'segure o botão de golpe; gasta estamina'],
    ['Trocar o especial', 'segure o botão dele, com a arma no nível 3'],
    ['Dash e correr', 'toque no botão do dash; segure para correr. Gasta estamina'],
    ['Usar um item', 'toque no botão da bolsa, embaixo, e depois no item'],
    ['Ficha do item', 'segure o item na barra'],
    ['Subir de nível', 'toque na barra do fio, em cima dos bolsos'],
    ['Modo construção', 'botão do martelo; arraste a construção com o dedo. O botão Térreo troca de andar'],
  ],
};

const quandoFoi = (t) => {
  const d = new Date(t);
  const hora = d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  return d.toDateString() === new Date().toDateString() ? `hoje às ${hora}` : `em ${d.toLocaleDateString('pt-BR')} às ${hora}`;
};
// o que cada botão faz só aparece aqui com o nome que está escrito no controle
const NOMES_PAD = { CIMA: 'direcional ↑', BAIXO: 'direcional ↓', ESQ: 'direcional ←', DIR: 'direcional →', VIEW: 'View', MENU: 'Menu' };


export class Menu {
  constructor(raiz, acoes) {
    this.raiz = comRolagem(raiz);
    this.a = acoes;
    this.aoVoltar = null;
  }
  fechar() {
    fecharTeclado();
    this.raiz.replaceChildren();
    this.raiz.hidden = true;
    this.tela = null;
    this.aoVoltar = null;
    foco.esquecer();
  }
  // o botão B e o Esc
  voltar() {
    this.aoVoltar?.();
  }
  #abrir(nome, aoVoltar, ...filhos) {
    fecharTeclado();
    foco.esquecer();
    this.cinema?.parar();
    this.cinema = null;
    this.tela = nome;
    this.aoVoltar = aoVoltar;
    this.raiz.hidden = false;
    this.raiz.className = `rola ${nome}`;
    this.raiz.replaceChildren(...filhos.filter(Boolean));
  }
  #botao(rotulo, fn, { classe = 'menor', nome, inicial = false, teste, tipo } = {}) {
    return el(
      `button.${classe}`,
      { onclick: fn, type: tipo, 'data-foco': nome ?? rotulo, 'data-foco-inicial': inicial, 'data-teste': teste },
      rotulo,
    );
  }
  // o título, em cima da cena: a segunda palavra vira do avesso junto com o mundo
  #titulo() {
    const letras = (t) => [...t].map((l, i) => el('i', { ariaHidden: 'true', style: { '--n': i } }, l));
    return el('h1.titulo', { ariaLabel: 'Stitchlight' }, el('span', {}, letras('Stitch')), el('span', {}, letras('light')));
  }
  // o nome e a troca do boneco; quem aparece é o próprio boneco, sentado na fogueira
  #quem(volta) {
    const skin = skinValida(prefs.get('skin'));
    const nome = el('input', {
      id: 'nome',
      maxLength: 14,
      value: prefs.get('nome'),
      placeholder: 'Seu nome',
      autocomplete: 'off',
      'data-rotulo': 'Seu nome',
      oninput: () => prefs.set('nome', nome.value.trim()),
    });
    return el(
      '.quem.papel',
      {},
      el('img', { src: retratoBoneco(skin, 180), alt: nomeDaSkin(skin), 'data-teste': 'meu-boneco' }),
      el('label.oculto', { htmlFor: 'nome' }, 'Seu nome'),
      nome,
      this.#botao('Trocar boneco', () => this.skins(volta), { classe: 'mostarda', teste: 'trocar-boneco' }),
    );
  }
  skins(volta) {
    const atual = skinValida(prefs.get('skin'));
    this.#abrir(
      'meio',
      volta,
      el(
        '.folha.papel.bonecos',
        {},
        el('.linha', {}, el('h2', {}, 'Quem é você?'), el('small', {}, 'Só muda a cara: todos têm a mesma força, vida e velocidade.')),
        el(
          '.galeria',
          {},
          SKINS.map((s, i) =>
            el(
              'button.boneco',
              {
                'data-teste': `skin-${s}`,
                'data-foco': `skin:${s}`,
                'data-foco-inicial': s === atual,
                ariaPressed: String(s === atual),
                onclick: () => {
                  prefs.set('skin', s);
                  prefs.set('cor', i % 6); // a cena de hoje só distingue as pessoas pela cor da roupa
                  volta();
                },
              },
              el('img', { src: retratoBoneco(s, 180), alt: '' }),
              el('span', {}, NOMES_SKIN[s]),
            ),
          ),
        ),
        el(
          '.linha',
          {},
          el(
            'button.boneco.sorteio',
            {
              'data-teste': 'sortear-boneco',
              'data-foco': 'sortear-boneco',
              'data-foco-inicial': ehSorteado(atual),
              ariaPressed: String(ehSorteado(atual)),
              onclick: () => this.sorteio(volta),
            },
            el('img', { src: retratoBoneco(this.#sorteado(), 180), alt: '' }),
            el('span', {}, 'Sortear um boneco só seu'),
          ),
          this.#botao('Voltar', volta, { classe: 'mostarda' }),
        ),
      ),
    );
  }
  // o último sorteado que a pessoa usou ou viu; quem nunca sorteou já encontra um pronto
  #sorteado() {
    const atual = skinValida(prefs.get('skin'));
    if (ehSorteado(atual)) return atual;
    if (!ehSorteado(prefs.get('sorteado'))) prefs.set('sorteado', sortearBoneco());
    return skinValida(prefs.get('sorteado'));
  }
  sorteio(volta) {
    let skin = this.#sorteado();
    const img = el('img', { src: retratoBoneco(skin, 360), alt: 'Boneco sorteado', 'data-teste': 'sorteado' });
    const mostrar = (nova) => {
      skin = nova;
      prefs.set('sorteado', skin);
      img.src = retratoBoneco(skin, 360);
    };
    const doHub = avatarDoHub();
    this.#abrir(
      'meio',
      () => this.skins(volta),
      el(
        '.folha.papel.sorteado',
        {},
        img,
        el(
          'div',
          {},
          el('h2', {}, 'Um boneco só seu'),
          el('small', {}, 'Sorteie até gostar. Se vestir um chapéu no jogo, ele fica no lugar do que veio no sorteio.'),
          this.#botao('Sortear outro', () => mostrar(sortearBoneco()), { classe: 'mostarda', inicial: true, teste: 'sortear-outro' }),
          doHub && this.#botao('Usar o meu do Games Hub', () => mostrar(codigoDe(doHub)), { classe: 'mostarda', teste: 'boneco-do-hub' }),
          this.#botao(
            'Jogar com este',
            () => {
              prefs.set('skin', skin);
              volta();
            },
            { classe: 'grande', teste: 'usar-sorteado' },
          ),
          this.#botao('Voltar', () => this.skins(volta), { classe: 'mostarda' }),
        ),
      ),
    );
  }
  // o filme da abertura. Passa sozinho uma vez por aparelho, antes do menu, e aí espera um toque: sem ele o navegador não deixa tocar
  // música. Depois, só por "Ver a história"
  historia(fim, { capa = false } = {}) {
    const sair = () => {
      prefs.set('viuHistoria', true);
      fim();
    };
    const calmo = (prefs.get('efeitos') ?? efeitosPadrao()) < 0.5;
    const cinema = criarCinema({ skin: skinValida(prefs.get('skin')), capa, calmo, fim: sair });
    const pular = this.#botao('Pular', sair, { classe: 'mostarda', inicial: !capa, teste: 'pular' });
    this.#abrir('historia', sair, cinema.palco, el('.rodape-conto', {}, cinema.texto, el('.linha', {}, cinema.pontos, pular)));
    this.cinema = cinema;
    cinema.palco.querySelector('button')?.focus({ preventScroll: true }); // Enter e espaço também começam
  }
  async #guardados() {
    try {
      return { mundos: await this.a.mundos() };
    } catch {
      return { mundos: [], falha: 'Este navegador não está deixando guardar mundos. Dá para jogar com um amigo, mas não para criar.' };
    }
  }
  async inicio(erro) {
    const { mundos, falha } = await this.#guardados();
    const [ultimo] = mundos;
    const texto = erro ?? falha;
    this.#abrir(
      'inicio',
      null,
      el(
        '.abertura',
        {},
        this.#titulo(),
        texto && el('p.erro', { 'data-teste': 'erro', role: 'alert' }, texto),
        el(
          'nav',
          {},
          ultimo
            ? el(
                'button.grande.continuar',
                { 'data-teste': 'mundo', 'data-foco': `mundo:${ultimo.id}`, 'data-foco-inicial': true, onclick: () => this.a.jogar(ultimo.id) },
                el('strong', {}, 'Continuar'),
                el('span', {}, `${ultimo.nome} · Dia ${ultimo.dia}`),
              )
            : this.#botao('Criar mundo', () => this.criar(0), { classe: 'grande', inicial: true }),
          this.#botao('Mundos', () => this.mundos(), { classe: 'mostarda' }),
          this.#botao('Jogar com amigo', () => this.amigo(), { classe: 'mostarda' }),
          this.#botao('Ajustes', () => this.ajustes(() => this.inicio()), { classe: 'mostarda' }),
        ),
      ),
      el('.lado', {}, this.#botao('Ver a história', () => this.historia(() => this.inicio()), { classe: 'mostarda', teste: 'ver-historia' }), this.#quem(() => this.inicio())),
      el('small.versao', { 'data-teste': 'versao' }, `Versão ${document.querySelector('meta[name=versao]')?.content ?? 'em desenvolvimento'}`),
    );
  }
  // todos os mundos guardados: jogar, criar, baixar, apagar e restaurar
  async mundos() {
    const { mundos, falha } = await this.#guardados();
    const cartao = (m, i) =>
      el(
        'li',
        {},
        el(
          'button.mundo',
          { 'data-teste': 'mundo', 'data-foco': `mundo:${m.id}`, 'data-foco-inicial': i === 0, onclick: () => this.a.jogar(m.id) },
          el('strong', {}, m.nome),
          el('span', {}, `Dia ${m.dia} · ${MODOS[modoValido(m.dificuldade)].nome} · salvo ${quandoFoi(m.quando)}`),
        ),
        this.#botao('Baixar', () => this.a.baixar(m.id), { nome: `baixar:${m.id}` }),
        this.#botao('Apagar', () => this.perguntar(`Apagar "${m.nome}"? Não dá para desfazer.`, 'Apagar', () => this.a.apagar(m.id)), {
          nome: `apagar:${m.id}`,
        }),
      );
    const arquivo = el('input', {
      type: 'file',
      accept: '.json,application/json',
      hidden: true,
      onchange: () => arquivo.files[0] && this.a.restaurar(arquivo.files[0]),
    });
    const volta = () => this.inicio();
    this.#abrir(
      'meio',
      volta,
      el(
        '.folha.papel.guardados',
        {},
        el('h2', {}, 'Seus mundos'),
        falha && el('p.erro', { role: 'alert' }, falha),
        mundos.length ? comRolagem(el('ul.mundos', {}, mundos.map(cartao))) : el('p', {}, 'Nenhum mundo ainda.'),
        mundos.length > 0 && el('small', {}, location.protocol === 'jogo:' ? 'Os mundos ficam neste computador. Baixe uma cópia para levar a outro lugar.' : 'Os mundos ficam neste navegador. Limpar os dados dele apaga tudo: baixe uma cópia.'),
        el(
          '.linha',
          {},
          this.#botao('Criar mundo', () => this.criar(mundos.length, () => this.mundos()), { classe: 'grande', inicial: !mundos.length }),
          this.#botao('Restaurar arquivo', () => arquivo.click(), { classe: 'mostarda' }),
          this.#botao('Voltar', volta),
          arquivo,
        ),
      ),
    );
  }
  amigo() {
    const codigo = el('input.codigo', {
      id: 'codigo',
      maxLength: 5,
      placeholder: 'ABCDE',
      autocomplete: 'off',
      autocapitalize: 'characters',
      spellcheck: false,
      'data-rotulo': 'Código da sala',
      onpronto: () => codigo.value.length === 5 && this.a.entrar(codigo.value),
    });
    const volta = () => this.inicio();
    this.#abrir(
      'meio',
      volta,
      el(
        'form.folha.papel',
        {
          onsubmit: (e) => {
            e.preventDefault();
            this.a.entrar(codigo.value);
          },
        },
        el('h2', {}, 'Mundo de um amigo'),
        el('label', { htmlFor: 'codigo' }, 'Digite o código que aparece na pausa de quem criou o mundo.'),
        codigo,
        el('.linha', {}, this.#botao('Entrar', null, { classe: 'grande', tipo: 'submit', inicial: true }), this.#botao('Voltar', volta)),
      ),
    );
  }
  criar(n, volta = () => this.inicio()) {
    const campo = (id, rotulo, props) => el('input', { id, autocomplete: 'off', 'data-rotulo': rotulo, ...props });
    const nome = campo('mnome', 'Nome do mundo', { maxLength: 24, value: `Mundo ${n + 1}` });
    const semente = campo('msem', 'Semente', { maxLength: 40, placeholder: 'em branco: sorteada' });
    const dificuldade = this.#dificuldade(PADRAO);
    this.#abrir(
      'meio',
      volta,
      el(
        'form.folha.papel',
        {
          onsubmit: (e) => {
            e.preventDefault();
            this.a.criar(nome.value.trim() || 'Mundo', semente.value.trim(), dificuldade.dataset.modo);
          },
        },
        el('h2', {}, 'Criar mundo'),
        el('label', { htmlFor: 'mnome' }, 'Nome'),
        nome,
        el('label', { htmlFor: 'msem' }, 'Semente'),
        semente,
        el('small', {}, 'A mesma semente dá sempre o mesmo mundo.'),
        dificuldade,
        el(
          '.linha',
          {},
          this.#botao('Começar', null, { classe: 'grande', tipo: 'submit', inicial: true }),
          this.#botao('Voltar', volta),
        ),
      ),
    );
    nome.select();
  }
  // os três modos lado a lado, e embaixo o que muda no escolhido
  #dificuldade(atual, muda = () => {}) {
    const diz = el('small', { role: 'status' });
    const botoes = Object.entries(MODOS).map(([modo, { nome }]) =>
      el('button.menor', { type: 'button', 'data-foco': `modo:${modo}`, 'data-teste': `modo-${modo}`, onclick: () => (marcar(modo), muda(modo)) }, nome),
    );
    const caixa = el('.dificuldade', { role: 'group', ariaLabel: 'Dificuldade' }, el('span', {}, 'Dificuldade'), el('div', {}, botoes), diz);
    const marcar = (modo) => {
      caixa.dataset.modo = modo;
      for (const b of botoes) b.ariaPressed = String(b.dataset.foco === `modo:${modo}`);
      diz.textContent = MODOS[modo].diz;
    };
    marcar(atual);
    return caixa;
  }
  convite(codigo) {
    // chegou por um link
    const outro = () => {
      this.a.limparLink();
      this.inicio();
    };
    this.#abrir(
      'inicio',
      outro,
      el(
        '.abertura',
        {},
        this.#titulo(),
        el('p.chamado', {}, 'Um amigo te chamou para o mundo dele.'),
        el(
          'nav',
          {},
          this.#botao('Entrar no mundo', () => this.a.entrar(codigo), { classe: 'grande', inicial: true }),
          this.#botao('Outro mundo', outro, { classe: 'mostarda' }),
        ),
      ),
      this.#quem(() => this.convite(codigo)),
    );
  }
  esperando(texto, cancelar) {
    this.#abrir(
      'meio',
      cancelar ?? null,
      el('.folha.papel', { role: 'status' }, el('h2', {}, texto), cancelar && this.#botao('Cancelar', cancelar)),
    );
  }
  // quem criou o mundo foi embora no meio do jogo
  saiu(texto) {
    const volta = () => this.inicio();
    this.#abrir(
      'meio',
      volta,
      el(
        '.folha.papel',
        { role: 'alert', 'data-teste': 'saiu' },
        el('h2', { 'data-teste': 'erro' }, 'Quem criou o mundo saiu'),
        el('p', {}, texto),
        this.#botao('Voltar ao menu', volta, { classe: 'grande', inicial: true }),
      ),
    );
  }
  // mostra ao vivo o que o navegador recebe do controle e, sem nada, o que fazer
  controle(volta) {
    const estado = el('div', { 'data-teste': 'estado-controle', role: 'status' });
    this.#abrir(
      'meio',
      volta,
      el('.folha.papel', {}, el('h2', {}, 'Controle'), estado, this.#botao('Voltar', volta, { classe: 'grande', inicial: true })),
    );
    const linux = /Linux/.test(navigator.userAgent) && !/Android/.test(navigator.userAgent);
    const comando = (app) => el('code', {}, `flatpak override --user --filesystem=/run/udev:ro ${app}`);
    let antes = null;
    const olha = () => {
      if (!estado.isConnected) return;
      requestAnimationFrame(olha);
      const p = this.a.retratoControle();
      const agora = p
        ? [p.nome, p.botoes.map((b) => NOMES_PAD[b] ?? b).join(', '), p.eixos.map((v) => (Math.abs(v) < 0.1 ? 0 : v).toFixed(1)).join('  ')]
        : null;
      if (antes !== null && String(agora) === antes) return;
      antes = String(agora);
      estado.replaceChildren(
        ...(agora
          ? [
              el('p', {}, el('strong', {}, 'O navegador está vendo o controle.')),
              el('p', {}, agora[0]),
              el('p', {}, `Botões: ${agora[1] || 'aperte um para testar'}`),
              el('p', {}, `Analógicos: ${agora[2]}`),
            ]
          : [
              el('p', {}, el('strong', {}, 'Aperte um botão do controle agora.')),
              el('p', {}, 'O navegador só mostra o controle ao jogo depois do primeiro aperto. Se nada mudar aqui:'),
              el(
                'ul',
                {},
                el('li', {}, 'Feche a Steam: aberta, ela pode tomar o controle para si.'),
                linux && el('li', {}, 'Navegador instalado por Flatpak (Bazaar, Loja) não enxerga controles. Rode no terminal e abra o navegador de novo:',
                  comando(/Firefox/.test(navigator.userAgent) ? 'org.mozilla.firefox' : /Edg/.test(navigator.userAgent) ? 'com.microsoft.Edge' : 'com.google.Chrome')),
                el('li', {}, 'Desligue e ligue o controle, ou troque o cabo ou a conexão, e recarregue a página.'),
              ),
            ]),
      );
    };
    olha();
  }
  ajustes(volta) {
    // uma linha: o nome, o controle e o valor por extenso; `mostra` relê o controle e atualiza o resto da linha
    const linha = (c, rotulo, texto, extra) => {
      const valor = el('output', { htmlFor: c.id, ariaHidden: 'true' });
      c.mostra = () => {
        if (c.type === 'range') c.style.setProperty('--p', (c.value - c.min) / (c.max - c.min));
        valor.textContent = texto(c);
      };
      c.mostra();
      return el('label.ajuste', { htmlFor: c.id }, el('span', {}, rotulo), extra, c, valor);
    };
    const chave = (id, rotulo, ligado, muda) => {
      const c = el('input', { id, type: 'checkbox', role: 'switch', ariaLabel: rotulo, checked: ligado, 'data-foco': id });
      c.addEventListener('change', () => {
        muda(c.checked);
        c.mostra();
      });
      return linha(c, rotulo, () => (c.checked ? 'Sim' : 'Não'));
    };
    const caixa = (id, rotulo, pref, padrao, depois) =>
      chave(id, rotulo, prefs.get(pref) ?? padrao, (v) => {
        prefs.set(pref, v);
        depois();
      });
    const faixa = (id, rotulo, pref, padrao, [min, max, step], depois, extra) => {
      // o valor entra por último: antes dos limites o navegador o arredondaria
      const c = el('input', { id, type: 'range', min, max, step, ariaLabel: rotulo, value: prefs.get(pref) ?? padrao, 'data-foco': id });
      c.addEventListener('input', () => {
        prefs.set(pref, Number(c.value));
        c.mostra();
        depois();
      });
      return linha(c, rotulo, () => `${Math.round(c.value * 100)}%`, extra);
    };
    const grupo = (nome, ...linhas) => el('section', {}, el('h3', {}, nome), el('div', {}, linhas));
    const som = () => this.a.volume();
    const entrada = () => this.a.ajustes();
    // cada toque passa para o lugar seguinte
    const lugarDoMapa = () => {
      const lugares = lugaresPara(this.a.modo());
      const atual = () => Math.max(0, lugares.indexOf(prefs.get('lugarMapa')));
      const b = this.#botao(LUGARES[lugares[atual()]], () => {
        prefs.set('lugarMapa', lugares[(atual() + 1) % lugares.length]);
        b.textContent = LUGARES[lugares[atual()]];
        entrada();
      }, { nome: 'lugarmapa', teste: 'lugar-mapa' });
      return el('.ajuste', {}, el('span', {}, 'Lugar do minimapa'), b, el('output', { ariaHidden: 'true' }));
    };
    // na automática, o nível de agora vai entre parênteses
    const qualidade = () => {
      const opcoes = [null, ...ORDEM];
      const atual = () => Math.max(0, opcoes.indexOf(prefs.get('qualidade') ?? null));
      const nome = () => (atual() ? NIVEIS[opcoes[atual()]].nome : `Automática (${NIVEIS[this.a.nivelAgora()].nome.toLowerCase()})`);
      const b = this.#botao(nome(), () => {
        this.a.qualidade(opcoes[(atual() + 1) % opcoes.length]);
        b.textContent = nome();
      }, { nome: 'qualidade', teste: 'qualidade' });
      return el('.ajuste', {}, el('span', {}, 'Qualidade da imagem'), b, el('output', { ariaHidden: 'true' }));
    };
    const cheia = document.fullscreenEnabled && chave('cheia', 'Tela cheia', !!document.fullscreenElement, (v) => {
      const vai = v ? document.documentElement.requestFullscreen() : document.exitFullscreen();
      vai?.catch?.(() => {}).then(acerta);
    });
    // o navegador pode recusar a tela cheia, e o Esc sai dela sem passar por aqui
    const acerta = () => {
      const c = cheia && cheia.querySelector('input');
      if (!c?.isConnected) return document.removeEventListener('fullscreenchange', acerta);
      c.checked = !!document.fullscreenElement;
      c.mostra();
    };
    const mundo = this.a.dificuldade();
    if (cheia) document.addEventListener('fullscreenchange', acerta);
    this.#abrir(
      'meio',
      volta,
      el(
        '.folha.papel.ajustes',
        {},
        el(
          'header',
          {},
          el('h2', {}, 'Ajustes'),
          this.#botao('Testar controle', () => this.controle(() => this.ajustes(volta)), { classe: 'mostarda', teste: 'testar-controle' }),
          this.#botao('Voltar', volta, { classe: 'grande', inicial: true }),
        ),
        comRolagem(el(
          '.lista',
          {},
          // só quem criou o mundo, com ele aberto
          mundo && el('section', {}, el('h3', {}, 'Este mundo'), this.#dificuldade(mundo, (modo) => this.a.mudarDificuldade(modo))),
          grupo(
            'Som',
            faixa('vol', 'Volume', 'volume', 0.7, [0, 1, 0.05], () => {
              prefs.set('mudo', false);
              const mudo = this.raiz.querySelector('#mudo');
              if (mudo) {
                mudo.checked = false;
                mudo.mostra();
              }
              som();
            }),
            faixa('musica', 'Música', 'musica', 0.7, [0, 1, 0.05], som),
            caixa('mudo', 'Mudo', 'mudo', false, som),
          ),
          grupo(
            'Tela',
            // o menu não muda de tamanho: a amostra é um espaço da barra do tamanho que ele vai ter no jogo
            faixa('tamanho', 'Tamanho da interface', 'tamanho', tamanhoPadrao(), [0.5, 1.1, 0.05], entrada, el('i.s.amostra', {}, imagem('graveto'))),
            faixa('efeitos', 'Tremida e efeitos', 'efeitos', efeitosPadrao(), [0, 1, 0.1], entrada),
            faixa('inclina', 'Inclinação da câmera', 'inclina', 0, [0, 1, 0.05], entrada),
            caixa('trilha', 'Próximos passos na tela', 'trilha', true, entrada),
            caixa('minimapa', 'Minimapa', 'minimapa', true, entrada),
            lugarDoMapa(),
            this.a.modo() === 'toque' && caixa('botoescamera', 'Botões da câmera na tela', 'botoesCamera', false, entrada),
            caixa('nortefixo', 'Norte sempre em cima', 'norteFixo', false, entrada),
            faixa('tamanhomapa', 'Tamanho do minimapa', 'tamanhoMapa', 1, [0.7, 1.6, 0.1], entrada),
            cheia,
          ),
          grupo(
            'Desempenho',
            qualidade(),
            caixa('medidor', 'Mostrar desempenho', 'medidor', false, entrada),
          ),
          grupo(
            'Controle',
            caixa('vibra', 'Vibração', 'vibra', true, entrada),
            faixa('zona', 'Zona morta dos analógicos', 'zona', 1, [0.5, 1.8, 0.1], entrada),
            caixa('inverter', 'Trocar A e B de lugar', 'inverterAB', false, entrada),
          ),
        )),
      ),
    );
  }
  // os comandos do aparelho em uso
  comandos(volta) {
    this.#abrir(
      'meio',
      volta,
      el(
        '.folha.papel.comandos',
        {},
        el('header', {}, el('h2', {}, 'Controles'), this.#botao('Voltar', volta, { classe: 'mostarda', inicial: true })),
        el('dl', {}, CONTROLES[this.a.modo()].map(([a, b]) => el('div', {}, el('dt', {}, a), el('dd', {}, b)))),
      ),
    );
  }
  pausa(dados) {
    const { visita, codigo, nome, dia, teste, aviso, salva } = dados;
    const volta = () => this.pausa(dados);
    const guarda = !visita && !teste;
    const copiar = async (e) => {
      const b = e.currentTarget;
      b.textContent = (await this.a.copiarLink()) ? 'Link copiado' : 'Não deu: passe o código';
    };
    const mostarda = { classe: 'mostarda' };
    this.#abrir(
      'meio pausa',
      () => this.a.voltar(),
      el(
        '.folha.papel',
        {},
        el('header', {}, el('h2', {}, nome), el('span', {}, `Dia ${dia}`)),
        aviso && el('p.erro', { role: 'alert' }, aviso),
        this.#botao('Continuar', () => this.a.voltar(), { classe: 'grande', inicial: true }),
        codigo &&
          el(
            'section.amigos',
            {},
            el('span', {}, 'Código da sala'),
            el('strong.codigo', { 'data-teste': 'codigo' }, codigo),
            this.#botao('Copiar link', copiar, mostarda),
          ),
        el(
          '.pares',
          {},
          !visita && !codigo && this.#botao('Chamar amigos', () => this.a.abrirSala(), mostarda),
          this.#botao('Ajustes', () => this.ajustes(volta), mostarda),
          this.#botao('Controles', () => this.comandos(volta), mostarda),
          guarda && this.#botao('Baixar mundo', () => this.a.baixar(), mostarda),
          this.#botao(guarda ? 'Salvar e sair' : 'Sair', () => this.a.sair(), { classe: 'mostarda.sair' }),
        ),
        codigo
          ? el('small', {}, 'O mundo fica aberto enquanto você estiver nele. Trocar de aba pausa para todos.')
          : guarda && el('small', { 'data-teste': 'salva-sozinho' }, `O jogo salva sozinho a cada ${salva} segundos, ${location.protocol === 'jogo:' ? 'neste computador' : 'neste navegador'}.`),
      ),
    );
  }
  perguntar(texto, sim, faz, nao = null) {
    const antes = foco.nome;
    const d = el(
      'dialog.papel',
      {
        onclose: () => {
          d.remove();
          foco.esquecer();
          foco.nome = antes;
          if (d.returnValue === 'sim') faz();
          else nao?.();
        },
      },
      el('p', {}, texto),
      el(
        'form.linha',
        { method: 'dialog' },
        el('button.grande', { type: 'submit', value: 'sim', 'data-foco': 'sim' }, sim),
        el('button.menor', { type: 'submit', value: 'nao', 'data-foco': 'nao', 'data-foco-inicial': true }, 'Cancelar'),
      ),
    );
    document.body.append(d);
    foco.esquecer();
    d.showModal();
  }
}
