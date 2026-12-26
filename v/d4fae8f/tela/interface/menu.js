// Telas fora do jogo: começo, escolha do boneco, mundos, entrar com amigo, pausa, ajustes e perguntas.
import { el, icone } from './base.js';
import { foco } from './foco.js';
import { retratoBoneco } from './arte/boneco.js';
import { fecharTeclado } from './teclado.js';
import { nomesDoGlifo } from '../entrada/glifos.js';
import { SKINS, NOMES_SKIN, skinValida } from '../../nucleo/dados/skins.js';
import { efeitosPadrao, prefs } from '../salvar.js';

const CONTROLES = {
  teclado: [
    ['Andar', 'WASD ou setas'],
    ['Golpe', 'clique; segure para o pesado'],
    ['Dash', 'espaço'],
    ['Magia', 'F'],
    ['Roda de armas', 'segure Q'],
    ['Travar a mira', 'T ou botão do meio'],
    ['Girar a câmera', 'Z e X, ou arraste com o botão direito'],
    ['Pegar, cortar, usar', 'E (segure para desmontar)'],
    ['Livro e mapa', 'Tab ou C, e M'],
    ['Usar item', '1 a 9 e 0, ou clique'],
    ['Outros espaços da barra', 'V'],
    ['Aproximar e afastar', 'roda do mouse, ou + e −'],
    ['Virar peça', 'R'],
  ],
  controle: [
    ['Andar', 'analógico esquerdo'],
    ['Câmera', 'analógico direito: os lados giram, cima e baixo aproximam'],
    ['Pegar e usar', 'A (segure para desmontar)'],
    ['Dash', 'B'],
    ['Golpe e pesado', 'X, e segure Y'],
    ['Travar a mira e magia', 'LT e RT'],
    ['Roda de armas', 'segure LB'],
    ['Usar o escolhido na barra', 'direcional e RB'],
    ['Livro e mapa', 'View'],
    ['Pausa', 'Menu'],
  ],
  toque: [
    ['Andar', 'arraste o lado esquerdo'],
    ['Girar a câmera', 'arraste o lado direito'],
    ['Aproximar e afastar', 'pinça com dois dedos, ou o botão da lupa'],
    ['Golpe pesado', 'segure o botão de golpe'],
    ['Ficha do item', 'segure o item na barra'],
  ],
};

export class Menu {
  constructor(raiz, acoes) {
    this.raiz = raiz;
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
  // o cartão da pessoa: o boneco, o nome e a troca
  #quem(volta) {
    const skin = skinValida(prefs.get('skin'));
    const nome = el('input', {
      id: 'nome',
      maxLength: 14,
      value: prefs.get('nome'),
      placeholder: 'Como te chamam?',
      autocomplete: 'off',
      'data-rotulo': 'Seu nome',
      oninput: () => prefs.set('nome', nome.value.trim()),
    });
    return el(
      '.quem',
      {},
      el('.retrato', {}, el('img', { src: retratoBoneco(skin, 256), alt: NOMES_SKIN[skin], 'data-teste': 'meu-boneco' })),
      el('strong', {}, NOMES_SKIN[skin]),
      this.#botao('Trocar boneco', () => this.skins(volta), { classe: 'mostarda', teste: 'trocar-boneco' }),
      el('label', { htmlFor: 'nome' }, 'Seu nome'),
      nome,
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
        el('h2', {}, 'Quem é você?'),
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
        el('small', {}, 'Só muda a cara: todos têm a mesma força, vida e velocidade.'),
        this.#botao('Voltar', volta),
      ),
    );
  }
  async inicio(erro) {
    let mundos = [];
    let falha = erro;
    try {
      mundos = await this.a.mundos();
    } catch {
      falha ??= 'Este navegador não está deixando guardar mundos. Dá para jogar com um amigo, mas não para criar.';
    }
    const codigo = el('input.codigo', {
      id: 'codigo',
      maxLength: 5,
      placeholder: 'ABCDE',
      autocomplete: 'off',
      autocapitalize: 'characters',
      spellcheck: false,
      onpronto: () => codigo.value.length === 5 && this.a.entrar(codigo.value),
    });
    const cartao = (m, i) =>
      el(
        'li',
        {},
        el(
          'button.mundo',
          { 'data-teste': 'mundo', 'data-foco': `mundo:${m.id}`, 'data-foco-inicial': i === 0, onclick: () => this.a.jogar(m.id) },
          el('strong', {}, m.nome),
          el('span', {}, `Dia ${m.dia} · ${new Date(m.quando).toLocaleDateString('pt-BR')}`),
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
    this.#abrir(
      'inicio',
      null,
      el(
        '.folha.papel.larga',
        {},
        el(
          '.lista',
          {},
          el('h1', {}, 'Endless Nightmare'),
          falha && el('p.erro', { 'data-teste': 'erro', role: 'alert' }, falha),
          el('h2', {}, 'Seus mundos'),
          mundos.length ? el('ul.mundos', {}, mundos.map(cartao)) : el('p', {}, 'Nenhum mundo ainda.'),
          el(
            '.linha',
            {},
            this.#botao('Criar mundo', () => this.criar(mundos.length), { classe: 'grande', inicial: !mundos.length }),
            this.#botao('Restaurar arquivo', () => arquivo.click()),
            this.#botao('Ajustes', () => this.ajustes(() => this.inicio())),
            arquivo,
          ),
          el('h2', {}, 'Mundo de um amigo'),
          el(
            'form.linha',
            {
              onsubmit: (e) => {
                e.preventDefault();
                this.a.entrar(codigo.value);
              },
            },
            el('label.oculto', { htmlFor: 'codigo' }, 'Código da sala'),
            codigo,
            this.#botao('Entrar', null, { classe: 'grande', tipo: 'submit' }),
          ),
          mundos.length > 0 && el('small', {}, 'Os mundos ficam neste navegador. Limpar os dados dele apaga tudo: baixe uma cópia.'),
        ),
        this.#quem(() => this.inicio()),
      ),
    );
  }
  criar(n) {
    const campo = (id, rotulo, props) => el('input', { id, autocomplete: 'off', 'data-rotulo': rotulo, ...props });
    const nome = campo('mnome', 'Nome do mundo', { maxLength: 24, value: `Mundo ${n + 1}` });
    const semente = campo('msem', 'Semente', { maxLength: 40, placeholder: 'em branco: sorteada' });
    this.#abrir(
      'meio',
      () => this.inicio(),
      el(
        'form.folha.papel',
        {
          onsubmit: (e) => {
            e.preventDefault();
            this.a.criar(nome.value.trim() || 'Mundo', semente.value.trim());
          },
        },
        el('h2', {}, 'Criar mundo'),
        el('label', { htmlFor: 'mnome' }, 'Nome'),
        nome,
        el('label', { htmlFor: 'msem' }, 'Semente'),
        semente,
        el('small', {}, 'A mesma semente dá sempre o mesmo mundo.'),
        el(
          '.linha',
          {},
          this.#botao('Começar', null, { classe: 'grande', tipo: 'submit', inicial: true }),
          this.#botao('Voltar', () => this.inicio()),
        ),
      ),
    );
    nome.select();
  }
  convite(codigo) {
    // chegou por um link
    const outro = () => {
      this.a.limparLink();
      this.inicio();
    };
    this.#abrir(
      'meio',
      outro,
      el(
        '.folha.papel.larga.convite',
        {},
        el(
          '.lista',
          {},
          el('h1', {}, 'Endless Nightmare'),
          el('p', {}, 'Um amigo te chamou para o mundo dele.'),
          el(
            '.linha',
            {},
            this.#botao('Entrar no mundo', () => this.a.entrar(codigo), { classe: 'grande', inicial: true }),
            this.#botao('Outro mundo', outro),
          ),
        ),
        this.#quem(() => this.convite(codigo)),
      ),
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
  ajustes(volta) {
    const caixa = (id, rotulo, chave, padrao, depois) => {
      const c = el('input', {
        id,
        type: 'checkbox',
        checked: prefs.get(chave) ?? padrao,
        'data-foco': id,
        onchange: () => {
          prefs.set(chave, c.checked);
          depois();
        },
      });
      return el('label.ajuste', { htmlFor: id }, el('span', {}, rotulo), c);
    };
    const faixa = (id, rotulo, chave, padrao, min, max, passo, depois) => {
      const c = el('input', {
        id,
        type: 'range',
        min,
        max,
        step: passo,
        value: prefs.get(chave) ?? padrao,
        'data-foco': id,
        oninput: () => {
          prefs.set(chave, Number(c.value));
          depois();
        },
      });
      return el('label.ajuste', { htmlFor: id }, el('span', {}, rotulo), c);
    };
    const som = () => this.a.volume();
    const entrada = () => this.a.ajustes();
    this.#abrir(
      'meio',
      volta,
      el(
        '.folha.papel',
        {},
        el('h2', {}, 'Ajustes'),
        faixa('vol', 'Volume', 'volume', 0.7, 0, 1, 0.05, () => {
          prefs.set('mudo', false);
          const mudo = this.raiz.querySelector('#mudo');
          if (mudo) mudo.checked = false;
          som();
        }),
        caixa('mudo', 'Mudo', 'mudo', false, som),
        faixa('tamanho', 'Tamanho da interface', 'tamanho', 1, 0.85, 1.1, 0.05, entrada),
        faixa('efeitos', 'Tremida e efeitos de tela', 'efeitos', efeitosPadrao(), 0, 1, 0.1, entrada),
        caixa('vibra', 'Vibração', 'vibra', true, entrada),
        faixa('zona', 'Zona morta dos analógicos', 'zona', 1, 0.5, 1.8, 0.1, entrada),
        caixa('inverter', 'Trocar A e B de lugar', 'inverterAB', false, entrada),
        el(
          '.linha',
          {},
          this.#botao('Voltar', volta, { classe: 'grande', inicial: true }),
          document.fullscreenEnabled &&
            this.#botao('Tela cheia', () => {
              const vai = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
              vai?.catch?.(() => {});
            }),
        ),
      ),
    );
  }
  pausa(dados) {
    const { visita, codigo, nome, teste, aviso } = dados;
    const amigos = visita
      ? null
      : codigo
        ? el(
            'section.amigos',
            {},
            el('p', {}, 'Mande o link, ou passe o código:'),
            el('strong.codigo', { 'data-teste': 'codigo' }, codigo),
            this.#botao(
              'Copiar link',
              async (e) => {
                const b = e.currentTarget;
                b.textContent = (await this.a.copiarLink()) ? 'Link copiado' : 'Não deu para copiar: passe o código';
              },
              { classe: 'mostarda' },
            ),
            el('small', {}, 'O mundo fica aberto enquanto você estiver nele. Trocar de aba pausa para todos.'),
          )
        : el(
            'section.amigos',
            {},
            this.#botao('Chamar amigos', () => this.a.abrirSala(), { classe: 'mostarda' }),
            el('small', {}, 'Até 6 pessoas, por link.'),
          );
    const modo = this.a.modo();
    this.#abrir(
      'meio pausa',
      () => this.a.voltar(),
      el(
        '.folha.papel',
        {},
        el(
          'header',
          {},
          el('h2', {}, nome),
          el('button.fecha', { ariaLabel: 'Fechar', 'data-foco': 'fechar', onclick: () => this.a.voltar() }, icone('fecha')),
        ),
        aviso && el('p.erro', { role: 'alert' }, aviso),
        this.#botao('Continuar', () => this.a.voltar(), { classe: 'grande', inicial: true }),
        amigos,
        this.#botao('Ajustes', () => this.ajustes(() => this.pausa(dados)), { classe: 'mostarda' }),
        el(
          'details',
          {},
          el('summary', { 'data-foco': 'controles' }, 'Controles'),
          el('dl', {}, CONTROLES[modo].flatMap(([a, b]) => [el('dt', {}, a), el('dd', {}, b)])),
        ),
        el(
          '.linha',
          {},
          !visita && !teste && this.#botao('Baixar mundo', () => this.a.baixar()),
          this.#botao(visita || teste ? 'Sair' : 'Salvar e sair', () => this.a.sair()),
        ),
        nomesDoGlifo('voltar', modo).length > 0 && el('small', {}, `${nomesDoGlifo('voltar', modo)[0]} volta ao jogo`),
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
