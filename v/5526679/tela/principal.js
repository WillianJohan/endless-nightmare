// Liga tudo: menus, partida, controles, cena e som. É aqui que mora o laço de cada quadro.
import { Cena } from './cena/cena.js';
import { Controles } from './controles.js';
import { Painel } from './interface/painel.js';
import { Menu } from './interface/menu.js';
import { Anfitriao } from './rede/anfitriao.js';
import { Visita } from './rede/visita.js';
import { abrirSala, entrarNaSala, limparCodigo } from './rede/transporte.js';
import * as salvar from './salvar.js';
import * as som from './som.js';
import { Mundo } from '../nucleo/mundo.js';
import { exportar, importar } from '../nucleo/salvo.js';
import { GENTE, ehNoite } from '../nucleo/dados/regras.js';
import { ITENS, PECAS } from '../nucleo/dados/itens.js';
import { COISAS } from '../nucleo/dados/biomas.js';
import { distPeca } from '../nucleo/terreno.js';
import { novo } from '../nucleo/bolsa.js';

const $ = (id) => document.getElementById(id);
const { prefs } = salvar;
const MOTIVOS = { 'sala-nao-existe': 'Não achei essa sala. Confira o código com quem criou o mundo.', 'sem-internet': 'Não consegui falar com a internet. Confira a conexão e tente de novo.', 'sem-caminho': 'As duas redes não conseguiram se ligar. Tente outra rede, como a do celular.', cheia: 'Esse mundo já está com 6 pessoas.', versao: 'Vocês estão em versões diferentes do jogo. Os dois precisam atualizar a página.', fechou: 'Quem criou o mundo saiu. Ele continua salvo com essa pessoa.', 'outra-aba': 'Você entrou neste mundo por outra aba.', caiu: 'A ligação com o mundo caiu.', demorou: 'A ligação demorou demais. Tente de novo.' };

const cena = new Cena($('jogo'));
let partida = null; let corpo = null; let obra = null; let pausaMenu = false; let desdeSalvo = 0; let salvando = null; let codigo = null; let alvo = null; let segura = -1; let apertou = null; let soltarMundo = null; let repete = 0; let envio = 0; let passo = 0;

const controles = new Controles($('jogo'), {
  aoZoom: (k) => cena.zoom(k),
  aoTocarChao(x, y, clique) { if (!obra) return false; const p = cena.noChao(x, y); obra.mira = p; mirarObra(); if (clique) construir('por'); return true; },
  aoAgir(acao, k) {
    if (!partida) { return; }
    if (acao === 'sair') { if (obra) construir(null); else if (pausaMenu) voltar(); else if (!painel.fecharTudo()) abrirMenu(); return; }
    if (acao === 'usarCancela' || (pausaMenu && acao.startsWith('usar'))) { segura = -1; return; }
    if (pausaMenu) return;
    if (acao === 'fabricar') painel.abrirFabrica();
    else if (acao === 'bolsa') document.body.classList.toggle('bolsa-aberta');
    else if (acao === 'espaco') painel.usarEspaco(k);
    else if (acao === 'girar') construir('girar');
    else if (acao === 'cancelar') construir(null);
    else if (acao === 'usarDesce') { segura = 0; repete = 0; apertou = alvo?.id ?? null; if (alvo?.k !== 'peca') usar(); }
    else if (acao === 'usarSobe') { if (alvo?.k === 'peca' && alvo.id === apertou && segura >= 0 && segura < 0.35) usar(); segura = -1; }
  },
});
const painel = new Painel($('painel'), cena.atlas, { mandar: (c) => partida?.mandar(c), construir, aoMenu: () => abrirMenu(), som: som.tocar, controles });
const menu = new Menu($('telas'), {
  mundos: salvar.listar, async apagar(id) { if (!(await trancar(id))) return; await salvar.apagar(id); destrancar(); menu.inicio(); },
  async jogar(id) { if (!(await trancar(id))) return; try { comecar(new Mundo(await salvar.carregar(id))); } catch { destrancar(); menu.inicio('Não consegui abrir esse mundo.'); } },
  async criar(nome, semente) {
    const m = new Mundo({ id: salvar.novoId(), nome, semente: semente || Math.random().toString(36).slice(2, 10) });
    salvar.pedirGarantia();
    try { await salvar.gravar(m); } catch { menu.inicio('O navegador não deixou salvar o mundo. Pode ser falta de espaço ou janela anônima.'); return; }
    await trancar(m.id); comecar(m);
  },
  async restaurar(arquivo) {
    try {
      const m = new Mundo({ ...importar(await arquivo.text()), id: salvar.novoId() });
      for (const k of m.terreno.registros.keys()) m.terreno.sujos.add(k);
      await salvar.gravar(m); menu.inicio();
    } catch (e) { menu.inicio(e.message || 'Não consegui restaurar.'); }
  },
  async baixar(id) {
    try {
      let cab; let registros;
      if (id) ({ registros, ...cab } = await salvar.carregar(id)); else { partida.mundo.guardarTudo(); cab = partida.mundo.cabecalho(); registros = [...partida.mundo.terreno.registros]; }
      const url = URL.createObjectURL(new Blob([exportar(cab, registros)], { type: 'application/json' }));
      const a = Object.assign(document.createElement('a'), { href: url, download: `${cab.nome.replace(/[^\p{L}\p{N} _-]/gu, '') || 'mundo'} - dia ${cab.dia}.json` });
      a.click(); setTimeout(() => URL.revokeObjectURL(url), 5000);
    } catch { painel.aviso('Não consegui baixar o mundo.', 'forte'); }
  },
  entrar, limparLink, voltar: () => voltar(), volume: som.ajustar, sair,
  async abrirSala() {
    const p = partida; menu.esperando('Abrindo a sala…');
    try { const s = await abrirSala(); if (p !== partida) { s.fechar(); return; } p.abrir(s); codigo = s.codigo; } catch (e) { painel.aviso(MOTIVOS[e.motivo] ?? MOTIVOS['sem-internet'], 'forte'); }
    if (p === partida) abrirMenu();
  },
  async copiarLink() {
    const url = `${location.origin}${location.pathname}#${codigo}`;
    try { if (controles.toque && navigator.share) { await navigator.share({ title: 'Endless Nightmare', url }); return true; } await navigator.clipboard.writeText(url); return true; } catch { return false; }
  },
});
function limparLink() { history.replaceState(null, '', location.pathname + location.search); }

// ---- começar e terminar
async function trancar(id) {
  destrancar(); soltarMundo = await salvar.trancar(id);
  if (!soltarMundo) menu.inicio('Este mundo já está aberto em outra aba.');
  return !!soltarMundo;
}
function destrancar() { soltarMundo?.(); soltarMundo = null; }
function comecar(mundo) {
  const eu = mundo.entrar({ nome: prefs.get('nome'), cor: prefs.get('cor'), dono: true });
  ligar(new Anfitriao(mundo, eu, { aoEvento, aoMudar: pausar, aviso: (t) => painel.aviso(t), aoPedir: (nome, ok) => menu.perguntar(`Alguém chamado ${nome} quer entrar e retomar o personagem ${nome} deste mundo. É a mesma pessoa?`, 'É, sim', () => ok(true), () => ok(false)) }));
  if (mundo.tempo < 5) painel.aviso('Junte graveto, capim e sílex antes de escurecer.', 'forte');
}
let tentando = null;
async function entrar(texto) {
  const c = limparCodigo(texto);
  if (c.length !== 5) { menu.inicio('O código tem 5 letras ou números.'); return; }
  const vez = {}; tentando = vez;
  const desiste = () => { tentando = null; vez.v?.fechar(); limparLink(); menu.inicio(); };
  menu.esperando('Entrando no mundo…', desiste);
  try {
    const link = await entrarNaSala(c);
    if (tentando !== vez) { link.fechar(); return; }
    menu.esperando('Entrando no mundo…', desiste);
    vez.v = new Visita(link, { nome: prefs.get('nome'), cor: prefs.get('cor'), chave: prefs.get('chave') }, {
      aoEvento, reconectar: () => entrarNaSala(c),
      aoPronto(v) { if (partida === v) { corpo = { x: v.eu.x, z: v.eu.z, a: 0 }; painel.aviso('Ligação refeita.'); return; } if (tentando !== vez) return; tentando = null; codigo = c; ligar(v); },
      aoFim(motivo) { if (partida === vez.v) encerrar(); else if (tentando !== vez) return; tentando = null; limparLink(); menu.inicio(MOTIVOS[motivo] ?? MOTIVOS.caiu); },
    });
  } catch (e) { if (tentando === vez) { tentando = null; menu.inicio(MOTIVOS[e.motivo] ?? MOTIVOS['sem-internet']); } }
}
function ligar(p) {
  partida = p; corpo = { x: p.eu.x, z: p.eu.z, a: 1.5 }; obra = null; pausaMenu = false; desdeSalvo = 0;
  painel.visto = {}; painel.fecharTudo(); menu.fechar(); $('painel').hidden = false; controles.ligado = true; controles.soltar();
  cena.trocarMundo(p.terreno); document.body.classList.add('jogando');
  globalThis.jogo = { get partida() { return partida; }, get corpo() { return corpo; }, get alvo() { return alvo; }, cena, controles, painel, salvarJa };
}
function encerrar() {
  partida = null; destrancar(); codigo = null; pausaMenu = false; $('painel').hidden = true; controles.ligado = false; controles.soltar(); document.body.classList.remove('jogando'); painel.fecharTudo();
  cena.trocarMundo(vitrine().terreno);
}
async function sair() {
  const p = partida;
  if (!p.visita) { menu.esperando('Salvando…'); if (!(await salvarJa())) { menu.perguntar('O navegador não conseguiu salvar. Sair mesmo assim e perder o que mudou?', 'Sair', () => { p.fechar(); encerrar(); menu.inicio(); }, () => abrirMenu()); return; } }
  p.fechar(); encerrar(); limparLink(); menu.inicio();
}
function abrirMenu() { pausaMenu = true; controles.ligado = false; controles.soltar(); construir(null); painel.fecharTudo(); menu.pausa({ visita: partida.visita, codigo: partida.visita ? null : codigo, nome: partida.visita ? partida.nome : partida.mundo.nome }); pausar(); }
function voltar() { pausaMenu = false; controles.ligado = true; menu.fechar(); pausar(); }
// sozinho, o menu pausa; com gente, só esconder a aba pausa
function pausar() { if (partida && !partida.visita) partida.pausar(document.hidden || (pausaMenu && !partida.visitas.size)); }

async function salvarJa() {
  if (!partida || partida.visita) return true;
  if (salvando) await salvando;
  if (!partida) return true;
  desdeSalvo = 0;
  salvando = salvar.gravar(partida.mundo).then(() => { painel.salvo.textContent = 'Salvo'; painel.salvo.className = 'salvo foi'; setTimeout(() => painel.salvo.classList.remove('foi'), 1200); return true; }, () => { painel.salvo.textContent = 'Não salvou! Baixe o mundo no menu.'; painel.salvo.className = 'salvo erro'; return false; });
  const ok = await salvando; salvando = null; return ok;
}
document.addEventListener('visibilitychange', () => { som.calar(document.hidden); if (document.hidden) { controles.soltar(); salvarJa(); } pausar(); });
addEventListener('pagehide', () => salvarJa());

// ---- o que acontece no mundo
const TEXTOS = { cheia: 'Sua bolsa está cheia.', semMachado: 'Precisa de um machado na mão.', semFlecha: 'Sem flechas.', quebrou: 'Quebrou de tanto usar.', apagou: 'A tocha acabou.', escuro: 'O escuro está chegando perto. Ache luz!' };
const MEUS = new Set(['pegou', 'vestiu', 'comeu', 'fabricou', 'escuro', 'dormiu', 'apagou']);
function aoEvento(e) {
  const eu = partida?.eu;
  if (!eu) return;
  if (e.t === 'fase') {
    som.tocar(e.fase);
    painel.aviso(e.fase === 'entardecer' ? 'Está escurecendo. Prepare o fogo.' : e.fase === 'noite' ? 'O mundo virou do avesso.' : `Amanheceu. Dia ${e.dia}.`, 'forte');
    return;
  }
  cena.evento(e);
  if (e.t === 'acido' || (e.t === 'ferido' && e.causa === 'acido' && Math.random() > 0.15)) return;
  const meu = e.j === eu.id;
  if (!MEUS.has(e.t) || meu) som.tocar(e.t, Math.max(0, 1 - Math.hypot(e.x - corpo.x, e.z - corpo.z) / 22));
  if (!meu) return;
  if (TEXTOS[e.t]) { painel.aviso(TEXTOS[e.t]); if (e.t === 'cheia' || e.t.startsWith('sem')) som.tocar('nega'); }
  if (e.t === 'pegou') painel.aviso(`+${e.n} ${ITENS[e.i].nome}`);
  if (e.t === 'naoDorme') { som.tocar('nega'); painel.aviso({ dia: 'Só dá para dormir de noite.', semLuz: 'Precisa de luz forte na cama: acenda uma fogueira perto.', cheia: 'Não tem lugar aí.' }[e.motivo]); }
  if (e.t === 'dormiu') painel.aviso('Você vai renascer aqui.');
}

// ---- com o que dá para mexer aqui perto
const PEGA = 2.1;
function acharAlvo() {
  const { terreno: t, tempo, eu } = partida; let melhor = null; let nota = Infinity;
  const olha = (x, z, d, dados) => { const frente = Math.cos(Math.atan2(z - corpo.z, x - corpo.x) - corpo.a); const n = d - frente * 0.35 + (dados.pena ?? 0); if (n < nota) { nota = n; melhor = { x, z, ...dados }; } };
  const bx = Math.floor(corpo.x); const bz = Math.floor(corpo.z);
  const vistas = new Set();
  for (let z = bz - 3; z <= bz + 3; z++) {
    for (let x = bx - 3; x <= bx + 3; x++) {
      const c = t.coisaEm(x, z, tempo);
      if (c && !c.tirado) {
        const f = COISAS[c.tipo]; const d = Math.hypot(x + 0.5 - corpo.x, z + 0.5 - corpo.z);
        if (d < PEGA && (f.da || f.corta)) { const pode = !f.corta || ITENS[eu.mao?.i]?.corta; olha(x + 0.5, z + 0.5, d, { k: 'coisa', cx: x, cz: z, pena: f.corta ? (pode ? 0.3 : 1.2) : 0, texto: f.corta ? (pode ? 'Cortar' : 'Precisa de machado') : `Pegar ${f.nome.toLowerCase()}`, curto: f.corta ? 'Cortar' : 'Pegar', alto: f.corta ? 1.9 : 0.9 }); }
      }
      const p = t.celas.get(`${x},${z}`);
      if (p && !vistas.has(p.id)) {
        vistas.add(p.id); const d = distPeca(p, corpo.x, corpo.z); const f = PECAS[p.tipo];
        if (d < 1.8) {
          const abre = f.luz || f.guarda || f.camas; const verbo = p.tipo === 'portao' ? (p.aberto ? 'Fechar' : 'Abrir') : p.pegou ? 'Recolher' : p.tipo === 'bancada' ? 'Fabricar' : abre ? 'Abrir' : '';
          olha(p.x + f.w / 2, p.z + f.h / 2, d + 0.3, { k: 'peca', id: p.id, p, verbo, pena: verbo ? 0 : 0.9, texto: `${verbo ? `${verbo} ${f.nome.toLowerCase()} · ` : ''}segure para desmontar`, curto: verbo || 'Desmontar', alto: Math.min(2.2, f.h > 1 ? 2.2 : 1.2) });
        }
      }
    }
  }
  for (const [dx, dz] of [[0, 0], [2.5, 0], [-2.5, 0], [0, 2.5], [0, -2.5]]) {
    const k = `${Math.floor((corpo.x + dx) / 32)},${Math.floor((corpo.z + dz) / 32)}`;
    if (vistas.has(k)) continue;
    vistas.add(k);
    for (const s of Object.values(t.registros.get(k)?.soltos ?? {})) { const d = Math.hypot(s.x - corpo.x, s.z - corpo.z); if (d < PEGA) olha(s.x, s.z, d, { k: 'solto', id: s.id, pena: s.i === 'trouxa' ? -1.5 : -0.2, texto: s.i === 'trouxa' ? `Trouxa de ${s.de}` : `Pegar ${ITENS[s.i].nome.toLowerCase()}`, curto: 'Pegar', alto: 0.8 }); }
  }
  return melhor;
}
function usar() {
  if (!alvo || !partida || partida.eu.morto) return;
  if (alvo.k === 'solto') partida.mandar({ t: 'usar', k: 'solto', id: alvo.id });
  else if (alvo.k === 'coisa') partida.mandar({ t: 'usar', k: 'coisa', x: alvo.cx, z: alvo.cz });
  else {
    const { p } = alvo; const f = PECAS[p.tipo];
    if (p.tipo === 'portao' || p.pegou) partida.mandar({ t: 'usar', k: 'peca', id: p.id });
    else if (p.tipo === 'bancada') painel.abrirFabrica(true);
    else if (f.luz || f.guarda || f.camas) { som.tocar('toque'); painel.abrirJanela(p); }
  }
}

// ---- construir
function construir(o) {
  if (o === null) { obra = null; return; }
  if (o === 'girar') { if (obra) obra.v = !obra.v; return; }
  if (o === 'por') {
    if (!obra) return;
    mirarObra();
    if (!obra.cabe) { som.tocar('nega'); painel.aviso('Não cabe aqui.'); return; }
    partida.mandar({ t: 'construir', p: obra.tipo, x: obra.x, z: obra.z, v: obra.v });
    if (obra.tipo !== 'cerca') obra = null; else if (!Object.entries(PECAS.cerca.receita).every(([i, n]) => partida.eu.bolsa.reduce((s, e) => s + (e?.i === i ? e.n : 0), 0) >= n * (partida.visita ? 2 : 1))) obra = null;
    return;
  }
  const d = PECAS[o];
  obra = { tipo: o, v: false, mira: controles.toque ? { x: corpo.x + Math.cos(corpo.a) * (1.4 + d.w / 2), z: corpo.z + Math.sin(corpo.a) * (1.4 + d.h / 2) } : null };
  mirarObra();
  painel.aviso(controles.toque ? 'Toque onde quer construir e confirme.' : 'Clique para construir. R vira, Esc cancela.');
}
function mirarObra() {
  const d = PECAS[obra.tipo]; const m = controles.toque ? obra.mira ?? corpo : cena.noChao(controles.mouse.x, controles.mouse.y);
  let dx = m.x - corpo.x; let dz = m.z - corpo.z; const q = Math.hypot(dx, dz); const max = 4 + Math.max(d.w, d.h) / 2;
  if (q > max) { dx *= max / q; dz *= max / q; }
  obra.x = Math.round(corpo.x + dx - d.w / 2); obra.z = Math.round(corpo.z + dz - d.h / 2);
  const dentro = (j) => j.x > obra.x - 0.25 && j.x < obra.x + d.w + 0.25 && j.z > obra.z - 0.25 && j.z < obra.z + d.h + 0.25;
  obra.cabe = distPeca({ tipo: obra.tipo, x: obra.x, z: obra.z }, corpo.x, corpo.z) <= 5 && partida.terreno.cabe(obra.tipo, obra.x, obra.z, partida.tempo) && (d.passa || (!dentro(corpo) && !partida.jogadores.some((j) => j.on && !j.morto && j.id !== partida.eu.id && dentro(j)) && !partida.bichos.some((b) => !b.sumido && dentro(b))));
}

// ---- primeiros passos: uma dica de cada vez, só no primeiro dia
function dicaDe(v) {
  if (partida.visita || v.tempo > 600 || v.eu.morto) return null;
  const tem = (i) => [...v.eu.bolsa, v.eu.mao].some((e) => e?.i === i); const n = (i) => v.eu.bolsa.reduce((s, e) => s + (e?.i === i ? e.n : 0), 0);
  const pecas = [...v.terreno.celas.values()]; const t = controles.toque;
  if (!tem('machado') && !pecas.length) return n('graveto') >= 2 && n('silex') >= 2 ? `Faça um machado${t ? ' no martelo' : ': aperte C'}` : `Junte 2 gravetos e 2 sílex${t ? '' : ' com a tecla E'}`;
  if (!pecas.some((p) => PECAS[p.tipo].luz)) return n('graveto') >= 3 && n('capim') >= 4 ? 'Faça uma fogueira: aba Luz' : 'Junte 3 gravetos e 4 capins para a fogueira';
  if (v.tempo < 440) return 'Junte graveto e tora para alimentar o fogo de noite';
  return ehNoite(v.tempo) ? 'Fique dentro do círculo de luz e alimente o fogo' : null;
}

// ---- cena de fundo do menu
let fundo = null;
function vitrine() {
  if (fundo) return fundo;
  const m = new Mundo({ semente: 'vitrine', tempo: 452 }); const j = m.entrar({ nome: 'x', dono: true, cor: 2 });
  const poe = (tipo, x, z) => { const d = PECAS[tipo]; for (let b = -1; b <= d.h; b++) for (let a = -1; a <= d.w; a++) if (m.terreno.coisaEm(x + a, z + b, 0)) m.terreno.tirar(x + a, z + b, -1); m.terreno.por({ id: `${Math.floor(x / 32)},${Math.floor(z / 32)}|c${m.prox++}`, tipo, x, z, vida: 1, fogo: { r: 1e9, em: 0 } }); };
  poe('fogueiraPedra', 1, 1); poe('barraca', 3, -2); poe('bau', 6, 1); j.mao = novo('espadaPedra'); j.a = 2; j.x = 3.6; j.z = 2.6;
  fundo = { terreno: m.terreno, eu: { ...j, x: -3.2, z: 1.2 }, jogadores: [j], bichos: [], tiros: [], pocas: [], tempo: 470 };
  return fundo;
}

// ---- cada quadro
let antes = performance.now(); let conta = 0; let desde = antes;
function quadro(agora) {
  requestAnimationFrame(quadro);
  const dt = Math.max(0, Math.min(0.1, (agora - antes) / 1000)); antes = agora; // o primeiro quadro pode vir com hora de antes da página
  if (document.hidden) return;
  conta++;
  if (agora - desde > 2000) { cena.ajustar((conta * 1000) / (agora - desde)); conta = 0; desde = agora; }
  if (!partida) { cena.atualizar(vitrine(), dt); som.ambiente(dt, { noite: 0.6, fogo: 0.7 }); return; }
  const p = partida; let { eu } = p;
  // quem simula mandou para outro lugar: renasceu ou o passo não valeu
  if (corpo.salto !== (eu.salto ?? 0) || corpo.corrige !== (eu.corrige ?? 0)) { corpo.x = eu.x; corpo.z = eu.z; corpo.salto = eu.salto ?? 0; corpo.corrige = eu.corrige ?? 0; }
  const ativo = !p.pausado && !p.semSinal && !eu.morto && !pausaMenu;
  let andou = false;
  if (ativo) {
    const [dx, dz] = controles.direcao();
    if (dx || dz) {
      const x = corpo.x; const z = corpo.z;
      p.terreno.mover(corpo, dx * GENTE.vel * dt, dz * GENTE.vel * dt, GENTE.raio, p.tempo);
      corpo.a = Math.atan2(dz, dx); andou = Math.hypot(corpo.x - x, corpo.z - z) > 1e-4;
      if (andou && (passo += Math.hypot(corpo.x - x, corpo.z - z)) > 1.1) { passo = 0; som.tocar('passo'); }
    }
    envio += dt;
    if (envio > 0.045 || !p.visita) { if (andou || corpo.pendente || corpo.giro !== corpo.a) { p.mandar({ t: 'andar', x: corpo.x, z: corpo.z, a: corpo.a, s: corpo.salto }); corpo.pendente = false; corpo.giro = corpo.a; } envio = 0; } else if (andou) corpo.pendente = true;
    alvo = acharAlvo();
    corpo.recarga = Math.max(0, (corpo.recarga ?? 0) - dt);
    if (controles.atacando && !obra && !corpo.recarga) {
      controles.clicou = false;
      let a = corpo.a;
      if (controles.toque) { const perto = p.bichos.filter((b) => !b.sumido).map((b) => [Math.hypot(b.x - corpo.x, b.z - corpo.z), b]).sort((m, n) => m[0] - n[0])[0]; const longe = ITENS[eu.mao?.i]?.mao?.longe ?? 4; if (perto && perto[0] < longe) a = Math.atan2(perto[1].z - corpo.z, perto[1].x - corpo.x); } else if (!controles.teclas.has('Space')) { const c = cena.noChao(controles.mouse.x, controles.mouse.y); a = Math.atan2(c.z - corpo.z, c.x - corpo.x); }
      corpo.a = a; corpo.giro = a; p.mandar({ t: 'atacar', a }); corpo.recarga = 0.1;
    }
    if (segura >= 0) {
      segura += dt;
      if (alvo?.k === 'peca') { if (alvo.id === apertou && segura >= 1) { // só desmonta o que já estava na mira ao apertar
         p.mandar({ t: 'desmontar', id: alvo.id }); segura = -1; painel.fecharJanela(); } } else if ((repete += dt) > 0.12) { repete = 0; if (segura > 0.2) usar(); }
    }
    if (obra) mirarObra();
  } else { alvo = null; if (eu.morto) { obra = null; painel.fecharTudo(); } }

  p.atualizar(dt);
  if (partida !== p) return;
  eu = { ...p.eu, x: corpo.x, z: corpo.z, a: corpo.a };
  if (corpo.salto !== (eu.salto ?? 0)) { eu.x = p.eu.x; eu.z = p.eu.z; }
  const v = { tempo: p.tempo, eu, jogadores: p.jogadores.map((j) => (j.id === eu.id ? eu : j)), bichos: p.bichos, tiros: p.tiros, pocas: p.pocas, terreno: p.terreno };
  cena.atualizar(v, dt, obra);
  painel.atualizar(v, { cena, alvo, segurando: alvo?.k === 'peca' && alvo.id === apertou && segura > 0.35 ? segura : 0, obra, dist: (q) => distPeca(q, corpo.x, corpo.z), dica: dicaDe(v) });
  document.body.classList.toggle('pausado', p.pausado && !pausaMenu); document.body.classList.toggle('sem-sinal', !!p.semSinal);
  const fogo = Math.max(0, ...[...p.terreno.luzes.values()].filter((q) => PECAS[q.tipo].cozinha && p.terreno.acesa(q, p.tempo)).map((q) => 1 - Math.hypot(q.x - corpo.x, q.z - corpo.z) / 12));
  som.ambiente(dt, { noite: cena.noite, fogo });
  if (!p.visita && !p.pausado && (desdeSalvo += dt) > 10) salvarJa();
}
for (const e of ['pointerdown', 'keydown']) addEventListener(e, som.acordar);
cena.trocarMundo(vitrine().terreno);
requestAnimationFrame(quadro);
$('carga').remove();
const convite = limparCodigo(location.hash.slice(1));
if (convite.length === 5) menu.convite(convite); else menu.inicio();
addEventListener('hashchange', () => { const c = limparCodigo(location.hash.slice(1)); if (!partida && c.length === 5) menu.convite(c); });
globalThis.pronto = true;
