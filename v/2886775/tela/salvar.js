// Mundos guardados no navegador (IndexedDB). Preferências ficam no localStorage.
const abrir = () =>
  new Promise((ok, falha) => {
    const p = indexedDB.open('endless-nightmare', 1);
    p.onupgradeneeded = () => {
      p.result.createObjectStore('mundos', { keyPath: 'id' });
      p.result.createObjectStore('chunks');
    };
    p.onsuccess = () => {
      p.result.onversionchange = () => p.result.close();
      ok(p.result);
    };
    p.onerror = () => falha(p.error);
    p.onblocked = () => falha(new Error('bloqueado'));
  });
let banco = null;
async function tx(modo, fn) {
  banco ??= await abrir();
  try {
    return await rodar(modo, fn);
  } catch (e) {
    if (e?.name !== 'InvalidStateError') throw e;
    banco = await abrir(); // o navegador fechou o banco por baixo: abre de novo uma vez
    return rodar(modo, fn);
  }
}
const rodar = (modo, fn) =>
  new Promise((ok, falha) => {
    const t = banco.transaction(['mundos', 'chunks'], modo);
    const saida = fn(t.objectStore('mundos'), t.objectStore('chunks'));
    t.oncomplete = () => ok(saida?.result ?? saida);
    t.onerror = t.onabort = () => falha(t.error ?? new Error('não gravou'));
  });
const faixa = (id) => IDBKeyRange.bound([id, ''], [id, '\uffff']);

export const listar = async () => (await tx('readonly', (m) => m.getAll())).sort((a, b) => b.quando - a.quando);
export async function carregar(id) {
  const s = await tx('readonly', (m, c) => ({ cab: m.get(id), chaves: c.getAllKeys(faixa(id)), dados: c.getAll(faixa(id)) }));
  if (!s.cab.result) throw new Error('mundo não encontrado');
  return { ...s.cab.result, registros: s.chaves.result.map((k, i) => [k[1], s.dados.result[i]]) };
}
// grava o cabeçalho e só os chunks que mudaram; se falhar, eles continuam marcados
export async function gravar(mundo) {
  if (mundo.teste) return;
  mundo.guardarTudo();
  const sujos = [...mundo.terreno.sujos];
  mundo.terreno.sujos.clear();
  try {
    await tx('readwrite', (m, c) => {
      m.put({ ...JSON.parse(JSON.stringify(mundo.cabecalho())), quando: Date.now() });
      for (const k of sujos) c.put(JSON.parse(JSON.stringify(mundo.terreno.registros.get(k))), [mundo.id, k]);
    });
  } catch (e) {
    for (const k of sujos) mundo.terreno.sujos.add(k);
    throw e;
  }
}
export const apagar = (id) =>
  tx('readwrite', (m, c) => {
    m.delete(id);
    c.delete(faixa(id));
  });
// um mundo só pode estar aberto numa aba: duas gravando misturariam os dois lados. Devolve como soltar, ou null
export function trancar(id) {
  if (!navigator.locks) return Promise.resolve(() => {});
  return new Promise((ok) => {
    navigator.locks
      .request(`endless-nightmare-${id}`, { ifAvailable: true }, (l) => {
        if (!l) {
          ok(null);
          return null;
        }
        return new Promise((soltar) => {
          ok(soltar);
        });
      })
      .catch(() => ok(() => {}));
  });
}
export const pedirGarantia = () => navigator.storage?.persist?.().catch(() => false);
export const novoId = () => crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;

const PADRAO = { nome: '', cor: 0, volume: 0.7, mudo: false, zoom: 1, chave: null };
// quanto a tela treme quando ninguém escolheu: quem pede menos movimento ao aparelho começa com pouco
// numa tela grande de computador a barra do desenho de 1280x720 fica enorme; no celular ela tem de caber no dedo
export const tamanhoPadrao = () => (matchMedia('(pointer: coarse)').matches ? 1 : innerHeight < 900 ? 0.8 : 0.75);
export const efeitosPadrao = () => (matchMedia('(prefers-reduced-motion: reduce)').matches ? 0.2 : 1);
export const prefs = (() => {
  let v = { ...PADRAO };
  try {
    v = { ...v, ...JSON.parse(localStorage.getItem('endless-nightmare') ?? '{}') };
  } catch {
    /* sem acesso: vale só nesta visita */
  }
  v.chave ??= novoId();
  const guardar = () => {
    try {
      localStorage.setItem('endless-nightmare', JSON.stringify(v));
    } catch {
      /* idem */
    }
  };
  guardar();
  return {
    get: (k) => v[k],
    set(k, x) {
      v[k] = x;
      guardar();
    },
  };
})();
// as peças do avatar do Games Hub, que mora no mesmo endereço e guarda no mesmo navegador; null se a pessoa não tem um
export function avatarDoHub() {
  try {
    const { pecas } = JSON.parse(localStorage.getItem('gameshub.avatar'));
    return pecas && typeof pecas === 'object' ? pecas : null;
  } catch {
    return null;
  }
}
