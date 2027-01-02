// Vida e comida na página da bolsa: quanto há, até onde a comida escolhida leva e quanto a última mordida rendeu.
// Fica fora da página, que é refeita a cada mudança na bolsa e levaria junto a animação do ganho.
import { el } from './base.js';
import { vidaMaxDe } from '../../nucleo/nivel.js';
import { Barriga, Coracoes, aoComer, fomeMaxDe } from './medidas.js';

const DURA = 1800; // ms do aviso na tela

export class Sustento {
  constructor() {
    this.vida = new Coracoes('bolsa-vida');
    this.fome = new Barriga('bolsa-fome');
    this.quanto = el('b');
    this.rendeu = el('.rendeu', { role: 'status' }); // no pé do boneco, para não tampar as barras
    this.raiz = el('.sustento', {}, el('.linha-vida', {}, this.vida.raiz, this.quanto), this.fome.raiz, this.rendeu);
    this.avisos = {};
  }
  // `come` é o efeito da comida escolhida, se houver
  mostrar(eu, come) {
    const agora = aoComer(eu);
    const depois = aoComer(eu, come);
    const chave = `${agora.vida}|${agora.fome}|${depois.vida}|${depois.fome}|${vidaMaxDe(eu)}|${fomeMaxDe(eu)}`;
    if (this.visto === chave) return;
    this.visto = chave;
    this.vida.mostrar(agora.vida, depois.vida, vidaMaxDe(eu));
    this.quanto.textContent = agora.vida;
    this.fome.mostrar(agora.fome, depois.fome, fomeMaxDe(eu));
    this.fome.nome.textContent = agora.fome;
  }
  comeu({ vida, fome }) {
    this.#rendeu('vida', vida, 'vida');
    this.#rendeu('fome', fome, 'comida');
  }
  // mordidas seguidas somam num aviso só
  #rendeu(qual, n, nome) {
    if (!n) return;
    const antes = this.avisos[qual];
    const total = n + (antes?.total ?? 0);
    this.#tirar(qual);
    if (!total) return;
    const a = el(`em${total < 0 ? '.perdeu' : ''}`, { 'data-teste': `rendeu-${qual}` }, `${total > 0 ? '+' : '−'}${Math.abs(total)} ${nome}`);
    this.rendeu.append(a);
    this.avisos[qual] = { a, total, fim: setTimeout(() => this.#tirar(qual), DURA) };
  }
  #tirar(qual) {
    const aviso = this.avisos[qual];
    if (!aviso) return;
    clearTimeout(aviso.fim);
    aviso.a.remove();
    delete this.avisos[qual];
  }
  limpar() {
    for (const qual of Object.keys(this.avisos)) this.#tirar(qual);
  }
}
