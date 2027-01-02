// Quatro níveis de qualidade. `nitidez` é o teto de pixels por ponto da tela: o celular tem 2 ou 3.
// `acabamento`: a cena vai para uma imagem à parte e passa por pos.js. Sem ele, ela vai direto para a tela, com a cor já acertada
// nos próprios desenhos (GLSL_DIRETO, em luz.js): é o caminho do celular, que assim pinta a tela uma vez em vez de três.
// `gotas`: que parte da chuva e da neve cai. `mapa`: de quantos em quantos segundos o minimapa se refaz.
import { prefs as guardadas } from '../salvar.js';

export const NIVEIS = {
  alta: { nome: 'Alta', nitidez: 2, brilho: true, reflexo: true, sombrasDeLuz: 6, particulas: 1, decor: 1, acabamento: true, gotas: 1, mapa: 0.04 },
  media: { nome: 'Média', nitidez: 2, brilho: true, reflexo: false, sombrasDeLuz: 2, particulas: 0.6, decor: 0.85, acabamento: true, gotas: 1, mapa: 0.07 },
  leve: { nome: 'Leve', nitidez: 1.5, brilho: true, reflexo: false, sombrasDeLuz: 1, particulas: 0.5, decor: 0.85, acabamento: false, gotas: 0.6, mapa: 0.1 },
  baixa: { nome: 'Baixa', nitidez: 1.15, brilho: false, reflexo: false, sombrasDeLuz: 0, particulas: 0.3, decor: 0.6, acabamento: false, gotas: 0.35, mapa: 0.14 },
};
export const ORDEM = ['baixa', 'leve', 'media', 'alta'];
// A folha dos desenhos: ka é a nitidez deles e lado o tamanho de cada página (são duas). Cabe a mesma quantidade em todas
export const FOLHAS = { pequena: [0.82, 2048], celular: [1.25, 3072], computador: [1.75, 5120] };

const BOM = 56; // quadros por segundo de quem está folgado
const RUIM = 40;
const PESSIMO = 24;
const FOLGA = 3; // medidas boas seguidas para tentar subir
const CASTIGO = 7 * 24 * 3600e3; // quanto tempo o nível que travou fica sem ser tentado de novo

export const celular = () => matchMedia('(pointer: coarse)').matches;
// pouca memória ou poucos núcleos. iPhone e Firefox não contam a memória
export const fraco = (n = navigator) => (n.deviceMemory ?? 8) <= 4 || (n.hardwareConcurrency ?? 8) <= 4;

export class Qualidade {
  constructor(aplicar, { prefs = guardadas, busca = globalThis.location?.search, toque = celular(), pobre = fraco(), hora = Date.now } = {}) {
    Object.assign(this, { aplicar, prefs, toque, hora });
    const pedido = new URLSearchParams(busca).get('qualidade');
    this.endereco = NIVEIS[pedido] ? pedido : null; // pedida no endereço: não muda sozinha, nem conta como escolha
    this.teto = toque ? 'media' : 'alta';
    this.comeca = !toque ? 'alta' : pobre ? 'baixa' : 'leve';
    const g = prefs.get('qualidadeAuto') ?? {};
    this.lembra = { nivel: ORDEM.includes(g.nivel) ? g.nivel : null, travou: ORDEM.includes(g.travou) ? g.travou : null, quando: g.quando ?? 0 };
    this.nivel = this.endereco ?? this.escolha ?? this.#automatica();
    this.ruim = this.bom = this.medidas = 0;
    this.subiu = -1; // em que medida subiu pela última vez
  }
  // o que a pessoa escolheu nos Ajustes, ou null na automática
  get escolha() {
    const e = this.prefs.get('qualidade');
    return ORDEM.includes(e) ? e : null;
  }
  get fixa() {
    return !!(this.endereco ?? this.escolha);
  }
  #automatica() {
    const { nivel } = this.lembra;
    return nivel && ORDEM.indexOf(nivel) <= ORDEM.indexOf(this.teto) ? nivel : this.comeca;
  }
  // qual folha de desenhos este nível pede
  get folha() {
    if (!this.toque) return 'computador';
    return NIVEIS[this.nivel].acabamento ? 'celular' : 'pequena';
  }
  escolher(e) {
    this.prefs.set('qualidade', ORDEM.includes(e) ? e : null);
    this.ruim = this.bom = 0;
    if (!this.endereco) this.por(this.escolha ?? this.#automatica());
  }
  por(nivel) {
    if (!NIVEIS[nivel] || nivel === this.nivel) return;
    this.nivel = nivel;
    this.aplicar(NIVEIS[nivel]);
  }
  #lembrar(mais) {
    Object.assign(this.lembra, { nivel: this.nivel }, mais);
    this.prefs.set('qualidadeAuto', { ...this.lembra });
  }
  // chamado a cada 2 s com os quadros por segundo; quem chama pula o que não é jogo, como os desenhos sendo feitos na abertura
  medir(fps) {
    this.medidas++;
    if (this.fixa) return;
    const i = ORDEM.indexOf(this.nivel);
    this.ruim = fps < RUIM ? this.ruim + 1 : 0;
    this.bom = fps >= BOM ? this.bom + 1 : 0;
    if (i > 0 && (this.ruim >= 2 || fps < PESSIMO)) {
      this.ruim = 0;
      // subiu há pouco e não aguentou: este nível não se tenta de novo tão cedo
      const recem = this.subiu >= 0 && this.medidas - this.subiu < 15;
      const { nivel } = this;
      this.por(ORDEM[i - 1]);
      this.#lembrar(recem ? { travou: nivel, quando: this.hora() } : {});
      return;
    }
    const acima = ORDEM[i + 1];
    if (this.bom < FOLGA || !acima || i >= ORDEM.indexOf(this.teto)) return;
    this.bom = 0;
    const { travou, quando } = this.lembra;
    if (travou && i + 1 >= ORDEM.indexOf(travou) && this.hora() - quando < CASTIGO) {
      if (this.lembra.nivel !== this.nivel) this.#lembrar();
      return;
    }
    this.subiu = this.medidas;
    this.por(acima);
    this.#lembrar();
  }
}
