// O que este aparelho lembra de cada mundo: o chão já visto e as construções que vale achar de novo. O mapa e o minimapa leem daqui.
import { PECAS } from '../../nucleo/dados/itens.js';

export const CELA = 8; // blocos por quadradinho visto
const VE = 18; // até onde se enxerga em volta, em blocos
const MARCAVEL = (tipo) => !!(PECAS[tipo] && (PECAS[tipo].cozinha || PECAS[tipo].camas || PECAS[tipo].desce || tipo === 'bancada' || PECAS[tipo].armazem || tipo.startsWith('bau')));

export const lerGuardado = (chave, padrao) => {
  try {
    return JSON.parse(localStorage.getItem(chave)) ?? padrao;
  } catch {
    return padrao; // sem acesso ou estragado: começa do zero
  }
};
export const guardar = (chave, valor) => {
  try {
    localStorage.setItem(chave, JSON.stringify(valor));
  } catch {
    /* sem espaço ou sem acesso: vale só nesta visita */
  }
};

export class Explorado {
  constructor() {
    this.conta = 0;
    this.trocarMundo(null);
  }
  // `chave` identifica o mundo neste aparelho; null não guarda (mundo de teste)
  trocarMundo(chave) {
    this.chave = chave;
    this.vistos = new Set(chave ? lerGuardado(chave, []) : []);
    this.obras = new Map(chave ? lerGuardado(`${chave}-obras`, []) : []); // chunk -> [[id, tipo, x, z]] do que quem joga construiu
    this.onde = null;
    this.versao = 0; // sobe a cada mudança das construções
  }
  marcar(x, z) {
    const onde = `${Math.floor(x / 4)},${Math.floor(z / 4)}`;
    if (onde === this.onde) return;
    this.onde = onde;
    let novo = false;
    for (let cz = Math.floor((z - VE) / CELA); cz <= Math.floor((z + VE) / CELA); cz++)
      for (let cx = Math.floor((x - VE) / CELA); cx <= Math.floor((x + VE) / CELA); cx++) {
        const k = `${cx},${cz}`;
        if (this.vistos.has(k) || Math.hypot((cx + 0.5) * CELA - x, (cz + 0.5) * CELA - z) > VE + 3) continue;
        this.vistos.add(k);
        novo = true;
      }
    if (novo && this.chave) guardar(this.chave, [...this.vistos].slice(-12000));
  }
  // guarda o que há construído nos pedaços do mundo que este aparelho conhece: o visitante esquece o que fica longe
  anotar(terreno, ja = false) {
    if (!ja && this.conta++ % 90) return;
    let mudou = false;
    for (const [chave, r] of terreno.registros ?? []) {
      const lista = Object.values(r.pecas)
        .filter((p) => MARCAVEL(p.tipo))
        .map((p) => [p.id, p.tipo, p.x, p.z]);
      if (JSON.stringify(this.obras.get(chave) ?? []) === JSON.stringify(lista)) continue;
      if (lista.length) this.obras.set(chave, lista);
      else this.obras.delete(chave);
      mudou = true;
    }
    if (!mudou) return;
    this.versao++;
    if (this.chave) guardar(`${this.chave}-obras`, [...this.obras]);
  }
  viu(x, z) {
    return this.vistos.has(`${Math.floor(x / CELA)},${Math.floor(z / CELA)}`);
  }
}
