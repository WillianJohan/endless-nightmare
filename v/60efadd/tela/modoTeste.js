// Modo de teste por endereço: ?teste=1&semente=abc&tempo=452&itens=machado,graveto:20&lugar=120,-40
// `monte=portao|porta|luzes|susto|noite|anoitecer|pontinhos|defesa` deixa pronto um circuito de redstone ao lado (montagens.js).
// `cidade=6` monta uma cidade pronta com 6 moradores (cidadeDeTeste.js), de 1 a 16. `carreteis=2` põe mais um Carretel a leste (até 4).
// `ataque=1` começa um ataque a ela, a partir do sino; sem `cidade`, monta uma de 6, com um soldado.
// Abre direto um mundo marcado como teste, que nunca é salvo. `tempo` são os segundos do mundo (um dia tem 600; a noite
// começa aos 450); `itens` é uma lista de nome ou nome:quantidade; `lugar` é x,z em blocos; `gerador=2` abre no mapa novo;
// `fama=-60` começa com essa fama (−100 a 100).
// `quadro=1` põe um quadro de avisos ao lado, dentro de uma cidade (de 6, se `cidade` não disser outra); `faccao=liga:30,vigilia:-40` começa com
// essa relação com as facções. Com `ataque=1`, quem vem é a que tiver mais raiva.
// `clima` prende o tempo em neblina, chuva, temporal ou limpo; `viajante=` `vampiro` (de noite) ou um dos TIPOS de
// nucleo/dados/gente.js põe um por perto, e `intencao=negocio|cilada|assalto` diz o que ele quer.
import { MODOS } from '../nucleo/dados/dificuldade.js';
import { Mundo } from '../nucleo/mundo.js';
import { FAMA } from '../nucleo/dados/fama.js';
import { FACCOES } from '../nucleo/dados/faccoes.js';
import { PECAS } from '../nucleo/dados/itens.js';
import { chaveDe } from '../nucleo/terreno.js';
import { ITENS } from '../nucleo/dados/itens.js';
import { novo } from '../nucleo/bolsa.js';
import { HUMORES } from '../nucleo/dados/viajantes.js';
import { INTENCOES } from '../nucleo/dados/intencoes.js';
import { criarViajante } from '../nucleo/viajantes.js';
import { criarVampiro } from '../nucleo/vampiro.js';
import { intencaoPadrao } from '../nucleo/intencao.js';
import { MONTAGENS, montar } from './montagens.js';
import { montarCidade } from './cidadeDeTeste.js';
import { atacarJa } from '../nucleo/cidade/ataque.js';
import { CIDADE_SUA } from '../nucleo/dados/cidade.js';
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
  if (q.get('cidade')) {
    const n = numero(q.get('cidade'), 1, CIDADE_SUA.max.gente);
    if (n) teste.cidade = Math.floor(n);
    else erros.push('cidade');
  }
  if (q.get('carreteis')) {
    const n = numero(q.get('carreteis'), 1, CIDADE_SUA.max.carreteis);
    if (n) Object.assign(teste, { carreteis: Math.floor(n), cidade: teste.cidade ?? 6 });
    else erros.push('carreteis');
  }
  if (q.get('ataque')) {
    if (q.get('ataque') === '1') Object.assign(teste, { ataque: true, cidade: teste.cidade ?? 6 });
    else erros.push('ataque');
  }
  if (q.get('quadro')) {
    if (q.get('quadro') === '1') Object.assign(teste, { quadro: true, cidade: teste.cidade ?? 6 });
    else erros.push('quadro');
  }
  for (const parte of (q.get('faccao') ?? '').split(',').filter(Boolean)) {
    const [f, quanto = ''] = parte.split(':');
    const n = numero(quanto, -100, 100);
    if (Object.hasOwn(FACCOES, f) && n !== null) (teste.faccao ??= {})[f] = Math.round(n);
    else erros.push(parte);
  }
  if (q.get('fama')) {
    const n = numero(q.get('fama'), FAMA.min, FAMA.max);
    if (n === null) erros.push('fama');
    else teste.fama = Math.round(n);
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

export function mundoDeTeste({ semente, tempo, itens, lugar, gerador, clima, viajante, intencao, monte, dificuldade, cidade, carreteis, fama, ataque, quadro, faccao }, quem) {
  const m = new Mundo({ nome: 'Mundo de teste', semente, tempo, gerador, teste: true, dificuldade, comViajantes: !!viajante });
  m.terreno.climaFixo = clima ?? null;
  const eu = m.entrar({ ...quem, dono: true });
  if (fama) eu.fama = fama;
  Object.assign(m.faccoes, faccao);
  if (lugar) {
    [eu.x, eu.z] = lugar;
    m.chunksVivos();
  }
  for (const [i, n] of itens) m.dar(eu, novo(i, n));
  if (monte) montar(m, monte, Math.floor(eu.x) + 2, Math.floor(eu.z) - Math.floor(MONTAGENS[monte].length / 2));
  if (cidade) montarCidade(m, eu, cidade, carreteis);
  if (quadro) {
    const [x, z] = [Math.floor(eu.x) - 1, Math.floor(eu.z) - 1];
    m.terreno.por({ id: `${chaveDe(x, z)}|q${m.prox++}`, tipo: 'quadroAvisos', x, z, vida: PECAS.quadroAvisos.vida });
  }
  if (ataque) {
    const [g] = m.cidade.gente;
    Object.assign(g, { trabalho: 'soldado', arma: 'espadaPedra', jeitos: ['valente', ...g.jeitos.filter((j) => !['valente', 'medroso'].includes(j)).slice(0, 1)] });
    atacarJa(m);
  }
  // quem assalta começa mais longe, para dar tempo de ver a ameaça
  const quer = intencao ?? intencaoPadrao(viajante);
  if (viajante === 'vampiro') criarVampiro(m, 'amigo', eu.x + 8, eu.z + 0.6);
  else if (viajante) criarViajante(m, viajante, eu.x + (quer === 'assalto' ? 8 : 2.4), eu.z + 0.6, { x: eu.x - 30, z: eu.z + 0.6 }, quer);
  return m;
}
