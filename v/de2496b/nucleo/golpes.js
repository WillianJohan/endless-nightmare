// O que um golpe faz num bicho, o desgaste da arma, os tiros que voam e as poças de ácido.
import { defender } from './campo.js';
import { libertar, naCaverna } from './cavernas.js';
import { PASSO, RECUO, GENTE, CORPO_FOLGA, ehNoite } from './dados/regras.js';
import { ITENS } from './dados/itens.js';
import { BICHOS, manso } from './dados/bichos.js';
import { corajoso } from './andar.js';
import { naCasca } from './casca.js';
import { ARREMESSOS, ATORDOA, BUMERANGUE, LINHA } from './dados/combate.js';
import { HABILIDADES, jeitoDe } from './dados/habilidades.js';
import { efeitoDaRoupa } from './roupa.js';
import { atributosDe, danoPelaVida, gasta, soltarElementos, vezes } from './armas.js';
import { brilhar, cairEstrela, passarOrbe } from './habilidades.js';
import { girarEmVolta, passarChuva, perseguir } from './segundos.js';
import { estilhacar, maisDano, quebrarGelo } from './elementos.js';
import { ESTILHACO } from './dados/elementos.js';
import { estourarBrasa } from './magias.js';
import { prender } from './sustos.js';
import { HUMOR } from './dados/cadeia.js';
import { mudarHumor } from './animo.js';
import { novo } from './bolsa.js';
import { danoDaForca, fioDe, soltarBolinhas } from './nivel.js';
import { armaDoTiro, comTocha, doLado, ladoDo, noEspaco, porNoEspaco, segundaArma, vezDe } from './maos.js';
import { largarAlheio, soltarLeva } from './roubos.js';
import { ENCANTOS } from './dados/encantos.js';
import { aoAcertar, largarFragmento } from './encantos.js';
import { VIAJANTE } from './dados/viajantes.js';
import { GOLEM } from './dados/golem.js';
import { ferirGolem, golemApanhaDeGente } from './golem.js';
import { forcaDe, vale } from './dificuldade.js';
import { golensNoMundo } from './lado.js';
import { hostil } from './hostil.js';
import { marcarAutor } from './derrotas.js';
import { bateuEmDuende } from './tregua.js';
import { cair as cairViajante, ferirViajante, protegido, viajantesNoMundo } from './viajantes.js';

export const fichaDe = (b) => BICHOS[b.tipo][b.virou ? 'avesso' : 'dia'];
// quão perto do centro de uma pessoa o bicho chega: pelo desenho dos dois, e nunca menos que os raios
export const juntoDe = (b) =>
  b.golem ? GOLEM.corpo + GENTE.corpo : b.viajante ? GENTE.corpo * 2 : Math.max(BICHOS[b.tipo].raio + GENTE.raio + CORPO_FOLGA, fichaDe(b).corpo + GENTE.corpo);
// gente pode ferir este? Aliado, morador ou amigo no meio de uma luta, golem ajudando e bicho que não luta, não
export const apanha = (m, b) => (b.golem ? golemApanhaDeGente(m, b) : b.viajante ? !protegido(m, b) : !manso(b));
// em quem o golpe e o tiro de gente pegam: bicho, viajante e golem de vila, menos o aliado e o golem no meio de uma luta
export const feriveis = (m) => [...m.bichos.values(), ...viajantesNoMundo(m), ...golensNoMundo(m)].filter((b) => apanha(m, b));
export const raioDoAlvo = (b) => (b.golem ? GOLEM.raio : b.viajante ? VIAJANTE.raio : fichaDe(b).raio ?? BICHOS[b.tipo].raio);
// viajante, golem ou morador em paz: o que se espalha do golpe (onda, rachadura, estouro, fila) passa por ele, para ninguém arrumar briga sem querer
export const emPaz = (b) => !!(b.viajante || b.golem || b.aldeao) && !b.hostil;
// a luz segura quem não tomou coragem; e quem dorme numa construção protegida ninguém alcança. De gente, a luz só segura o vampiro
export const aSalvo = (m, b, j) => !!j.dorme || (m.abrigado(j) && (b.viajante ? !!b.vampiro : !corajoso(b)));
// embaixo da terra é sempre noite
export const escuro = (m, b) => ehNoite(m.tempo) || naCaverna(b.z);
// quando a luz vale contra ele: de noite para todo bicho, virado ou não; de dia, só para o do avesso
export const noEscuro = (m, b) => b.virou || escuro(m, b);
export const resguardado = (m, b, j) => noEscuro(m, b) && aSalvo(m, b, j);

// `golpe`: nivel 0 comum, 1 terceiro do combo ou magia, 2 pesado; `empurra` em blocos, na direção `a`; `enche` a Linha, vezes `linha`;
// `atordoa` multiplica o tempo parado; `magia` é a de fogo, gelo ou raio, que não estilhaça quem está congelado
export function ferirBicho(m, b, dano, j, golpe = {}) {
  if (b.golem) return ferirGolem(m, b, dano, j);
  if (b.viajante) return ferirViajante(m, b, dano, j, golpe);
  if (b.vida <= 0 || manso(b)) return;
  marcarAutor(m, b, j);
  if (j?.golem) b.deGolem = true;
  else if (j && !j.viajante) b.deGente = true;
  if (j) j.paz = 0; // quem acerta um bicho abre mão da paz de quem acabou de renascer
  if (b.tipo === 'duende' && !b.virou && j && !j.viajante && !j.golem) bateuEmDuende(m, b, j);
  const { nivel = 0, empurra = 0, a, enche = false, atordoa = 1, linha = 1 } = golpe;
  const extra = aoAcertar(m, b, dano, golpe, j);
  const inteiro = (naCasca(b, extra.dano, nivel) / (b.virou ? vale(m).couro * forcaDe(m, b) : 1)) * maisDano(m, b);
  const quebrou = quebrarGelo(m, b, golpe, j);
  dano = inteiro * (quebrou ? ESTILHACO.dano : 1);
  const forte = nivel > 0;
  // quem apanha de alguém na luz, estando no escuro, foge em vez de revidar; se a vida acabar, morre como qualquer um
  const daLuz = !!(b.virou && j && m.abrigado(j) && !m.terreno.luzForte(b.x, b.z, m.tempo));
  b.vida -= dano;
  b.dor = 0.25;
  b.alvo = j?.id ?? b.alvo;
  b.bravo = 12;
  b.come = 0;
  mudarHumor(b, HUMOR.ferido);
  defender(m, b, j);
  if (enche && j) j.linha = Math.min(LINHA.max, j.linha + (forte ? LINHA.forte : LINHA.golpe) * efeitoDaRoupa(j, 'linha') * linha);
  m.evento('acertou', b.x, b.z, { b: b.id, n: Math.round(dano), j: j?.id, forte, ...(j && doLado(j)) });
  if (quebrou) estilhacar(m, b, inteiro, j);
  if (b.vida > 0) {
    if (daLuz) espantar(m, b, j);
    else reagir(m, b, j, nivel, empurra, a, atordoa, extra.atordoa);
    return;
  }
  abater(m, b);
}
// o golpe de uma arma: o mesmo ferimento, com o que o material dela põe por cima nos golpes fortes e os `atributos` em todos.
// `parte`: quanto este acerto vale de um golpe inteiro (um soco da rajada, uma volta do redemoinho)
export function ferirCom(m, b, dano, j, arma, { atributos, parte, ...golpe }) {
  const jeito = golpe.nivel > 0 ? jeitoDe(arma) : null;
  const vale = (b.virou ? dano * (ITENS[arma]?.contraAvesso ?? 1) : dano) * danoPelaVida(atributos, b);
  ferirBicho(m, b, vale, j, { ...golpe, empurra: (golpe.empurra ?? 0) * (jeito?.empurra ?? 1) * vezes(atributos, 'empurra'), atordoa: (golpe.atordoa ?? 1) * (jeito?.atordoa ?? 1), linha: vezes(atributos, 'linha') * (golpe.linha ?? 1) });
  // o do material e o do golpe não somam: vale o mais forte
  const sangra = (jeito?.sangra?.parte ?? 0) > (golpe.sangra?.parte ?? 0) ? jeito.sangra : golpe.sangra;
  if (sangra && b.vida > 0 && !b.morreu) sangrarAte(b, vale * sangra.parte, sangra.dura, j);
  soltarElementos(m, b, vale, j, atributos, arma, parte);
}
// sangramento não soma: fica o mais forte entre o que resta e o novo
function sangrarAte(b, dano, dura, j) {
  if (b.golem) return; // pedra não sangra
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
  // o que o golem derruba sozinho não deixa nada: ninguém junta material dormindo
  const soGolem = b.deGolem && !b.deGente;
  // nem o morador da vila de duendes, para a trégua não virar roça; o que ele roubou, esse cai
  const larga = soGolem || b.aldeao || b.filhote ? {} : b.virou ? fichaDe(b).larga : BICHOS[b.tipo].larga;
  for (const [i, n] of Object.entries(larga)) for (let k = 0; k < n; k++) m.largar(novo(i), b.x, b.z, 0.6);
  if (!soGolem && !b.aldeao) largarFragmento(m, b, naLuz);
  // só o que gente derrotou rende: armadilha, outro bicho e a luz não, nem filhote
  if (b.deGente && !naLuz && !b.aldeao && !b.filhote) soltarBolinhas(m, Math.round(fioDe(b) * (b.virou ? vale(m).premio : 1)), b.x, b.z);
  soltarLeva(m, b);
  if (!b.aldeao) largarAlheio(m, b);
  m.derrotou(b, naLuz ? 'luz' : 'golpe');
  m.evento('abateu', b.x, b.z, { b: b.id, tipo: b.tipo, virou: b.virou, ...(b.aldeao && { aldeao: 1 }) });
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
  if (nuvem && comTocha(j)) {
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

// quando cai o último golpe armado contra cada pessoa, para os bichos não baterem todos juntos (../ataques.js)
const caem = new WeakMap();
export const caiEm = (m, id) => caem.get(m)?.get(id);

// todo ataque começa avisando: quem joga tem `em` segundos para sair, rolar ou interromper
export function avisar(m, b, golpe) {
  b.golpe = golpe;
  if (golpe.a !== undefined) b.a = golpe.a;
  // `alvo` é quem vai levar (null: é contra uma parede), para a trilha de cada um saber se é com ela
  m.evento('prepara', b.x, b.z, { b: b.id, alvo: golpe.alvo ?? null });
  // `marcas`: os círculos [x, z, raio] onde vai cair; `cai`: segundos a mais até cair; `r`: o alcance, quando não é o da ficha
  // `g`: o gesto (dash, salto, giro ou leque; sem ele é a mordida); `faixa`: [ângulo, comprimento] do chão por onde ele vai correr
  m.evento('avisa', b.x, b.z, {
    b: b.id, em: golpe.t, ...(golpe.raio && { r: golpe.raio }), ...(golpe.marcas && { marcas: golpe.marcas }), ...(golpe.cai && { cai: golpe.cai }),
    ...(golpe.gesto && { g: golpe.gesto }), ...(golpe.faixa && { faixa: golpe.faixa }),
  });
  if (golpe.alvo === undefined || golpe.uiva) return;
  if (!caem.has(m)) caem.set(m, new Map());
  caem.get(m).set(golpe.alvo, { em: m.tempo + golpe.t + (golpe.cai ?? 0), b: b.id });
}

// um uso a menos no que está em `onde`: uma das mãos, um campo de ferramenta ou o número de um espaço da bolsa. Sem dizer, a mão que bate
export function gastar(m, j, onde = vezDe(j)) {
  const e = noEspaco(j, onde);
  const d = ITENS[e?.i];
  if (!e?.u || !d.usos) return; // a lanterna de mundo antigo ainda traz `u`, e não se gasta mais
  const poupa = (d.corta || d.mina ? efeitoDaRoupa(j, 'poupa') : 1) * vezes(atributosDe(e), 'poupa');
  if (poupa < 1 && m.sorte() >= poupa) return; // às vezes, com roupa de trabalho ou arma resistente, o golpe não gasta nada
  e.u = Math.max(0, e.u - 1);
  if (gasta(e)) m.evento('armaGasta', j.x, j.z, { j: j.id, i: e.i });
  else if (e.u <= 0) {
    porNoEspaco(j, onde, null);
    m.evento('quebrou', j.x, j.z, { j: j.id });
  }
  j.v++;
}

// quem gente pode ferir até `raio` de `t`, só à vista dele: sólido alto no meio protege
export const vivosPerto = (m, t, raio) =>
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

// frasco, pote de fogo, bomba e rede: o estouro e o que cada um deixa
function cairArremesso(m, t, j) {
  const { poca, prende } = ARREMESSOS[t.tipo];
  m.evento('estourou', t.x, t.z, { r: t.area, ...(t.tipo !== 'frasco' && { m: t.tipo }) });
  for (const b of vivosPerto(m, t, t.area)) {
    // só o frasco e a pontaria direta mexem com viajante em paz
    if (t.tipo !== 'frasco' && emPaz(b) && Math.hypot(b.x - t.x, b.z - t.z) > raioDoAlvo(b) + 0.3) continue;
    ferirBicho(m, b, t.dano, j, { nivel: prende ? 0 : 1 });
    if (prende && b.vida > 0) prender(m, b, prende);
  }
  // fogo não pega na água
  if (poca && !(poca.tipo === 'fogo' && m.terreno.naAgua(t.x, t.z))) m.pocas.push({ id: m.prox++, x: t.x, z: t.z, ...poca, ...(poca.dano && j && { dano: poca.dano * danoDaForca(j) }), j: t.j });
}

// vai, gira se for o golpe pesado, e volta para quem jogou. Fere uma vez na ida e outra na volta
function voarBumerangue(m, t, j, barrou, acerta) {
  const arma = j?.[ladoDo(t)]?.i ?? null;
  // sem dono por perto, ou com outra coisa na mão, some: a arma nunca saiu da bolsa de ninguém
  if (!j?.on || j.morto || (arma && arma !== t.arma) || (t.vive -= PASSO) <= 0) return void (t.fim = true);
  const { parte, raio, cada } = HABILIDADES.bumerangue;
  const pesado = t.nivel === 2;
  const ferir = (alcance, k, nivel) => {
    for (const b of vivosPerto(m, t, alcance)) {
      if (t.fura.includes(b.id) || ((t.volta || t.parou) && emPaz(b))) continue;
      t.fura.push(b.id);
      acerta(b, !t.volta && !t.parou, k, nivel);
      if (t.gasta && arma) gastar(m, j, ladoDo(t));
      t.gasta = false;
    }
  };
  const voltar = () => Object.assign(t, { volta: true, parou: false, fura: [] });
  if (t.ciranda) return void (girarEmVolta(m, t, j) || voltar());
  if (t.parou) {
    t.gira -= PASSO;
    if ((t.bate -= PASSO) <= 1e-9) {
      t.bate += cada;
      t.fura = [];
      ferir(raio, parte, 0);
    }
    if (t.gira <= 1e-9) voltar();
  } else if (!t.volta) {
    const antes = t.fura.length;
    ferir(BUMERANGUE.pega, 1);
    if (barrou || t.resta <= 0 || (pesado && t.fura.length > antes)) {
      if (t.gira > 0) {
        Object.assign(t, { parou: true, bate: cada });
        if (t.brilho) brilhar(m, j, t, t.brilho);
      } else voltar();
    }
  } else {
    ferir(BUMERANGUE.pega, pesado ? parte : 1, 0);
    if (Math.hypot(j.x - t.x, j.z - t.z) <= BUMERANGUE.mao) {
      t.fim = true;
      // com outra arma na outra mão, a espera pode ser do golpe dela
      if (!segundaArma(j)) j.recarga = Math.min(j.recarga, 0.1);
      m.evento('apanhou', j.x, j.z, { j: j.id, ...(t.esq && { esq: 1 }) });
      return;
    }
  }
  const a = Math.atan2(j.z - t.z, j.x - t.x);
  if (t.parou) t.vx = t.vz = 0;
  else if (t.volta) Object.assign(t, { vx: Math.cos(a) * BUMERANGUE.vel, vz: Math.sin(a) * BUMERANGUE.vel });
}

// a agulha da Torre: vem de cima, só pega em inimigo e atravessa o resto sem ferir. Sem flecha de volta no chão
function voarAgulhada(m, t) {
  t.x += t.vx * PASSO;
  t.z += t.vz * PASSO;
  t.resta -= Math.hypot(t.vx, t.vz) * PASSO;
  const pega = (b) => Math.hypot(b.x - t.x, b.z - t.z) < raioDoAlvo(b) + 0.35;
  const alvo = m.bichos.get(t.alvo) ?? m.viajantes?.get(t.alvo);
  const bateu = [alvo, ...m.bichos.values()].find((b) => b && pega(b) && hostil(m, b));
  if (bateu) {
    if (!bateu.viajante) bateu.deGolem = true; // o que a máquina derruba sozinha não deixa nada, como o golem
    ferirBicho(m, bateu, t.dano, null, { nivel: 0, empurra: t.empurra, a: Math.atan2(t.vz, t.vx) });
  }
  t.fim = !!bateu || t.resta <= 0;
}

export function voar(m) {
  for (const t of m.tiros) {
    if (t.tipo === 'agulhada') {
      voarAgulhada(m, t);
      continue;
    }
    if (t.tipo === 'chuva') {
      passarChuva(m, t, m.jogadores[t.j]);
      continue;
    }
    if (t.tipo === 'estrela') {
      cairEstrela(m, t, m.jogadores[t.j]);
      continue;
    }
    if (t.busca) perseguir(m, t);
    const passo = Math.hypot(t.vx, t.vz) * PASSO;
    // para no que for alto: só se fere o que está antes dele
    // na volta o bumerangue passa por cima de tudo, para não ficar preso
    const livre = t.volta ? 1 : m.terreno.linhaLivre(t.x, t.z, t.x + t.vx * PASSO, t.z + t.vz * PASSO, m.tempo);
    const barrou = livre < 1;
    t.x += t.vx * PASSO * livre;
    t.z += t.vz * PASSO * livre;
    t.resta -= passo;
    if (t.tipo === 'cuspe' || t.tipo === 'farpa' || t.tipo === 'teia') {
      // a luz desfaz o cuspe que vem de fora; o de quem invadiu passa (`forte`)
      if (!t.forte && m.terreno.luzForte(t.x, t.z, m.tempo)) {
        t.fim = true;
        m.evento('desfez', t.x, t.z);
        continue;
      }
      // quem está no meio do rolamento deixa o cuspe passar
      const alvo = [...m.vivos, ...golensNoMundo(m)].find(
        (j) => Math.hypot(j.x - t.x, j.z - t.z) < 0.5 && !j.dorme && (t.forte || !m.abrigado(j)) && !(j.invencivel > 0) && m.terreno.ve(t, j, m.tempo),
      );
      if (alvo) m.ferir(alvo, t.dano, 'bicho', false, m.bichos.get(t.b));
      if (alvo || barrou || t.resta <= 0) {
        t.fim = true;
        if (t.tipo !== 'cuspe') continue;
        m.pocas.push({ id: m.prox++, x: t.x, z: t.z, r: 0.9, t: 3, forte: t.forte, b: t.b });
        m.evento('poca', t.x, t.z);
      }
      continue;
    }
    const j = m.jogadores[t.j];
    const acerta = (b, enche, parte = 1, nivel = t.nivel) => ferirCom(m, b, t.dano * parte, j, t.arma, { nivel, empurra: t.empurra, a: Math.atan2(t.vz, t.vx), enche, parte, encanto: t.e, atributos: t.at });
    if (t.tipo === 'bumerangue') {
      voarBumerangue(m, t, j, barrou, acerta);
      continue;
    }
    if (ARREMESSOS[t.tipo]) {
      if (!vivosPerto(m, t, 0.3).length && t.resta > 0 && !barrou) continue;
      t.fim = true;
      cairArremesso(m, t, j);
      continue;
    }
    if (t.tipo === 'brasa') {
      const bateu = vivosPerto(m, t, 0.3)[0];
      if (!bateu && t.resta > 0 && !barrou) continue;
      t.fim = true;
      estourarBrasa(m, t, j, bateu);
      continue;
    }
    // a onda de corte passa por todos, uma vez em cada um; se o talho não pegou ninguém, o desgaste é dela
    if (t.tipo === 'onda') {
      for (const b of vivosPerto(m, t, t.area)) {
        if (t.fura.includes(b.id) || emPaz(b)) continue;
        t.fura.push(b.id);
        acerta(b, false);
        if (t.gasta && armaDoTiro(j, t)) gastar(m, j, ladoDo(t));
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
    if (t.tipo === 'orbe') {
      passarOrbe(m, t, j);
      if (barrou || t.resta <= 0) t.fim = true;
      continue;
    }
    // flecha, agulha, a lança do Arremesso e a centelha da varinha; a flecha do golpe pesado atravessa. `solta` é a que nasceu do leque: não gasta o
    // arco nem volta para a bolsa. `passa`: a que vale como a principal, mas não pega em quem está em paz
    const bateu = vivosPerto(m, t, 0.3).find((b) => !t.fura?.includes(b.id) && !t.leque?.includes(b.id) && !((t.solta || t.passa) && emPaz(b)));
    const flecha = t.tipo === 'flecha';
    if (bateu) {
      const lancada = t.tipo === 'lancada';
      const centelha = t.tipo === 'centelha' && !t.solta;
      acerta(bateu, lancada || centelha || (flecha && !t.solta), t.parte);
      if ((lancada || centelha) && armaDoTiro(j, t)) gastar(m, j, ladoDo(t));
      if (flecha && !t.solta && ITENS[j?.mao?.i]?.mao?.tiro === 'flecha') gastar(m, j, 'mao');
      t.leque?.push(bateu.id);
      if (t.fura) t.fura.push(bateu.id);
      else {
        if (flecha && !t.solta && !t.estoura && m.sorte() < 0.5) m.largar(novo('flecha'), t.x, t.z, 0.2);
        t.fim = true;
      }
    }
    if (!t.fim && (barrou || t.resta <= 0)) {
      // a que não pegou em ninguém sempre se acha; a da arma perfurante (`junta`), que atravessou, às vezes, como a comum
      if (flecha && !t.solta && !t.estoura && (!t.fura?.length || (t.junta && m.sorte() < 0.5))) m.largar(novo('flecha'), t.x, t.z, 0);
      t.fim = true;
    }
    if (t.fim && t.estoura) estourar(m, t, j, bateu);
    if (t.fim && t.brilho && j) brilhar(m, j, t, t.brilho);
  }
  if (m.tiros.some((t) => t.fim)) m.tiros = m.tiros.filter((t) => !t.fim);
}

const CADA = 0.5; // de quanto em quanto o fogo no chão fere
function agir(m, p) {
  const fogo = p.tipo === 'fogo';
  if (fogo && (p.conta = (p.conta ?? 0) + PASSO) < CADA - 1e-9) return;
  p.conta = 0;
  for (const b of vivosPerto(m, p, p.r - 0.3)) {
    if (emPaz(b)) continue;
    if (fogo) ferirBicho(m, b, p.dano * CADA, m.jogadores[p.j]);
    else b.lento = m.tempo + 0.2;
  }
}
export function corroer(m) {
  if (!m.pocas.length) return;
  for (const p of m.pocas) {
    p.t -= PASSO;
    // o que gente jogou só mexe com bicho e com quem é inimigo
    if (p.tipo === 'fogo' || p.tipo === 'nevoa') {
      agir(m, p);
      continue;
    }
    for (const j of m.vivos) {
      if (Math.hypot(j.x - p.x, j.z - p.z) < p.r && !j.dorme && (p.forte || !m.abrigado(j)) && m.terreno.ve(p, j, m.tempo)) m.ferir(j, (p.dano ?? 4) * PASSO, 'acido', false, m.bichos.get(p.b));
    }
  }
  m.pocas = m.pocas.filter((p) => p.t > 0);
}
