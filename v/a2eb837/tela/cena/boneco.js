// O boneco por peças: a pose diz onde fica cada uma, na ordem de desenho. Cada estilo de arma tem o seu gesto.
import { junta, mover, girar, esticar, emTorno, mistura, limita, suave, dispara } from './matriz.js';
import { SKINS } from './arte/bonecos/comum.js';
import { tem } from './arte/registro.js';

// o dash inteiro; em POUSO o pé volta ao chão e a freada começa
export const DASH = 0.46;
export const POUSO = 0.27;
export const APANHAR = 0.34;
export const MAGIA = 0.5;

const REPOUSO = { braco: 0.95, arma: 0, sx: 1, sy: 1, rot: 0, y: 0, estica: 0 };
const q = (braco, arma, sx = 1, sy = 1, rot = 0, y = 0, estica = 0) => ({ braco, arma, sx, sy, rot, y, estica });

// antecipação, batida e volta (segundos), o par de poses-chave e o rastro (arco em radianos, raio em blocos)
const g = (ant, bate, volta, antes, batida, arco, raio) => ({ ant, bate, volta, antes, batida, arco, raio });
const LEVE1 = [q(2.8, -1.7, 1.12, 0.88, -0.17), q(0.55, 2.3, 0.88, 1.12, 0.26, 6)];
const LEVE2 = [q(0.1, 2.5, 1.1, 0.9, 0.17), q(2.7, -1, 0.9, 1.12, -0.1, 10)];
const FORTE = [q(3.05, -2.3, 0.84, 1.2, -0.24, 28), q(0.45, 2.6, 1.24, 0.76, 0.34)];
const PESADO = [q(3.1, -2.6, 0.8, 1.26, -0.3, 46), q(0.35, 2.8, 1.34, 0.68, 0.38)];
export const GOLPES = {
  mao: [
    g(0.05, 0.07, 0.14, q(0.2, 0, 1.08, 0.92, -0.1, 0, -10), q(1.6, 0, 0.92, 1.08, 0.18, 4, 18), 1.6, 1),
    g(0.05, 0.07, 0.14, q(0.4, 0, 1.08, 0.92, -0.06, 0, -12), q(1.8, 0, 0.9, 1.1, 0.14, 8, 18), -1.6, 1),
    g(0.09, 0.08, 0.2, q(-0.4, 0, 0.9, 1.12, -0.2, 10, -10), q(2, 0, 1.2, 0.8, 0.3, 0, 22), 2.6, 1.3),
    g(0.11, 0.09, 0.26, q(-0.6, 0, 0.86, 1.18, -0.28, 26, -12), q(1.9, 0, 1.3, 0.72, 0.36, 0, 26), 3.4, 1.7),
  ],
  adaga: [
    g(0.035, 0.05, 0.09, q(0.6, 1.2, 1.06, 0.94, -0.08, 0, -12), q(1.55, 1.7, 0.94, 1.06, 0.2, 2, 20), 1.4, 1.2),
    g(0.035, 0.05, 0.09, q(2.4, -0.8, 1.06, 0.94, -0.1, 4), q(0.8, 2.2, 0.94, 1.06, 0.18, 2, 8), 2, 1.25),
    g(0.08, 0.07, 0.2, q(0.3, 1.4, 0.88, 1.14, -0.22, 8, -18), q(1.6, 1.6, 1.26, 0.76, 0.34, 0, 30), 1.2, 1.7),
    g(0.08, 0.08, 0.3, q(2.9, -2.2, 0.82, 1.22, -0.3, 34), q(0.4, 2.6, 1.3, 0.7, 0.4, 0, 16), 4.6, 2),
  ],
  // jabe, direto e gancho; o quarto é a entrada da rajada
  manopla: [
    g(0.03, 0.05, 0.08, q(0.3, 0, 1.06, 0.94, -0.1, 0, -12), q(1.62, 0, 0.92, 1.08, 0.2, 2, 22), 1.1, 1),
    g(0.03, 0.05, 0.08, q(0.7, 0, 1.06, 0.94, -0.06, 2, -14), q(1.8, 0, 0.92, 1.08, 0.14, 4, 20), -1.1, 1),
    g(0.07, 0.07, 0.18, q(-0.5, 0, 0.88, 1.14, -0.24, 6, -10), q(2.2, 0, 1.18, 0.84, 0.3, 10, 24), 2.4, 1.4),
    g(0.03, 0.05, 0.08, q(-0.3, 0, 0.9, 1.12, -0.2, 4, -14), q(1.6, 0, 1.2, 0.82, 0.28, 0, 26), 1.6, 1.4),
  ],
  // ceifa larga, rente ao chão
  foice: [
    g(0.12, 0.1, 0.22, q(2.6, -1.5, 1.1, 0.9, -0.24, 4), q(0.7, 1.9, 0.9, 1.1, 0.3, 4, 8), 3.8, 2.3),
    g(0.12, 0.1, 0.22, q(0.3, 2.3, 1.1, 0.9, 0.22, 4), q(2.6, -0.6, 0.9, 1.1, -0.16, 6), -3.8, 2.3),
    g(0.18, 0.1, 0.32, q(3, -2, 0.82, 1.24, -0.3, 30), q(0.5, 2.4, 1.28, 0.74, 0.38), 4.4, 2.6),
    g(0.14, 0.14, 0.4, q(2.8, -2, 0.84, 1.2, -0.34, 24), q(0.6, 2.4, 1.3, 0.74, 0.36, 0, 10), 6.28, 3.2),
  ],
  // um gesto só: joga por cima do ombro
  bumerangue: [g(0.05, 0.08, 0.2, q(3, -1, 0.94, 1.08, -0.2, 4, -8), q(1.3, 1.2, 1.06, 0.94, 0.22, 0, 16), 0, 0)],
  espada: [
    g(0.07, 0.08, 0.17, ...LEVE1, 2.7, 1.75),
    g(0.07, 0.08, 0.18, ...LEVE2, -2.7, 1.8),
    g(0.13, 0.09, 0.27, ...FORTE, 3.8, 2.2),
    g(0.11, 0.1, 0.36, ...PESADO, 5.2, 2.7),
  ],
  machado: [
    g(0.15, 0.09, 0.26, q(3, -1.9, 0.88, 1.16, -0.24, 16), q(0.5, 2.4, 1.2, 0.8, 0.3), 3, 1.9),
    g(0.15, 0.09, 0.26, q(3.1, -2.1, 0.9, 1.14, -0.18, 12), q(0.3, 2.7, 1.18, 0.82, 0.24), -3, 1.9),
    g(0.22, 0.1, 0.36, q(3.2, -2.7, 0.78, 1.28, -0.34, 44), q(0.35, 2.7, 1.36, 0.66, 0.42), 3.8, 2.3),
    g(0.18, 0.12, 0.45, q(3.3, -3, 0.74, 1.32, -0.4, 60), q(0.3, 2.9, 1.42, 0.62, 0.46), 6.2, 2.7),
  ],
  lanca: [
    g(0.09, 0.07, 0.19, q(1.2, 1.45, 1.08, 0.92, -0.14, 0, -26), q(1.55, 1.57, 0.9, 1.08, 0.2, 2, 30), 0, 2.4),
    g(0.09, 0.07, 0.19, q(1.5, 1.6, 1.08, 0.92, -0.12, 2, -28), q(1.3, 1.5, 0.9, 1.08, 0.22, 0, 30), 0, 2.4),
    g(0.15, 0.08, 0.28, q(1.3, 1.5, 0.84, 1.18, -0.26, 16, -36), q(1.5, 1.57, 1.28, 0.76, 0.34, 0, 44), 0, 2.8),
    g(0.13, 0.1, 0.36, q(2.8, 0.2, 0.8, 1.22, -0.3, 40, -20), q(1.45, 1.7, 1.34, 0.7, 0.4, 0, 46), 5, 2.6),
  ],
  arco: [
    g(0.16, 0.06, 0.2, q(1.57, 0.05, 0.96, 1.04, -0.1, 0, 10), q(1.57, -0.1, 1.08, 0.92, -0.2, 0, 4), 0, 0),
  ],
};
export const golpeDe = (estilo, n) => {
  const l = GOLPES[estilo] ?? GOLPES.mao;
  return l[Math.min(n, l.length) - 1];
};
export const duracao = (estilo, n) => {
  const x = golpeDe(estilo, n);
  return x.ant + x.bate + x.volta;
};
// O dash: arranca esticado, dá uma cambalhota encolhido e cai de pé, freando com o corpo para trás. De lado a cambalhota gira no
// papel; para cima e para baixo o boneco dá a volta por cima da cabeça, mostrando as costas (ou a frente) no meio. Nadando ele só fura a água.
const MEIO = 40; // altura do centro de quem está encolhido
export function poseDash(base, e) {
  const l = e.lado ?? 1;
  const t = e.ta;
  const c = { ...base };
  if (e.nada > 0.5) {
    const vai = 1 - suave((t - 0.2) / 0.26);
    return {
      c: { ...c, rot: 1.05 * vai * l, sx: 1 - 0.1 * vai, sy: 1 + 0.2 * vai, y: 10 * vai, braco: mistura(c.braco, 2.9, vai), arma: mistura(c.arma, 1.6, vai) },
      pes: [[-15 - 6 * vai, 8 * vai], [17 - 10 * vai, 14 * vai]], cabY: 0, cabRot: -0.5 * vai * l, rabo: -0.4 * vai, rosto: 'bravo', rola: null,
    };
  }
  const sai = 1 - suave((t - 0.03) / 0.07); // o corpo esticado do arranque
  const giro = suave((t - 0.02) / (POUSO - 0.02));
  const bola = Math.sin(Math.PI * limita((t - 0.01) / (POUSO + 0.02))) ** 0.6; // o quanto está encolhido
  const freia = t < POUSO ? 0 : Math.sin(Math.PI * limita((t - POUSO) / (DASH - POUSO)) ** 0.55);
  const lado = l > 0.35;
  const volta = Math.cos(giro * Math.PI * 2);
  c.rot = (0.45 * sai - 0.26 * freia) * l;
  c.sx = 1 + 0.14 * sai * l + 0.02 * bola + 0.2 * freia;
  c.sy = 1 - 0.1 * sai * l + 0.16 * sai * (1 - l) - 0.16 * bola - 0.22 * freia;
  c.y = 7 * Math.sin(Math.PI * giro);
  c.braco = mistura(mistura(c.braco, 0.75, bola), 2.1, freia);
  c.arma = mistura(mistura(c.arma, -1.2, bola), 1.5, freia);
  return {
    c,
    pes: [[-15 + 6 * bola - 10 * freia, 20 * bola], [17 - 4 * bola + 14 * freia, 24 * bola]],
    cabY: 17 * bola + 5 * freia,
    cabRot: 0.32 * bola * l - 0.16 * freia * l,
    rabo: -0.5 * sai + 0.45 * freia,
    rosto: 'bravo',
    rola: giro <= 0 || giro >= 1 ? null : lado ? { gira: giro * Math.PI * 2 } : { achata: Math.sign(volta || 1) * Math.max(0.62, Math.abs(volta)), vira: volta < 0 },
  };
}
const interp = (a, b, k) => Object.fromEntries(Object.keys(a).map((c) => [c, mistura(a[c], b[c], k)]));

// gira ou vira o boneco em volta do meio dele
const volteio = (r) => (r ? junta(mover(0, -MEIO), r.gira ? girar(r.gira) : esticar(1, r.achata), mover(0, MEIO)) : mover(0, 0));

// e: { skin, anim, t, ta, fase, costas, mola, semente, arma (desenho ou null), estilo, n, corpo, cabeca, pes, capa, mochila, rosto, nada }
export function poseBoneco(e) {
  const t = e.t + (e.semente ?? 0);
  let c = { ...REPOUSO };
  let rosto = e.rosto ?? 'normal';
  let pes = [[-15, 0], [17, 0]];
  let cabY = 0;
  let cabRot = 0;
  let rabo = Math.sin(t * 2.1) * 0.12;
  let treme = 0;
  let deita = 0;
  let naFrente = false;
  let costas = e.costas;
  let rola = null; // a cambalhota do dash: { gira, vira }
  const resp = Math.sin(t * 2.5);
  // a arma descansa aberta para o lado, à vista; o arco e a lança têm o seu repouso
  c.arma = e.estilo === 'arco' ? 0.25 : e.estilo === 'lanca' ? 0.5 : e.estilo === 'mao' ? 0.45 : e.estilo === 'manopla' ? 1.2 : e.estilo === 'foice' ? 0.6 : 0.95;
  c.braco = e.estilo === 'lanca' ? 1.05 : 1.15;
  const base = { ...c };
  if (e.anim === 'parado') {
    c.sy = 1 + 0.028 * resp;
    c.sx = 1 - 0.018 * resp;
    cabY = -1.8 * Math.sin(t * 2.5 - 0.5);
    c.braco += 0.06 * resp;
    c.arma += 0.04 * resp;
  } else if (e.anim === 'andar') {
    const f = e.fase;
    const s = Math.sin(f);
    pes = [[-15 + 11 * Math.cos(f), Math.max(0, s) * 15], [17 - 11 * Math.cos(f), Math.max(0, -s) * 15]];
    c.y = Math.abs(s) * 9;
    c.sy = 1 + 0.05 * Math.abs(s) - 0.03;
    c.sx = 2 - c.sy;
    c.rot = 0.08 + 0.035 * Math.cos(f);
    c.braco += 0.4 * Math.cos(f);
    c.arma += 0.18 * Math.cos(f);
    cabY = -2.5 * Math.abs(Math.sin(f - 0.6));
    cabRot = 0.04 * Math.cos(f);
    rabo = 0.25 * Math.sin(f - 1.1);
  } else if (e.anim === 'nadar') {
    // braçada de cachorrinho: o corpo deita para onde vai e os braços remam
    const f = e.fase;
    const vai = limita((e.vel ?? 0) / 2);
    c.rot = (0.1 + 0.22 * vai) * (e.lado ?? 1);
    c.y = 3 + 4 * Math.sin(f * 0.8);
    c.braco = 1.5 + 0.7 * Math.sin(f);
    c.arma = 0.5;
    pes = [[-22 + 9 * Math.cos(f * 1.6), 8 + 7 * Math.sin(f * 1.6)], [8 - 9 * Math.cos(f * 1.6), 8 - 7 * Math.sin(f * 1.6)]];
    cabRot = -0.5 * c.rot;
    cabY = -2 * Math.sin(f * 0.8 - 0.6);
    rabo = 0.3 * Math.sin(f * 0.8);
  } else if (e.anim === 'golpe') {
    const k = golpeDe(e.estilo, e.n);
    if (e.ta < k.ant) c = interp(base, k.antes, suave(e.ta / k.ant));
    else if (e.ta < k.ant + k.bate) c = interp(k.antes, k.batida, dispara((e.ta - k.ant) / k.bate));
    else c = interp(k.batida, base, suave(((e.ta - k.ant - k.bate) / k.volta) * 1.15 - 0.15));
    if (e.ta < k.ant + k.bate + 0.08) rosto = 'bravo';
    pes = [[-24, 0], [26, e.n >= 3 && e.ta < k.ant ? 12 : 0]];
    naFrente = e.ta >= k.ant * 0.8;
  } else if (e.anim === 'carregar') {
    const k = suave(e.ta / 0.25);
    const alvo = e.estilo === 'arco' ? q(1.57, 0, 0.94, 1.06, -0.14, 0, 4) : e.estilo === 'lanca' ? q(
      1.3, 1.5, 1.1, 0.88, -0.2, 0, -34
    ) : q(2.95, -2, 1.12, 0.86, -0.2);
    c = interp(base, alvo, k);
    treme = k * (e.ta > 0.55 ? 2.4 : 1.1);
    rosto = 'bravo';
    pes = [[-22, 0], [24, 0]];
    naFrente = e.estilo === 'arco' || e.estilo === 'lanca';
  } else if (e.anim === 'dash') {
    ({ c, pes, cabY, cabRot, rabo, rosto, rola } = poseDash(c, e));
    if (rola?.vira) costas = !costas;
  } else if (e.anim === 'apanhar') {
    const k = 1 - limita(e.ta / APANHAR);
    c.sx = 1 + 0.22 * k;
    c.sy = 1 - 0.2 * k;
    c.rot = -0.34 * k;
    c.y = 16 * Math.sin(Math.PI * (1 - k));
    c.braco = 2.4;
    rosto = 'dor';
  } else if (e.anim === 'magia') {
    const k = suave(e.ta / 0.16);
    const volta = suave((e.ta - 0.36) / 0.14);
    c = interp(interp(base, q(2.7, -0.5, 0.9, 1.14, -0.08, 18), k), base, volta);
    rosto = 'grito';
    pes = [[-18, 6 * k], [20, 6 * k]];
    naFrente = true;
  } else if (e.anim === 'usar') {
    const k = Math.sin(Math.PI * limita(e.ta / 0.3));
    c = interp(base, q(1.3, 1.4, 1.1, 0.88, 0.3, 0, 8), k);
    naFrente = true;
  } else if (e.anim === 'dorme') {
    deita = -1.42;
    c.sy = 1 + 0.03 * Math.sin(t * 1.7);
    rosto = 'sono';
    c.braco = 0.3;
  }
  // piscada de vez em quando
  if (rosto === 'normal' && (t * 0.73 + Math.sin(t * 0.31)) % 3.1 < 0.11) rosto = 'piscar';

  const tombado = deita ? junta(mover(48, -22), girar(deita)) : mover(0, 0);
  const raiz = junta(mover(treme ? Math.sin(t * 90) * treme : 0, -c.y), tombado, volteio(rola), girar(c.rot), esticar(c.sx, c.sy));
  const cab = junta(raiz, mover(2, -62 + cabY), girar(cabRot));
  const ombro = [20, -60];
  const L = 29;
  const mao = [ombro[0] + Math.sin(c.braco) * L + c.estica, ombro[1] + Math.cos(c.braco) * L];
  const ficha = SKINS.get(e.skin) ?? SKINS.get('remendo');
  // o sorteado divide os desenhos com quem tem a mesma peça; `c` é o do contorno
  const P = (nome, m) => (ficha.desenhos ? { ...ficha.desenhos[nome], m } : { nome: `${ficha.id}.${nome}`, m });
  const pe = pes.map(([x, d]) => P('pe', junta(raiz, mover(x, -d))));
  const corpo = P(costas ? 'costas' : 'corpo', raiz);
  const orelhas = ficha.orelhas.map(
    ([x, y], i) => P(`orelha${i}`, junta(cab, emTorno(x, y, e.mola * (i ? 0.8 : 1) + 0.035 * Math.sin(t * 2.5 - 1 - i))))
  );
  const cabeca = P(costas ? 'nuca' : 'cabeca', cab);
  const rabos = ficha.rabo ? [P('rabo', junta(raiz, emTorno(...ficha.rabo, rabo + e.mola * 0.9)))] : [];
  const manga = P('manga', junta(raiz, mover(...ombro), girar(-c.braco)));
  const punho = P('mao', junta(raiz, mover(...mao)));
  const arma = e.arma ? { nome: e.arma, m: junta(raiz, mover(...mao), girar(c.arma)), inteira: true, aura: e.encanto?.cor } : null;
  // a manopla cobre a mão; o resto fica atrás dela
  const braco = (e.estilo === 'manopla' && arma ? [manga, arma] : [arma, manga, punho]).filter(Boolean);
  if (e.anim === 'parado' || e.anim === 'andar' || e.anim === 'nadar') naFrente = true;
  if (costas) naFrente = false;
  // cada roupa pode ter o seu desenho por trás
  const lado = (nome) => (costas && tem(`veste.${nome}.costas`) ? `veste.${nome}.costas` : `veste.${nome}`);
  const veste = (nome, m = raiz) => ({ nome, m, inteira: true });
  // o que vai na cabeça acompanha a cabeça, e o calçado, cada pé
  const proprio = ficha.chapeu && !e.cabeca ? [P('chapeu', cab)] : [];
  const chapeu = e.cabeca ? [veste(lado(e.cabeca), cab)] : [];
  // chapéu e elmo achatam o cabelo; o lenço, que só cobre a boca, não
  const barba = ficha.barba && !costas ? [P('barba', cab)] : [];
  const cabelo = ficha.cabelo && (!e.cabeca || e.cabeca === 'lenco') ? [P(costas ? 'cabeloCostas' : 'cabelo', cab)] : [];
  const pisa = e.pes ? pes.map(([x, d]) => ({ nome: `veste.${e.pes}`, m: junta(raiz, mover(x, -d)), inteira: true })) : [];
  const roupa = e.corpo ? [veste(lado(e.corpo))] : [];
  // de lado ela aparece mais, porque sai de trás do corpo
  const bolsa = e.mochila ? veste(lado(e.mochila), costas ? raiz : junta(raiz, mover(-8 * (e.lado ?? 0), 0))) : null;
  // a capa: o pano por trás do corpo e, na frente, só a gola
  const capa = e.capa ? [veste(lado(e.capa))] : [];
  const pano = e.capa && !costas ? [veste(`veste.${e.capa}.atras`)] : [];

  let silhueta;
  let cheio;
  if (costas) {
    silhueta = [...pe, corpo, ...orelhas, cabeca, ...cabelo, ...proprio, ...rabos];
    cheio = [...braco, ...pe, ...pisa, corpo, ...roupa, ...(e.capa ? rabos : []), ...capa, ...(bolsa ? [bolsa] : []), ...orelhas, cabeca, ...cabelo, ...proprio, ...chapeu, ...(e.capa ? [] : rabos)];
  } else {
    silhueta = [...pano, ...rabos, ...pe, ...(bolsa ? [bolsa] : []), corpo, ...orelhas, cabeca, ...barba, ...cabelo, ...proprio];
    const atras = !naFrente && arma ? [arma] : [];
    cheio = [
      ...pano, ...rabos, ...pe, ...pisa, ...(bolsa ? [bolsa] : []), ...atras, corpo, ...roupa, ...capa, ...(naFrente ? [] : [manga, punho]), ...orelhas, cabeca,
      P(`rosto_${rosto}`, cab), ...barba, ...cabelo, ...proprio, ...chapeu, ...(naFrente ? braco : [])
    ];
  }
  return { silhueta, cheio, rosto, cab, ficha };
}

// orelha e rabo com atraso: mola puxada pela velocidade lateral e pelo pulo
export function mola(e, dt, lado, pulo) {
  const alvo = -lado * 0.055 + pulo * 0.02;
  e.molaV += ((alvo - e.mola) * 130 - e.molaV * 9) * dt;
  e.mola = limita(e.mola + e.molaV * dt, -0.7, 0.7);
}
