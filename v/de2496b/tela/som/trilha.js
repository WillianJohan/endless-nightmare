// A máquina de estados da trilha (docs/v2/SOM.md): dos sinais do jogo e do tempo sai o estado. Sem navegador nem áudio: o teste
// roda no node. Quem toca é som/faixas.js.
export const SAI_DA_LUTA = 6; // segundos depois do último sinal de luta
// quanto dura cada passagem quando a peça ainda não diz
export const DURA = { virada: 6.2, alivio: 8, amanhecer: 8 };
// o baque da `virada` e o do efeito `anoiteceu`, contados do começo de cada um: os dois caem juntos
export const BAQUE_VIRADA = 3.45;
export const BAQUE_EFEITO = 1.8;
export const ATRASO_DO_EFEITO = BAQUE_VIRADA - BAQUE_EFEITO;

export const novaMemoria = () => ({ estado: 'menu', desde: 0, fase: null, golpe: -Infinity });

// o efeito `anoiteceu` espera o baque da virada: a que já começou há pouco dá a conta; senão ela começa agora
export function atrasoDaVirada(inicio, agora) {
  const vale = inicio !== null && agora - inicio < DURA.virada;
  const desde = vale ? inicio : agora;
  return { inicio: desde, atraso: Math.max(0, ATRASO_DO_EFEITO - (agora - desde)) };
}

// sinais: { jogando, fase: 'dia'|'entardecer'|'noite', caverna, morto, ameaca (mutante perto, sem atacar),
//           luta (encara, prepara, golpe acertado ou ferimento neste quadro), anoiteceu (chegou o evento), dura,
//           salto (ficou um tempo sem quadro: aba escondida, áudio suspenso) }
export function decidir(m, s, agora) {
  const ir = (estado, mais) => ({ ...m, desde: estado === m.estado ? m.desde : agora, ...mais, estado });
  if (!s.jogando) return ir('menu', { fase: null, golpe: -Infinity });
  // depois de um salto no tempo nada do que estava passando vale: entra direto onde está
  const antes = s.salto ? null : m.fase;
  const { fase } = s;
  if (s.morto) return ir('morto', { fase, golpe: -Infinity });
  const golpe = s.luta ? agora : s.salto ? -Infinity : m.golpe;
  const fica = (estado) => ir(estado, { fase, golpe });
  if (agora - golpe < SAI_DA_LUTA) return fica('luta');
  if (m.estado === 'luta' && !s.salto) return fica('alivio');
  const dura = { ...DURA, ...s.dura };
  const passando = (estado) => !s.salto && m.estado === estado && agora - m.desde < dura[estado];
  if (!s.caverna) {
    // o relógio de quem visita às vezes volta um pouco: a passagem em curso não desanda
    if (passando('virada') && fase === 'entardecer') return ir('virada', { fase: m.fase, golpe });
    if (passando('amanhecer') && fase === 'noite' && !s.anoiteceu) return ir('amanhecer', { fase: m.fase, golpe });
    // a virada só vem do entardecer ou do evento da fase
    const anoiteceu = !s.salto && (s.anoiteceu || (antes === 'entardecer' && m.estado !== 'morto'));
    if (fase === 'noite' && (anoiteceu || passando('virada'))) return fica('virada');
    if (fase === 'dia' && ((antes === 'noite' && m.estado !== 'morto') || passando('amanhecer'))) return fica('amanhecer');
  }
  if (passando('alivio')) return fica('alivio');
  if (s.caverna) return fica('caverna');
  if (fase === 'noite') return fica(s.ameaca ? 'ameaca' : 'noite');
  return fica(fase);
}

// os grupos que se revezam (docs/v2/SOM.md): vale quem está no manifesto, e a ordem aqui não conta
export const DIA = ['dia', 'dia_2', 'dia_3', 'dia_4', 'dia_5', 'dia_6', 'dia_7', 'dia_8', 'dia_9', 'dia_10', 'dia_11'];
export const LUTA = ['luta', 'luta_2', 'luta_3', 'luta_4'];

// a peça de cada estado; a ameaça é a noite com a camada por cima, e morto a trilha cala
export const PECA = {
  menu: 'menu', dia: 'dia', entardecer: 'entardecer', virada: 'virada', noite: 'noite', ameaca: 'noite', luta: 'luta',
  alivio: 'alivio', amanhecer: 'amanhecer', caverna: 'caverna', morto: null,
};
// a peça que falta no manifesto cai na equivalente; sem equivalente, é silêncio
const RESERVA = { menu: DIA, dia: [...DIA, 'menu'], entardecer: DIA, luta: [...LUTA, 'perigo', 'noite'], caverna: ['noite'] };
export function resolver(peca, tem) {
  if (!peca) return null;
  return [peca, ...(RESERVA[peca] ?? [])].find(tem) ?? null;
}

// de dia: uma peça inteira, um silêncio e outra
export const pausaDoDia = (sorte) => 20 + sorte * 40;
export const doDia = (bioma, tem) => [...DIA, bioma && `bioma_${bioma}`].filter((p) => p && tem(p));

// O rodízio: `tocadas` são as peças desta rodada, da mais antiga à última. Sorteia entre as que faltam; tocadas todas, a rodada
// recomeça sem repetir a última. `sorte` vai de 0 a 1. Só conta como tocada a que começou a soar (`tocou`).
export function sortear(tocadas, lista, sorte) {
  const faltam = lista.filter((p) => !tocadas.includes(p));
  const novas = faltam.length ? faltam : lista.filter((p) => p !== tocadas.at(-1));
  const entre = novas.length ? novas : lista;
  return entre[Math.min(entre.length - 1, Math.floor(sorte * entre.length))] ?? null;
}
export const tocou = (tocadas, peca, lista) => (lista.every((p) => tocadas.includes(p)) ? [peca] : [...tocadas, peca]);

// o próximo começo de compasso de uma peça que começou em `t0`, se vier em até `limite` segundos; senão, já
export function noCompasso(agora, t0, compasso, limite = 4) {
  if (!compasso) return agora;
  const quando = t0 + Math.ceil((agora - t0) / compasso - 1e-6) * compasso;
  return quando - agora <= limite ? Math.max(agora, quando) : agora;
}
