// O que cada pessoa já descobriu da história, neste aparelho e por mundo: os lugares em que pisou e quantos bilhetes achou. Não passa
// pelo núcleo nem pela rede, então vale também para mundo antigo e para quem está de visita.
import { BILHETES, DUENDE_LARGA, DUENDE_PERTO } from '../../nucleo/dados/historia.js';
import { PEQUENOS } from '../../nucleo/dados/lugares/pequenos.js';
import { MEDIOS } from '../../nucleo/dados/lugares/medios.js';
import { VILA } from '../../nucleo/dados/lugares/vila.js';
import { VILAS } from '../../nucleo/dados/vilas/indice.js';
import { guardar, lerGuardado } from './explorado.js';

const tribais = Object.fromEntries(Object.values(VILAS).map((f) => [f.tipo, { nome: f.titulo, historia: f.historia }]));
const LUGARES = { ...PEQUENOS, ...MEDIOS, vila: VILA, ...tribais };
const LIMITE = 3000; // lugares lembrados por mundo; os mais antigos saem primeiro
export const fraseDe = (tipo) => (Object.hasOwn(LUGARES, tipo) ? LUGARES[tipo].historia : undefined);
export const nomeDoLugar = (tipo) => LUGARES[tipo]?.nome;

export class Diario {
  constructor() {
    this.trocarMundo(null);
  }
  // null não guarda (mundo de teste)
  trocarMundo(chave) {
    const v = (chave && lerGuardado(`${chave}-historia`, null)) || {};
    this.chave = chave;
    this.vistos = new Set(Array.isArray(v.vistos) ? v.vistos.filter((id) => typeof id === 'string') : []);
    this.tipos = (Array.isArray(v.tipos) ? v.tipos : []).filter((t) => fraseDe(t)); // na ordem em que apareceram
    this.bilhetes = Number.isInteger(v.bilhetes) ? Math.max(0, Math.min(BILHETES.length, v.bilhetes)) : 0;
    this.lidos = Number.isInteger(v.lidos) ? Math.max(0, Math.min(this.bilhetes, v.lidos)) : this.bilhetes; // mundo antigo: nada por ler
    this.onde = null;
    this.versao = (this.versao ?? 0) + 1; // sobe a cada descoberta: o livro olha para isto
  }
  #mudou() {
    this.versao++;
    this.#guardar();
  }
  #guardar() {
    const { tipos, bilhetes, lidos } = this;
    if (this.chave) guardar(`${this.chave}-historia`, { vistos: [...this.vistos].slice(-LIMITE), tipos, bilhetes, lidos });
  }
  // bilhetes que ainda não foram vistos no livro
  get novos() {
    return this.bilhetes - this.lidos;
  }
  ler() {
    if (!this.novos) return;
    this.lidos = this.bilhetes;
    this.#guardar();
  }
  #proximo() {
    return this.bilhetes < BILHETES.length ? BILHETES[this.bilhetes++] : null;
  }
  // chamado a cada quadro; só procura quando se muda de bloco. Devolve { nome, frase, bilhete } na primeira vez em cada lugar
  chegar(terreno, eu) {
    const onde = `${Math.floor(eu.x)},${Math.floor(eu.z)}`;
    if (onde === this.onde) return null;
    this.onde = onde;
    const l = terreno.lugaresPerto(eu.x, eu.z, 0).find((o) => fraseDe(o.tipo) && !this.vistos.has(o.id));
    if (!l) return null;
    this.vistos.add(l.id);
    if (!this.tipos.includes(l.tipo)) this.tipos.push(l.tipo);
    const bilhete = this.#proximo();
    this.#mudou();
    return { nome: l.nome, frase: l.frase ?? fraseDe(l.tipo), bilhete };
  }
  // o duende caiu: às vezes ele levava um bilhete. `sorte` vem de fora por causa dos testes
  abateu(e, eu, sorte = Math.random()) {
    if (e.tipo !== 'duende' || e.aldeao || sorte >= DUENDE_LARGA || Math.hypot(e.x - eu.x, e.z - eu.z) > DUENDE_PERTO) return null;
    const bilhete = this.#proximo();
    if (bilhete) this.#mudou();
    return bilhete && { nome: 'O duende deixou cair', bilhete };
  }
}
