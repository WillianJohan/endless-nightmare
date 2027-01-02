// Como cada coisa da natureza e cada enfeite aparece no mundo. Coisa nova: o desenho em arte/desenhos e uma linha aqui.
// nome: base do desenho (ganha o número da variação); vars: quantas; vazio: como fica depois de catada (null some);
// jovem: o tamanho, de 0 a 1, em que a árvore nova toma o lugar do toco (a mais baixa começa maior, para não encolher na troca);
// aberto: recipiente que foi aberto; esc: tamanho; alto: tampa quem passa atrás; vento: quanto balança; chato: pintado no chão.
import { tem } from '../arte/registro.js';
import { ARRANCADO } from '../../../nucleo/dados/regras.js';

// de que parte da espera em diante a árvore que volta, ou a muda, já aparece como árvore nova
export const ARVORE_NOVA = 0.45;

export const COISAS_ARTE = new Map();
function coisa(
  tipo,
  {
    vars = 1,
    vazio = null,
    varsVazio = 1,
    aberto = null,
    esc = 1,
    varia = 0.16,
    alto = false,
    planta = false,
    sombra = 1,
    vento = 0,
    chato = false,
    brilha = null,
    jovem = 0.45
  } = {}
) {
  COISAS_ARTE.set(tipo, { tipo, vars, vazio, varsVazio, aberto, esc, varia, alto, planta, sombra, vento, chato, brilha, jovem });
}

for (const t of ['arvore', 'pinheiro', 'salgueiro']) coisa(
  t,
  { vars: 3, vazio: 'toco', varsVazio: 2, esc: t === 'pinheiro' ? 0.82 : 0.95, alto: true, vento: 0.085, jovem: t === 'salgueiro' ? 0.52 : 0.45 }
);
for (const t of ['bordo', 'betula', 'pinheiroNeve']) coisa(t, { vars: 3, vazio: 'toco', varsVazio: 2, alto: true, vento: 0.085 });
coisa('arvoreGrande', { vars: 3, vazio: 'toco', varsVazio: 2, alto: true, vento: 0.06, esc: 1.05, jovem: 0.38 });
for (const t of ['arvoreSeca', 'arvoreQueimada']) coisa(t, { vars: 3, vazio: 'toco', varsVazio: 2, alto: true, vento: 0.02, jovem: t === 'arvoreSeca' ? 0.6 : 0.72 });
coisa('coqueiro', { vars: 3, vazio: 'toco', varsVazio: 2, alto: true, vento: 0.1, jovem: 0.54 });
coisa('cogumeloGigante', { vars: 3, vazio: 'toco', varsVazio: 2, alto: true, vento: 0.04, esc: 0.82, jovem: 0.7 });
for (const t of ['pedregulho', 'rocha', 'rochaNeve', 'veio']) coisa(t, { vars: 3, alto: true, esc: 0.92 });
coisa('paredao', { vars: 3, alto: true, varia: 0.04 });
for (const [t, brilha] of [
  ['paredeCaverna'], ['rochaFirme'], ['rochaCarvao'], ['rochaFerro'], ['rochaPrata'], ['rochaRedstone', [1, 0.22, 0.25]], ['rochaCristal', [0.45, 0.8, 1]], ['rochaDiamante', [0.7, 0.95, 1]],
]) coisa(t, { vars: 3, alto: true, varia: 0.08, sombra: 0, brilha });
coisa('bocaCaverna', { varia: 0, esc: 1.25 });
coisa('saidaCaverna', { varia: 0, brilha: [1, 0.92, 0.72] });
coisa('estalagmite', { vars: 2 });
coisa('veioPrata', { vars: 3, alto: true, esc: 0.92 });
coisa('veioRedstone', { vars: 3, alto: true, esc: 0.92, brilha: [1, 0.22, 0.25] });
coisa('cristalGrande', { vars: 2, brilha: [0.45, 0.8, 1] });
coisa('selo', { varia: 0, brilha: [1, 0.25, 0.35] });
coisa('arcaCaverna', { aberto: 'arcaCavernaAberto', varia: 0, brilha: [1, 0.75, 0.35] });
coisa('cercaVelha', { vars: 4, varia: 0 }); // `muro` e `murete` são montados em cena/muros.js
for (const t of ['arbusto', 'moita', 'frutinha']) coisa(
  t,
  { vars: 2, vazio: `${t}Vazi${t === 'arbusto' ? 'o' : 'a'}`, varsVazio: 2, planta: true, vento: 0.7 }
);
coisa('graveto', { vars: 2, sombra: 0.6 });
coisa('capim', { planta: true, vento: 2.2, sombra: 0.5 });
coisa('pedra', { vars: 2 });
coisa('silex', { vars: 2 });
coisa('cogumelo', { vars: 2 });
coisa('tronco', { sombra: 0.8 });
coisa('capimAlto', { vazio: 'capimAltoVazio', planta: true, vento: 1.4 });
coisa('junco', { vazio: 'juncoVazio', planta: true, vento: 1.2 });
coisa('trigo', { vazio: 'trigoVazio', planta: true, vento: 1.6 });
coisa('colmeia', { vazio: 'colmeiaVazio' });
coisa('abobora');
coisa('argila', { vazio: 'argilaVazio' });
coisa('cogumeloAzul', { brilha: [0.35, 0.75, 1] });
coisa('concha', { sombra: 0.4 });
coisa('madeiraBoia', { sombra: 0.6 });
coisa('ossada', { sombra: 0.6 });
coisa('ninho', { vazio: 'ninhoVazio' });
coisa('tocaRato', { varia: 0.05, sombra: 0.4 });
coisa('tocoOco', { varia: 0.05 });
coisa('montinho', { varia: 0.1 });
coisa('fresta', { varia: 0.05, sombra: 0.5 });
coisa('acampamento', { varia: 0.05, vazio: 'acampamentoVazio' });
coisa('sucata');
coisa('cristal', { brilha: [0.45, 0.8, 1] });
coisa('carvaoSolto', { sombra: 0.6 });
coisa('peleSeca');
for (
  const t of [
    'bauVelho', 'bauInicio', 'caixote', 'sacoRetalho', 'armario', 'caixaFerramentas', 'vagonete', 'cova', 'cofre', 'mochilaViajante'
  ]
) coisa(t, { aberto: `${t}Aberto`, varia: 0 });
for (
  const t of [
    'carroca', 'lapide', 'poco', 'toca', 'fogueiraFria', 'espantalho', 'altarAgulha', 'carcaca', 'barcoVirado', 'arvoreOca', 'bonecoCaido',
    'pier', 'barracaRasgada', 'torre', 'serra', 'pilhaToras', 'pedraMarco', 'balcao', 'mastro'
  ]
)
  coisa(t, { alto: true, varia: 0 });

// o desenho de uma coisa que ainda não tem ficha: o parecido pelo nome, ou um embrulho
const DESCONHECIDA = { vars: 1, vazio: null, aberto: null, esc: 0.7, varia: 0, sombra: 1, vento: 0 };
export function fichaCoisa(tipo) {
  let f = COISAS_ARTE.get(tipo);
  if (!f) {
    f = { ...DESCONHECIDA, tipo: tem(`${tipo}0`) ? tipo : 'i_embrulho', semNumero: !tem(`${tipo}0`) };
    COISAS_ARTE.set(tipo, f);
  }
  return f;
}
// o nome do desenho conforme o estado: volta === undefined está lá; -1 foi aberto; número foi catada
export function nomeCoisa(f, sorte, volta) {
  if (volta === undefined) return f.semNumero ? f.tipo : `${f.tipo}${Math.floor(sorte * f.vars)}`;
  if (volta === ARRANCADO) return null;
  if (volta === -1 && f.aberto) return `${f.aberto}0`;
  return f.vazio ? `${f.vazio}${Math.floor(sorte * f.varsVazio)}` : null;
}

// enfeites que se pintam no chão
export const CHATOS = new Set(
  [
    'agulhas', 'poca', 'folhaSeca', 'neve', 'galhoNeve', 'areia', 'cinza', 'brasa', 'vitoriaRegia', 'pedraPasso', 'rampa',
    'chaoBatido', 'retalho', 'linhaVermelha', 'canteiro', 'lirio', 'calcada'
  ]
);
export const PLANTAS = new Set(['folhinha', 'samambaia', 'trevo', 'flor', 'capim', 'capimSeco', 'junquinho']);

// enfeite do mundo antigo, que o gerador 1 não traz: o que cada bioma tem solto no chão, do mais ao menos comum
export const RASTEIRO = {
  floresta: ['capim', 'folhinha', 'capim', 'trevo', 'flor', 'samambaia', 'pedrinha', 'cogumelinho'],
  pinheiral: ['capim', 'samambaia', 'agulhas', 'folhinha', 'pedrinha', 'cogumelinho'],
  campina: ['capim', 'flor', 'capim', 'capimSeco', 'flor', 'trevo', 'pedrinha'],
  brejo: ['junquinho', 'capim', 'samambaia', 'poca', 'junquinho', 'folhinha'],
};
export const MOITAS = ['larga', 'trevo', 'alto', 'samam'];
