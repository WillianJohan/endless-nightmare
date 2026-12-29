// Modo de teste por endereço: ?teste=1&semente=abc&tempo=452&itens=machado,graveto:20&lugar=120,-40
// `monte=portao|porta|luzes|susto|noite` deixa pronto um circuito de redstone ao lado (montagens.js).
// Abre direto um mundo marcado como teste, que nunca é salvo. `tempo` são os segundos do mundo (um dia tem 600; a noite
// começa aos 450); `itens` é uma lista de nome ou nome:quantidade; `lugar` é x,z em blocos; `gerador=2` abre no mapa novo;
// `clima` prende o tempo em neblina, chuva, temporal ou limpo; `viajante=` `vampiro` (de noite) ou um dos TIPOS de
// nucleo/dados/gente.js põe um por perto, e `intencao=negocio|cilada|assalto` diz o que ele quer.
import { MODOS } from '../nucleo/dados/dificuldade.js';
import { Mundo } from '../nucleo/mundo.js';
import { ITENS } from '../nucleo/dados/itens.js';
import { novo } from '../nucleo/bolsa.js';
import { HUMORES } from '../nucleo/dados/viajantes.js';
import { INTENCOES } from '../nucleo/dados/intencoes.js';
import { criarViajante } from '../nucleo/viajantes.js';
import { criarVampiro } from '../nucleo/vampiro.js';
import { intencaoPadrao } from '../nucleo/intencao.js';
import { MONTAGENS, montar } from './montagens.js';
import { temGerador } from '../nucleo/gerador.js';

const MAIS_QUE_ISSO = 999; // de um item só
const LONGE = 1e7;
const numero = (t, min, max) => {
  const n = Number(t);
  return t !== '' && Number.isFinite(n) && n >= min && n <= max ? n : null;
};

// devolve null se o endereço não pede teste
export function lerTeste(busca) {
  const q = new URLSearchParams(busca);
  if (q.get('teste') !== '1') return null;
  const erros = [];
  const semente = (q.get('semente') || 'teste').slice(0, 40);
  const tempo = q.get('tempo') ? numero(q.get('tempo'), 0, 1e8) : 0;
  if (tempo === null) erros.push('tempo');
  const itens = [];
  for (const parte of (q.get('itens') ?? '').split(',').filter(Boolean)) {
    const [i, quantos = '1'] = parte.split(':');
    const n = numero(quantos, 1, MAIS_QUE_ISSO);
    if (Object.hasOwn(ITENS, i) && n !== null) itens.push([i, Math.floor(n)]);
    else erros.push(parte);
  }
  let lugar = null;
  if (q.get('lugar')) {
    const xz = q
      .get('lugar')
      .split(',')
      .map((t) => numero(t, -LONGE, LONGE));
    if (xz.length === 2 && !xz.includes(null)) lugar = xz;
    else erros.push('lugar');
  }
  const teste = { semente, tempo: tempo ?? 0, itens, lugar, erros };
  if (q.get('clima')) {
    if (['neblina', 'chuva', 'temporal', 'limpo'].includes(q.get('clima'))) teste.clima = q.get('clima');
    else erros.push('clima');
  }
  if (q.get('monte')) {
    if (Object.hasOwn(MONTAGENS, q.get('monte'))) teste.monte = q.get('monte');
    else erros.push('monte');
  }
  if (q.get('dificuldade')) {
    if (Object.hasOwn(MODOS, q.get('dificuldade'))) teste.dificuldade = q.get('dificuldade');
    else erros.push('dificuldade');
  }
  if (q.get('gerador')) {
    if (temGerador(Number(q.get('gerador')))) teste.gerador = Number(q.get('gerador'));
    else erros.push('gerador');
  }
  if (q.get('viajante')) {
    if (q.get('viajante') === 'vampiro' || HUMORES.includes(q.get('viajante'))) teste.viajante = q.get('viajante');
    else erros.push('viajante');
  }
  if (q.get('intencao')) {
    // só a que aquele tipo pode ter
    if (Object.hasOwn(INTENCOES[teste.viajante] ?? {}, q.get('intencao'))) teste.intencao = q.get('intencao');
    else erros.push('intencao');
  }
  return teste;
}

export function mundoDeTeste({ semente, tempo, itens, lugar, gerador, clima, viajante, intencao, monte, dificuldade }, quem) {
  const m = new Mundo({ nome: 'Mundo de teste', semente, tempo, gerador, teste: true, dificuldade, comViajantes: !!viajante });
  m.terreno.climaFixo = clima ?? null;
  const eu = m.entrar({ ...quem, dono: true });
  if (lugar) {
    [eu.x, eu.z] = lugar;
    m.chunksVivos();
  }
  for (const [i, n] of itens) m.dar(eu, novo(i, n));
  if (monte) montar(m, monte, Math.floor(eu.x) + 2, Math.floor(eu.z) - Math.floor(MONTAGENS[monte].length / 2));
  // quem assalta começa mais longe, para dar tempo de ver a ameaça
  const quer = intencao ?? intencaoPadrao(viajante);
  if (viajante === 'vampiro') criarVampiro(m, 'amigo', eu.x + 8, eu.z + 0.6);
  else if (viajante) criarViajante(m, viajante, eu.x + (quer === 'assalto' ? 8 : 2.4), eu.z + 0.6, { x: eu.x - 30, z: eu.z + 0.6 }, quer);
  return m;
}
