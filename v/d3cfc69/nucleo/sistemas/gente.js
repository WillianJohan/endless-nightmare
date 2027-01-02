// O corpo de cada pessoa: renascer, fome, sono, tocha, escuro.
import { CURA, DIA, GASTO, GENTE, PASSO, RENASCER, ehNoite } from '../dados/regras.js';
import { ITENS } from '../dados/itens.js';
import { REDEMOINHO, empurrao } from '../clima.js';
import { naCaverna } from '../cavernas.js';
import { velocidade } from '../passo.js';
import { efeitoDaRoupa } from '../roupa.js';
import { vale } from '../dificuldade.js';
import { vidaMaxDe } from '../nivel.js';
import { abrirEspaco } from '../bichos.js';

// quem voltou sem nada chegou perto de uma trouxa sua: os bichos abrem espaço por uns segundos, uma vez por morte
function buscarTrouxa(m, j) {
  if (!j.trouxas.some((t) => Math.hypot(t.x - j.x, t.z - j.z) < RENASCER.livre)) return;
  j.busca = false;
  j.paz = Math.max(j.paz, RENASCER.trouxa);
  abrirEspaco(m, j);
  m.evento('abriuEspaco', j.x, j.z, { j: j.id });
}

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
  if (j.busca) buscarTrouxa(m, j);
  // a carga do pesado só conta depois que a recarga zera
  if (j.recarga > 1e-9 && j.carregaEm !== null) j.carregaEm += PASSO;
  j.recarga = Math.max(0, j.recarga - PASSO);
  // o impulso do golpe ou do rolamento está no lugar do passo: enquanto dura, o passo não acumula
  // o teto guarda meio segundo de corrida: é o atraso da rede que se perdoa a quem visita
  if (!(j.freio > 0)) {
    // o redemoinho soma o empurrão dele ao passo
    const leva = empurrao(m.terreno, m.tempo, j.x, j.z) ? REDEMOINHO.gira + REDEMOINHO.puxa : 0;
    j.folga = Math.min(3.4, j.folga + (velocidade(j, j.corre) + leva) * 1.15 * PASSO);
  }
  if (j.dorme && (!m.terreno.peca(j.dorme) || !m.terreno.protegida(m.terreno.peca(j.dorme), m.tempo))) j.dorme = null;

  const d = vale(m);
  j.fome = Math.max(0, j.fome - (GASTO.porDia / DIA.total) * PASSO * (j.dorme ? 2 : 1) * d.fome * efeitoDaRoupa(j, 'gastaFome'));
  const falta = vidaMaxDe(j) - j.vida;
  const cura = j.fome < CURA.minimo || falta <= 0 ? 0 : Math.min(falta, (j.dorme ? GENTE.curaDormindo : j.calma ? 0 : d.cura) * PASSO);
  j.vida += cura;
  j.fome = Math.max(0, j.fome - cura * GASTO.vida * d.fome);
  if (j.morto) return;
  // com menos de uma coxinha a vida não volta sozinha: quem não sabe disso ouve uma vez
  if (!j.avisouFome && !j.calma && !j.dorme && j.vida < vidaMaxDe(j) && j.fome < CURA.minimo) {
    j.avisouFome = true;
    m.evento('curaComFome', j.x, j.z, { j: j.id });
  }

  for (const l of ['mao', 'esquerda']) {
    if (!j[l] || !ITENS[j[l].i].dura) continue;
    j[l].u -= PASSO;
    if (j[l].u <= 0) {
      j[l] = null;
      j.v++;
      m.evento('apagou', j.x, j.z, { j: j.id });
    }
  }
  if ((ehNoite(m.tempo) || naCaverna(j.z)) && !m.naLuz(j)) {
    if (!j.escuro) m.evento('escuro', j.x, j.z, { j: j.id });
    j.escuro += PASSO; // não fere: o perigo é quem caça no escuro (ronda.js)
  } else j.escuro = 0;
}

export const gente = {
  nome: 'gente',
  passo(m) {
    for (const j of m.presentes) viver(m, j);
  },
};
