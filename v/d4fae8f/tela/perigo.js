// O clarão vermelho nas bordas: um estalo a cada dano. Fica na página, e não na cena, para
// aparecer em qualquer qualidade de desenho.
let el = null;
let estalo = 0;
export const clarear = () => {
  estalo = 1;
};
export function atualizarPerigo(dt) {
  estalo = Math.max(0, estalo - dt * 1.6);
  if (!el) {
    if (!estalo) return;
    el = document.createElement('div');
    el.id = 'perigo';
    el.style.cssText = 'position:fixed;inset:0;pointer-events:none;box-shadow:inset 0 0 16vmin 5vmin #c4101f';
    document.body.append(el);
  }
  el.style.opacity = estalo.toFixed(2);
}
