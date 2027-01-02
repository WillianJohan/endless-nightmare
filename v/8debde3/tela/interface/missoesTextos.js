// O que se diz de uma missão, igual no quadro, nos objetivos, no mapa e nos avisos. Sem navegador: só palavras e contas.
import { BICHOS } from '../../nucleo/dados/bichos.js';
import { DIA, diaDe } from '../../nucleo/dados/regras.js';
import { FACCOES } from '../../nucleo/dados/faccoes.js';
import { contar } from '../../nucleo/bolsa.js';
import { contados } from './textos.js';

const LEVAR = ['trazer', 'pedido', 'contrabando'];
const plural = (nome) => nome.replace(/\bdo\b.*/, '').trim().split(' ')[0];
const bichos = (tipo, n) => {
  const nome = BICHOS[tipo].dia.nome.toLowerCase();
  return n === 1 ? `1 ${nome}` : `${n} ${/[aeiou]$/.test(plural(nome)) ? `${nome}s` : nome.endsWith('em') ? `${nome.slice(0, -1)}ns` : `${nome}s`}`;
};
// [título, o que fazer]
const DIZ = {
  caca: (o) => [`Caçar ${bichos(o.alvo, o.n)}`, 'Moram por perto. Vale para quem estiver junto.'],
  avesso: (o) => [`Derrubar ${o.n} do Avesso`, 'De noite, qualquer monstro serve.'],
  monstrao: () => ['Derrubar 1 monstrão', 'De noite, goblin, ogro ou cogumelinho vira gigante.'],
  trazer: (o) => [`Trazer ${contados(o.i, o.n)}`, 'Entregue num quadro de avisos.'],
  recado: (o) => [`Recado para ${o.vai.nome}`, 'Entregue no quadro de lá. O lugar aparece no mapa.'],
  procurado: (o) => [`Procurado: ${o.gente.nome}`, 'Está escondido. O lugar aparece no mapa.'],
  escolta: (o) => [`Levar ${o.gente.nome} para ${o.vai.nome}`, o.vai.id === 'cidade' ? 'Se gostar de lá, pede para morar.' : 'Se cair no caminho, acabou.'],
  pedido: (o) => [`${o.quem.nome} pede ${contados(o.i, o.n)}`, 'Quem mora aqui fica contente e confia mais em você.'],
  bau: () => ['Roubar um baú de vila', 'Pegue alguma coisa que não é sua.'],
  cobrar: (o) => [`Cobrar de ${o.n} pessoas`, 'Ameace ou roube, até entregarem.'],
  contrabando: (o) => [`Arrumar ${contados(o.i, o.n)}`, 'Ninguém pergunta para quê.'],
  vigilia: (o) => ['Fazer companhia ao escuro', `De noite, ${o.n} segundos acordado e sem luz nenhuma.`],
};
export const tituloDe = (o) => DIZ[o.tipo](o)[0];
export const comoSeFaz = (o) => DIZ[o.tipo](o)[1];
const ICONE = { avesso: 'coracao', monstrao: 'chifre', recado: 'bilhete', procurado: 'espadaPedra', escolta: 'cama', bau: 'bau', cobrar: 'roubar', vigilia: 'olho' };
const DO_BICHO = { coelho: 'carne', raposa: 'couro', javali: 'carne', lobo: 'osso', goblin: 'sucata', caranguejo: 'carne', ogro: 'peleGrossa', urso: 'couro' };
export const iconeDaMissao = (o) => o.i ?? DO_BICHO[o.alvo] ?? ICONE[o.tipo] ?? 'bilhete';
// o que se ganha: [[ícone, texto]]
export function pagaDe({ paga, fac }) {
  const l = [];
  if (paga.nivel) l.push(['nivel', `${paga.nivel} ${paga.nivel > 1 ? 'níveis' : 'nível'}`]);
  for (const [i, n] of paga.itens ?? []) l.push([i, contados(i, n)]);
  if (paga.conf) l.push(['coracao', `+${paga.conf} de confiança`]);
  if (paga.morada) l.push(['cama', 'um morador']);
  if (fac === 'corta') l.push(['olho', '−8 de fama']);
  return l;
}
// com que facção isto mexe: '+10 Liga do Dedal, −10 Corta-Linha'
export const mexeCom = ({ fac, contra }) => [fac && `+10 ${FACCOES[fac].nome}`, contra && `−10 ${FACCOES[contra].nome}`].filter(Boolean).join(', ');

// dá para entregar agora? `lugar` é o do quadro aberto, ou null para saber se falta só chegar num
export function prontaPara(o, eu, lugar = null) {
  if (LEVAR.includes(o.tipo)) return contar(eu.bolsa, o.i) >= o.n && (!lugar || o.tipo !== 'pedido' || lugar === 'cidade');
  if (o.tipo === 'recado') return lugar === o.vai.id;
  return o.tipo !== 'escolta' && o.feito >= o.n;
}
export function andamento(o, eu) {
  if (LEVAR.includes(o.tipo)) return `${Math.min(o.n, contar(eu.bolsa, o.i))}/${o.n}`;
  return ['recado', 'escolta'].includes(o.tipo) ? '' : o.tipo === 'vigilia' ? `${o.feito}/${o.n} s` : `${o.feito}/${o.n}`;
}
// até quando: o prazo acaba sempre numa virada de dia
export function prazoDe(o, tempo) {
  const dias = diaDe(o.ate - 1) - diaDe(tempo);
  if (dias > 0) return dias === 1 ? 'até amanhã' : `mais ${dias} dias`;
  return `${Math.max(1, Math.ceil((DIA.total - (tempo % DIA.total)) / 60))} min`;
}
// as linhas do canto da tela
export const objetivosDasMissoes = (v) =>
  (v.missoes?.ativas ?? []).slice(0, 4).map((o) => {
    const pronta = prontaPara(o, v.eu);
    const quanto = andamento(o, v.eu);
    return { id: `missao:${o.id}`, texto: pronta ? `${tituloDe(o)}: entregue num quadro` : `${tituloDe(o)}${quanto && ` ${quanto}`} · ${prazoDe(o, v.tempo)}`, feito: pronta };
  });
// para onde ir: [{ id, x, z, ic, nome }]. Procurado já derrubado não tem mais lugar
export const lugaresDasMissoes = (v) =>
  (v.missoes?.ativas ?? []).filter((o) => o.vai && !(o.tipo === 'procurado' && o.feito >= o.n))
    .map((o) => ({ id: o.id, x: o.vai.x, z: o.vai.z, ic: iconeDaMissao(o), nome: o.tipo === 'procurado' ? o.gente.nome : o.vai.nome }));
