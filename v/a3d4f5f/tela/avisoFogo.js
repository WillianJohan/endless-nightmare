// O aviso de fogo fraco fica na tela enquanto houver fogo acabando por perto: só sai quando ele apaga ou é alimentado.
import { noFim } from './cena/borda.js';

export const PERTO = 30;

// quantos segundos faltam para o primeiro fogo perto apagar, ou null
export function fogoAcabando(terreno, tempo, x, z) {
  let falta = Infinity;
  for (const p of terreno.luzes.values()) {
    if (!terreno.acesa(p, tempo) || !noFim(terreno, p, tempo)) continue;
    if (Math.hypot(p.x + 0.5 - x, p.z + 0.5 - z) < PERTO) falta = Math.min(falta, terreno.resta(p, tempo));
  }
  return falta < Infinity ? Math.ceil(falta) : null;
}

let el = null;
export function mostrarFogo(falta) {
  if (falta === null) {
    el?.remove();
    el = null;
    return;
  }
  if (!el) {
    el = document.createElement('p');
    el.dataset.teste = 'fogo-fraco';
    el.setAttribute('role', 'alert');
    el.style.cssText =
      'position:fixed;left:50%;top:14px;transform:translateX(-50%);margin:0;padding:6px 14px;z-index:4;pointer-events:none;' +
      "width:max-content;max-width:44vw;text-align:center;font:18px 'Patrick Hand',sans-serif;color:#f7ead2;" +
      'background:rgba(23,18,26,.88);border:2px dashed #d23a42;border-radius:10px';
    document.body.append(el);
  }
  const texto = `O fogo está fraco: apaga em ${falta} s. Ponha lenha!`;
  if (el.textContent !== texto) el.textContent = texto;
}
