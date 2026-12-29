// A fome e o humor de cada bicho, e a vontade que os dois, somados à valentia da espécie, dão de atacar.
import { PASSO } from './dados/regras.js';
import { CADEIA, FOME, HUMOR } from './dados/cadeia.js';

const entre = (v, a, b) => Math.max(a, Math.min(b, v));
export const fomeDe = (b) => b.fome ?? FOME.padrao;
export const humorDe = (b) => b.humor ?? 0;
export const mudarHumor = (b, n) => (b.humor = entre(humorDe(b) + n, -1, 1));

// 0 a 1, mais ou menos. Quem não está na cadeia (o guardião) está sempre disposto
export function vontade(b) {
  const c = CADEIA[b.tipo];
  if (!c) return 1;
  return c.brio + FOME.pesa * (fomeDe(b) - 0.5) + HUMOR.pesa * humorDe(b) + (b.jeito ?? 0);
}
// de dia, e sem ninguém ter mexido com ele: parte para cima de gente?
export const disposto = (b) => vontade(b) >= FOME.ataca;
export const comFome = (b) => fomeDe(b) >= FOME.procura;

// com que fome e com que gênio ele nasce: dois lobos nunca são iguais
export function nascerCom(b, sorte, fome) {
  if (!CADEIA[b.tipo]) return;
  const [de, ate] = FOME.nasce;
  b.fome = fome ?? de + sorte() * (ate - de);
  b.jeito = (sorte() - 0.5) * 0.16;
  b.humor = 0;
}
export function alimentar(b, quanto) {
  b.fome = entre(fomeDe(b) - quanto, 0, 1);
  mudarHumor(b, HUMOR.comeu);
}
// a cada passo, para quem está perto de alguém
export function sentir(b) {
  const c = CADEIA[b.tipo];
  if (!c) return;
  const pastando = c.pasta && b.faz === 'para' && fomeDe(b) > 0.3;
  b.fome = entre(fomeDe(b) + (pastando ? -PASSO / 30 : PASSO / c.faminto), 0, 1);
  const h = humorDe(b);
  b.humor = Math.abs(h) < PASSO / HUMOR.passa ? 0 : h - (Math.sign(h) * PASSO) / HUMOR.passa;
  // o que se vê no corpo: comendo, deitado de barriga cheia ou inquieto de fome
  const cacador = !!c.come || c.brio > 0;
  b.est = b.come > 0 ? 'come'  : b.pousa ? b.pousa : cacador && b.fome < FOME.farto ? 'farto' : cacador && b.fome > FOME.faminto ? 'faminto' : undefined;
}
