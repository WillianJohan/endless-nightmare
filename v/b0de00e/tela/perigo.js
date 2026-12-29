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
// A travessia de uma caverna: a tela fecha no preto e abre do outro lado
export function escurecer() {
  const veu = document.createElement('div');
  veu.style.cssText = 'position:fixed;inset:0;pointer-events:none;background:#07060b;z-index:3';
  document.body.append(veu);
  veu.animate([{ opacity: 1 }, { opacity: 1, offset: 0.25 }, { opacity: 0 }], 700).onfinish = () => veu.remove();
}
