// O que um golpe faz num bicho, o desgaste da arma, os tiros que voam e as poças de ácido.
import { libertar } from './cavernas.js';
import { PASSO, RECUO, GENTE, CORPO_FOLGA } from './dados/regras.js';
import { ITENS } from './dados/itens.js';
import { BICHOS, manso } from './dados/bichos.js';
import { corajoso } from './andar.js';
import { ATORDOA, LINHA } from './dados/combate.js';
import { jeitoDe } from './dados/habilidades.js';
import { HUMOR } from './dados/cadeia.js';
import { mudarHumor } from './animo.js';
import { novo } from './bolsa.js';
import { ENCANTOS } from './dados/encantos.js';
import { aoAcertar, largarFragmento } from './encantos.js';
import { VIAJANTE } from './dados/viajantes.js';
import { cair as cairViajante, ferirViajante, viajantesNoMundo } from './viajantes.js';

export const fichaDe = (b) => BICHOS[b.tipo][b.virou ? 'avesso' : 'dia'];
// quão perto do centro de uma pessoa o bicho chega: pelo desenho dos dois, e nunca menos que os raios
export const juntoDe = (b) =>
  b.viajante ? GENTE.corpo * 2 : Math.max(BICHOS[b.tipo].raio + GENTE.raio + CORPO_FOLGA, fichaDe(b).corpo + GENTE.corpo);
// em quem o golpe e o tiro de gente pegam: bicho e viajante que não é aliado de ninguém
export const feriveis = (m) => [...[...m.bichos.values()].filter((b) => !manso(b)), ...viajantesNoMundo(m).filter((v) => !v.dono)];
export const raioDoAlvo = (b) => (b.viajante ? VIAJANTE.raio : fichaDe(b).raio ?? BICHOS[b.tipo].raio);
// viajante em paz: o que se espalha do golpe (onda, rachadura, estouro, fila) passa por ele, para ninguém arrumar briga sem querer
export const emPaz = (b) => !!b.viajante && !b.hostil;
// a luz segura quem não tomou coragem; e quem dorme numa construção protegida ninguém alcança
export const aSalvo = (m, b, j) => !!j.dorme || (m.abrigado(j) && !corajoso(b));

// `golpe`: nivel 0 comum, 1 terceiro do combo ou magia, 2 pesado; `empurra` em blocos, na direção `a`; `enche` a Linha;
// `atordoa` multiplica o tempo parado
export function ferirBicho(m, b, dano, j, golpe = {}) {
  if (b.viajante) return ferirViajante(m, b, dano, j, golpe);
  if (b.vida <= 0 || manso(b)) return;
  if (j && !j.viajante) b.deGente = true;
  if (j) j.paz = 0; // quem acerta um bicho abre mão da paz de quem acabou de renascer
  const { nivel = 0, empurra = 0, a, enche = false, atordoa = 1 } = golpe;
  const extra = aoAcertar(m, b, dano, golpe);
  dano = extra.dano;
  const forte = nivel > 0;
  // quem apanha de alguém na luz, estando no escuro, foge em vez de revidar; se a vida acabar, morre como qualquer um
  const daLuz = !!(b.virou && j && m.abrigado(j) && !m.terreno.luzForte(b.x, b.z, m.tempo));
  b.vida -= dano;
  b.dor = 0.25;
  b.alvo = j?.id ?? b.alvo;
  b.bravo = 12;
  b.come = 0;
  mudarHumor(b, HUMOR.ferido);
  if (enche && j) j.linha = Math.min(LINHA.max, j.linha + (forte ? LINHA.forte : LINHA.golpe));
  m.evento('acertou', b.x, b.z, { b: b.id, n: Math.round(dano), j: j?.id, forte });
  if (b.vida > 0) {
    if (daLuz) espantar(m, b, j);
    else reagir(m, b, j, nivel, empurra, a, atordoa, extra.atordoa);
    return;
  }
  abater(m, b);
}
// o golpe de uma arma: o mesmo ferimento, com o que o material dela põe por cima nos golpes fortes
export function ferirCom(m, b, dano, j, arma, golpe) {
  const jeito = golpe.nivel > 0 ? jeitoDe(arma) : null;
  const vale = b.virou ? dano * (ITENS[arma]?.contraAvesso ?? 1) : dano;
  ferirBicho(m, b, vale, j, { ...golpe, empurra: (golpe.empurra ?? 0) * (jeito?.empurra ?? 1), atordoa: (golpe.atordoa ?? 1) * (jeito?.atordoa ?? 1) });
  if (jeito?.sangra && b.vida > 0 && !b.morreu) sangrarAte(b, vale * jeito.sangra.parte, jeito.sangra.dura, j);
}
// sangramento não soma: fica o mais forte entre o que resta e o novo
function sangrarAte(b, dano, dura, j) {
  if (b.sangra && b.sangra.resta > dano) return;
  b.sangra = { resta: dano, vel: dano / dura, conta: 0, j: j?.id };
}
export function sangrar(m) {
  for (const b of feriveis(m)) {
    const s = b.sangra;
    if (!s || b.sumido || b.morreu) continue;
    const tira = Math.min(s.resta, s.vel * PASSO);
    s.resta -= tira;
    s.conta += tira;
    b.vida -= tira;
    const fim = s.resta <= 1e-6;
    if (fim) b.sangra = null;
    // conta de meio em meio segundo, para o número na tela não virar chuva
    if (fim || b.vida <= 0 || s.conta >= s.vel * 0.5) {
      m.evento('sangrou', b.x, b.z, { b: b.id, n: Math.max(1, Math.round(s.conta)) });
      s.conta = 0;
    }
    if (b.vida > 0) continue;
    if (b.viajante) cairViajante(m, b);
    else abater(m, b);
  }
}
export function abater(m, b, naLuz = false) {
  const larga = b.virou ? fichaDe(b).larga : BICHOS[b.tipo].larga;
  for (const [i, n] of Object.entries(larga)) for (let k = 0; k < n; k++) m.largar(novo(i), b.x, b.z, 0.6);
  largarFragmento(m, b, naLuz);
  if (b.leva) m.largar(b.leva, b.x, b.z, 0.4);
  b.leva = null;
  m.evento('abateu', b.x, b.z, { b: b.id, tipo: b.tipo, virou: b.virou });
  b.morreu = true;
  if (b.tipo === 'guardiao') libertar(m, b.x, b.z);
}
// some no escuro por `seg` segundos; quem traz de volta é o passo dos bichos
export function banir(m, b, seg) {
  Object.assign(b, { sumido: true, fora: seg, recua: 0, golpe: null, emp: null, some: 0, invade: 0, encara: 0, coragem: 0 });
  m.evento('sumiu', b.x, b.z, { b: b.id });
}
// ferido por quem está na luz: foge para longe; insistindo enquanto ele foge ou ainda está arredio, some por mais tempo.
// Nos dois casos ele só some depois de sair da vista (quem leva é o passo dos bichos)
function espantar(m, b, j) {
  if (BICHOS[b.tipo].semMedo) return;
  if (b.recua > 0 || b.receio > 0) b.exilio = true;
  Object.assign(b, { recua: b.recua > 0 ? b.recua : RECUO.dura, de: { x: j.x, z: j.z }, fuga: null, golpe: null, atordoado: 0, emp: null, invade: 0, encara: 0, coragem: 0 });
}
// empurrão e interrupção, cada bicho segundo o seu peso
// `atordoa` multiplica o tempo parado; `pancada` (do encantamento) troca o tempo do golpe comum
function reagir(m, b, j, nivel, empurra, a, atordoa, pancada) {
  const especie = BICHOS[b.tipo];
  if (empurra && a !== undefined) {
    const d = empurra / (fichaDe(b).peso ?? especie.peso);
    b.emp = { x: (Math.cos(a) * d) / 0.15, z: (Math.sin(a) * d) / 0.15, t: 0.15 };
  }
  // a tocha, batendo, espanta a nuvem
  const nuvem = b.virou && especie.avesso.nuvem;
  if (nuvem && j?.mao?.i === 'tocha') {
    b.espantado = nuvem.espanta;
    b.golpe = null;
    return;
  }
  if (nivel < (fichaDe(b).firme ?? especie.firme)) {
    // em quem só o golpe pesado para, a pancada não corta o ataque: estica o tempo em que ele já está aberto, uma vez por abertura
    if (!pancada || !(b.atordoado > 0) || m.tempo < (b.pancadaEm ?? 0)) return;
    b.pancadaEm = m.tempo + ENCANTOS.pancada.folga;
    b.atordoado += pancada;
    m.evento('encantou', b.x, b.z, { b: b.id, e: 'pancada' });
    return;
  }
  if (b.imune > 0) return;
  const dura = (pancada ?? (nivel === 2 ? ATORDOA.forte : ATORDOA.comum)) * atordoa;
  b.atordoado = Math.max(b.atordoado ?? 0, dura);
  b.imune = dura + ATORDOA.imune;
  if (!b.golpe) return;
  b.golpe = null;
  b.espera = Math.max(b.espera, 0.5);
  m.evento('interrompido', b.x, b.z, { b: b.id });
}

// todo ataque começa avisando: quem joga tem `em` segundos para sair, rolar ou interromper
export function avisar(m, b, golpe) {
  b.golpe = golpe;
  if (golpe.a !== undefined) b.a = golpe.a;
  // `alvo` é quem vai levar (null: é contra uma parede), para a trilha de cada um saber se é com ela
  m.evento('prepara', b.x, b.z, { b: b.id, alvo: golpe.alvo ?? null });
  // `marcas`: os círculos [x, z, raio] onde vai cair; `cai`: segundos a mais até cair; `r`: o alcance, quando não é o da ficha
  m.evento('avisa', b.x, b.z, { b: b.id, em: golpe.t, ...(golpe.raio && { r: golpe.raio }), ...(golpe.marcas && { marcas: golpe.marcas }), ...(golpe.cai && { cai: golpe.cai }) });
}

export function gastar(m, j) {
  if (!j.mao?.u || ITENS[j.mao.i].dura) return;
  j.mao.u -= 1;
  if (j.mao.u <= 0) {
    j.mao = null;
    m.evento('quebrou', j.x, j.z, { j: j.id });
  }
  j.v++;
}

// só quem está à vista do tiro: sólido alto no meio protege
const vivosPerto = (m, t, raio) =>
  feriveis(m).filter(
    (b) => !b.sumido && !b.morreu && Math.hypot(b.x - t.x, b.z - t.z) < raioDoAlvo(b) + raio && m.terreno.ve(t, b, m.tempo),
  );

// o virote que estoura onde para; quem ele já acertou não leva duas vezes
function estourar(m, t, j, bateu) {
  const { raio, parte } = t.estoura;
  m.evento('estourou', t.x, t.z, { r: raio, m: 'virote' });
  for (const b of vivosPerto(m, t, raio)) {
    if (b === bateu || emPaz(b)) continue;
    ferirCom(m, b, t.dano * parte, j, t.arma, { nivel: 1, empurra: t.empurra, a: Math.atan2(b.z - t.z, b.x - t.x) });
  }
}

export function voar(m) {
  for (const t of m.tiros) {
    const passo = Math.hypot(t.vx, t.vz) * PASSO;
    // para no que for alto: só se fere o que está antes dele
    const livre = m.terreno.linhaLivre(t.x, t.z, t.x + t.vx * PASSO, t.z + t.vz * PASSO, m.tempo);
    const barrou = livre < 1;
    t.x += t.vx * PASSO * livre;
    t.z += t.vz * PASSO * livre;
    t.resta -= passo;
    if (t.tipo === 'cuspe' || t.tipo === 'farpa') {
      // a luz desfaz o cuspe que vem de fora; o de quem invadiu passa (`forte`)
      if (!t.forte && m.terreno.luzForte(t.x, t.z, m.tempo)) {
        t.fim = true;
        m.evento('desfez', t.x, t.z);
        continue;
      }
      // quem está no meio do rolamento deixa o cuspe passar
      const alvo = m.vivos.find(
        (j) => Math.hypot(j.x - t.x, j.z - t.z) < 0.5 && !j.dorme && (t.forte || !m.abrigado(j)) && !(j.invencivel > 0) && m.terreno.ve(t, j, m.tempo),
      );
      if (alvo) m.ferir(alvo, t.dano, 'bicho');
      if (alvo || barrou || t.resta <= 0) {
        t.fim = true;
        if (t.tipo === 'farpa') continue;
        m.pocas.push({ id: m.prox++, x: t.x, z: t.z, r: 0.9, t: 3, forte: t.forte });
        m.evento('poca', t.x, t.z);
      }
      continue;
    }
    const j = m.jogadores[t.j];
    const acerta = (b, enche) => ferirCom(m, b, t.dano, j, t.arma, { nivel: t.nivel, empurra: t.empurra, a: Math.atan2(t.vz, t.vx), enche, encanto: t.e });
    if (t.tipo === 'frasco') {
      if (!vivosPerto(m, t, 0.3).length && t.resta > 0 && !barrou) continue;
      t.fim = true;
      m.evento('estourou', t.x, t.z, { r: t.area });
      for (const b of vivosPerto(m, t, t.area)) ferirBicho(m, b, t.dano, j, { nivel: 1 });
      continue;
    }
    // a onda de corte passa por todos, uma vez em cada um; se o talho não pegou ninguém, o desgaste é dela
    if (t.tipo === 'onda') {
      for (const b of vivosPerto(m, t, t.area)) {
        if (t.fura.includes(b.id) || emPaz(b)) continue;
        t.fura.push(b.id);
        acerta(b, false);
        if (t.gasta && j?.mao?.i === t.arma) gastar(m, j);
        t.gasta = false;
      }
      if (barrou || t.resta <= 0) t.fim = true;
      continue;
    }
    if (t.tipo === 'novelo') {
      // rola por cima de todos, uma vez em cada um
      for (const b of vivosPerto(m, t, t.area)) {
        if (t.fura.includes(b.id)) continue;
        t.fura.push(b.id);
        acerta(b, false);
      }
      if (barrou || t.resta <= 0 || m.terreno.solido(t.x, t.z, 0.2, m.tempo, 'nada')) {
        t.fim = true;
        m.evento('estourou', t.x, t.z, { r: t.area, m: t.tipo });
      }
      continue;
    }
    // flecha e agulha; a flecha do golpe pesado atravessa. `solta` é a que nasceu do leque: não gasta o arco nem volta para a bolsa
    const bateu = vivosPerto(m, t, 0.3).find((b) => !t.fura?.includes(b.id) && !t.leque?.includes(b.id) && !(t.solta && emPaz(b)));
    const flecha = t.tipo === 'flecha';
    if (bateu) {
      acerta(bateu, flecha && !t.solta);
      if (flecha && !t.solta && ITENS[j?.mao?.i]?.mao?.tiro === 'flecha') gastar(m, j);
      t.leque?.push(bateu.id);
      if (t.fura) t.fura.push(bateu.id);
      else {
        if (flecha && !t.solta && !t.estoura && m.sorte() < 0.5) m.largar(novo('flecha'), t.x, t.z, 0.2);
        t.fim = true;
      }
    }
    if (!t.fim && (barrou || t.resta <= 0)) {
      if (flecha && !t.solta && !t.estoura && !t.fura?.length) m.largar(novo('flecha'), t.x, t.z, 0);
      t.fim = true;
    }
    if (t.fim && t.estoura) estourar(m, t, j, bateu);
  }
  if (m.tiros.some((t) => t.fim)) m.tiros = m.tiros.filter((t) => !t.fim);
}

export function corroer(m) {
  if (!m.pocas.length) return;
  for (const p of m.pocas) {
    p.t -= PASSO;
    for (const j of m.vivos) {
      if (Math.hypot(j.x - p.x, j.z - p.z) < p.r && !j.dorme && (p.forte || !m.abrigado(j)) && m.terreno.ve(p, j, m.tempo)) m.ferir(j, (p.dano ?? 4) * PASSO, 'acido');
    }
  }
  m.pocas = m.pocas.filter((p) => p.t > 0);
}
