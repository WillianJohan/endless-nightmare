// O que faz, por conta própria, quem está sem serviço no meio do dia: ajuda quem está trabalhando, sai para explorar os arredores ou viaja e
// volta. Nada disto rende item: quem rende é a conta (./trabalho.js). O que alguém mandar, e o serviço que aparecer, passam na frente.
// A tela lê `v.faz.t` ('ajudar', 'explorar' ou 'viajar') e, de quem está longe, `viaja` no resumo da cidade (./resumo.js).
import { PASSO, DIA } from '../dados/regras.js';
import { LIDA } from '../dados/trabalhos.js';
import { PECAS } from '../dados/itens.js';
import { VIAJANTE as V } from '../dados/viajantes.js';
import { camadaDe } from '../andares.js';
import { medidas } from '../terreno.js';
import { longe, maisPerto, olhar } from '../viajantes.js';
import { aoLadoDe, irPara, passosDe } from '../vilas/caminho.js';
import { carreteisDe } from './area.js';
import { pecasDaCidade } from './casas.js';
import { POSTO, acharSaida, gesto, sairDeVista } from './encenar.js';

const I = {
  pesos: { ajudar: 4, explorar: 4, viajar: 3 },
  // quanto o jeito puxa para cada coisa
  jeitos: { bomCoracao: { ajudar: 4 }, conversador: { ajudar: 2 }, curioso: { explorar: 5, viajar: 2 }, valente: { viajar: 3 }, madrugador: { explorar: 2 }, medroso: { viajar: -3 }, dorminhoco: { viajar: -2 } },
  ajuda: [14, 26], // segundos de cada coisa
  paradas: 3, // lugares por volta de quem explora
  olha: 5,
  longe: [80, 150], // quanto dura a viagem
  volta: 60, // não parte se falta menos que isto para o fim do expediente
  fora: 0.34, // a parte da cidade que pode estar viajando ao mesmo tempo
  espera: 8, // à saída, com alguém olhando
  desiste: 90,
  olhos: 14,
};
const entre = (m, [a, b]) => a + m.sorte() * (b - a);
const um = (m, l) => l[Math.floor(m.sorte() * l.length)];
const viajando = (m) => [...m.foraDaCidade.values()].filter((o) => o.viaja).length + [...m.viajantes.values()].filter((v) => v.faz?.t === 'viajar').length;

const FAZERES = {
  // ao lado de quem trabalha; sem ninguém por perto, dá um trato na horta, no fogo, na bancada
  ajudar: {
    acha(m, v, lugar) {
      const colega = maisPerto(v, [...m.viajantes.values()].filter((o) => o !== v && o.mora && !o.carrega && o.faz?.olha && ['oficio', 'fora'].includes(o.faz.t) && longe(o, o.faz) < 1), 40);
      const daColega = colega && aoLadoDe(m, v, lugar, { x: Math.floor(colega.x), z: Math.floor(colega.z) });
      if (daColega) return { ...daColega, olha: colega.faz.olha, dura: entre(m, I.ajuda) };
      const pecas = pecasDaCidade(m.terreno, lugar).filter((p) => !p.vila && !camadaDe(p.z) && Object.entries(POSTO).some(([k, serve]) => k !== 'soldado' && serve(PECAS[p.tipo])));
      for (let k = 0; k < 4 && pecas.length; k++) {
        const [p] = pecas.splice(Math.floor(m.sorte() * pecas.length), 1);
        const { w, h } = medidas(p);
        const la = aoLadoDe(m, v, lugar, p, w, h);
        if (la) return { ...la, olha: { x: p.x + w / 2, z: p.z + h / 2 }, dura: entre(m, I.ajuda) };
      }
      return null;
    },
    faz(m, v, f) {
      gesto(m, v, f.olha);
      return (f.dura -= PASSO) <= 0;
    },
  },
  // três lugares longe do meio, olhando em volta em cada um
  explorar: {
    acha: (m, v, lugar) => longeDoMeio(m, v, lugar),
    faz(m, v, f, lugar) {
      if (!f.viu) gesto(m, v, { x: v.x + Math.cos(v.a), z: v.z + Math.sin(v.a) });
      f.viu = (f.viu ?? 0) + PASSO;
      if (f.viu > I.olha / 2 && !f.virou) {
        f.virou = true;
        v.a += 2;
      }
      if (f.viu < I.olha) return false;
      const la = (f.n = (f.n ?? 1) + 1) <= I.paradas && longeDoMeio(m, v, lugar);
      if (!la) return true;
      Object.assign(f, la, { viu: 0, virou: false, ate: m.tempo + I.desiste });
      return false;
    },
  },
  viajar: {
    acha(m, v, lugar) {
      const resta = LIDA.turno * LIDA.turnos - (m.tempo % DIA.total);
      if (resta < I.volta || viajando(m) >= Math.max(1, Math.floor(m.cidade.gente.length * I.fora))) return null;
      return acharSaida(m, v, lugar);
    },
    faz(m, v, f) {
      olhar(v, f.olha);
      if (maisPerto(v, m.vivos, I.olhos)) return (f.espera = (f.espera ?? 0) + PASSO) > I.espera; // não some na frente de ninguém
      sairDeVista(m, v, { viaja: true, ate: m.tempo + entre(m, I.longe) });
      return true;
    },
  },
};
function longeDoMeio(m, v, lugar) {
  const passos = passosDe(m, v, lugar);
  if (!passos) return null;
  for (let k = 0; k < 24; k++) {
    const meio = um(m, carreteisDe(lugar));
    const a = m.sorte() * Math.PI * 2;
    const r = lugar.raio * (0.55 + m.sorte() * 0.5);
    const p = { x: Math.floor(meio.x + Math.cos(a) * r) + 0.5, z: Math.floor(meio.z + Math.sin(a) * r) + 0.5 };
    if (passos(p.x, p.z) >= 0 && longe(v, p) > 6 && longe(v, p) < lugar.raio * 1.6) return p;
  }
  return null;
}
function escolher(m, v, lugar, g) {
  const peso = (t) => Math.max(0, I.pesos[t] + g.jeitos.reduce((n, j) => n + (I.jeitos[j]?.[t] ?? 0), 0)) * (v.fez === t ? 0.3 : 1);
  const resta = Object.keys(FAZERES).map((t) => [t, peso(t)]).filter(([, n]) => n > 0);
  while (resta.length) {
    let s = m.sorte() * resta.reduce((n, [, p]) => n + p, 0);
    const k = Math.max(0, resta.findIndex(([, p]) => (s -= p) < 0));
    const [[t]] = resta.splice(k, 1);
    const que = FAZERES[t].acha(m, v, lugar);
    if (que) {
      v.fez = t;
      return { t, ...que, ate: m.tempo + I.desiste };
    }
  }
  return null;
}
// um passo de quem não tem serviço. Devolve se achou o que fazer; senão, passeia
export function porConta(m, v, lugar, g) {
  if (!g || v.dono || m.tempo % DIA.total >= LIDA.turno * LIDA.turnos) return false;
  if (!FAZERES[v.faz?.t]) {
    if ((v.tentaDeNovo ?? 0) > m.tempo) return false;
    v.faz = escolher(m, v, lugar, g);
    if (!v.faz) {
      v.tentaDeNovo = m.tempo + 10; // nada por ora: a busca não se repete a cada passo
      return false;
    }
  }
  const f = v.faz;
  if (m.tempo > f.ate) v.faz = null;
  else if (irPara(m, v, lugar, f.x, f.z, V.vel.passeio) && FAZERES[f.t].faz(m, v, f, lugar) && v.faz === f) v.faz = null;
  return true;
}
export const INICIATIVAS = Object.keys(FAZERES);
