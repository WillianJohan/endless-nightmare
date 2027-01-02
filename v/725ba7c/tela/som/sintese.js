// O som sintetizado na hora, sem arquivo: é o que se ouve enquanto um arquivo não chegou, ou se ele falhar.
let ctx = null;
let saida = null;
let ruido = null;
let camas = null;
let fontes = []; // as fontes contínuas das camas
let cobertas = 0; // há quanto tempo (s) o que é gravado cobre todas elas
let espera = 0; // atraso do som que está sendo montado
export function ligar(c, destino) {
  ctx = c;
  saida = destino;
  camas = null;
  fontes = [];
  ruido = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const d = ruido.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
}

function envelope(ganho, dur, ataque = 0.005, t = ctx.currentTime) {
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(ganho, t + ataque);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  g.connect(saida);
  return g;
}
function chiado(freq, q, dur, ganho, { ate = freq, tipo = 'bandpass', atraso = 0 } = {}) {
  const t = ctx.currentTime + espera + atraso;
  const s = ctx.createBufferSource();
  s.buffer = ruido;
  const f = ctx.createBiquadFilter();
  f.type = tipo;
  f.Q.value = q;
  f.frequency.setValueAtTime(freq, t);
  f.frequency.exponentialRampToValueAtTime(Math.max(30, ate), t + dur);
  s.connect(f).connect(envelope(ganho, dur, 0.004, t));
  s.start(t, Math.random());
  s.stop(t + dur + 0.05);
}
function nota(freq, dur, ganho, { ate = freq, tipo = 'sine', atraso = 0, ataque = 0.005 } = {}) {
  const t = ctx.currentTime + espera + atraso;
  const o = ctx.createOscillator();
  o.type = tipo;
  o.frequency.setValueAtTime(freq, t);
  o.frequency.exponentialRampToValueAtTime(Math.max(20, ate), t + dur);
  o.connect(envelope(ganho, dur, ataque, t));
  o.start(t);
  o.stop(t + dur + 0.05);
}
const SONS = {
  bracada: (f) => {
    chiado(420 + Math.random() * 160, 0.7, 0.34, 0.09 * f, { ate: 1100 });
    nota(240 + Math.random() * 90, 0.12, 0.03 * f, { ate: 520, atraso: 0.12 });
  },
  passo: (f) => chiado(500 + Math.random() * 300, 0.8, 0.07, 0.05 * f, { ate: 200 }),
  golpe: (f) => {
    const v = 0.9 + Math.random() * 0.2; // cada golpe sai um pouco diferente
    chiado(850 * v, 0.9, 0.16, 0.5 * f, { ate: 2900 * v });
    nota(210 * v, 0.07, 0.14 * f, { ate: 110, tipo: 'triangle' });
  },
  golpe3: (f) => {
    chiado(600, 0.8, 0.24, 0.3 * f, { ate: 2400 });
    nota(140, 0.18, 0.28 * f, { ate: 70, tipo: 'triangle', atraso: 0.04 });
  },
  pesado: (f) => {
    chiado(300, 0.6, 0.36, 0.42 * f, { ate: 1700 });
    nota(85, 0.34, 0.55 * f, { ate: 32, atraso: 0.06 });
  },
  rolou: (f) => {
    // o tranco do pé, o vento que passa e o pano freando
    nota(170, 0.11, 0.42 * f, { ate: 55, tipo: 'triangle' });
    chiado(2600, 0.8, 0.2, 0.42 * f, { ate: 420 });
    chiado(520, 0.7, 0.26, 0.3 * f, { ate: 1500 });
    chiado(1100, 1, 0.09, 0.14 * f, { ate: 380, atraso: 0.2 });
  },
  pouso: (f) => {
    nota(120, 0.12, 0.35 * f, { ate: 48, tipo: 'triangle' });
    chiado(900, 0.8, 0.14, 0.22 * f, { ate: 260 });
  },
  semEstamina: (f) => {
    chiado(700, 1.2, 0.22, 0.2 * f, { ate: 300 });
  },
  carregou: (f) => {
    nota(660, 0.12, 0.16 * f, { tipo: 'triangle' });
    nota(990, 0.22, 0.16 * f, { tipo: 'triangle', atraso: 0.07 });
  },
  magiaAgulha: (f) => {
    nota(1400, 0.2, 0.14 * f, { ate: 2600, tipo: 'triangle' });
    chiado(3200, 3, 0.16, 0.16 * f, { ate: 5200 });
  },
  magiaNovelo: (f) => {
    nota(160, 0.4, 0.3 * f, { ate: 320, tipo: 'triangle' });
    chiado(500, 1.5, 0.45, 0.26 * f, { ate: 900 });
  },
  magiaRemendo: (f) => [440, 554, 659].forEach((n, i) => nota(n, 0.4, 0.1 * f, { atraso: i * 0.4, ataque: 0.08 })),
  // fogo: sopro grave que se abre e estalos; gelo: notas de vidro bem agudas; raio: estalo seco e zumbido quebrado,
  // que muda com o tipo: um estalo cheio, uma fila de estalinhos agudos que se afasta, ou o estrondo
  magiaBrasa: (f) => {
    chiado(260, 0.8, 0.45, 0.4 * f, { ate: 1500 });
    nota(130, 0.3, 0.22 * f, { ate: 240, tipo: 'triangle' });
  },
  estouroBrasa: (f) => {
    nota(120, 0.4, 0.6 * f, { ate: 34 });
    chiado(1500, 0.5, 0.55, 0.45 * f, { ate: 180 });
    for (const atraso of [0.14, 0.23, 0.36]) chiado(3200, 3, 0.04, 0.16 * f, { atraso });
  },
  pegouFogo: (f) => {
    chiado(700, 0.8, 0.28, 0.16 * f, { ate: 2600 });
    for (const atraso of [0.1, 0.17]) chiado(3000, 3, 0.03, 0.12 * f, { atraso });
  },
  magiaGeada: (f) => {
    chiado(5200, 0.9, 0.6, 0.2 * f, { ate: 1300 });
    [1760, 2093, 2637].forEach((n, i) => nota(n, 0.45, 0.07 * f, { atraso: i * 0.05, ataque: 0.02 }));
  },
  gelou: (f) => nota(2349, 0.25, 0.05 * f, { ate: 1975 }),
  congelou: (f) => {
    [2637, 2093, 1568].forEach((n, i) => nota(n, 0.3, 0.1 * f, { tipo: 'triangle', atraso: i * 0.045 }));
    chiado(4200, 2.5, 0.16, 0.2 * f, { ate: 2000 });
  },
  estilhacou: (f) => {
    chiado(5600, 0.8, 0.3, 0.4 * f, { ate: 2200 });
    [3136, 2489, 3729, 2093].forEach((n, i) => nota(n, 0.22, 0.1 * f, { atraso: i * 0.035 }));
    nota(150, 0.16, 0.4 * f, { ate: 50, tipo: 'triangle' });
  },
  raioEspalhado: (f) => {
    for (let i = 0; i < 6; i++) {
      chiado(6200 - i * 500, 1.2, 0.05, (0.34 - i * 0.04) * f, { atraso: i * 0.055 });
      nota(1900 - i * 170, 0.04, (0.1 - i * 0.01) * f, { ate: 600, tipo: 'sawtooth', atraso: i * 0.055 });
    }
  },
  raioForte: (f) => {
    chiado(4200, 0.5, 0.12, 0.7 * f, { ate: 700 });
    nota(110, 0.7, 0.6 * f, { ate: 30, tipo: 'triangle', atraso: 0.02 });
    chiado(380, 0.6, 0.9, 0.5 * f, { ate: 70, atraso: 0.06 });
    for (const atraso of [0.06, 0.13, 0.21, 0.32]) nota(900, 0.06, 0.13 * f, { ate: 120, tipo: 'sawtooth', atraso });
  },
  raioConcentrado: (f) => {
    chiado(4800, 0.6, 0.07, 0.5 * f, { ate: 1200 });
    for (const atraso of [0.05, 0.11, 0.18]) nota(1100, 0.05, 0.13 * f, { ate: 180, tipo: 'sawtooth', atraso });
    nota(95, 0.28, 0.24 * f, { ate: 60, tipo: 'square', atraso: 0.03 });
  },
  eletrizou: (f) => {
    for (const atraso of [0, 0.06]) nota(700, 0.04, 0.07 * f, { ate: 240, tipo: 'sawtooth', atraso });
  },
  vaporou: (f) => chiado(2600, 0.5, 0.7, 0.3 * f, { ate: 6000 }),
  curou: (f) => [587, 740, 880].forEach((n, i) => nota(n, 0.25, 0.14 * f, { tipo: 'triangle', atraso: i * 0.06 })),
  semLinha: (f) => {
    nota(240, 0.09, 0.2 * f, { ate: 180, tipo: 'square' });
    nota(150, 0.16, 0.2 * f, { ate: 100, tipo: 'square', atraso: 0.11 });
  },
  avisa: (f) => {
    nota(740, 0.09, 0.12 * f, { tipo: 'square' });
    nota(990, 0.11, 0.1 * f, { tipo: 'square', atraso: 0.08 });
  },
  interrompido: (f) => {
    nota(1100, 0.07, 0.2 * f, { ate: 500, tipo: 'square' });
    chiado(1800, 2, 0.12, 0.3 * f, { ate: 700 });
  },
  // rosnado preso, de quem está com medo; depois o bote para dentro da luz e a pele chiando
  encara: (f) => {
    nota(88, 1, 0.3 * f, { ate: 122, tipo: 'sawtooth', ataque: 0.25 });
    chiado(260, 3, 0.9, 0.16 * f, { ate: 420 });
  },
  invadiu: (f) => {
    nota(150, 0.45, 0.4 * f, { ate: 62, tipo: 'sawtooth' });
    chiado(700, 1.5, 0.35, 0.26 * f, { ate: 220 });
  },
  recuou: (f) => nota(300, 0.3, 0.14 * f, { ate: 170, tipo: 'triangle' }),
  queima: (f) => chiado(3600, 1.6, 0.22, 0.11 * f, { ate: 1900 }),
  acertouForte: (f) => {
    nota(120, 0.28, 0.75 * f, { ate: 34, tipo: 'triangle' });
    chiado(1900, 0.8, 0.07, 0.5 * f, { ate: 400 });
    chiado(420, 0.8, 0.2, 0.45 * f, { ate: 110, atraso: 0.02 });
  },
  atirou: (f) => {
    nota(320, 0.12, 0.16 * f, { ate: 110, tipo: 'triangle' });
    chiado(2000, 1, 0.1, 0.1 * f);
  },
  cortou: (f) => {
    nota(190, 0.12, 0.4 * f, { ate: 70, tipo: 'square' });
    chiado(1400, 1.5, 0.09, 0.35 * f, { ate: 500 });
  },
  minerou: (f) => {
    nota(1450, 0.09, 0.22 * f, { ate: 900, tipo: 'triangle' });
    chiado(2600, 2, 0.06, 0.32 * f, { ate: 900 });
  },
  rachou: (f) => {
    chiado(900, 0.7, 0.45, 0.45 * f, { ate: 140 });
    nota(110, 0.25, 0.4 * f, { ate: 45 });
  },
  // golpe no que não se corta, ou sem a ferramenta
  surdo: (f) => {
    nota(95, 0.11, 0.35 * f, { ate: 55, tipo: 'sine' });
    chiado(300, 0.8, 0.07, 0.22 * f, { ate: 120 });
  },
  tombou: (f) => {
    chiado(700, 0.6, 0.9, 0.35 * f, { ate: 120 });
    nota(90, 0.4, 0.5 * f, { ate: 40, atraso: 0.55 });
  },
  acertou: (f) => {
    nota(165, 0.14, 0.55 * f, { ate: 48, tipo: 'triangle' });
    chiado(1500, 0.9, 0.06, 0.42 * f, { ate: 500 });
    chiado(500, 1, 0.12, 0.28 * f, { ate: 160, atraso: 0.02 });
  },
  ferido: (f) => {
    // pancada surda, pano rasgando e um gemido curto que desce
    nota(95, 0.26, 0.7 * f, { ate: 36 });
    chiado(2300, 1.4, 0.13, 0.4 * f, { ate: 600 });
    nota(310, 0.24, 0.26 * f, { ate: 120, tipo: 'sawtooth', atraso: 0.02 });
  },
  fogoFraco: (f) => {
    [0, 0.22].forEach((atraso) => nota(330, 0.18, 0.2 * f, { ate: 220, tipo: 'triangle', atraso }));
    chiado(1800, 1, 0.5, 0.25 * f, { ate: 300 });
  },
  abateu: (f) => {
    nota(220, 0.4, 0.25 * f, { ate: 60, tipo: 'sawtooth' });
    chiado(500, 0.8, 0.3, 0.2 * f, { ate: 120 });
  },
  virou: (f) => {
    nota(70, 0.9, 0.35 * f, { ate: 160, tipo: 'sawtooth', ataque: 0.2 });
    chiado(300, 2, 0.8, 0.25 * f, { ate: 1800 });
  },
  prepara: (f) => nota(95, 0.35, 0.22 * f, { ate: 140, tipo: 'sawtooth', ataque: 0.1 }),
  mordeu: (f) => {
    chiado(1500, 2, 0.08, 0.3 * f, { ate: 600 });
    nota(120, 0.1, 0.25 * f, { ate: 60, tipo: 'square' });
  },
  cuspiu: (f) => {
    chiado(900, 3, 0.2, 0.3 * f, { ate: 260 });
    nota(260, 0.18, 0.2 * f, { ate: 90 });
  },
  investiu: (f) => chiado(200, 0.7, 0.7, 0.4 * f, { ate: 700 }),
  pancada: (f) => {
    nota(80, 0.6, 0.8 * f, { ate: 28 });
    chiado(300, 0.5, 0.5, 0.5 * f, { ate: 60 });
  },
  poca: (f) => chiado(3500, 0.7, 0.8, 0.14 * f, { ate: 1500 }),
  desfez: (f) => chiado(4200, 1, 0.35, 0.14 * f, { ate: 2500 }),
  estourou: (f) => {
    chiado(2600, 0.6, 0.5, 0.35 * f, { ate: 500 });
    nota(1500, 0.08, 0.2 * f, { ate: 900, tipo: 'square' });
  },
  bateuPeca: (f) => {
    nota(130, 0.16, 0.5 * f, { ate: 55, tipo: 'square' });
    chiado(600, 1, 0.12, 0.3 * f);
  },
  caiu: (f) => {
    chiado(500, 0.5, 0.8, 0.5 * f, { ate: 90 });
    nota(100, 0.3, 0.5 * f, { ate: 40 });
  },
  pegou: (f) => {
    nota(520, 0.07, 0.14 * f, { tipo: 'triangle' });
    nota(780, 0.09, 0.12 * f, { tipo: 'triangle', atraso: 0.05 });
  },
  trouxa: (f) => [392, 523, 659].forEach((n, i) => nota(n, 0.2, 0.15 * f, { tipo: 'triangle', atraso: i * 0.07 })),
  fabricou: (f) => {
    for (const a of [0, 0.12]) {
      nota(900, 0.06, 0.12 * f, { tipo: 'square', ate: 500, atraso: a });
      chiado(2500, 3, 0.05, 0.2 * f, { atraso: a });
    }
    nota(660, 0.2, 0.14 * f, { tipo: 'triangle', atraso: 0.24 });
  },
  abriu: (f) => {
    // a tampa range, bate e o que tinha dentro tilinta
    nota(190, 0.22, 0.14 * f, { ate: 320, tipo: 'sawtooth' });
    chiado(600, 1.2, 0.1, 0.28 * f, { ate: 250, atraso: 0.16 });
    [659, 880, 1175].forEach((n, i) => nota(n, 0.28, 0.11 * f, { tipo: 'triangle', atraso: 0.24 + i * 0.07 }));
  },
  construiu: (f) => {
    for (const a of [0, 0.14, 0.28]) {
      nota(180, 0.09, 0.4 * f, { ate: 80, tipo: 'square', atraso: a });
      chiado(900, 1.5, 0.06, 0.3 * f, { atraso: a });
    }
  },
  desmontou: (f) => {
    chiado(800, 0.8, 0.3, 0.35 * f, { ate: 200 });
    nota(140, 0.15, 0.3 * f, { ate: 60, tipo: 'square' });
  },
  portao: (f) => {
    nota(240, 0.25, 0.12 * f, { ate: 330, tipo: 'sawtooth' });
    nota(120, 0.1, 0.3 * f, { ate: 60, tipo: 'square', atraso: 0.22 });
  },
  armou: (f) => {
    nota(500, 0.05, 0.2 * f, { tipo: 'square' });
    chiado(1200, 1, 0.15, 0.3 * f, { atraso: 0.04 });
  },
  comeu: (f) => {
    for (const a of [0, 0.13]) chiado(1100, 2, 0.08, 0.28 * f, { ate: 500, atraso: a });
  },
  vestiu: (f) => chiado(1500, 0.8, 0.14, 0.18 * f, { ate: 700 }),
  abasteceu: (f) => {
    chiado(700, 0.5, 0.5, 0.3 * f, { ate: 1800 });
  },
  noFogo: (f) => chiado(3800, 0.7, 0.3, 0.14 * f),
  assou: (f) => chiado(4500, 0.8, 0.4, 0.14 * f),
  quebrou: (f) => {
    nota(420, 0.08, 0.3 * f, { ate: 160, tipo: 'square' });
    chiado(2200, 1, 0.16, 0.3 * f, { ate: 700 });
  },
  apagou: (f) => chiado(1500, 0.7, 0.5, 0.25 * f, { ate: 250 }),
  escuro: (f) => {
    nota(55, 2.2, 0.6 * f, { ate: 75, tipo: 'sawtooth', ataque: 0.7 });
    chiado(1800, 4, 2, 0.16 * f, { ate: 3400 });
  },
  renasceu: (f) => [262, 330, 392, 523].forEach((n, i) => nota(n, 0.4, 0.18 * f, { tipo: 'triangle', atraso: i * 0.1 })),
  entardecer: (f) => [440, 415, 349, 330].forEach((n, i) => nota(n, 1.6, 0.2 * f, { tipo: 'triangle', atraso: i * 0.45 })),
  noite: (f) => {
    nota(48, 3, 0.7 * f, { ate: 36, tipo: 'sawtooth', ataque: 0.4 });
    chiado(200, 1, 2.6, 0.5 * f, { ate: 2400 });
  },
  dia: (f) => [392, 494, 587, 784].forEach((n, i) => nota(n, 0.9, 0.15 * f, { tipo: 'triangle', atraso: i * 0.18 })),
  dormiu: (f) => [392, 330, 262].forEach((n, i) => nota(n, 0.6, 0.13 * f, { atraso: i * 0.2 })),
  nega: (f) => nota(170, 0.14, 0.18 * f, { ate: 120, tipo: 'square' }),
  toque: (f) => nota(620, 0.05, 0.08 * f, { tipo: 'triangle' }),
};
export function tocar(nome, forca, atraso = 0) {
  espera = atraso;
  SONS[nome]?.(forca);
  espera = 0;
}

// vento, chuva e fogo contínuos; a música não tem reserva sintetizada: sem arquivo, é silêncio
export function trovao(perto, forca = 0.6) {
  const espera = 1.6 * (1 - perto) + 0.12;
  const k = 0.52 + 0.8 * forca;
  if (perto > 0.84 - 0.4 * forca) chiado(2600, 0.6, 0.28, 0.5 * perto * k, { ate: 300, atraso: espera });
  chiado(140, 0.7, 2 + forca, (0.5 + perto * 0.5) * k, { ate: 50, atraso: espera + 0.05 });
  nota(64 - 20 * forca, 2.2, (0.35 + perto * 0.3) * k, { ate: 30, tipo: 'sawtooth', atraso: espera + 0.05, ataque: 0.08 });
}
// `tem` diz o que já toca de arquivo: essas partes ficam caladas aqui
export function ambiente(dt, { noite, fogo, chuva = 0, vento = 0 }, tem = {}) {
  const gravado = tem.vento && tem.fogo && tem.chuva && tem.fundo;
  cobertas = gravado ? cobertas + dt : 0;
  // com tudo gravado tocando e o daqui já sumido, as fontes param de gastar processador
  if (camas && cobertas > 5) {
    for (const f of fontes) f.stop();
    fontes = [];
    camas = null;
  }
  if (!camas) {
    if (gravado) return;
    const cama = (tipo, freq) => {
      const s = ctx.createBufferSource();
      s.buffer = ruido;
      s.loop = true;
      const f = ctx.createBiquadFilter();
      f.type = tipo;
      f.frequency.value = freq;
      const g = ctx.createGain();
      g.gain.value = 0;
      s.connect(f).connect(g).connect(saida);
      s.start();
      fontes.push(s);
      return g;
    };
    camas = { vento: cama('lowpass', 320), fogo: cama('bandpass', 900), chuva: cama('highpass', 1500), goteira: cama('bandpass', 520) };
    const o = ctx.createOscillator();
    o.type = 'sawtooth';
    o.frequency.value = 41;
    const f = ctx.createBiquadFilter();
    f.frequency.value = 130;
    camas.fundo = ctx.createGain();
    camas.fundo.gain.value = 0;
    o.connect(f).connect(camas.fundo).connect(saida);
    o.start();
    fontes.push(o);
  }
  const t = ctx.currentTime;
  camas.vento.gain.setTargetAtTime(tem.vento ? 0 : 0.035 + noite * 0.05 + Math.max(0, vento) * (0.11 + 0.05 * Math.sin(t * 0.7) + 0.03 * Math.sin(t * 1.9)), t, 0.8);
  camas.chuva.gain.setTargetAtTime(!tem.chuva * chuva * 0.075, t, 0.8);
  camas.goteira.gain.setTargetAtTime(!tem.chuva * chuva * 0.09, t, 0.8);
  camas.fundo.gain.setTargetAtTime(!tem.fundo * noite * 0.16, t, 1.2);
  camas.fogo.gain.setTargetAtTime(!tem.fogo * fogo * 0.05, t, 0.3);
  if (!tem.fogo && fogo > 0.1 && Math.random() < dt * 7) chiado(1800 + Math.random() * 2500, 4, 0.03, 0.16 * fogo);
}
