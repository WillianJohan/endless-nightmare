// O laço de cada quadro: andar, atacar, usar, simular, desenhar e salvar de tempos em tempos.
import { GENTE } from '../nucleo/dados/regras.js';
import { velocidade } from '../nucleo/passo.js';
import { andarDaObra, sobeDaObra } from './andarDaObra.js';
import { alturaNaEscada, lajeDe, noAlto, trocarDeAndar } from '../nucleo/andares.js';
import { PECAS } from '../nucleo/dados/itens.js';
import { distPeca } from '../nucleo/terreno.js';
import { foco } from './interface/foco.js';
import { criarObjetivos } from './interface/objetivos.js';
import { andarImpulso, carga, largarCarga, lutar, travado } from './luta.js';
import { PESADO } from '../nucleo/dados/combate.js';
import { semVaga } from '../nucleo/comandos.js';
import { atualizarPerigo } from './perigo.js';
import { mostrarPlacas } from './placas.js';
import { fogosAcabando, mostrarFogos } from './avisoFogo.js';
import * as som from './som.js';
import { AVISOS, climaEm, empurrao, passoNoClima } from '../nucleo/clima.js';
import { app, estado } from './estado.js';
import { acharAlvo, segurando, segurarUso } from './alvo.js';
import { mirarObra } from './obra.js';
import { alvoDaOrdem, dizerOrdem } from './ordem.js';
import { alvoDaReforma, reformar, seguirReforma } from './reforma.js';
import { SALVA_A_CADA, salvarJa } from './partida.js';
import { vitrine } from './vitrine.js';
import { prefs } from './salvar.js';

// diz o que vem quando o tempo muda, uma vez por mudança
let climaDito = '';
function avisarClima(c) {
  const chave = c ? `${c.id}|${c.tipo}` : '';
  if (chave && chave !== climaDito) app.painel.aviso(AVISOS[c.tipo]);
  if (chave || climaDito) climaDito = chave;
}

const DEGRAU = 0.6; // na escada se anda mais devagar
// quem chega em cima pela primeira vez e só acha a escada não sabe por onde começar
let avisou = false;
function avisarAndar(t) {
  const { corpo } = estado;
  if (avisou || !noAlto(corpo.z)) return;
  const [x, z] = [Math.floor(corpo.x), Math.floor(corpo.z)];
  for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (lajeDe(t, x + i, z + j) || t.temPiso(x + i, z + j)) return;
  avisou = true;
  app.painel.aviso('Você está no andar de cima. Construa aqui o que quiser; o chão está na aba Construção do livro.');
}
let antes = performance.now();
let conta = 0;
let desde = antes;
const objetivos = (app.trilha = criarObjetivos());
let vagas = { de: null, v: null, lista: [] };
// o que se pode fabricar mas não cabe: vai em `eu.semVaga` para a interface; só se refaz quando a bolsa muda
function faltaVaga(eu) {
  if (vagas.de !== eu.bolsa || vagas.v !== eu.v) vagas = { de: eu.bolsa, v: eu.v, lista: semVaga(eu) };
  return vagas.lista;
}
export function quadro(agora) {
  const inicio = performance.now();
  requestAnimationFrame(quadro);
  umQuadro(agora);
  app.medidor.quadro(agora, inicio);
}
function umQuadro(agora) {
  const { cena, controles, painel } = app;
  const dt = Math.max(0, Math.min(0.1, (agora - antes) / 1000));
  antes = agora; // o primeiro quadro pode vir com hora de antes da página
  if (document.hidden) return;
  controles.atualizar(dt);
  foco.atualizar(controles.modo === 'controle' || estado.setas);
  // o filme cobre a cena: ela descansa, e o aparelho fica todo para ele
  if (app.menu.cinema?.rodando) {
    som.ambiente(dt, {});
    conta = 0;
    desde = agora;
    return;
  }
  conta++;
  if (agora - desde > 2000) {
    cena.ajustar((conta * 1000) / (agora - desde));
    conta = 0;
    desde = agora;
  }
  if (!estado.partida) {
    atualizarPerigo(dt);
    mostrarFogos([], cena);
    mostrarPlacas(null, cena);
    cena.atualizar(vitrine(dt, cena.camera), dt);
    document.body.classList.toggle('virou', cena.noite > 0.2);
    som.ambiente(dt, { noite: cena.noite * 0.6, fogo: 0.7 });
    return;
  }
  const p = estado.partida;
  const { corpo } = estado;
  let { eu } = p;
  // quem simula mandou para outro lugar: renasceu ou o passo não valeu
  if (corpo.salto !== (eu.salto ?? 0) || corpo.corrige !== (eu.corrige ?? 0)) {
    corpo.x = eu.x;
    corpo.z = eu.z;
    corpo.salto = eu.salto ?? 0;
    corpo.corrige = eu.corrige ?? 0;
    estado.impulso = null;
  }
  if (eu.morto) estado.impulso = null;
  // com o mapa aberto, a direção anda por ele, e quem joga fica onde está
  if (painel.mapa.aberto) painel.mapa.andar(controles.ler().andar, dt);
  p.ler?.(painel.lendo); // sozinho, ler o livro, o mapa ou um baú para o mundo
  const ativo = !p.pausado && !p.lendo && !p.semSinal && !eu.morto && !estado.pausaMenu;
  let andou = false;
  if (ativo) {
    // o que os controles dão é direção na tela; o mundo gira junto com a câmera. Na roda de atitudes ela só aponta
    const [sx, sy] = painel.mapa.aberto || painel.roda.com ? [0, 0] : controles.ler().andar;
    const t = cena.angulo;
    const dx = sx * Math.cos(t) + sy * Math.sin(t);
    const dz = -sx * Math.sin(t) + sy * Math.cos(t);
    const x = corpo.x;
    const z = corpo.z;
    // o golpe e o rolamento tomam o lugar do passo comum enquanto duram
    const corre = controles.correndo && !estado.carga?.mandou;
    const passo = velocidade(eu, corre, p.terreno.naAgua(x, z));
    const impulso = andarImpulso(dt, dx || dz ? passo : 0);
    if (!impulso && (dx || dz)) {
      const vel = passo * (estado.carga?.mandou ? PESADO.anda : 1) * (alturaNaEscada(p.terreno, x, z) ? DEGRAU : 1) * (p.terreno.coberto(x, z) ? 1 : passoNoClima(climaEm(p.terreno, p.tempo, x, z)));
      p.terreno.mover(corpo, dx * vel * dt, dz * vel * dt, GENTE.raio, p.tempo, 'nada');
      corpo.a = Math.atan2(dz, dx);
    }
    const sopro = !impulso && empurrao(p.terreno, p.tempo, x, z);
    if (sopro) p.terreno.mover(corpo, sopro.x * dt, sopro.z * dt, GENTE.raio, p.tempo, 'nada');
    andou = Math.hypot(corpo.x - x, corpo.z - z) > 1e-4;
    if (!impulso && andou && (estado.passo += Math.hypot(corpo.x - x, corpo.z - z)) > 1.1) {
      estado.passo = 0;
      som.tocar(p.terreno.naAgua(corpo.x, corpo.z) ? 'bracada' : 'passo');
    }
    if (trocarDeAndar(p.terreno, corpo)) avisarAndar(p.terreno);
    estado.envio += dt;
    if (estado.envio > 0.045 || !p.visita) {
      if (andou || corpo.pendente || corpo.giro !== corpo.a) {
        p.mandar({ t: 'andar', x: corpo.x, z: corpo.z, a: corpo.a, s: corpo.salto, r: corre ? 1 : 0 });
        corpo.pendente = false;
        corpo.giro = corpo.a;
      }
      estado.envio = 0;
    } else if (andou) corpo.pendente = true;
    seguirReforma();
    const naMira = estado.reforma?.mira && p.terreno.peca(estado.reforma.mira);
    estado.alvo = estado.reforma ? (naMira && !estado.obra ? alvoDaReforma(naMira) : null) : estado.ordem ? alvoDaOrdem() : acharAlvo();
    lutar(dt);
    segurarUso(dt);
    if (estado.obra) mirarObra();
  } else {
    estado.alvo = null;
    largarCarga();
    controles.clicou = false;
    if (eu.morto) {
      reformar(false);
      estado.obra = null;
      estado.ordem = null;
      painel.fecharTudo();
    }
  }

  p.atualizar(dt);
  if (estado.partida !== p) return;
  eu = { ...p.eu, x: corpo.x, z: corpo.z, a: corpo.a };
  if (corpo.salto !== (eu.salto ?? 0)) {
    eu.x = p.eu.x;
    eu.z = p.eu.z;
  }
  eu.semVaga = faltaVaga(p.eu);
  atualizarPerigo(dt);
  const v = {
    tempo: p.tempo,
    eu,
    jogadores: p.jogadores.map((j) => (j.id === eu.id ? eu : j)),
    bichos: p.bichos,
    tiros: p.tiros,
    pocas: p.pocas,
    bolinhas: p.bolinhas,
    viajantes: p.viajantes,
    golens: p.golens,
    pontinhos: p.pontinhos,
    terreno: p.terreno,
    cidade: p.cidade,
    missoes: p.missoes, // as da sala e a relação com as facções
  };
  const { alvo, obra } = estado;
  cena.atualizar(v, dt, obra, !!estado.reforma, sobeDaObra());
  mostrarPlacas(p.terreno, cena, eu, v.cidade);
  mostrarFogos(eu.morto ? [] : fogosAcabando(p.terreno, p.tempo, eu.x, eu.z), cena, obra ? null : alvo, controles.toque, eu);
  painel.atualizar(v, {
    cena,
    alvo,
    segurando: segurando(),
    obra,
    reforma: estado.reforma,
    andar: andarDaObra(),
    ordem: dizerOrdem(),
    dist: (q) => distPeca(q, corpo.x, corpo.z),
    objetivos: objetivos(v, agora, { chave: painel.mapa.explorado.chave, esconde: prefs.get('trilha') === false }),
    travado: travado(),
    carga: carga(),
    magia: estado.magia,
    parado: p.lendo,
  });
  document.body.classList.toggle('pausado', p.pausado && !estado.pausaMenu);
  document.body.classList.toggle('sem-sinal', !!p.semSinal);
  let fogo = 0;
  for (const q of p.terreno.luzes.values()) {
    const perto = 1 - Math.hypot(q.x - corpo.x, q.z - corpo.z) / 12;
    if (perto > fogo && PECAS[q.tipo].cozinha && p.terreno.acesa(q, p.tempo)) fogo = perto;
  }
  avisarClima(cena.clima.agora);
  if (cena.clima.trovao !== null) som.trovao(cena.clima.trovao);
  som.ambiente(dt, { noite: cena.noite, fogo, chuva: cena.clima.ar[0] * (v.terreno.coberto(v.eu.x, v.eu.z) ? 0.35 : 1), vento: cena.clima.ar[4] - 1, v, angulo: cena.angulo, pausado: p.pausado || p.lendo });
  if (!p.visita && !p.pausado && agora - estado.salvoEm > SALVA_A_CADA * 1000) salvarJa();
}
