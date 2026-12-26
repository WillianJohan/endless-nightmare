// Telas fora do jogo: começo, mundos, entrar com amigo, pausa e perguntas.
import { el, icone } from './base.js';
import { ROUPAS } from '../cena/arte/gente.js';
import { prefs } from '../salvar.js';

export class Menu {
  constructor(raiz, acoes) { this.raiz = raiz; this.a = acoes; }
  fechar() { this.raiz.replaceChildren(); this.raiz.hidden = true; this.tela = null; }
  #abrir(nome, ...filhos) { this.tela = nome; this.raiz.hidden = false; this.raiz.className = nome; this.raiz.replaceChildren(...filhos.filter(Boolean)); }
  #quem() {
    const nome = el('input', { id: 'nome', maxLength: 14, value: prefs.get('nome'), placeholder: 'Como te chamam?', autocomplete: 'off', oninput: () => prefs.set('nome', nome.value.trim()) });
    const cores = el('.cores', { role: 'group', ariaLabel: 'Cor da roupa' }, ROUPAS.map((c, i) => el('button', { ariaLabel: `Cor ${i + 1}`, ariaPressed: String(i === prefs.get('cor')), style: { background: c }, onclick: (e) => { prefs.set('cor', i); for (const b of cores.children) b.ariaPressed = String(b === e.currentTarget); } })));
    return el('.quem', {}, el('label', { htmlFor: 'nome' }, 'Seu nome'), nome, cores);
  }
  async inicio(erro) {
    let mundos = []; let falha = erro;
    try { mundos = await this.a.mundos(); } catch { falha ??= 'Este navegador não está deixando guardar mundos. Dá para jogar com um amigo, mas não para criar.'; }
    const codigo = el('input.codigo', { id: 'codigo', maxLength: 5, placeholder: 'ABCDE', autocomplete: 'off', autocapitalize: 'characters', spellcheck: false });
    const cartao = (m) => el('li', {}, el('button.mundo', { onclick: () => this.a.jogar(m.id) }, el('strong', {}, m.nome), el('span', {}, `Dia ${m.dia} · ${new Date(m.quando).toLocaleDateString('pt-BR')}`)),
      el('button.menor', { onclick: () => this.a.baixar(m.id) }, 'Baixar'), el('button.menor', { onclick: () => this.perguntar(`Apagar "${m.nome}"? Não dá para desfazer.`, 'Apagar', () => this.a.apagar(m.id)) }, 'Apagar'));
    const arquivo = el('input', { type: 'file', accept: '.json,application/json', hidden: true, onchange: () => arquivo.files[0] && this.a.restaurar(arquivo.files[0]) });
    this.#abrir('inicio', el('.folha.papel', {},
      el('h1', {}, 'Endless Nightmare'), falha && el('p.erro', { role: 'alert' }, falha), this.#quem(),
      el('.colunas', {},
        el('section', {}, el('h2', {}, 'Seus mundos'), mundos.length ? el('ul.mundos', {}, mundos.map(cartao)) : el('p', {}, 'Nenhum mundo ainda.'),
          el('.linha', {}, el('button.grande', { onclick: () => this.criar(mundos.length) }, 'Criar mundo'), el('button.menor', { onclick: () => arquivo.click() }, 'Restaurar arquivo'), arquivo),
          mundos.length > 0 && el('small', {}, 'Os mundos ficam neste navegador. Limpar os dados dele apaga tudo: baixe uma cópia.')),
        el('section', {}, el('h2', {}, 'Mundo de um amigo'), el('form.linha', { onsubmit: (e) => { e.preventDefault(); this.a.entrar(codigo.value); } }, el('label.oculto', { htmlFor: 'codigo' }, 'Código da sala'), codigo, el('button.grande', { type: 'submit' }, 'Entrar')), el('small', {}, 'O código aparece no menu de quem criou o mundo.')))));
  }
  criar(n) {
    const nome = el('input', { id: 'mnome', maxLength: 24, value: `Mundo ${n + 1}`, autocomplete: 'off' });
    const semente = el('input', { id: 'msem', maxLength: 40, placeholder: 'em branco: sorteada', autocomplete: 'off' });
    this.#abrir('meio', el('form.folha.papel.estreita', { onsubmit: (e) => { e.preventDefault(); this.a.criar(nome.value.trim() || 'Mundo', semente.value.trim()); } }, el('h2', {}, 'Criar mundo'), el('label', { htmlFor: 'mnome' }, 'Nome'), nome, el('label', { htmlFor: 'msem' }, 'Semente'), semente, el('small', {}, 'A mesma semente dá sempre o mesmo mundo.'), el('.linha', {}, el('button.grande', { type: 'submit' }, 'Começar'), el('button.menor', { onclick: () => this.inicio() }, 'Voltar'))));
    nome.select();
  }
  convite(codigo) { // chegou por um link
    this.#abrir('meio', el('.folha.papel.estreita', {}, el('h1', {}, 'Endless Nightmare'), el('p', {}, 'Um amigo te chamou para o mundo dele.'), this.#quem(), el('.linha', {}, el('button.grande', { onclick: () => this.a.entrar(codigo) }, 'Entrar no mundo'), el('button.menor', { onclick: () => { this.a.limparLink(); this.inicio(); } }, 'Outro mundo'))));
  }
  esperando(texto, cancelar) { this.#abrir('meio', el('.folha.papel.estreita', { role: 'status' }, el('h2', {}, texto), cancelar && el('button.menor', { onclick: cancelar }, 'Cancelar'))); }
  pausa({ visita, codigo, nome }) {
    const vol = el('input', { id: 'vol', type: 'range', min: 0, max: 1, step: 0.05, value: prefs.get('volume'), oninput: () => { prefs.set('volume', Number(vol.value)); prefs.set('mudo', false); mudo.checked = false; this.a.volume(); } });
    const mudo = el('input', { id: 'mudo', type: 'checkbox', checked: prefs.get('mudo'), onchange: () => { prefs.set('mudo', mudo.checked); this.a.volume(); } });
    const amigos = visita ? null : codigo
      ? el('section.amigos', {}, el('p', {}, 'Mande o link, ou passe o código:'), el('strong.codigo', {}, codigo), el('button.grande', { onclick: async (e) => { const b = e.currentTarget; b.textContent = (await this.a.copiarLink()) ? 'Link copiado' : 'Não deu para copiar: passe o código'; } }, 'Copiar link'), el('small', {}, 'O mundo fica aberto enquanto você estiver nele. Trocar de aba pausa para todos.'))
      : el('section.amigos', {}, el('button.grande', { onclick: () => this.a.abrirSala() }, 'Chamar amigos'), el('small', {}, 'Até 6 pessoas, por link.'));
    this.#abrir('meio', el('.folha.papel.estreita', {}, el('header', {}, el('h2', {}, nome), el('button.fecha', { ariaLabel: 'Fechar', onclick: () => this.a.voltar() }, icone('fecha'))),
      el('button.grande', { onclick: () => this.a.voltar() }, 'Continuar'), amigos,
      el('.som', {}, el('label', { htmlFor: 'vol' }, 'Volume'), vol, el('label', {}, mudo, ' Mudo')),
      el('details', {}, el('summary', {}, 'Controles'), el('dl', {}, [['Andar', 'WASD ou setas'], ['Atacar', 'clique ou espaço'], ['Pegar, cortar, usar', 'E'], ['Desmontar', 'segurar E'], ['Fabricar', 'C'], ['Usar item', '1 a 8 ou clique'], ['Opções do item', 'botão direito'], ['Virar peça', 'R'], ['Aproximar', 'roda do mouse']].flatMap(([a, b]) => [el('dt', {}, a), el('dd', {}, b)]))),
      el('.linha', {}, !visita && el('button.menor', { onclick: () => this.a.baixar() }, 'Baixar mundo'), el('button.menor', { onclick: () => this.a.sair() }, visita ? 'Sair' : 'Salvar e sair'))));
  }
  perguntar(texto, sim, faz, nao = null) {
    const d = el('dialog.papel', { onclose: () => { d.remove(); if (d.returnValue === 'sim') faz(); else nao?.(); } }, el('p', {}, texto), el('form.linha', { method: 'dialog' }, el('button.grande', { type: 'submit', value: 'sim' }, sim), el('button.menor', { type: 'submit', value: 'nao' }, 'Cancelar')));
    document.body.append(d); d.showModal();
  }
}
