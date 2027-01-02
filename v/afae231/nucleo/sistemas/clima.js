// O tempo que faz mexe no mundo: chuva come o fogo e faz a mata crescer, raio cai e destrói, nevasca e areia ferem quem não se
// protege. O que acontece e quando sai da semente (../clima.js); aqui, só no dono do mundo, está o que isso causa.
import { DIA, GASTO, GENTE, LUZ_MARGEM, PASSO, CHUNK } from '../dados/regras.js';
import { APAGA_TOCHA, CASTIGO, CRESCE, FOME, NEBLINA, OLHO, RAIO } from '../dados/clima.js';
import { COISAS } from '../dados/biomas.js';
import { ITENS, PECAS } from '../dados/itens.js';
import { baterNaPeca } from '../bichos.js';
import { algumaRoupa } from '../roupa.js';
import { novo } from '../bolsa.js';
import { nasMaos } from '../maos.js';
import { DE_AREIA, ceu, climaEm, comeDoFogo, raio, redemoinhos } from '../clima.js';
import { feriveis, ferirBicho, raioDoAlvo } from '../golpes.js';
import { medidas } from '../terreno.js';
import { voltaDe } from '../volta.js';
import { puxarRaio, segurarRaio } from '../paraRaios.js';

const OLHA = 10; // passos entre uma olhada e outra
const FOGO = 100; // o fogo muda para todo mundo na rede: de 5 em 5 segundos basta
const aqui = (m, o) => climaEm(m.terreno, m.tempo, o.x, o.z);

// ---- raio
const dormeNela = (m, p) => m.vivos.some((j) => j.dorme === p.id);
function mirar(m, j) {
  const s = m.terreno;
  const arvores = [];
  const pecas = new Set();
  const n = RAIO.longe;
  for (let z = -n; z <= n; z++)
    for (let x = -n; x <= n; x++) {
      const d = Math.hypot(x, z);
      if (d > n || d < RAIO.perto) continue;
      const [cx, cz] = [Math.floor(j.x) + x, Math.floor(j.z) + z];
      const p = s.celas.get(`${cx},${cz}`);
      if (p && !s.coberto(cx, cz) && !PECAS[p.tipo].baixa && !PECAS[p.tipo].passa && !dormeNela(m, p)) pecas.add(p);
      const c = s.coisaEm(cx, cz);
      if (c && !c.tirado && COISAS[c.tipo].corta) arvores.push(c);
    }
  const um = (l) => l[Math.floor(m.sorte() * l.length)];
  const r = m.sorte();
  if (r < RAIO.arvore && arvores.length) {
    const c = um(arvores);
    return { x: c.x + 0.5, z: c.z + 0.5 };
  }
  if (r >= RAIO.arvore && r < RAIO.arvore + RAIO.peca && pecas.size) {
    const p = um([...pecas]);
    const { w, h } = medidas(p);
    return { x: p.x + w / 2, z: p.z + h / 2 };
  }
  // quem dorme ou acabou de renascer não leva raio na cabeça
  if (j.dorme || j.paz > 0 || s.coberto(j.x, j.z)) return null;
  const a = m.sorte() * Math.PI * 2;
  const d = m.sorte() * 1.5;
  return { x: j.x + Math.cos(a) * d, z: j.z + Math.sin(a) * d };
}
// de que tipo é este raio. Não sabe onde ele cai: quem escolhe o lugar é `mirar`
export function sortearRaio(m) {
  let n = m.sorte();
  const tipos = Object.entries(RAIO.tipos);
  const [tipo, t] = tipos.find(([, d]) => (n -= d.vez) < 0) ?? tipos[0];
  const varia = () => 1 + (m.sorte() * 2 - 1) * RAIO.varia;
  const [forca, area] = [varia(), varia()];
  const dano = (v) => Math.round(v * forca);
  return { tipo, area: Math.round(t.area * area * 10) / 10, gente: dano(t.gente), bicho: dano(t.bicho), peca: dano(t.peca), avisa: t.avisa, f: Math.min(1, Math.round(t.f * forca * 100) / 100) };
}
// o chão avisa agora, e o raio `r` cai em `onde` depois
export function avisarRaio(m, onde, r = sortearRaio(m)) {
  m.raios.push({ ...r, x: onde.x, z: onde.z, em: m.tempo + r.avisa });
  m.evento('raioVem', onde.x, onde.z, { em: r.avisa, r: r.area, f: r.f });
}
export function cair(m, x, z, r = RAIO.tipos.forte) {
  const s = m.terreno;
  m.evento('raio', x, z, { r: r.area, f: r.f, todos: true });
  if (segurarRaio(m, x, z)) return;
  const p = s.celas.get(`${Math.floor(x)},${Math.floor(z)}`);
  if (p && !s.coberto(x, z)) baterNaPeca(m, p, r.peca);
  const c = s.coisaEm(x, z);
  if (c && !c.tirado && COISAS[c.tipo].corta) {
    // a árvore vira carvão e volta como qualquer cortada
    s.tirar(c.x, c.z, m.tempo + voltaDe(c.tipo));
    m.cortes?.delete(`${c.x},${c.z}`);
    m.largar(novo('carvao', RAIO.carvao), c.x + 0.5, c.z + 0.5, 0.8);
    m.evento('tombou', c.x + 0.5, c.z + 0.5, { tipo: c.tipo });
  }
  for (const j of m.vivos) if (!s.coberto(j.x, j.z) && Math.hypot(j.x - x, j.z - z) < r.area + GENTE.raio) m.ferir(j, r.gente, 'raio');
  for (const b of feriveis(m)) if (!b.sumido && !b.morreu && Math.hypot(b.x - x, b.z - z) < r.area + raioDoAlvo(b)) ferirBicho(m, b, r.bicho, null);
}
function trovejar(m) {
  for (const r of m.raios) if (m.tempo >= r.em) cair(m, r.x, r.z, r);
  m.raios = m.raios.filter((r) => m.tempo < r.em);
  const r = raio(m.terreno, m.tempo);
  if (!r || r.id === m.ultimoRaio) return;
  m.ultimoRaio = r.id;
  if (r.ha > 1 || m.sorte() >= RAIO.chance) return;
  // só onde o temporal é de chuva: na areia, na neve e embaixo da terra ele não chega
  const molhados = m.vivos.filter((j) => aqui(m, j)?.tipo === 'temporal');
  if (!molhados.length) return;
  const onde = mirar(m, molhados[Math.floor(m.sorte() * molhados.length)]);
  if (!onde) return;
  const tipo = sortearRaio(m);
  avisarRaio(m, puxarRaio(m, onde, tipo.area), tipo);
}

// ---- fogo, tocha e mata
function molharFogo(m) {
  for (const p of m.terreno.luzes.values()) {
    const come = p.fogo && comeDoFogo(m.terreno, p, m.tempo);
    const resta = come && m.terreno.resta(p, m.tempo);
    if (!resta) continue;
    p.fogo = { ...p.fogo, r: p.fogo.r - Math.min(resta, come * FOGO * PASSO) };
    m.terreno.pecaMudou(p);
  }
}
function regar(m) {
  for (const k of m.terreno.chunks.values()) {
    const c = aqui(m, { x: (k.cx + 0.5) * CHUNK, z: (k.cz + 0.5) * CHUNK });
    const mais = c && CRESCE[c.tipo];
    const tirados = mais && m.terreno.registros.get(k.chave)?.tirados;
    if (!tirados) continue;
    for (const [i, volta] of Object.entries(tirados)) if (volta > m.tempo) tirados[i] = volta - mais * c.forca * FOGO * PASSO;
    m.terreno.sujos.add(k.chave); // não muda nada à vista: grava, mas não manda pela rede
  }
}

// ---- gente
const aquecido = (m, j) => algumaRoupa(j, 'quente') || !!m.terreno.luzForte(j.x, j.z, m.tempo, LUZ_MARGEM) || m.luzDeMao(j);
function castigar(m, j) {
  const c = aqui(m, j);
  if (!c || m.terreno.coberto(j.x, j.z)) return; // telhado abriga do tempo
  const dt = OLHA * PASSO;
  if (FOME[c.tipo]) j.fome = Math.max(0, j.fome - (GASTO.porDia / DIA.total) * FOME[c.tipo] * c.forca * dt);
  if (APAGA_TOCHA[c.tipo] && !algumaRoupa(j, 'seca')) for (const e of nasMaos(j)) if (ITENS[e.i].dura) e.u -= APAGA_TOCHA[c.tipo] * c.forca * dt; // quem apaga é o sistema de gente
  const segundo = m.passos % 20 === 0;
  if (segundo && DE_AREIA.has(c.bioma) && redemoinhos(m.terreno, m.tempo, j.x, j.z, OLHO.raio).length) m.ferir(j, OLHO.dano, 'redemoinho', true);
  const mal = CASTIGO[c.tipo];
  if (!mal || c.forca < 0.6 || j.dorme || m.passos % (CASTIGO.cada * 20)) return;
  if (c.tipo === 'nevasca' ? aquecido(m, j) : j.cabeca) return;
  m.ferir(j, mal.dano, mal.causa, true);
}

export const clima = {
  nome: 'clima',
  iniciar(m) {
    m.raios = []; // os que já avisaram e ainda não caíram
    m.ultimoRaio = null;
    m.nevoa = 1; // quanto da vista sobra para o bicho (../bichos.js)
  },
  passo(m) {
    const c = ceu(m.terreno, m.tempo);
    m.nevoa = c?.tipo === 'neblina' ? 1 - NEBLINA * c.forca : 1;
    if (!c && !m.raios.length) return;
    trovejar(m);
    if (m.passos % OLHA === 0) for (const j of m.vivos) castigar(m, j);
    if (m.passos % FOGO) return;
    molharFogo(m);
    regar(m);
  },
};
