// A cena da abertura: o boneco de quem joga e dois amigos em volta da fogueira. A tarde cai, o mundo vira do avesso, os bichos
// rondam a luz e o dia volta. O menu fica à esquerda; a fogueira, no espaço livre à direita.
import { Mundo } from '../nucleo/mundo.js';
import { PECAS } from '../nucleo/dados/itens.js';
import { ehNoite } from '../nucleo/dados/regras.js';
import { SKINS, skinValida } from '../nucleo/dados/skins.js';
import { novo } from '../nucleo/bolsa.js';
import { prefs } from './salvar.js';

const FOGO = { x: 1.5, z: 1.5 };
const LUZ = PECAS.fogueiraPedra.luz.raio;
const TARDE = { dura: 11, de: 372, ate: 449 }; // segundos de relógio e a hora do jogo que passa neles
const NOITE = { dura: 26, de: 452, ate: 478 };
const AMIGOS = ['moranga', 'lilica', 'astro'];
// cada bicho anda num arco em volta da fogueira: perto de dia, na borda da luz de noite
const BICHOS = [
  { tipo: 'coelho', a: 0.3, vai: 0.35, dia: 3.4, ritmo: 0.5 },
  { tipo: 'coelho', a: 2.75, vai: 0.2, dia: 3.9, ritmo: 0.41 },
  { tipo: 'raposa', a: 3.6, vai: 0.22, dia: 4.8, ritmo: 0.33 },
  { tipo: 'cervo', a: -1.75, vai: 0.35, dia: 4.4, ritmo: 0.24 },
];

let fundo = null;
let relogio = 0;

function montar() {
  const m = new Mundo({ semente: 'vitrine', tempo: TARDE.de });
  const eu = m.entrar({ nome: 'x', dono: true, cor: 2 });
  const tirar = (x, z) => m.terreno.coisaEm(x, z, 0) && m.terreno.tirar(x, z, -1);
  // clareira: as árvores ficam em volta, sem tampar ninguém
  for (let z = -4; z <= 6; z++) for (let x = -4; x <= 7; x++) if (Math.hypot(x + 0.5 - FOGO.x, (z + 0.5 - FOGO.z) * 1.1) < 5) tirar(x, z);
  const poe = (tipo, x, z) => {
    const d = PECAS[tipo];
    for (let b = -1; b <= d.h; b++) for (let a = -1; a <= d.w; a++) tirar(x + a, z + b);
    m.terreno.por({ id: `${Math.floor(x / 32)},${Math.floor(z / 32)}|c${m.prox++}`, tipo, x, z, vida: 1, fogo: { r: 1e9, em: 0 } });
  };
  poe('fogueiraPedra', 1, 1);
  poe('barraca', 3, -2);
  poe('bau', -1, -1);
  const gente = (id, x, z, resto) => ({ ...eu, id, x, z, a: Math.atan2(FOGO.z - z, FOGO.x - x), ...resto });
  const jogadores = [
    gente('eu', 0.1, 2.5, { mao: novo('espadaPedra'), a: 0.9 }),
    gente('amigo1', 3.3, 2.1, {}),
    gente('amigo2', -1.3, 1.2, {}),
  ];
  const bichos = BICHOS.map((b, i) => ({ id: `v${i}`, tipo: b.tipo, x: FOGO.x, z: FOGO.z, a: 0 }));
  return { terreno: m.terreno, eu: { ...eu, id: 'olhar' }, vira: FOGO, jogadores, bichos, tiros: [], pocas: [], viajantes: [], tempo: TARDE.de };
}
function andar(b, d, noite, dt) {
  const passo = relogio * d.ritmo;
  const a = d.a + d.vai * Math.sin(passo) + 0.12 * Math.sin(passo * 2.7);
  const quer = noite ? LUZ + 0.9 + 0.5 * Math.sin(passo * 1.7) : d.dia;
  b.r = b.r === undefined ? quer : b.r + (quer - b.r) * (1 - Math.exp(-dt * 1.4));
  const x = FOGO.x + Math.cos(a) * b.r;
  const z = FOGO.z + Math.sin(a) * b.r;
  const parado = Math.hypot(x - b.x, z - b.z) < 0.004;
  // foge da luz, vira do lado de fora e de lá encara a fogueira; de dia olha para onde vai
  const virou = noite && b.r > LUZ;
  if (virou) b.a = Math.atan2(FOGO.z - z, FOGO.x - x);
  else if (!parado) b.a = Math.atan2(z - b.z, x - b.x);
  Object.assign(b, { x, z, virou });
}

// `camera` diz quanto do mundo cabe na tela; sem `dt` a cena só é entregue como está
export function vitrine(dt = 0, camera = null) {
  fundo ??= montar();
  // quem pede menos movimento ao aparelho fica na noite, sem a virada
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) relogio = Math.max(relogio, TARDE.dura);
  relogio += dt;
  const t = relogio % (TARDE.dura + NOITE.dura);
  const [parte, k] = t < TARDE.dura ? [TARDE, t / TARDE.dura] : [NOITE, (t - TARDE.dura) / NOITE.dura];
  fundo.tempo = parte.de + (parte.ate - parte.de) * k;
  const noite = ehNoite(fundo.tempo);
  fundo.bichos.forEach((b, i) => andar(b, BICHOS[i], noite, dt));
  const minha = skinValida(prefs.get('skin'));
  const outras = [...AMIGOS, ...SKINS].filter((s) => s !== minha);
  fundo.jogadores.forEach((j, i) => (j.skin = i ? outras[i - 1] : minha));
  if (camera) {
    // deitado, a fogueira vai para a direita do menu; em pé, para cima dele
    const deitado = camera.base[1] > 1;
    fundo.eu.x = FOGO.x - (deitado ? camera.meiaL * 0.42 : 0);
    fundo.eu.z = FOGO.z + (deitado ? 0.1 : camera.meiaA * 0.6);
  }
  return fundo;
}
export const reiniciarVitrine = () => (relogio = 0);
