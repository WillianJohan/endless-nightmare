// Liga tudo: cena, controles, painel e menu. O que cada um faz está no módulo do assunto.
import { Cena } from './cena/cena.js';
import { Controles } from './controles.js';
import { Painel } from './interface/painel.js';
import { Menu } from './interface/menu.js';
import { Medidor } from './interface/medidor.js';
import { foco } from './interface/foco.js';
import { abrirTeclado, noTeclado } from './interface/teclado.js';
import { limparCodigo } from './rede/transporte.js';
import * as som from './som.js';
import { efeitosPadrao, prefs, tamanhoPadrao } from './salvar.js';
import { app, estado } from './estado.js';
import { apertarUso, soltarUso } from './alvo.js';
import { quadro } from './laco.js';
import { carregar, especial, magia, rolar, soltarCarga, travar, trocarAlvo, trocarEspecial, trocarMagia } from './luta.js';
import * as mundos from './mundos.js';
import { lerTeste, mundoDeTeste } from './modoTeste.js';
import { construir, mirarObra } from './obra.js';
import { cancelarOrdem, comecarOrdem, tocarNaOrdem } from './ordem.js';
import { agirNaReforma, construirDoLivro, pegarNaTela, reformar, soltarNaTela } from './reforma.js';
import { abrirMenu, comecar, mostrarAbertura, pausar, sair, salvarJa, voltar } from './partida.js';
import { abrirSalaDoMundo, copiarLink, entrar, limparLink } from './sala.js';

const $ = (id) => document.getElementById(id);
const escreve = (e) => e?.matches?.('input[type=text], input:not([type])');

// o que está na frente da pessoa decide o sentido dos botões
function contexto() {
  const { painel } = app;
  if (document.querySelector('.tecladotela')) return 'texto';
  if (document.querySelector('dialog[open], #telas:not([hidden])') || !estado.partida) return 'menu';
  if (painel.roda.aberta) return 'roda';
  if (painel.mapa.aberto) return 'mapa';
  if (painel.temJanela) return 'janela';
  return estado.obra || estado.reforma ? 'obra' : 'jogo';
}

// telas fora do jogo, pergunta e teclado na tela
function noMenu(acao, k) {
  const { menu } = app;
  if (acao === 'mover') {
    estado.setas = true;
    foco.mover(k);
  } else if (acao === 'confirmar') {
    if (escreve(foco.el)) abrirTeclado(foco.el, { rotulo: foco.el.dataset.rotulo });
    else foco.confirmar();
  } else if (acao === 'voltar') {
    if (document.querySelector('.tecladotela')) noTeclado('voltar');
    else {
      const pergunta = document.querySelector('dialog[open]');
      if (pergunta) pergunta.close('nao');
      else menu.voltar();
    }
  } else if (acao === 'apagar') noTeclado('apagar');
  else if (acao === 'espacoTexto') noTeclado('espaco');
  else if (acao === 'pronto') noTeclado('pronto');
  else if (acao === 'rolar2') foco.raiz()?.querySelector('.rola')?.scrollBy(0, k[1]);
}

function aoAgir(acao, k) {
  const { painel, controles } = app;
  som.acordar();
  if (acao === 'rolar' || acao === 'rolarSobe') controles.correndo = acao === 'rolar'; // segurar o dash corre
  const onde = contexto();
  if (onde === 'menu' || onde === 'texto') {
    estado.segura = -1;
    noMenu(acao, k);
    return;
  }
  if (acao === 'rolarSobe') return;
  // o que o teclado abre já mostra onde o Enter escolhe; o primeiro toque do mouse apaga
  if (controles.modo === 'teclado' && ['usarDesce', 'livro', 'bolsa', 'nivel'].includes(acao)) estado.setas = true;
  if (acao === 'menu') {
    if (estado.reforma) agirNaReforma('cancelar');
    else if (estado.obra) construir(null);
    else if (!painel.fecharTudo() && !cancelarOrdem()) abrirMenu();
  } else if (acao === 'mover') {
    estado.setas = true;
    painel.acao(acao, k);
  } else if (['confirmar', 'voltar', 'usarSlot', 'largarSlot', 'abaAnterior', 'abaProxima', 'rolar2', 'zoomMapa', 'tirarMarca', 'simbolo'].includes(acao)) {
    if (acao === 'confirmar' && escreve(foco.el)) abrirTeclado(foco.el, { rotulo: foco.el.dataset.rotulo });
    else painel.acao(acao, k);
  } else if (acao === 'livro') painel.abrirFabrica();
  else if (acao === 'mapa') painel.abrirMapa();
  else if (acao === 'bolsa') painel.abrirFabrica();
  else if (acao === 'nivel') painel.abrirNivel();
  else if (acao === 'reforma') reformar();
  else if (estado.reforma && ['por', 'cancelar', 'girar', 'desmontar', 'nova', 'outra', 'abaObra', 'virarAba'].includes(acao)) agirNaReforma(acao, k);
  else if (estado.reforma && acao === 'usarDesce') agirNaReforma('por');
  else if (estado.reforma && acao === 'espaco') agirNaReforma('nova', k);
  else if (acao === 'usarCancela') {
    estado.segura = -1;
    if (painel.roda.com && painel.roda.segurada) painel.roda.fechar(false);
  }
  else if (acao === 'usarDesce') apertarUso();
  else if (acao === 'usarSobe') soltarUso();
  else if (acao === 'cliqueSobe') soltarCarga('clique');
  else if (acao === 'pesadoSobe') soltarCarga('pesado', k);
  else if (acao === 'rodaSobe') {
    if (painel.roda.aberta && !painel.roda.com) painel.aplicarRoda(painel.roda.fechar(!k));
  } else if (acao === 'apontar') painel.roda.apontar(k);
  else if (estado.partida.eu.morto) return;
  else if (acao === 'rodaDesce') painel.roda.abrir(estado.magia);
  else if (acao === 'girar') construir('girar');
  else if (acao === 'cancelar') estado.ordem ? cancelarOrdem() : construir(null);
  else if (acao === 'por') construir('por');
  else if (acao === 'ajuste' && estado.obra) {
    const [x, y] = estado.obra.ajuste;
    estado.obra.ajuste = [Math.max(-4, Math.min(4, x + k[0])), Math.max(-4, Math.min(4, y + k[1]))];
    mirarObra();
  } else if (acao === 'cliqueDesce') carregar('clique');
  else if (acao === 'pesadoDesce') carregar('pesado');
  else if (acao === 'inclinar') {
    const q = cena.camera.inclinaQuer;
    prefs.set('inclina', cena.inclinar(q > 0.95 ? 0 : q + 0.5));
  } else if (acao === 'rolar') rolar();
  else if (acao === 'especial') especial();
  else if (acao === 'magia') magia();
  else if (acao === 'trocarMagia') trocarMagia(k);
  else if (acao === 'trocarEspecial') {
    if (painel.roda.aberta) painel.roda.fechar(false);
    trocarEspecial();
  }
  else if (acao === 'travar') {
    travar();
    controles.travado = !!estado.travado;
  } else if (acao === 'trocarAlvo') trocarAlvo(k);
  else if (acao === 'barra') painel.barra.mover(k);
  else if (acao === 'virarBarra') painel.barra.virar();
  else if (acao === 'usarItem') painel.usarEspaco(painel.barra.sel);
  else if (acao === 'espaco') {
    // os números valem para os espaços que estão à mostra
    const q = painel.barra.espacoDe(k);
    if (q === null) return;
    painel.barra.sel = q;
    painel.usarEspaco(q);
  }
}

const cena = (app.cena = new Cena($('jogo')));
const controles = (app.controles = new Controles($('jogo'), {
  contexto,
  aoAgir,
  // k > 1 afasta; 0 é o botão: passa para o próximo degrau
  aoZoom(k) {
    if (!estado.partida || estado.pausaMenu) return;
    const agora = cena.camera.zoomQuer;
    prefs.set('zoom', cena.zoom(k || agora / ([0.5, 1, 1.5].find((z) => z > agora + 0.05) ?? 0.3)));
  },
  aoGirar(delta, inclina = 0) {
    if (!estado.partida || estado.pausaMenu) return;
    cena.girar(delta);
    if (inclina) prefs.set('inclina', cena.inclinar(cena.camera.inclinaQuer + inclina));
  },
  aoDigitar: (e) => noTeclado('digitar', e),
  aoEscrever: () => foco.escrever(),
  aoConectar: () => app.painel.aviso('Controle conectado.'),
  aoDesconectar() {
    controles.mudarModo(matchMedia('(pointer: coarse)').matches ? 'toque' : 'teclado');
    const p = estado.partida;
    if (!p) return;
    app.painel.aviso('Controle desligado.', 'forte');
    // sozinho, o jogo espera; com gente junto ele segue com as outras entradas
    if (!p.visita && !p.visitas.size && !estado.pausaMenu) abrirMenu('Controle desligado.');
  },
  aoTocarChao(x, y, clique) {
    if (estado.ordem && !app.painel.temJanela && tocarNaOrdem(x, y)) return true;
    // no modo construção nada vira golpe: o clique pega a peça ou põe a que está na mão
    if (!estado.obra) return !!estado.reforma && (pegarNaTela(x, y) || clique);
    const p = cena.noChao(x, y);
    const [fx, fz] = estado.obra.folga ?? [0, 0];
    estado.obra.mira = { x: p.x + fx, z: p.z + fz };
    mirarObra();
    if (clique) estado.reforma ? agirNaReforma('por') : construir('por');
    return true;
  },
  aoSoltarChao: (x, y) => estado.reforma && soltarNaTela(x, y),
}));
app.painel = new Painel($('painel'), cena.atlas, {
  mandar: (c) => estado.partida?.mandar(c),
  construir,
  construirDoLivro,
  aoOrdem: comecarOrdem,
  aoCancelarOrdem: cancelarOrdem,
  aoMenu: () => abrirMenu(),
  aoRoda(e) {
    if (e.atitude) estado.partida?.mandar({ t: 'atitude', id: e.id, qual: e.atitude });
    else if (e.especial) trocarEspecial();
    else if (e.magia) {
      estado.magia = e.magia;
      app.painel.aviso(`Magia: ${e.nome}.`, '', 'magia');
    } else if (e.k !== undefined) estado.partida?.mandar({ t: 'item', k: e.k, ...(e.m && { m: e.m }) });
  },
  aoAtacar: (desce) => (desce ? carregar('clique') : soltarCarga('clique')),
  aoBotao: aoAgir,
  som: som.tocar,
  controles,
});
const menu = (app.menu = new Menu($('telas'), {
  mundos: mundos.listar,
  apagar: mundos.apagar,
  jogar: mundos.jogar,
  criar: mundos.criar,
  restaurar: mundos.restaurar,
  baixar: mundos.baixar,
  entrar,
  limparLink,
  voltar: () => voltar(),
  volume: som.ajustar,
  sair,
  abrirSala: abrirSalaDoMundo,
  copiarLink,
  modo: () => controles.modo,
  retratoControle: () => controles.gamepad.retrato(),
  ajustes: aplicarAjustes,
  qualidade: (nivel) => cena.escolherQualidade(nivel),
  nivelAgora: () => cena.qualidade.nivel,
  dificuldade: () => estado.partida?.mundo?.dificuldade ?? null,
  mudarDificuldade: (modo) => {
    estado.partida.mundo.dificuldade = modo;
    salvarJa();
  },
}));

app.medidor = new Medidor(cena);
function aplicarAjustes() {
  app.medidor.ligar(!!prefs.get('medidor'));
  controles.zonaMorta = prefs.get('zona') ?? 1;
  controles.inverterAB = !!prefs.get('inverterAB');
  app.painel.arrumarMapa(prefs.get('minimapa') ?? true, prefs.get('lugarMapa'), prefs.get('tamanhoMapa'), !!prefs.get('norteFixo'));
  document.body.classList.toggle('com-camera', !!prefs.get('botoesCamera'));
  cena.inclinar(prefs.get('inclina') ?? 0);
  controles.vibra = prefs.get('vibra') ?? true;
  cena.efeitos = prefs.get('efeitos') ?? efeitosPadrao();
  document.documentElement.style.setProperty('--tamanho', prefs.get('tamanho') ?? tamanhoPadrao());
}
aplicarAjustes();

document.addEventListener('visibilitychange', () => {
  som.calar(document.hidden);
  if (document.hidden) {
    controles.soltar();
    salvarJa();
  }
  pausar();
});
addEventListener('pagehide', () => {
  salvarJa();
  estado.partida?.despedir?.(); // fechando a aba, as visitas sabem na hora
});
for (const e of ['pointerdown', 'keydown']) addEventListener(e, som.acordar);
// o mouse na mão tira o foco desenhado pelas setas
addEventListener('pointerdown', () => (estado.setas = false), true);
mostrarAbertura();
requestAnimationFrame(quadro);
$('carga').remove();
const convite = limparCodigo(location.hash.slice(1));
const teste = lerTeste(location.search);
if (convite.length === 5) menu.convite(convite);
else if (teste) {
  comecar(mundoDeTeste(teste, { nome: prefs.get('nome'), cor: prefs.get('cor'), skin: prefs.get('skin') }));
  if (teste.erros.length) app.painel.aviso(`Teste: não entendi ${teste.erros.join(', ')}`, 'forte');
} else if (prefs.get('viuHistoria')) menu.inicio();
else menu.historia(() => menu.inicio(), { capa: true }); // só na primeira vez neste aparelho, e nunca na frente de um convite
addEventListener('hashchange', () => {
  const c = limparCodigo(location.hash.slice(1));
  if (!estado.partida && c.length === 5) menu.convite(c);
});
globalThis.pronto = true;
