// O aviso de que o atlas ainda está sendo desenhado.
let el = null;
export function avisarProgresso(p) {
  if (p >= 1) {
    el?.remove();
    el = null;
    return;
  }
  if (!el) {
    el = document.createElement('p');
    el.id = 'costurando';
    el.setAttribute('role', 'status');
    el.style.cssText =
      'position:fixed;left:50%;top:52px;transform:translateX(-50%);margin:0;padding:6px 14px;z-index:5;pointer-events:none;' +
      "font:18px 'Patrick Hand',sans-serif;color:#f7ead2;background:rgba(23,18,26,.82);border:2px dashed #d23a42;border-radius:10px";
    document.body.append(el);
  }
  el.textContent = `Costurando o mundo… ${Math.round(p * 100)}%`;
}
