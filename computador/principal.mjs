// O jogo numa janela própria. O endereço jogo://app nunca pode mudar: é nele que ficam guardados os mundos de quem joga.
import { app, BrowserWindow, dialog, Menu, net, protocol, session, shell } from 'electron';
import { join, normalize, sep } from 'node:path';
import { pathToFileURL } from 'node:url';

const JOGO = join(import.meta.dirname, 'jogo');
const INICIO = 'jogo://app/';
const REPO = 'WillianJohan/stitchlight';
const PERMITIDO = new Set(['fullscreen', 'clipboard-sanitized-write', 'pointerLock']);
// --prova: abre, espera o jogo ficar pronto e sai com 0 ou 1; é o que a montagem roda em cada sistema
const PROVA = process.argv.includes('--prova');

protocol.registerSchemesAsPrivileged([
  { scheme: 'jogo', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } },
]);

// o jogo já se chamou Endless Nightmare, e os mundos de quem joga estão na pasta com esse nome: ela não muda
if (!app.commandLine.hasSwitch('user-data-dir')) app.setPath('userData', join(app.getPath('appData'), 'Endless Nightmare'));

let janela = null;

function servir(pedido) {
  const { host, pathname } = new URL(pedido.url);
  const arquivo = normalize(join(JOGO, decodeURIComponent(pathname === '/' ? '/index.html' : pathname)));
  if (host !== 'app' || !arquivo.startsWith(JOGO + sep)) return new Response(null, { status: 404 });
  return net.fetch(pathToFileURL(arquivo).href).catch(() => new Response(null, { status: 404 }));
}

function abrir() {
  janela = new BrowserWindow({
    width: 1280,
    height: 720,
    minWidth: 800,
    minHeight: 480,
    show: false,
    backgroundColor: '#17121a',
    icon: join(JOGO, 'icones/512.png'),
    // o som da abertura não precisa esperar um clique, e quem é dono da sala continua simulando com a janela atrás
    webPreferences: { autoplayPolicy: 'no-user-gesture-required', backgroundThrottling: false },
  });
  const pagina = janela.webContents;
  janela.once('ready-to-show', () => {
    janela.maximize();
    janela.show();
  });
  janela.on('closed', () => (janela = null));
  pagina.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://')) shell.openExternal(url);
    return { action: 'deny' };
  });
  pagina.on('will-navigate', (e) => {
    if (!e.url.startsWith(INICIO)) e.preventDefault();
  });
  pagina.on('before-input-event', (e, tecla) => {
    if (tecla.type !== 'keyDown' || tecla.key !== 'F11') return;
    e.preventDefault();
    janela.setFullScreen(!janela.isFullScreen());
  });
  if (PROVA) provar(pagina);
  janela.loadURL(INICIO);
}

// app instalado não se atualiza sozinho, e versões diferentes não jogam juntas: avisa quando saiu outra
async function avisarVersaoNova() {
  try {
    const r = await net.fetch(`https://api.github.com/repos/${REPO}/releases/latest`);
    if (!r.ok) return;
    const { tag_name: tag } = await r.json();
    // a versão sai como v261228.1432, e o pacote a guarda como 26.1228.1432 (preparar.mjs)
    const nova = (tag.match(/^v(\d\d)(\d{4})\.(\d{4})$/) ?? []).slice(1).map(Number);
    const minha = app.getVersion().split('.').map(Number);
    const i = nova.findIndex((n, k) => n !== minha[k]);
    if (i < 0 || !(nova[i] > minha[i]) || !janela) return;
    const { response } = await dialog.showMessageBox(janela, {
      type: 'info',
      title: 'Stitchlight',
      message: `Saiu a versão ${tag.replace(/^v/, '')} do jogo`,
      detail: 'Para jogar com amigos, todos precisam estar na mesma versão. Seus mundos continuam guardados.',
      buttons: ['Baixar', 'Agora não'],
      cancelId: 1,
    });
    if (response === 0) shell.openExternal(`https://github.com/${REPO}/releases/latest`);
  } catch {
    // sem internet: joga com a versão que tem
  }
}

function provar(pagina) {
  const erros = [];
  const sair = (codigo, texto) => {
    console.log(texto);
    app.exit(codigo);
  };
  pagina.on('console-message', (e) => e.level === 'error' && erros.push(e.message));
  pagina.on('render-process-gone', (_, d) => sair(1, `a página caiu: ${d.reason}`));
  setTimeout(() => sair(1, `o jogo não ficou pronto\n${erros.join('\n')}`), 90_000);
  pagina.on('did-finish-load', async () => {
    while (!(await pagina.executeJavaScript('globalThis.pronto === true'))) await new Promise((ok) => setTimeout(ok, 250));
    await new Promise((ok) => setTimeout(ok, 3000)); // alguns quadros desenhados
    sair(erros.length ? 1 : 0, erros.length ? `erros:\n${erros.join('\n')}` : `pronto: ${process.platform} ${process.arch} ${app.getVersion()}`);
  });
}

// duas janelas do jogo escreveriam nos mesmos mundos
if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', () => {
    if (janela?.isMinimized()) janela.restore();
    janela?.focus();
  });
  app.on('window-all-closed', () => app.quit());
  // sem await aqui: o Electron só fica pronto depois que este arquivo termina de carregar
  app.whenReady().then(() => {
    // no Mac o menu traz o Cmd+Q e o colar; nos outros ele só atrapalha (Ctrl+W fecharia o jogo no meio da luta)
    Menu.setApplicationMenu(process.platform === 'darwin' ? Menu.buildFromTemplate([{ role: 'appMenu' }, { role: 'editMenu' }]) : null);
    protocol.handle('jogo', servir);
    session.defaultSession.setPermissionRequestHandler((_, qual, responder) => responder(PERMITIDO.has(qual)));
    abrir();
    if (!PROVA) avisarVersaoNova();
  });
}
