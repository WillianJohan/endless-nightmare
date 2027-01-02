// Os arquivos de arte/sons: manifesto, carga sob demanda, barramentos, variação, limite de vozes, laços.
const BASE = new URL('../../arte/sons/', import.meta.url);
// um barramento por grupo, na ordem da mixagem (docs/v2/SOM.md); o equilíbrio fino está no `ganho` do manifesto. A música é
// multiplicada pelo ajuste dela (0,7 de fábrica)
const NIVEL = { dano: 2.5, aviso: 2.7, acerto: 3.8, acao: 2.9, interface: 3.1, bicho: 3.3, fogo: 1.6, musica: 1.2, passo: 3.5, ar: 2.4 };
const VOZES_NO_TOTAL = 28;
// arquivo que falhou só é pedido de novo depois disto (s)
export const TENTA_DE_NOVO = 30;
// cama calada por isto para e devolve a memória (s)
export const CAMA_CALADA = 20;
// bicho à toa: dois de cada vez; aviso: um a mais, e o novo toma o lugar do velho
const TETO = { toa: 2, aviso: 1 };
export const grupo = (nome, barra) => {
  if (barra === 'musica') return 'musica';
  if (barra === 'interface') return 'interface';
  if (/^(ferido(_acido)?|coracao)$/.test(nome)) return 'dano';
  if (/_(prepara|encara)$|^(invadiu|no_escuro|fogo_fraco)$|^aviso_/.test(nome)) return 'aviso';
  if (/^acerto_/.test(nome)) return 'acerto';
  if (/^passo_|^bracada$/.test(nome)) return 'passo';
  if (nome === 'cama_fogo') return 'fogo';
  if (/_(dia|avesso)_|^(passaro|coruja|uivo_longe)$/.test(nome)) return 'bicho';
  if (barra === 'ambiente' && !/^(anoiteceu|amanheceu|entardecer|trovao)/.test(nome)) return 'ar';
  return 'acao';
};
const lotacao = (nome) => (/_(idle|percebe)$|^(passaro|coruja|uivo_longe)$/.test(nome) ? 'toa' : /_(prepara|encara)$/.test(nome) ? 'aviso' : null);

// a sala do lado de fora da luz: resposta curta, gerada
function sala(ctx) {
  const n = Math.floor(ctx.sampleRate * 0.6);
  const b = ctx.createBuffer(2, n, ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = b.getChannelData(c);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3;
  }
  const no = ctx.createConvolver();
  no.buffer = b;
  return no;
}

// as camas tocam em par, uma de cada lado: guardadas em mono ocupam metade. O fator repõe o volume que o par tinha com o
// arquivo estéreo (lado a 0,6 no StereoPanner)
export function emMono(ctx, b) {
  if (b.numberOfChannels < 2) return b;
  const e = b.getChannelData(0);
  const d = b.getChannelData(1);
  const mono = ctx.createBuffer(1, b.length, b.sampleRate);
  const m = mono.getChannelData(0);
  let ee = 0;
  let dd = 0;
  let ed = 0;
  for (let i = 0; i < m.length; i++) {
    m[i] = (e[i] + d[i]) / 2;
    ee += e[i] * e[i];
    dd += d[i] * d[i];
    ed += e[i] * d[i];
  }
  const somado = (ee + dd + 2 * ed) / 4;
  if (somado > 0) {
    const k = Math.min(2, Math.sqrt((ee + dd + 1.618 * ed) / somado));
    for (let i = 0; i < m.length; i++) m[i] *= k;
  }
  return mono;
}

export function criarMotor(ctx, saida, { relogio = () => Date.now() / 1000 } = {}) {
  const barra = {};
  for (const [nome, v] of Object.entries(NIVEL)) {
    barra[nome] = ctx.createGain();
    barra[nome].gain.value = v;
    barra[nome].connect(saida);
  }
  // só o que está fora da luz passa pela sala
  const eco = sala(ctx);
  eco.connect(saida);
  const paraSala = (no, nivel) => {
    const g = ctx.createGain();
    g.gain.value = nivel * 0.3;
    no.connect(g).connect(eco);
    return g;
  };
  let manifesto = null;
  let pedindo = false;
  const cache = new Map(); // arquivo → AudioBuffer, ou 'indo' enquanto baixa
  const falhas = new Map(); // arquivo → a hora em que falhou; sai daqui quando chega
  const fila = [];
  let indo = 0;
  let vivas = [];
  const ultima = new Map(); // nome → { i, t } da última vez

  function pedirManifesto() {
    if (manifesto || pedindo) return;
    pedindo = true;
    fetch(new URL('manifesto.json', BASE))
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(r.status))))
      .then((m) => (manifesto = m.sons))
      .catch(() => setTimeout(() => (pedindo = false), 30000));
  }
  async function baixar({ arquivo, mono }) {
    try {
      const r = await fetch(new URL(arquivo, BASE));
      if (!r.ok) throw new Error(r.status);
      const dados = await r.arrayBuffer();
      // a forma com funções é a que o Safari antigo entende
      const b = await new Promise((ok, falha) => ctx.decodeAudioData(dados, ok, falha));
      cache.set(arquivo, mono ? emMono(ctx, b) : b);
      falhas.delete(arquivo);
    } catch {
      cache.delete(arquivo);
      falhas.set(arquivo, relogio());
    }
  }
  function andar() {
    while (indo < 4 && fila.length) {
      indo++;
      baixar(fila.shift()).finally(() => {
        indo--;
        andar();
      });
    }
  }
  const esperando = (a) => falhas.has(a) && relogio() - falhas.get(a) < TENTA_DE_NOVO;
  // devolve o que já chegou do nome e pede o resto; o `urgente` passa na frente da fila
  function obter(nome, { urgente = false } = {}) {
    const ficha = manifesto?.[nome];
    if (!ficha) return null;
    const prontos = [];
    const frente = [];
    for (const a of ficha.arquivos) {
      const b = cache.get(a);
      if (!b) {
        if (esperando(a)) continue;
        cache.set(a, 'indo');
        const pedido = { arquivo: a, mono: /^cama_/.test(nome) };
        if (urgente) frente.push(pedido);
        else fila.push(pedido);
      } else if (typeof b !== 'string') prontos.push(b);
      else if (urgente) {
        const k = fila.findIndex((p) => p.arquivo === a);
        if (k >= 0) frente.push(...fila.splice(k, 1));
      }
    }
    fila.unshift(...frente);
    andar();
    return prontos.length ? { ficha, prontos } : null;
  }
  // está no manifesto e não falhou. O que falhou conta como ausente até chegar, e é daqui que se tenta de novo
  function tem(nome) {
    const arquivos = manifesto?.[nome]?.arquivos;
    if (!arquivos) return false;
    if (!arquivos.every((a) => falhas.has(a))) return true;
    obter(nome);
    return false;
  }
  const duracao = (nome) => {
    const b = cache.get(manifesto?.[nome]?.arquivos[0]);
    return b && typeof b !== 'string' ? b.duration : 0;
  };
  // devolve false se ainda está baixando: peça de novo depois
  const esquecer = (nome) => {
    let tudo = true;
    for (const a of manifesto?.[nome]?.arquivos ?? []) {
      if (cache.get(a) === 'indo') tudo = false;
      else cache.delete(a);
    }
    return tudo;
  };

  function cadeia(destino, ganho, pan, abafa) {
    const g = ctx.createGain();
    g.gain.value = ganho;
    let fim = g;
    if (abafa) {
      const f = ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = abafa;
      fim = fim.connect(f);
    }
    let p = null;
    if (ctx.createStereoPanner) {
      p = ctx.createStereoPanner();
      p.pan.value = pan;
      fim = fim.connect(p);
    }
    fim.connect(destino);
    return { g, p, fim };
  }
  function parar(voz, t = 0.03) {
    voz.g.gain.setTargetAtTime(0, ctx.currentTime, t / 3);
    voz.s.stop(ctx.currentTime + t);
    vivas = vivas.filter((v) => v !== voz);
  }

  // toca um efeito; devolve false se o arquivo ainda não está aqui
  function tocar(nome, { forca = 1, pan = 0, atraso = 0, abafa = 0, fora = false, tom = 0 } = {}) {
    const x = obter(nome);
    if (!x) return false;
    const { ficha, prontos } = x;
    const agora = ctx.currentTime;
    const antes = ultima.get(nome);
    if (antes && agora - antes.t < (ficha.espera ?? 0)) return true;
    const mesmas = vivas.filter((v) => v.nome === nome);
    if (mesmas.length >= (ficha.vozes ?? 3)) parar(mesmas[0]);
    const lote = lotacao(nome);
    if (lote) {
      const no = vivas.filter((v) => v.lote === lote);
      if (no.length >= TETO[lote]) {
        if (lote === 'toa') return true;
        parar(no[0]);
      }
    }
    if (vivas.length >= VOZES_NO_TOTAL) {
      const fraca = vivas.reduce((a, b) => (b.prio < a.prio ? b : a));
      if (fraca.prio > (ficha.prioridade ?? 1)) return true;
      parar(fraca);
    }
    // rodízio: nunca a mesma variação duas vezes seguidas
    let i = Math.floor(Math.random() * prontos.length);
    if (prontos.length > 1 && i === antes?.i) i = (i + 1) % prontos.length;
    ultima.set(nome, { i, t: agora });
    const s = ctx.createBufferSource();
    s.buffer = prontos[i];
    s.playbackRate.value = 2 ** (((Math.random() * 2 - 1) * (ficha.altura ?? 0) + tom) / 12);
    const ganho = 10 ** ((ficha.ganho - Math.random() * (ficha.volume ?? 0)) / 20) * forca;
    const onde = grupo(nome, ficha.barra);
    const corte = fora ? Math.min(abafa || 2400, 2400) : abafa;
    const { g, fim } = cadeia(barra[onde], ganho * (fora ? 0.8 : 1), ficha.posicional === false ? 0 : pan, corte);
    const envio = fora ? paraSala(fim, NIVEL[onde]) : null;
    s.connect(g);
    const voz = { nome, s, g, lote, prio: ficha.prioridade ?? 1 };
    vivas.push(voz);
    s.onended = () => {
      vivas = vivas.filter((v) => v !== voz);
      g.disconnect();
      envio?.disconnect();
    };
    s.start(agora + atraso);
    return true;
  }

  // um laço: `par` são duas cópias defasadas, uma de cada lado, para abrir o som
  function laco(nome, { par = false, fora = false } = {}) {
    let fontes = null;
    let no = null;
    let calado = null; // desde quando
    let pedida = false; // decodificada, ou a caminho
    return {
      nome,
      // ganho de 0 a 1 sobre o do manifesto; `t` é a constante de tempo. Devolve se está tocando de arquivo
      nivel(quanto, t = 0.8) {
        const agora = ctx.currentTime;
        calado = quanto < 0.01 ? (calado ?? agora) : null;
        // calada há um bom tempo: para e devolve a memória
        if (calado !== null && agora - calado > CAMA_CALADA && (fontes || pedida)) {
          this.parar();
          pedida = !esquecer(nome);
        }
        if (!fontes) {
          if (quanto < 0.01) return tem(nome);
          pedida = true;
          const x = obter(nome);
          if (!x) return false;
          const { inicio, fim } = x.ficha.laco;
          no = ctx.createGain();
          no.gain.value = 0;
          const onde = grupo(nome, x.ficha.barra);
          // lá fora o agudo cai, mas pouco: o grilo é quase só agudo
          let ultimo = no;
          if (fora) {
            const f = ctx.createBiquadFilter();
            f.type = 'lowpass';
            f.frequency.value = 5000;
            ultimo = no.connect(f);
            paraSala(ultimo, NIVEL[onde]);
          }
          ultimo.connect(barra[onde]);
          fontes = (par ? [-0.6, 0.6] : [0]).map((lado, k) => {
            const s = ctx.createBufferSource();
            s.buffer = x.prontos[0];
            s.loop = true;
            s.loopStart = inicio;
            s.loopEnd = fim;
            const { g } = cadeia(no, par ? 0.75 : 1, lado, 0);
            s.connect(g);
            // as camas entram num ponto qualquer; a música, do começo
            s.start(agora, par ? inicio + ((Math.random() + k / 2) % 1) * (fim - inicio) : inicio);
            return s;
          });
        }
        no.gain.setTargetAtTime(quanto * 10 ** (manifesto[nome].ganho / 20), agora, t);
        return true;
      },
      get tocando() {
        return !!fontes;
      },
      parar() {
        for (const s of fontes ?? []) s.stop();
        no?.disconnect();
        fontes = no = null;
      },
    };
  }
  return {
    pedirManifesto,
    obter,
    esquecer,
    tocar,
    laco,
    barra,
    duracao,
    nivelDa: (nome) => NIVEL[nome],
    tem,
    ficha: (nome) => manifesto?.[nome],
    get pronto() {
      return !!manifesto;
    },
  };
}
