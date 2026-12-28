// A habilidade de cada estilo de arma, que sai no golpe pesado. Números e frases em ./dados/habilidades.js. Estilo novo: uma
// entrada em SOLTAR e outra em HABILIDADES. O encantamento da arma vai no golpe e na flecha do meio; onda, rachadura, estouro e flecha
// do lado não o levam.
import { GENTE, PASSO } from './dados/regras.js';
import { ALCANCE_MINIMO, HABILIDADES, jeitoDe } from './dados/habilidades.js';
import { emPaz, gastar, juntoDe } from './golpes.js';
import { acertar, alvos, bater, contarGolpe, darImpulso, lancar, naFaixa } from './pancada.js';

const crescer = (n, c) => n * (ALCANCE_MINIMO + (1 - ALCANCE_MINIMO) * c);

// o chão racha em volta de `de`: fere menos que o golpe e atordoa. `fora` são os que o golpe já pegou
export function rachar(m, j, de, { raio, dano, fora }) {
  m.evento('racha', de.x, de.z, { j: j.id, r: raio });
  for (const { b } of alvos(m, de.x, de.z, 0, raio, Math.PI)) {
    if (!fora.includes(b) && !emPaz(b)) acertar(m, j, b, dano, { nivel: 2, empurra: 0.4, de });
  }
}

// corre em linha reta até `alvo` e fere todos os da faixa. `passo` é quanto se quer andar; parede para antes
function correr(m, j, alvo, passo, { golpe, vel, largura, alem = 0 }) {
  const a = Math.atan2(alvo.z - j.z, alvo.x - j.x);
  const de = { x: j.x, z: j.z };
  const fim = { ...de };
  m.terreno.mover(fim, Math.cos(a) * passo, Math.sin(a) * passo, GENTE.raio, m.tempo, 'nada');
  const andou = Math.hypot(fim.x - de.x, fim.z - de.z);
  j.a = a;
  if (andou > 1e-3) darImpulso(m, j, andou, andou / vel);
  contarGolpe(m, j, a, { d: andou, v: vel, n: golpe.n });
  const pegou = naFaixa(m, de.x, de.z, a, andou + alem, largura).filter((b) => b === alvo || !emPaz(b));
  for (const b of pegou) acertar(m, j, b, golpe.dano, { nivel: golpe.nivel, empurra: golpe.empurra, enche: true, encanto: j.mao?.e, de: alem ? de : fim });
  if (pegou.length) gastar(m, j);
  return fim;
}
// o primeiro da frente até `longe`; sem ninguém a pessoa não corre, para golpear o ar não a tirar da luz
const daFrente = (m, j, a, longe) => alvos(m, j.x, j.z, a, longe, 0.6)[0];

// cada uma recebe o golpe pesado já com o dano da carga, e devolve onde a pessoa parou
const SOLTAR = {
  espada(m, j, a, c, golpe) {
    const h = HABILIDADES.espada;
    const arma = j.mao?.i;
    const { pegou, fim } = bater(m, j, a, golpe);
    // a arma pode ter quebrado no talho: a onda sai do mesmo jeito
    lancar(m, j, a, 'onda', h.vel, {
      arma, resta: crescer(h.longe, c), dano: golpe.dano * h.parte, area: h.largura, empurra: golpe.empurra * 0.4, nivel: 1,
      fura: pegou.map((b) => b.id), gasta: !pegou.length,
    });
    return fim;
  },
  adaga(m, j, a, c, golpe) {
    const h = HABILIDADES.adaga;
    const alvo = daFrente(m, j, a, golpe.alcance + crescer(h.busca, c));
    if (!alvo) return bater(m, j, a, golpe).fim;
    j.invencivel = Math.max(j.invencivel, h.livre);
    return correr(m, j, alvo.b, Math.min(h.passo, alvo.d + juntoDe(alvo.b)), { ...h, golpe });
  },
  machado(m, j, a, c, golpe) {
    const h = HABILIDADES.machado;
    const { pegou, fim } = bater(m, j, a, golpe);
    rachar(m, j, fim, { raio: crescer(h.raio, c), dano: golpe.dano * h.parte, fora: pegou });
    return fim;
  },
  lanca(m, j, a, c, golpe) {
    const h = HABILIDADES.lanca;
    const busca = crescer(h.busca, c);
    const alvo = daFrente(m, j, a, golpe.alcance + busca);
    if (!alvo) return bater(m, j, a, golpe).fim;
    return correr(m, j, alvo.b, Math.max(0, Math.min(busca, alvo.d - juntoDe(alvo.b))), { ...h, golpe, alem: golpe.alcance });
  },
  mao(m, j, a, c, golpe) {
    return bater(m, j, a, { ...golpe, empurra: golpe.empurra * HABILIDADES.mao.empurra }).fim;
  },
};

export function soltarHabilidade(m, j, a, estilo, c, golpe) {
  const brilho = jeitoDe(j.mao?.i)?.brilho;
  const fim = SOLTAR[estilo](m, j, a, c, golpe);
  if (brilho) brilhar(m, j, fim, brilho);
}

// o tiro carregado: a flecha do meio atravessa e as dos lados saem de graça; a besta troca o leque por um virote que estoura
export function soltarLeque(m, j, a, arma, dano, e) {
  const h = HABILIDADES.arco;
  const { estoura } = jeitoDe(j.mao.i) ?? {};
  // `leque` é de quem as três já pegaram: de perto, cada bicho leva uma só
  const flecha = { resta: arma.longe, empurra: arma.empurra ?? 0.3, leque: [] };
  lancar(m, j, a, 'flecha', 16, { ...flecha, dano, nivel: 2, fura: estoura ? null : [], estoura, e });
  if (!estoura) for (const lado of [-h.abre, h.abre]) lancar(m, j, a + lado, 'flecha', 16, { ...flecha, dano: dano * h.parte, nivel: 1, fura: null, solta: true });
  m.evento('atirou', j.x, j.z, { j: j.id, a, forte: true });
}

// ---- o brilho do cristal: luz fraca, um por pessoa, que some sozinha
function brilhar(m, j, { x, z }, { r, t }) {
  m.brilhos = m.brilhos.filter((o) => o.j !== j.id);
  m.brilhos.push({ x, z, r, t, j: j.id });
  m.evento('brilhou', x, z, { j: j.id, r, s: t });
}
export function esfriar(m) {
  if (!m.brilhos.length) return;
  for (const o of m.brilhos) o.t -= PASSO;
  m.brilhos = m.brilhos.filter((o) => o.t > 0);
}
