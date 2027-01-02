// Quem toca a trilha em Web Audio: troca de peça no compasso, a camada de ameaça presa à noite, as pausas do dia, o abaixamento
// no dano e a memória devolvida do que saiu de uso. O estado vem de som/trilha.js.
import { DURA, LUTA, PECA, atrasoDaVirada, doDia, noCompasso, pausaDoDia, resolver, sortear, tocou } from './trilha.js';

const UMA_VEZ = new Set(['virada', 'alivio', 'amanhecer']);
const NA_HORA = new Set(['luta', 'virada', 'morto']);
const SEGURA = 30; // a música fica decodificada este tempo depois de sair de uso (s)
const DESCIDA = 2; // a peça do dia, que toca uma vez só, sai descendo (s)

export function criarFaixas(ctx, motor, { sorte = Math.random } = {}) {
  const duck = ctx.createGain();
  duck.connect(motor.barra.musica);
  let atual = null; // a peça que está soando: { peca, nome, fonte, ganho, t0, compasso, fim, camada }
  let pendente = null; // a troca marcada para o começo do compasso: { peca, quando }
  // o rodízio: as tocadas da rodada e a próxima, já sorteada. A da `briga` em curso não troca até ela acabar
  const dia = { tocadas: [], proxima: null, volta: 0 };
  const luta = { tocadas: [], proxima: null, briga: null };
  let viradaEm = null;
  let estadoAntes = null;
  const soando = new Set(); // tudo o que ainda não acabou, contando o que está sumindo
  const pedidas = new Map(); // peças decodificadas, ou a caminho → desde quando estão sem uso

  const tem = (p) => motor.tem(`musica_${p}`);
  const obter = (p) => {
    pedidas.set(p, null);
    return motor.obter(`musica_${p}`);
  };

  function daLuta() {
    if (luta.briga && tem(luta.briga)) return luta.briga;
    const lista = LUTA.filter(tem);
    if (!lista.includes(luta.proxima)) luta.proxima = sortear(luta.tocadas, lista, sorte());
    return luta.proxima ?? resolver('luta', tem);
  }
  // na hora da briga: se a sorteada ainda não chegou, entra outra do grupo que já esteja decodificada, e ela fica para a próxima
  function lutaJa() {
    const peca = daLuta();
    const pronta = (p) => motor.duracao(`musica_${p}`) > 0;
    if (peca === luta.briga || pronta(peca)) return peca;
    return sortear(luta.tocadas, LUTA.filter((p) => tem(p) && pronta(p)), sorte()) ?? peca;
  }
  function doDiaAgora(bioma) {
    const lista = doDia(bioma, tem);
    if (!lista.includes(dia.proxima)) dia.proxima = sortear(dia.tocadas, lista, sorte());
    return dia.proxima ?? resolver('dia', tem);
  }
  // começou a soar: sai do sorteio até a rodada acabar
  function contar(estado, peca, bioma) {
    const grupo = estado === 'dia' ? dia : estado === 'luta' ? luta : null;
    if (!grupo) return;
    grupo.tocadas = tocou(grupo.tocadas, peca, grupo === dia ? doDia(bioma, tem) : LUTA.filter(tem));
    if (grupo.proxima === peca) grupo.proxima = null;
    if (grupo === luta) luta.briga = peca;
  }

  function fonte(peca, { quando, desvio = 0, repete, ganho = 1, entra = 0.02, desce = false }) {
    const x = obter(peca);
    if (!x) return null;
    const { ficha, prontos } = x;
    const s = ctx.createBufferSource();
    s.buffer = prontos[0];
    const ini = ficha.laco?.inicio ?? 0;
    const fim = ficha.laco?.fim ?? prontos[0].duration;
    s.loop = repete;
    if (repete) {
      s.loopStart = ini;
      s.loopEnd = fim;
    }
    const g = ctx.createGain();
    const cheio = 10 ** (ficha.ganho / 20);
    g.gain.value = 0;
    g.gain.setValueAtTime(0, quando);
    if (ganho) g.gain.linearRampToValueAtTime(cheio * ganho, quando + entra);
    s.connect(g).connect(duck);
    // fora do laço, o desvio é o que já passou desde a hora em que devia ter começado
    const de = ini + (repete ? desvio % (fim - ini) : desvio);
    if (repete) s.start(quando, de);
    else s.start(quando, de, Math.max(0.01, fim - de));
    const voz = { peca, fonte: s, ganho: g, cheio, nivel: ganho, t0: quando - desvio, compasso: ficha.compasso ?? 0, comprimento: fim - ini };
    voz.fim = repete ? Infinity : quando - desvio + fim - ini;
    if (desce && !repete && voz.fim - DESCIDA > quando + entra) {
      g.gain.setValueAtTime(cheio * ganho, voz.fim - DESCIDA);
      g.gain.linearRampToValueAtTime(0, voz.fim);
    }
    soando.add(voz);
    s.onended = () => {
      soando.delete(voz);
      g.disconnect();
    };
    return voz;
  }

  function sumir(voz, quando, t) {
    if (!voz) return;
    const g = voz.ganho.gain;
    if (g.cancelAndHoldAtTime) g.cancelAndHoldAtTime(quando);
    else {
      // o Firefox não tem: fixa o valor de agora, senão cortar uma rampa faz o volume pular
      const agora = ctx.currentTime;
      const valor = g.value;
      g.cancelScheduledValues(agora);
      g.setValueAtTime(valor, agora);
    }
    g.setTargetAtTime(0, quando, t / 4);
    try {
      voz.fonte.stop(quando + t);
    } catch {
      // o Safari antigo não deixa marcar o fim duas vezes
    }
  }
  function trocar(voz, quando, sai) {
    sumir(atual, quando, sai);
    sumir(atual?.camada, quando, sai);
    atual = voz;
  }

  // a camada de ameaça começa junto com a noite (ou entra no ponto em que ela já está) e só o volume muda
  function camada(estado, agora) {
    if (!atual || atual.peca !== 'noite' || !tem('ameaca')) return;
    const quer = estado === 'ameaca' ? 1 : 0;
    if (!atual.camada) {
      // um pouco adiante, para o desvio valer no instante em que começa mesmo
      const quando = Math.max(agora + 0.05, atual.t0);
      atual.camada = fonte('ameaca', { quando, desvio: quando - atual.t0, repete: true, ganho: 0 });
      if (!atual.camada) return;
    }
    const c = atual.camada;
    if (c.nivel === quer) return;
    c.nivel = quer;
    const quando = noCompasso(agora, atual.t0, atual.compasso);
    c.ganho.gain.cancelScheduledValues(agora);
    c.ganho.gain.setTargetAtTime(c.cheio * quer, quando, quer ? 0.5 : 1);
  }

  // o que sai de uso é devolvido: música decodificada pesa no celular
  function devolver(precisa) {
    const agora = ctx.currentTime;
    for (const v of soando) precisa.add(v.peca);
    for (const [p, desde] of pedidas) {
      if (precisa.has(p)) pedidas.set(p, null);
      else if (desde === null) pedidas.set(p, agora);
      else if (agora - desde >= SEGURA && motor.esquecer(`musica_${p}`)) pedidas.delete(p);
    }
  }

  function calar(agora, t) {
    trocar(null, agora, t);
    pendente = null;
  }

  return {
    // chegou a noite: a virada começa já (ou já começou), e o que devolve é quanto o efeito espera para os baques caírem juntos
    anoitecer() {
      if (!tem('virada')) return 0;
      const { inicio, atraso } = atrasoDaVirada(viradaEm, ctx.currentTime);
      viradaEm = inicio;
      return atraso;
    },
    duracoes() {
      const dura = {};
      for (const p of Object.keys(DURA)) {
        const s = motor.duracao(`musica_${p}`);
        if (s) dura[p] = s;
      }
      return dura;
    },
    abaixar() {
      const g = duck.gain;
      const agora = ctx.currentTime;
      g.cancelScheduledValues(agora);
      g.setTargetAtTime(0.5, agora, 0.012); // -6 dB
      g.setTargetAtTime(1, agora + 0.25, 0.07);
    },
    tocando: () => (atual ? [atual, atual.camada].filter((v) => v && v.nivel > 0).map((v) => `musica_${v.peca}`) : []),
    quadro(estado, { bioma, volume, perto, fase, salto }) {
      const agora = ctx.currentTime;
      // a passagem que ficou para trás não volta a soar
      if (salto && atual && UMA_VEZ.has(atual.peca)) calar(agora, 0.1);
      const entrou = estado !== estadoAntes;
      estadoAntes = estado;
      // recomeçar ainda no alívio é a mesma briga
      if (estado !== 'luta' && estado !== 'alivio') luta.briga = null;
      if (!volume || !motor.pronto) {
        calar(agora, 0.3);
        devolver(new Set());
        return;
      }
      const precisa = new Set();
      // o que pode ser chamado de repente já fica decodificado
      const prever = (p) => {
        const r = p === 'luta' ? daLuta() : resolver(p, tem);
        if (!r) return;
        precisa.add(r);
        obter(r);
      };
      const escuro = ['virada', 'noite', 'ameaca', 'alivio'].includes(estado);
      if (estado === 'luta' || perto) prever('luta');
      if (estado === 'entardecer' || (fase !== 'dia' && (escuro || estado === 'luta'))) prever('noite');
      if (estado === 'noite' || estado === 'ameaca') prever('ameaca');
      if (estado === 'luta') prever('alivio');
      if (estado === 'entardecer') prever('virada');

      let peca = estado === 'luta' ? lutaJa() : resolver(PECA[estado], tem);
      let repete = !UMA_VEZ.has(peca);
      if (estado === 'dia') {
        if (entrou) dia.volta = 0;
        if (atual?.doDia && agora >= atual.fim) {
          atual = null;
          dia.volta = agora + pausaDoDia(sorte());
        }
        peca = atual?.doDia ? atual.peca : agora < dia.volta ? null : doDiaAgora(bioma);
        repete = false;
      }
      if (peca) precisa.add(peca);
      if (atual && agora >= atual.fim) atual = null;

      // a virada toca uma vez, contada da hora em que anoiteceu
      if (estado === 'virada') {
        if (entrou && (viradaEm === null || agora - viradaEm > DURA.virada)) viradaEm = agora;
        if (peca && atual?.peca !== peca) {
          const desvio = Math.max(0, agora - viradaEm);
          const voz = fonte(peca, { quando: agora, desvio, repete: false });
          if (voz) trocar(voz, agora, 0.25);
          else calar(agora, 0.25);
        } else if (!peca) calar(agora, 0.25);
        devolver(precisa);
        return;
      }

      if (!peca) {
        // silêncio: na morte é na hora, no resto espera o compasso
        if (atual) calar(estado === 'morto' ? agora : noCompasso(agora, atual.t0, atual.compasso), estado === 'morto' ? 0.4 : 1.5);
      } else if (atual?.peca === peca && (estado !== 'dia' || atual.doDia)) {
        pendente = null;
        // a briga nova pegou a da anterior ainda soando: fica com ela
        if (estado === 'luta' && !luta.briga) contar(estado, peca, bioma);
      } else {
        const x = obter(peca);
        if (x) {
          const jaJa = NA_HORA.has(estado);
          if (pendente?.peca !== peca || jaJa) {
            let quando = agora;
            // quem toca uma vez só vai até o fim; o resto troca no compasso
            if (!jaJa && atual) quando = UMA_VEZ.has(atual.peca) ? Math.min(atual.fim, agora + 4) : noCompasso(agora, atual.t0, atual.compasso);
            pendente = { peca, quando };
          }
          if (agora >= pendente.quando - 0.15) {
            const quando = Math.max(agora, pendente.quando);
            // a luta entra no tempo forte, que é o começo da própria peça
            const voz = fonte(peca, { quando, repete, entra: estado === 'luta' ? 0.01 : atual ? 1.2 : 0.4, desce: estado === 'dia' });
            if (voz) {
              voz.doDia = estado === 'dia';
              contar(estado, peca, bioma);
              trocar(voz, quando, estado === 'luta' ? 0.3 : 1.8);
            }
            pendente = null;
          }
        }
      }
      camada(estado, agora);
      devolver(precisa);
    },
  };
}
