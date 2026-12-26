// Três níveis de qualidade. O celular começa na média; o tempo de quadro sobe ou desce um degrau.
export const NIVEIS = {
  alta: { nitidez: 1.5, brilho: true, reflexo: true, sombrasDeLuz: 6, particulas: 1, decor: 1, acabamento: true },
  media: { nitidez: 1, brilho: true, reflexo: false, sombrasDeLuz: 2, particulas: 0.6, decor: 0.85, acabamento: true },
  baixa: { nitidez: 0.75, brilho: false, reflexo: false, sombrasDeLuz: 0, particulas: 0.3, decor: 0.6, acabamento: false },
};
const ORDEM = ['baixa', 'media', 'alta'];

export const celular = () => matchMedia('(pointer: coarse)').matches;

export class Qualidade {
  constructor(aplicar) {
    this.aplicar = aplicar;
    const pedido = new URLSearchParams(location.search).get('qualidade');
    this.fixa = !!NIVEIS[pedido]; // pedida no endereço: não muda sozinha
    this.teto = celular() ? 'media' : 'alta';
    this.nivel = this.fixa ? pedido : this.teto;
    this.ruim = 0;
    this.bom = 0;
    this.quedas = 0;
    this.medidas = 0;
  }
  por(nivel) {
    if (!NIVEIS[nivel] || nivel === this.nivel) return;
    this.nivel = nivel;
    this.aplicar(NIVEIS[nivel]);
  }
  // chamado a cada 2 s com os quadros por segundo
  medir(fps) {
    // os primeiros segundos ainda estão desenhando o atlas
    if (this.fixa || ++this.medidas < 3) return;
    const i = ORDEM.indexOf(this.nivel);
    this.ruim = fps < 40 ? this.ruim + 1 : 0;
    this.bom = fps > 57 ? this.bom + 1 : 0;
    if (this.ruim >= 2 && i > 0) {
      this.ruim = 0;
      this.quedas++;
      this.por(ORDEM[i - 1]);
    } else if (this.bom >= 10 && this.quedas < 2 && i < ORDEM.indexOf(this.teto)) {
      this.bom = 0;
      this.por(ORDEM[i + 1]);
    }
  }
}
