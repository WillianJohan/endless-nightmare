// As máquinas que fazem mais do que cavar: a Costuradeira (`costura` na ficha: de quantos em quantos segundos repete a receita que a peça
// guarda em `p.faz`) e a Torre de agulhas (`torre`). Aqui moram as contas, iguais no núcleo e na tela; quem as move é ./sistemas/oficina.js.
// Uma máquina só engole o que usa: `cabeNela` vale para a mão de quem joga e para a dos Pontinhos.
import { contar, novo, por, temTudo, tirar } from './bolsa.js';
import { trabalha } from './circuito.js';
import { ITENS, PECAS } from './dados/itens.js';

// o que está nela é da máquina: a fabricação em volta não tira dali
export const soDela = (tipo) => !!(PECAS[tipo].cocho || PECAS[tipo].torre || PECAS[tipo].costura);

// ---- a receita
export const receitasDe = (i) => (ITENS[i]?.receita ? [ITENS[i].receita, ...(ITENS[i].outras ?? [])] : []);
export const usaPara = (i) => [...new Set(receitasDe(i).flatMap(Object.keys))];
// ela costura o que se faz à mão ou na bancada. O que pede fogo, bigorna ou artesão não, nem o que gasta uma arma, roupa ou ferramenta
export const COSTURAVEIS = Object.keys(ITENS).filter((i) => {
  const { banca, artesao } = ITENS[i];
  return receitasDe(i).length && !artesao && (!banca || banca === true) && usaPara(i).every((q) => ITENS[q].pilha > 1);
});
const podePagar = (p) => receitasDe(p.faz).find((r) => temTudo(p.itens, r));
// por que ela não está costurando: 'escolha', 'fio', 'falta' ou 'cheia'; null se está
export function paradaPor(terreno, p) {
  if (!p.faz) return 'escolha';
  if (!trabalha(terreno, p)) return 'fio';
  const r = podePagar(p);
  return !r ? 'falta' : costurada(p, r) ? null : 'cheia';
}
// os espaços depois de uma costura, ou null se o que sai não cabe
function costurada(p, receita) {
  const itens = p.itens.map((e) => e && { ...e });
  for (const [i, n] of Object.entries(receita)) tirar(itens, i, n);
  return por(itens, novo(p.faz, ITENS[p.faz].rende ?? 1)) ? null : itens;
}
function umaVez(p) {
  const receita = podePagar(p);
  const itens = receita && costurada(p, receita);
  if (!itens) return false;
  p.itens.splice(0, p.itens.length, ...itens);
  return true;
}
// costura o que deu tempo até `t`. Parada pelo fio, guarda em `parou` quanto já tinha andado, como o minerador
export function costurar(m, p, t = m.tempo, calado = false) {
  if (!p.faz) return;
  const cada = PECAS[p.tipo].costura;
  if (!trabalha(m.terreno, p)) {
    p.parou ??= Math.max(0, Math.min(cada, t - p.desde));
    return;
  }
  if (p.parou !== undefined) {
    p.desde = t - p.parou;
    delete p.parou;
  }
  let fez = false;
  while (t - p.desde >= cada) {
    if (!umaVez(p)) {
      p.desde = t; // falta material ou lugar
      break;
    }
    p.desde += cada;
    fez = true;
  }
  if (!fez) return;
  m.terreno.pecaMudou(p);
  if (!calado) m.evento('costurouPeca', p.x + 1, p.z + 0.5, { p: p.id, i: p.faz });
}

// ---- o que entra e o que sai
// quantos deste item ela aceita agora, sem contar se há espaço. Na Costuradeira, uma pilha de cada ingrediente: sobra lugar para o que sai
export function cabeNela(p, i, n) {
  const { costura, torre } = PECAS[p.tipo];
  if (torre) return i === torre.gasta ? n : 0;
  if (!costura) return n;
  return p.faz && usaPara(p.faz).includes(i) ? Math.max(0, Math.min(n, ITENS[i].pilha - contar(p.itens, i))) : 0;
}
// o Pontinho que leva tira o que a máquina fez, e não o que ela ainda vai usar
export function saiDela(p, i) {
  const { costura, torre } = PECAS[p.tipo];
  return torre ? false : !costura || !p.faz || !usaPara(p.faz).includes(i);
}

// ---- o empurrão do Dedal: `s` segundos de trabalho a mais, só se ela está trabalhando
export function adiantar(m, p, s, t) {
  if (!s || !trabalha(m.terreno, p)) return;
  if (PECAS[p.tipo].torre) m.torres.set(p.id, (m.torres.get(p.id) ?? 0) - s);
  if (p.desde !== undefined && p.parou === undefined) p.desde -= s;
  if (p.forno && m.terreno.acesa(p, t)) for (const l of p.forno) if (l && l.em !== null) l.em -= s;
}
