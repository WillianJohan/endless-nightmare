// O vampiro da noite: chega com cara de gente (`v.humor` é o disfarce), se mostra quando pega alguém fora da luz, morde e some antes do
// sol. Mora em `m.viajantes`, com `v.vampiro` a mais. Disfarçado, nada do que vai para a tela ou para a rede o distingue de quem se perdeu
// à noite. Números em dados/vampiro.js; nascer, luz e amanhecer rodam em sistemas/noturnos.js.
import { DIA, PASSO, ehNoite } from './dados/regras.js';
import { VAMPIRO as D, DIZ_NA_LUZ, TONS, DESPEDIDA, DESISTE, RECUSA, REVELA } from './dados/vampiro.js';
import { ENCANTOS } from './dados/encantos.js';
import { VIAJANTE } from './dados/viajantes.js';
import { CHAMADO, PAPO, falasDaVez } from './dados/conversas.js';
import { novo } from './bolsa.js';
import { soltarBolinhas } from './nivel.js';
import { brigou } from './amizade.js';
import { criarViajante, fogoPerto, inimigos, ir, longe, maisPerto, olhar, rumo, um } from './viajantes.js';

const sorteio = (m, lista) => Math.floor(m.sorte() * lista.length);
const naLuz = (m, x, z, folga = 0) => !!m.terreno.luzForte(x, z, m.tempo, folga);
const FOLGA = 0.6; // quanto ele para antes da beira da luz

// ---- nasce
export function criarVampiro(m, disfarce, x, z, destino) {
  const v = criarViajante(m, disfarce, x, z, destino, 'sede');
  // a conversa começa comum; a pista vem na primeira ou na segunda fala
  const comuns = PAPO[v.humor].neutro.length;
  v.fala = falasDaVez(v.humor, 'sede')[comuns - 1 - Math.floor(m.sorte() * 2)];
  v.tom = um(m, TONS);
  v.vampiro = { revelado: false, lado: m.sorte() < 0.5 ? 1 : -1, perto: 0, esperou: 0, luz: 0, cerco: 0, tiros: 0, puloEm: 0 };
  return v;
}
// o que muda no retrato público depois que ele se mostra
export const retratoDoVampiro = ({ vida, vampiro }) =>
  vampiro.revelado ? { skin: 'viajante_vampiro', arma: null, vida: Math.ceil((vida / D.vida) * 100) } : null;

// ---- o disfarce cai
export function revelar(m, v, quem = null) {
  const x = v.vampiro;
  if (x.revelado) return;
  Object.assign(x, { revelado: true, vira: D.vira, saindo: 0 });
  Object.assign(v, { vida: D.vida * Math.min(1, v.vida / VIAJANTE.vida[v.humor]), hostil: true, foge: false, fugiu: false, indo: false, vitima: null });
  Object.assign(v, { ofertas: [], intencao: null, conversa: 0, golpe: null, alvo: quem?.id ?? null });
  brigou(v, quem?.golem ? null : quem);
  m.evento('vampiroRevelou', v.x, v.z, { v: v.id, n: sorteio(m, REVELA) });
}
// chamado antes de a pancada doer: bater nele desfaz o disfarce, e quem fere da luz só o espanta
export function vampiroApanhou(m, v, quem) {
  revelar(m, v, quem);
  const x = v.vampiro;
  if (!quem || quem.viajante || quem.golem || !m.abrigado(quem) || naLuz(m, v.x, v.z)) return;
  // uma rajada só conta uma vez
  if (x.recua > 0) return;
  Object.assign(x, { recua: D.recua, de: { x: quem.x, z: quem.z } });
  v.golpe = null;
  if (++x.tiros >= D.tiros) desistir(m, v);
}
export function recusarComida(m, v, j) {
  v.comeu = m.tempo;
  v.conversa = m.tempo + 15;
  m.evento('recusouComida', v.x, v.z, { v: v.id, j: j.id, n: sorteio(m, RECUSA) });
  return true;
}

// ---- acaba
function sumir(m, v) {
  m.viajantes.delete(v.id);
  m.evento('virouNevoa', v.x, v.z, { v: v.id });
}
// só rende a quem lutou com ele: a luz e o golem, sozinhos, não deixam nada
export function cairVampiro(m, v) {
  if (!m.viajantes.delete(v.id)) return;
  m.derrotou(v, v.deGente ? 'golpe' : 'luz');
  m.evento('vampiroCaiu', v.x, v.z, { v: v.id });
  if (!v.deGente) return;
  for (const [i, n] of [[ENCANTOS.sede.fragmento, 1], ...D.larga]) m.largar(novo(i, n), v.x, v.z, 0.7);
  soltarBolinhas(m, D.bolinhas, v.x, v.z);
}
function queimar(m, v, parte) {
  const x = v.vampiro;
  const tira = D.vida * parte * PASSO;
  v.vida -= tira;
  x.queimou = (x.queimou ?? 0) + tira;
  if (v.vida <= 0 || x.queimou >= D.vida * parte * 0.5) {
    m.evento('vampiroQueimou', v.x, v.z, { v: v.id, n: Math.max(1, Math.round(x.queimou)) });
    x.queimou = 0;
  }
  if (v.vida <= 0) cairVampiro(m, v);
}
// a luz e o sol, a cada passo, mesmo com ele atordoado
export function claridade(m, v) {
  const x = v.vampiro;
  if (!ehNoite(m.tempo)) return x.revelado ? queimar(m, v, D.sol) : sumir(m, v);
  if (!naLuz(m, v.x, v.z)) return;
  if (x.revelado) return queimar(m, v, D.queima);
  if ((x.luz += PASSO) >= D.denuncia) revelar(m, v, maisPerto(v, m.vivos, D.ve));
}

// ---- andar sem pisar na luz. Devolve se achou por onde ir
const EM_FRENTE = [0, 0.4, -0.4, 0.8, -0.8];
const EM_VOLTA = [0, 0.5, -0.5, 1, -1, 1.6, -1.6, 2.2, -2.2];
function noEscuro(m, v, ang, vel, desvios = EM_VOLTA) {
  for (const d of desvios) {
    const a = ang + d * v.vampiro.lado;
    if (naLuz(m, v.x + Math.cos(a) * 0.9, v.z + Math.sin(a) * 0.9, FOLGA)) continue;
    const { x, z } = v;
    ir(m, v, x + Math.cos(a) * 4, z + Math.sin(a) * 4, vel);
    // ao contornar um tronco, `ir` pode escolher o lado da luz
    if (naLuz(m, v.x, v.z)) Object.assign(v, { x, z });
    return true;
  }
  return false;
}
// pego na luz: corre para o escuro mais perto
function sairDaLuz(m, v) {
  for (let d = 1; d <= 14; d++)
    for (let k = 0; k < 16; k++) {
      const a = (k * Math.PI) / 8;
      const [x, z] = [v.x + Math.cos(a) * d, v.z + Math.sin(a) * d];
      if (!naLuz(m, x, z, 0.3) && !m.terreno.solido(x, z, VIAJANTE.raio, m.tempo)) return ir(m, v, x, z, D.corre);
    }
}
function desistir(m, v) {
  v.indo = true;
  m.evento('vampiroDesistiu', v.x, v.z, { v: v.id, n: sorteio(m, DESISTE) });
}
function despedir(m, v) {
  v.indo = true;
  m.evento('despediu', v.x, v.z, { v: v.id, n: sorteio(m, DESPEDIDA) });
}
function irEmbora(m, v, gente) {
  const x = v.vampiro;
  const j = maisPerto(v, gente, Infinity);
  if (!j || longe(v, j) > 16 || (x.saindo = (x.saindo ?? 0) + PASSO) > 9) return sumir(m, v);
  noEscuro(m, v, rumo(j, v), x.revelado ? D.corre : D.vel);
}
// chama uma vez, do mesmo jeito que quem se perdeu
function chamar(m, v, j) {
  if (v.chamou || longe(v, j) > D.chama || !m.terreno.ve(v, j, m.tempo)) return;
  v.chamou = true;
  m.evento('chamouGente', v.x, v.z, { v: v.id, humor: v.humor, n: sorteio(m, CHAMADO[v.humor]), j: j.id });
}

// o que se diz perto da luz; `k` é a vez, para não repetir a frase
function falarDaLuz(m, v, qual, k) {
  const [de, quantas] = DIZ_NA_LUZ[qual];
  m.evento('pertoDaLuz', v.x, v.z, { v: v.id, n: de + (k % quantas) });
}
// a pista do disfarçado: com a pessoa na luz, ele para na beira e diz que prefere ficar ali
function ficarNaBeira(m, v) {
  const x = v.vampiro;
  const { espera, cada, vezes } = D.beira;
  x.beira = (x.beira ?? 0) + PASSO;
  if ((x.disse ?? 0) >= vezes || x.beira < espera + cada * (x.disse ?? 0) || v.conversa > m.tempo) return;
  falarDaLuz(m, v, 'ficou', x.disse ?? 0);
  x.disse = (x.disse ?? 0) + 1;
}

// ---- disfarçado: chega perto, conversa e espera a hora. Não pisa na luz forte: fica na beira, olhando
function disfarcar(m, v, gente) {
  const x = v.vampiro;
  if (DIA.total - (m.tempo % DIA.total) < D.recolhe) return despedir(m, v);
  const j = maisPerto(v, gente.filter((o) => !o.dorme && !(o.paz > 0)), D.procura);
  if (!j) return despedir(m, v);
  chamar(m, v, j);
  if ((v.chamou || x.disse) && (x.esperou += PASSO) > D.espera && !(v.conversa > m.tempo)) return despedir(m, v);
  if (longe(v, j) <= D.encosta || !noEscuro(m, v, rumo(v, j), D.vel, EM_FRENTE)) {
    olhar(v, j);
    if (naLuz(m, j.x, j.z)) ficarNaBeira(m, v);
  }
  // o bote é contra uma pessoa: se outra chegou mais perto, começa de novo
  if (x.mira !== j.id) Object.assign(x, { mira: j.id, perto: 0 });
  if (longe(v, j) > D.bote.perto || m.abrigado(j) || !m.terreno.ve(v, j, m.tempo)) return;
  if ((x.perto += PASSO) > (v.ouviu ? D.bote.falando : D.bote.calado)) revelar(m, v, j);
}

// ---- revelado
const alcanca = (m, o) => !m.abrigado(o); // quem está na luz forte está a salvo dele
function prepararGarra(m, v, o) {
  const { prepara, alcance } = D.garra;
  olhar(v, o);
  v.golpe = { t: prepara, a: v.a, alvo: o.id };
  m.evento('avisa', v.x, v.z, { v: v.id, em: prepara, a: v.a, raio: alcance, alvo: o.id });
}
function prepararPulo(m, v, o) {
  const P = D.pulo;
  const { x, z } = o;
  if (m.terreno.solido(x, z, VIAJANTE.raio, m.tempo)) return false;
  // nem passa por cima da luz
  if ([0.25, 0.5, 0.75, 1].some((q) => naLuz(m, v.x + (x - v.x) * q, v.z + (z - v.z) * q, 0.2))) return false;
  olhar(v, o);
  v.golpe = { pulo: true, t: P.prepara, a: v.a, x, z, alvo: o.id };
  v.vampiro.puloEm = m.tempo + P.cada;
  m.evento('avisa', x, z, { v: v.id, em: P.prepara + P.voo, a: v.a, raio: P.raio, volta: 1, alvo: o.id });
  return true;
}
function golpeDoVampiro(m, v) {
  const g = v.golpe;
  if ((g.t -= PASSO) > 0) return;
  if (g.pulo) return pular(m, v, g);
  const G = D.garra;
  v.golpe = null;
  v.espera = G.ritmo;
  m.evento('vampiroGarra', v.x, v.z, { v: v.id, a: g.a });
  for (const o of inimigos(m, v)) {
    const d = longe(v, o);
    if (d > G.alcance + 0.3 || (Math.cos(rumo(v, o) - g.a) < 0.35 && d > 0.7) || !alcanca(m, o) || !m.terreno.ve(v, o, m.tempo)) continue;
    m.ferir(o, G.dano, 'vampiro', false, v);
  }
}
function pular(m, v, g) {
  const P = D.pulo;
  if (g.voo === undefined) {
    Object.assign(g, { voo: P.voo, vel: longe(v, g) / P.voo });
    m.evento('vampiroPulou', v.x, v.z, { v: v.id, em: P.voo });
  }
  const falta = longe(v, g);
  if (falta > 0.05) {
    const passo = Math.min(falta, g.vel * PASSO);
    m.terreno.mover(v, ((g.x - v.x) / falta) * passo, ((g.z - v.z) / falta) * passo, VIAJANTE.raio, m.tempo);
  }
  if ((g.voo -= PASSO) > 1e-9) return;
  v.golpe = null;
  v.espera = P.ritmo;
  // barrado no caminho não morde: só vale o lugar que o chão marcou
  const o = longe(v, g) < 0.8 && inimigos(m, v).filter((q) => longe(q, g) <= P.raio + 0.3 && alcanca(m, q) && m.terreno.ve(v, q, m.tempo)).sort((a, b) => longe(a, g) - longe(b, g))[0];
  if (o) {
    const antes = o.vida;
    m.ferir(o, P.dano, 'vampiro', false, v);
    // rolou na hora certa, ou era de pedra: não bebeu nada
    if (o.vida < antes && !o.golem) {
      v.vida = Math.min(D.vida, v.vida + P.cura);
      m.evento('vampiroMordeu', v.x, v.z, { v: v.id, j: o.id, n: P.cura });
      return;
    }
  }
  // errou: fica aberto, e é a hora de bater. Golpe forte não encurta nem estica isto
  Object.assign(v, { atordoado: P.cansa, imune: P.cansa + 1 });
  m.evento('vampiroCansou', v.x, v.z, { v: v.id, em: P.cansa });
}
function lutar(m, v, gente) {
  const x = v.vampiro;
  if (x.recua > 0) {
    x.recua -= PASSO;
    return noEscuro(m, v, rumo(x.de, v), D.corre);
  }
  if (v.indo) return irEmbora(m, v, gente);
  const lista = inimigos(m, v).filter((o) => longe(o, v) < D.ve);
  const expostos = lista.filter((o) => alcanca(m, o));
  const alvo = expostos.find((o) => o.id === v.alvo && longe(o, v) < 9) ?? maisPerto(v, expostos, D.ve) ?? maisPerto(v, lista, D.ve);
  if (!alvo) return desistir(m, v);
  v.alvo = alvo.id;
  const d = longe(v, alvo);
  const para = rumo(v, alvo);
  if (!expostos.length) {
    // todo mundo na luz: ronda a beira e, se ninguém sair, vai embora
    if ((x.cerco += PASSO) > D.cerco) return desistir(m, v);
    if (Math.floor(x.cerco / 4) !== Math.floor((x.cerco - PASSO) / 4)) x.lado = -x.lado;
    noEscuro(m, v, para + (d < 8 ? 1.4 * x.lado : 0), D.cerca);
    return;
  }
  x.cerco = Math.max(0, x.cerco - PASSO * 0.5);
  const ve = m.terreno.ve(v, alvo, m.tempo);
  if (!(v.espera > 0) && ve) {
    if (d >= D.pulo.de && d <= D.pulo.ate && m.tempo >= x.puloEm && prepararPulo(m, v, alvo)) return;
    if (d <= D.garra.alcance * 0.9) return prepararGarra(m, v, alvo);
  }
  // entre um golpe e outro, roda em volta em vez de ficar parado na frente
  if (v.espera > 0 && d < 2.8 && ve) {
    noEscuro(m, v, para + 1.7 * x.lado, D.cerca);
    return olhar(v, alvo);
  }
  if (!noEscuro(m, v, para, D.caca)) olhar(v, alvo);
}

function vampiro(m, v, gente) {
  const x = v.vampiro;
  if (x.vira > 0) return void (x.vira -= PASSO);
  // no ar ele termina o pulo; na terra, a luz manda mais que o golpe
  if (naLuz(m, v.x, v.z) && v.golpe?.voo === undefined) {
    v.golpe = null;
    return sairDaLuz(m, v);
  }
  if (v.golpe) return golpeDoVampiro(m, v);
  if (x.revelado) return lutar(m, v, gente);
  if (v.indo) return irEmbora(m, v, gente);
  disfarcar(m, v, gente);
}

// ---- quem se perdeu de verdade: procura companhia. Com fogo por perto, vai para ele, e aí vale o de sempre
function perdido(m, v, gente) {
  if (!ehNoite(m.tempo) || v.amigos.length || v.hostil || v.foge || v.indo) return false;
  if ([...m.bichos.values()].some((b) => b.alvo === v.id && !b.sumido && !b.morreu && longe(b, v) < 3)) return false;
  const j = maisPerto(v, gente.filter((o) => !o.dorme), D.procura);
  if (!j) return false;
  chamar(m, v, j);
  if (fogoPerto(m, v, 22)) {
    if (!v.agradeceu && naLuz(m, v.x, v.z) && (v.naLuz = (v.naLuz ?? 0) + PASSO) > D.beira.espera) {
      v.agradeceu = true;
      falarDaLuz(m, v, 'entrou', Math.floor(m.sorte() * 9));
    }
    return false;
  }
  if (v.chamou && (v.esperou = (v.esperou ?? 0) + PASSO) > D.espera && !(v.conversa > m.tempo)) {
    despedir(m, v);
    return false;
  }
  if (longe(v, j) > D.encosta) ir(m, v, j.x, j.z, D.vel);
  else olhar(v, j);
  return true;
}
// cuida de quem chegou de noite; devolve false quando quem decide é a regra comum dos viajantes
export function deNoite(m, v, gente) {
  if (v.vampiro) vampiro(m, v, gente);
  return !!v.vampiro || (!!v.perdido && perdido(m, v, gente));
}
