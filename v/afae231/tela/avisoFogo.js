// O aviso de fogo fraco fica em cima da própria fogueira, enquanto ela estiver acabando: só sai quando apaga ou é alimentada.
// Fora da tela, ele encosta na beirada e aponta para ela.
import { quantoDura } from '../nucleo/clima.js';
import { noFim } from './cena/borda.js';
import { el, imagem } from './interface/base.js';

export const PERTO = 30;

// os fogos perto que estão acabando: { id, tipo, x, z, falta }, com os segundos que faltam
export function fogosAcabando(terreno, tempo, x, z) {
  const l = [];
  for (const p of terreno.luzes.values()) {
    if (!terreno.acesa(p, tempo) || !noFim(terreno, p, tempo)) continue;
    const c = { x: p.x + 0.5, z: p.z + 0.5 };
    if (Math.hypot(c.x - x, c.z - z) < PERTO) l.push({ id: p.id, tipo: p.tipo ?? p.p, ...c, falta: Math.ceil(quantoDura(terreno, p, tempo).s) });
  }
  return l;
}

// onde o balão fica: em cima do fogo, ou na beirada, com o ângulo da seta, se o fogo está fora da tela
export function lugarDoAviso(fogo, tela, toque = false) {
  const { largura: w, altura: h } = tela;
  const limite = (v, a, b) => Math.max(a, Math.min(b, v));
  if (fogo.x > 20 && fogo.x < w - 20 && fogo.y > 40 && fogo.y < h - 20) return { x: limite(fogo.x, 70, w - 70), y: fogo.y, seta: null };
  // longe do retrato, da barra e, no celular, dos botões do polegar
  return {
    x: limite(fogo.x, 64, w - 64),
    y: limite(fogo.y, h * 0.36, h * (toque ? 0.44 : 0.76)),
    seta: Math.atan2(fogo.y - h / 2, fogo.x - w / 2),
  };
}

// o balão não fica em cima do boneco de quem joga: sobe acima da cabeça dele ou, no pé do fogo, desce abaixo dos pés
// `corpo`: { x, cabeca, pe } na tela; `balao`: { w, h }
export function livrarCorpo(p, corpo, balao, embaixo = false) {
  if (!corpo || p.seta !== null) return p;
  const [cima, baixo] = embaixo ? [p.y, p.y + balao.h] : [p.y - balao.h, p.y];
  if (Math.abs(p.x - corpo.x) > balao.w / 2 + 18 || baixo < corpo.cabeca || cima > corpo.pe) return p;
  return { ...p, y: embaixo ? corpo.pe + 4 : corpo.cabeca - 4 };
}

const baloes = new Map(); // id do fogo -> elemento
let raiz = null;
export function mostrarFogos(fogos, cena, alvo, toque, eu) {
  raiz ??= document.getElementById('painel').appendChild(el('.fogos'));
  const [cabeca, pe] = eu && fogos.length ? [cena.naTela(eu.x, eu.z, 1.7), cena.naTela(eu.x, eu.z)] : [];
  const corpo = cabeca && { x: pe.x, cabeca: cabeca.y, pe: pe.y };
  const vivos = new Set(fogos.map((f) => f.id));
  for (const [id, b] of baloes)
    if (!vivos.has(id)) {
      b.remove();
      baloes.delete(id);
    }
  for (const f of fogos) {
    let b = baloes.get(f.id);
    if (!b) {
      b = el('p', { 'data-teste': 'fogo-fraco', role: 'alert' }, imagem('fogueira'), el('b'), el('span', {}, 'Ponha lenha!'), el('i'));
      baloes.set(f.id, b);
      raiz.append(b);
    }
    const [, conta, , seta] = b.children;
    const texto = `${f.falta} s`;
    if (conta.textContent !== texto) conta.textContent = texto;
    // com o rótulo de "abrir" em cima do fogo, o balão desce para o pé dele
    const noAlvo = !!alvo && Math.hypot(alvo.x - f.x, alvo.z - f.z) < 0.6;
    let p = lugarDoAviso(cena.naTela(f.x, f.z, noAlvo ? 0 : 1.35), { largura: innerWidth, altura: innerHeight }, toque);
    b.classList.toggle('embaixo', noAlvo && p.seta === null);
    b.classList.toggle('longe', p.seta !== null);
    const embaixo = noAlvo && p.seta === null;
    p = livrarCorpo(p, corpo, { w: b.offsetWidth, h: b.offsetHeight }, embaixo);
    b.classList.toggle('urgente', f.falta <= 10);
    b.style.translate = `${p.x}px ${p.y}px`;
    if (p.seta !== null) seta.style.rotate = `${p.seta}rad`;
  }
}
