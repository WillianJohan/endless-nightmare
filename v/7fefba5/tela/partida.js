// Começar, deixar, pausar e salvar uma partida.
import { Anfitriao } from './rede/anfitriao.js';
import { diaDe } from '../nucleo/dados/regras.js';
import * as salvar from './salvar.js';
import { app, estado } from './estado.js';
import { aoEvento } from './eventos.js';
import { construir } from './obra.js';
import { limparLink } from './sala.js';
import { reiniciarVitrine, vitrine } from './vitrine.js';
import { chaveDaVista, lembrada, lembrar } from './lembranca.js';

const { prefs } = salvar;
const $ = (id) => document.getElementById(id);
let salvando = null;
let mostrouSalvo = 0;
export const SALVA_A_CADA = 5; // segundos, de relógio: aparelho lento não espera mais
let soltarMundo = null;

function guardarVista() {
  const chave = estado.partida && chaveDaVista(estado.partida);
  const { sel, ini } = app.painel.barra;
  if (chave) prefs.set('vistas', lembrar(prefs.get('vistas'), chave, { magia: estado.magia, angulo: app.cena.angulo, sel, ini }));
}
export async function trancar(id) {
  const { menu } = app;
  destrancar();
  soltarMundo = await salvar.trancar(id);
  if (!soltarMundo) menu.inicio('Este mundo já está aberto em outra aba.');
  return !!soltarMundo;
}
export function destrancar() {
  soltarMundo?.();
  soltarMundo = null;
}
// o que o mundo conta vira som e aviso; quem é ferido com o livro aberto volta ao jogo
export function ouvir(e) {
  aoEvento(e);
  if (e.t === 'ferido' && e.j === estado.partida?.eu?.id) {
    if (e.causa === 'bicho' || e.causa === 'gente') estado.reforma = estado.obra = estado.ordem = null; // não se luta com a peça na mão
    app.painel.ferido();
  }
}
export function comecar(mundo) {
  const { menu, painel } = app;
  const eu = mundo.entrar({ nome: prefs.get('nome'), cor: prefs.get('cor'), skin: prefs.get('skin'), dono: true });
  ligar(
    new Anfitriao(mundo, eu, {
      aoEvento: ouvir,
      aoMudar: pausar,
      aviso: (t) => painel.aviso(t),
      aoPedir: (nome, ok) =>
        menu.perguntar(
          `Alguém chamado ${nome} quer entrar e retomar o personagem ${nome} deste mundo. É a mesma pessoa?`,
          'É, sim',
          () => ok(true),
          () => ok(false),
        ),
    }),
  );
  if (mundo.tempo < 5) painel.aviso('Junte graveto, capim e sílex antes de escurecer.', 'boa');
}
export function ligar(p) {
  const { cena, controles, menu, painel } = app;
  estado.partida = p;
  estado.corpo = { x: p.eu.x, z: p.eu.z, a: 1.5 };
  estado.obra = null;
  estado.reforma = null;
  estado.ordem = null;
  estado.pausaMenu = false;
  estado.salvoEm = performance.now();
  mostrouSalvo = 0;
  painel.visto = {};
  painel.hud.visto = {};
  painel.fecharTudo();
  const chave = p.mundo?.teste ? null : (p.mundo?.id ?? `visita-${p.nome}`);
  painel.mapa.trocarMundo(chave);
  painel.diario.trocarMundo(chave);
  estado.travado = estado.carga = estado.obra = estado.reforma = estado.impulso = null;
  menu.fechar();
  $('painel').hidden = false;
  controles.ligado = true;
  controles.soltar();
  cena.trocarMundo(p.terreno);
  cena.luar(0);
  cena.camera.zoom = cena.camera.zoomQuer = prefs.get('zoom');
  const vista = lembrada(prefs.get('vistas'), chaveDaVista(p));
  estado.magia = vista.magia;
  cena.angulo = vista.angulo;
  painel.barra.sel = vista.sel ?? 0;
  painel.barra.ini = vista.ini ?? 0;
  document.body.classList.remove('virou');
  document.body.classList.add('jogando');
  if (p.mundo?.teste) {
    painel.salvo.textContent = 'Teste: nada é salvo';
    painel.salvo.className = 'salvo foi';
  } else if (painel.salvo.textContent.startsWith('Teste')) {
    painel.salvo.textContent = '';
    painel.salvo.className = 'salvo';
  }
  // as provas do navegador olham o jogo por aqui
  globalThis.jogo = {
    get obra() {
      return estado.obra;
    },
    get partida() {
      return estado.partida;
    },
    get corpo() {
      return estado.corpo;
    },
    get alvo() {
      return estado.alvo;
    },
    cena,
    controles,
    painel,
    salvarJa,
  };
}
// a cena da abertura tem o enquadramento dela: o giro e o zoom de quem joga voltam em ligar()
export function mostrarAbertura() {
  const { cena } = app;
  reiniciarVitrine();
  cena.trocarMundo(vitrine().terreno);
  cena.angulo = 0;
  cena.camera.zoom = cena.camera.zoomQuer = 1;
  cena.luar(1);
}
export function encerrar() {
  const { cena, controles, painel } = app;
  guardarVista();
  estado.partida = null;
  destrancar();
  estado.codigo = null;
  estado.pausaMenu = false;
  $('painel').hidden = true;
  controles.ligado = false;
  controles.soltar();
  document.body.classList.remove('jogando', 'avesso', 'lendo', 'construindo', 'pausado', 'sem-sinal');
  painel.fecharTudo();
  mostrarAbertura();
}
export async function sair() {
  const { menu } = app;
  const p = estado.partida;
  if (!p.visita && !p.mundo.teste) {
    menu.esperando('Salvando…');
    if (!(await salvarJa())) {
      menu.perguntar(
        'Não deu para salvar. Sair mesmo assim e perder o que mudou?',
        'Sair',
        () => {
          p.fechar();
          encerrar();
          menu.inicio();
        },
        () => abrirMenu(),
      );
      return;
    }
  }
  p.fechar();
  encerrar();
  // saindo do teste, o endereço volta ao normal: recarregar não abre outro
  if (p.mundo?.teste) history.replaceState(null, '', location.pathname);
  else limparLink();
  menu.inicio();
}
export function abrirMenu(aviso) {
  const { controles, menu, painel } = app;
  estado.pausaMenu = true;
  controles.ligado = false;
  controles.soltar();
  construir(null);
  estado.reforma = null;
  estado.ordem = null;
  painel.fecharTudo();
  menu.pausa({
    aviso: typeof aviso === 'string' ? aviso : null,
    visita: estado.partida.visita,
    codigo: estado.partida.visita ? null : estado.codigo,
    dia: diaDe(estado.partida.tempo),
    nome: estado.partida.visita ? estado.partida.nome : estado.partida.mundo.nome,
    teste: estado.partida.mundo?.teste,
    salva: SALVA_A_CADA,
  });
  pausar();
  salvarJa(); // parado, o relógio do salvamento não corre
}
export function voltar() {
  const { controles, menu } = app;
  estado.pausaMenu = false;
  controles.ligado = true;
  menu.fechar();
  pausar();
}
// sozinho, o menu pausa; com gente, só esconder a aba pausa
export function pausar() {
  if (estado.partida && !estado.partida.visita)
    estado.partida.pausar(document.hidden || (estado.pausaMenu && !estado.partida.visitas.size));
}

export async function salvarJa() {
  const { painel } = app;
  guardarVista();
  if (!estado.partida || estado.partida.visita || estado.partida.mundo.teste) return true;
  if (salvando) await salvando;
  if (!estado.partida) return true;
  estado.salvoEm = performance.now();
  salvando = salvar.gravar(estado.partida.mundo).then(
    () => {
      const agora = performance.now();
      // o jogo salva toda hora; dizer a cada vez cansaria. Depois de uma falha, a volta aparece sempre
      if (!mostrouSalvo || agora - mostrouSalvo > 30000 || painel.salvo.classList.contains('erro')) {
        mostrouSalvo = agora;
        painel.salvo.textContent = 'Salvo';
        painel.salvo.className = 'salvo foi';
        setTimeout(() => painel.salvo.classList.remove('foi'), 1200);
      }
      return true;
    },
    () => {
      painel.salvo.textContent = 'Não salvou! Baixe o mundo no menu.';
      painel.salvo.className = 'salvo erro';
      return false;
    },
  );
  const ok = await salvando;
  salvando = null;
  return ok;
}
