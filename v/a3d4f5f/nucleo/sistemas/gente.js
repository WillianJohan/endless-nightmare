// O corpo de cada pessoa: renascer, fome, sono, tocha, escuro e o que está assando.
import { GENTE, PASSO, CURA, ehNoite } from '../dados/regras.js';
import { ITENS } from '../dados/itens.js';

function viver(m, j) {
  if (j.morto) {
    j.morto -= PASSO;
    if (j.morto <= 0) m.renascer(j);
    return;
  }
  // a que velocidade a pessoa vem andando: bicho se assusta menos com quem chega devagar
  if (!(m.passos % 5)) {
    j.passoVel = j.antes ? Math.hypot(j.x - j.antes[0], j.z - j.antes[1]) / (5 * PASSO) : 0;
    j.antes = [j.x, j.z];
  }
  j.protegido = Math.max(0, (j.protegido ?? 0) - PASSO);
  j.calma = Math.max(0, (j.calma ?? 0) - PASSO);
  j.paz = Math.max(0, (j.paz ?? 0) - PASSO);
  // a carga do pesado só conta depois que a recarga zera
  if (j.recarga > 1e-9 && j.carregaEm !== null) j.carregaEm += PASSO;
  j.recarga = Math.max(0, j.recarga - PASSO);
  // o impulso do golpe ou do rolamento está no lugar do passo: enquanto dura, o passo não acumula
  if (!(j.freio > 0)) j.folga = Math.min(3, j.folga + GENTE.vel * 1.15 * PASSO);
  if (j.dorme && (!m.terreno.peca(j.dorme) || !m.terreno.protegida(m.terreno.peca(j.dorme), m.tempo))) j.dorme = null;

  j.fome = Math.max(0, j.fome - (GENTE.fome / GENTE.fomeZera) * PASSO * (j.dorme ? 2 : 1));
  if (!j.fome) m.ferir(j, GENTE.danoFome * PASSO, 'fome', true);
  const cura = j.dorme ? GENTE.curaDormindo : !j.calma && j.fome > GENTE.fome * CURA.fome ? CURA.porSegundo : 0;
  if (cura) j.vida = Math.min(GENTE.vida, j.vida + cura * PASSO);
  if (j.morto) return;
  // de meia fome para baixo a vida não volta sozinha: quem não sabe disso ouve uma vez
  if (!j.avisouFome && !j.calma && !j.dorme && j.vida < GENTE.vida && j.fome <= GENTE.fome * CURA.fome) {
    j.avisouFome = true;
    m.evento('curaComFome', j.x, j.z, { j: j.id });
  }

  if (j.mao && ITENS[j.mao.i].dura) {
    j.mao.u -= PASSO;
    if (j.mao.u <= 0) {
      j.mao = null;
      j.v++;
      m.evento('apagou', j.x, j.z, { j: j.id });
    }
  }
  if (ehNoite(m.tempo) && !m.naLuz(j)) {
    if (!j.escuro) m.evento('escuro', j.x, j.z, { j: j.id });
    const era = j.escuro;
    j.escuro += PASSO;
    const golpes = (t) => (t < GENTE.avisoEscuro ? 0 : 1 + Math.floor((t - GENTE.avisoEscuro) / GENTE.ritmoEscuro));
    if (golpes(j.escuro) > golpes(era)) m.ferir(j, GENTE.danoEscuro, 'escuro', true);
  } else j.escuro = 0;

  if (j.cozinha && !j.morto) cozinhar(m, j);
}
function cozinhar(m, j) {
  const p = m.terreno.peca(j.cozinha.id);
  const e = j.bolsa.find((o) => o?.i === j.cozinha.i);
  if (!p || !e || !m.terreno.acesa(p, m.tempo) || Math.hypot(p.x + 0.5 - j.x, p.z + 0.5 - j.z) > GENTE.alcanceMao + 0.6) {
    j.cozinha = null;
    j.v++;
    return;
  }
  j.cozinha.t -= PASSO;
  if (j.cozinha.t > 0) return;
  m.trocarItem(j, j.cozinha.i, ITENS[j.cozinha.i].assa);
  j.cozinha.t = j.cozinha.cada;
  m.evento('assou', p.x + 0.5, p.z + 0.5, { j: j.id });
}

export const gente = {
  nome: 'gente',
  passo(m) {
    for (const j of m.presentes) viver(m, j);
  },
};
