// Um relógio que continua batendo com a aba em segundo plano: o navegador segura os relógios da página, não os de um Worker.
export function pulsar(fn, ms) {
  let w = null;
  let t = null;
  const comum = () => {
    t ??= setInterval(fn, ms);
    t.unref?.();
  };
  // sem Worker, o relógio comum ainda serve com a aba à vista
  try {
    w = new Worker(new URL('./pulso.worker.js', import.meta.url));
    w.onmessage = () => fn();
    w.onerror = comum;
    w.postMessage(ms);
  } catch {
    comum();
  }
  return () => {
    w?.terminate();
    clearInterval(t);
  };
}
