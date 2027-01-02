// O medidor de desempenho (Ajustes, "Mostrar desempenho"): quadros por segundo, tempo de quadro, quanto dele é conta do jogo e a
// qualidade em uso. O que sobra entre a conta e o quadro é a placa de vídeo. Feito para sair numa foto da tela.
import { el } from './base.js';
import { NIVEIS } from '../cena/qualidade.js';

// o que se escreve de uma leva de quadros: `quadros` são os intervalos e `contas` o tempo do JavaScript, em milissegundos
export function resumo(quadros, contas) {
  const soma = (l) => l.reduce((s, v) => s + v, 0);
  if (!quadros.length) return null;
  const media = soma(quadros) / quadros.length;
  return { qps: Math.round(1000 / media), media: Math.round(media), pior: Math.round(Math.max(...quadros)), conta: Math.round(soma(contas) / Math.max(1, contas.length)) };
}

const placa = (gl) => {
  const x = gl.getExtension('WEBGL_debug_renderer_info');
  const nome = String((x && gl.getParameter(x.UNMASKED_RENDERER_WEBGL)) || gl.getParameter(gl.RENDERER));
  // "ANGLE (Qualcomm, Adreno (TM) 610, OpenGL ES 3.2)": só o meio interessa
  return (/^ANGLE \([^,]*, ([^,]+)/.exec(nome)?.[1] ?? nome).replace(/\(TM\)|\(R\)/g, '').replace(/\s+/g, ' ').trim().slice(0, 28);
};

export class Medidor {
  constructor(cena) {
    this.cena = cena;
    this.ligado = false;
    this.quadros = [];
    this.contas = [];
    this.antes = 0;
    this.desde = 0;
  }
  ligar(sim) {
    if (sim === this.ligado) return;
    this.ligado = sim;
    this.quadros.length = this.contas.length = 0;
    this.antes = this.desde = 0;
    if (!sim) return void this.raiz?.remove();
    this.raiz ??= el('.medidor', { 'data-teste': 'medidor', ariaHidden: 'true' }, (this.linhas = Array.from({ length: 4 }, () => el('span'))));
    document.body.append(this.raiz);
  }
  // no fim de cada quadro: a hora dele e a hora em que a conta começou
  quadro(agora, inicio) {
    if (!this.ligado) return;
    if (this.antes) this.quadros.push(agora - this.antes);
    this.antes = agora;
    this.contas.push(performance.now() - inicio);
    this.desde ||= agora;
    if (agora - this.desde < 1000) return;
    this.desde = agora;
    const r = resumo(this.quadros, this.contas);
    this.quadros.length = this.contas.length = 0;
    if (!r) return;
    const { qualidade, tela, r: placaDeVideo } = this.cena;
    this.placa ??= placa(placaDeVideo.getContext());
    const texto = [
      `${r.qps} quadros/s · ${r.media} ms`,
      `pior ${r.pior} ms · conta ${r.conta} ms`,
      `${NIVEIS[qualidade.nivel].nome}${qualidade.fixa ? '' : ' (auto)'} · ${tela.width}×${tela.height}`,
      `${this.placa}${navigator.deviceMemory ? ` · ${navigator.deviceMemory} GB` : ''}`,
    ];
    texto.forEach((t, i) => (this.linhas[i].textContent = t));
  }
}
