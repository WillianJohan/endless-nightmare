// A hora de cada bicho da mata: quem só sai no entardecer passa o dia escondido, e quem não tem versão do avesso se esconde à noite.
import { ehNoite, faseDe } from './dados/regras.js';
import { BICHOS } from './dados/bichos.js';
import { APARECE } from './dados/cadeia.js';
import { naCaverna } from './cavernas.js';

const ehHora = (m, b) => {
  const { sai, noEscuro } = BICHOS[b.tipo];
  if (noEscuro === 'some' && (ehNoite(m.tempo) || naCaverna(b.z))) return false;
  return sai !== 'tarde' || faseDe(m.tempo) !== 'dia';
};
// Devolve se ele está escondido por causa da hora. `logo`: acabou de entrar na memória, então some sem ninguém ver
export function foraDeHora(m, b, logo) {
  const { sai, noEscuro } = BICHOS[b.tipo];
  if (!sai && noEscuro !== 'some') return false;
  if (!ehHora(m, b)) {
    if (!b.recolheu) {
      // o do avesso primeiro volta a ser bicho
      if (b.virou) return false;
      if (!logo && !b.sumido) m.evento('sumiu', b.x, b.z, { b: b.id });
      Object.assign(b, { recolheu: true, sumido: true, golpe: null, emp: null, alvo: null, bravo: 0, caca: null, cacado: null, susto: null, fora: 0 });
    }
    return true;
  }
  if (!b.recolheu) return false;
  // ninguém brota na cara de quem está olhando
  if (!logo && m.vivos.some((j) => Math.hypot(j.x - b.x, j.z - b.z) < APARECE)) return true;
  b.recolheu = false;
  b.sumido = false;
  return false;
}
