// O que soa sozinho a cada quadro: a trilha, as camas do ambiente, os bichos por perto e os sons soltos.
import { ANTES, chao, daArma, ligaLuta, outrasVozes, voz, vozesDeLuta } from './escolhas.js';
import { BICHOS, manso } from '../../nucleo/dados/bichos.js';
import { criarFaixas } from './faixas.js';
import { decidir, novaMemoria } from './trilha.js';
import { naCaverna } from '../../nucleo/cavernas.js';
import { ITENS } from '../../nucleo/dados/itens.js';
import { GENTE, faseDe } from '../../nucleo/dados/regras.js';

const CAMAS = ['vento_dia', 'vento_noite', 'grilos', 'brejo', 'fogo', 'agua', 'mar', 'chuva', 'goteira', 'avesso', 'caldeirao'];
const entre = (a, b) => a + Math.random() * (b - a);
const zero1 = (v) => Math.min(1, Math.max(0, v));
// lá de fora: os grilos, o vento da noite e o avesso
const DE_FORA = new Set(['grilos', 'vento_noite', 'avesso']);
const SOLTOS_DE_FORA = new Set(['coruja', 'uivo_longe', 'sussurro', 'estalo_mato', 'rangido', 'caixinha_longe']);
// o bicho (ou o bandido) mira em quem está aqui?
const mira = (b, p) => {
  const d = Math.hypot(p.x - b.x, p.z - b.z);
  return d < 3 || (d < 9 && Math.cos(Math.atan2(p.z - b.z, p.x - b.x) - (b.a ?? 0)) > 0.6);
};

export function criarMundo(ctx, motor) {
  const camas = Object.fromEntries(CAMAS.map((n) => [n, motor.laco(`cama_${n}`, { par: true, fora: DE_FORA.has(n) })]));
  const faixas = criarFaixas(ctx, motor);
  let memoria = novaMemoria();
  let pede = { luta: false, anoiteceu: false }; // o que chegou desde o último quadro
  let retrato = null; // o mundo do último quadro
  let grilosVoltam = 0;
  let ameaca = false;
  let hostil = false;
  const vistos = new Map(); // id do bicho → { b, t: última vez perto, viu: última vez na lista, virou }
  let mudo = false; // volume zero: o estado segue sendo decidido, mas nada toca nem se baixa
  let ultimoQuadro = null; // relógio de verdade, que anda mesmo com o áudio suspenso
  const toca = (nome, o) => mudo || motor.tocar(nome, o);
  const armas = new Map();
  let ouv = { x: 0, z: 0, angulo: 0 };
  let terreno = null;
  let olhar = 0;
  let perto = { agua: 0, mar: 0, brejo: 0, caldeirao: 0 };
  const prazo = { bicho: 3, passaro: 4, outro: 12, coracao: 0, barriga: 30 };
  let antes = { mao: undefined, agua: false };

  const posicao = (x, z) => {
    const dx = x - ouv.x;
    const dz = z - ouv.z;
    const longe = Math.hypot(dx, dz);
    // direita da tela, com a câmera girada em `angulo`
    const pan = Math.max(-0.8, Math.min(0.8, (dx * Math.cos(ouv.angulo) - dz * Math.sin(ouv.angulo)) / 10));
    return { pan, longe, abafa: longe > 11 ? 2600 : 0 };
  };
  // no escuro, o que não está em luz forte nem perto de uma tocha, na mão ou colocada, está "fora"
  function fora(x, z) {
    if (!retrato?.escuro) return false;
    const { v } = retrato;
    if (v.terreno.luzForte(x, z, v.tempo) || v.terreno.luzFraca(x, z, v.tempo)) return false;
    return !v.jogadores.some((j) => {
      const raio = j.mao?.i === 'tocha' ? GENTE.raioTocha : (ITENS[j.mao?.i]?.luz ?? 0);
      return !j.morto && raio > 0 && Math.hypot(j.x - x, j.z - z) <= raio;
    });
  }
  const solto = (nome, forca = 1) => toca(nome, { forca, pan: entre(-0.8, 0.8), fora: !!retrato?.escuro && SOLTOS_DE_FORA.has(nome) });

  function escutar(v) {
    const { x, z } = v.eu;
    const agua = () => {
      for (const r of [0, 2.5, 5, 8]) {
        for (let i = 0; i < 8; i++) if (terreno.naAgua(x + r * Math.cos((i * Math.PI) / 4), z + r * Math.sin((i * Math.PI) / 4))) return 1 - r / 10;
      }
      return 0;
    };
    const m = terreno.mistura(x, z);
    const a = agua();
    let caldeirao = 0;
    for (let j = -3; j <= 3; j++) {
      for (let i = -3; i <= 3; i++) if (terreno.celas.get(`${Math.floor(x) + i},${Math.floor(z) + j}`)?.tipo === 'caldeirao') caldeirao = 1;
    }
    perto = { agua: a * (1 - (m.costa ?? 0)), mar: a * (m.costa ?? 0), brejo: m.brejo ?? 0, caldeirao };
  }

  function bichos(v, dt, pausado) {
    ameaca = hostil = false;
    for (const b of v.bichos) {
      if (b.sumido) continue;
      const visto = vistos.get(b.id);
      const d = Math.hypot(b.x - ouv.x, b.z - ouv.z);
      // as vozes de luta já vêm vindo, para o primeiro aviso não sair sintetizado
      if (!mudo && outrasVozes(visto, b)) for (const n of vozesDeLuta(b)) motor.obter(n);
      // chegou perto e fazia tempo: ele nota a pessoa
      if (!pausado && d < 8 && (!visto || ctx.currentTime - visto.t > 25) && !b.virou) falar(b, 'percebe');
      // rondar é ameaça, nunca luta
      if (b.virou && d <= 11) ameaca = true;
      if (b.virou && d < 14) grilosVoltam = ctx.currentTime + 8;
      if (d < 14 && (b.virou || (BICHOS[b.tipo]?.dia.dano && !b.sumido && b.est !== 'disfarce'))) hostil = true;
      vistos.set(b.id, { b, t: d < 8 ? ctx.currentTime : (visto?.t ?? -99), viu: ctx.currentTime, virou: !!b.virou });
    }
    // quem sumiu há mais de um minuto sai da lista
    for (const [id, x] of vistos) if (ctx.currentTime - x.viu > 60) vistos.delete(id);
    if (pausado || (prazo.bicho -= dt) > 0) return;
    prazo.bicho = entre(1.5, 4.5);
    const ali = v.bichos.filter((b) => !b.sumido && Math.hypot(b.x - ouv.x, b.z - ouv.z) < 14);
    if (ali.length) falar(ali[Math.floor(Math.random() * ali.length)], 'idle');
  }
  function falar(b, acao) {
    if (manso(b) || b.est === 'disfarce') return;
    const p = posicao(b.x, b.z);
    toca(voz(b, acao), { ...p, forca: zero1(1 - p.longe / 18), fora: fora(b.x, b.z) });
  }

  function soltos(dt, { noite, chuva, vento }, biomas) {
    if ((prazo.passaro -= dt) <= 0) {
      prazo.passaro = entre(3, 11);
      if (noite < 0.4 && chuva < 0.2 && vento < 0.8) solto('passaro', entre(0.4, 1));
    }
    if ((prazo.outro -= dt) > 0) return;
    prazo.outro = entre(8, 22);
    const de = [];
    if (vento > 0.3) de.push('rajada', 'rajada', 'rangido');
    if (noite > 0.6) de.push('coruja', 'uivo_longe', 'sussurro', 'sussurro', 'estalo_mato', 'rangido', 'caixinha_longe');
    else if (chuva < 0.2) de.push('estalo_mato', 'passaro', biomas.campina > 0.4 || biomas.cinzas > 0.4 ? 'cigarra' : 'passaro');
    if (de.length) solto(de[Math.floor(Math.random() * de.length)], entre(0.5, 1));
  }

  // bicho manso que só foge: acertá-lo é caçar, não é luta
  const caca = (e) => {
    const b = vistos.get(e.b)?.b;
    return !!b && !b.virou && !BICHOS[b.tipo]?.dia.dano;
  };
  // sem o alvo no evento (anfitrião antigo): o bicho está virado para mim?
  const miraEmMim = (e) => {
    if (e.t === 'encara') return Math.hypot(e.x - ouv.x, e.z - ouv.z) < 9;
    const b = e.v !== undefined ? { x: e.x, z: e.z, a: e.a } : (vistos.get(e.b)?.b ?? e);
    return mira(b, ouv);
  };
  function sinal(e) {
    const eu = retrato?.v.eu;
    if (!e || !eu) return;
    if (e.t === 'ferido' && e.j === eu.id) faixas.abaixar();
    if (ligaLuta(e, eu.id, { mira: miraEmMim, caca })) pede.luta = true;
  }

  return {
    armas,
    posicao,
    // o que está soando agora (a prova no navegador olha)
    lacos: () => [...faixas.tocando(), ...Object.values(camas).filter((l) => l.tocando).map((l) => l.nome)],
    estado: () => memoria.estado,
    sinal,
    fora,
    // chegou a noite: devolve quanto o efeito `anoiteceu` espera pela música
    anoitecer() {
      pede.anoiteceu = true;
      const eu = retrato?.v.eu;
      return eu && !eu.morto && !naCaverna(eu.z) && retrato.musica ? faixas.anoitecer() : 0;
    },
    get terreno() {
      return terreno;
    },
    bicho: (id) => vistos.get(id)?.b,
    // o som do pé pelo chão onde se pisa
    passo: () => `passo_${chao(terreno, ouv.x, ouv.z)}`,
    // devolve o que já toca de arquivo, para a síntese se calar nessas partes
    quadro(dt, estado, volumeMusica, semSom = false) {
      const { noite, fogo = 0, chuva = 0, vento = 0, v, angulo = 0, pausado = false } = estado;
      mudo = semSom;
      const relogio = performance.now() / 1000;
      const salto = ultimoQuadro !== null && relogio - ultimoQuadro > 3;
      ultimoQuadro = relogio;
      motor.pedirManifesto();
      terreno = v?.terreno ?? null;
      const caverna = !!v && naCaverna(v.eu.z);
      retrato = v ? { v, escuro: caverna || noite > 0.55, musica: volumeMusica > 0 } : null;
      let biomas = {};
      if (v) {
        const { eu } = v;
        ouv = { x: eu.x, z: eu.z, angulo };
        for (const j of v.jogadores) armas.set(j.id, j.mao?.i);
        if ((olhar -= dt) <= 0) {
          olhar = 0.5;
          escutar(v);
          if (!mudo) for (const n of [...ANTES, ...daArma(eu.mao?.i)]) motor.obter(n);
        }
        biomas = terreno.mistura(eu.x, eu.z);
        const naAgua = terreno.naAgua(eu.x, eu.z);
        if (naAgua && !antes.agua) toca('mergulhou');
        if (antes.mao !== undefined && eu.mao?.i !== antes.mao && eu.mao) toca('empunhou');
        antes = { mao: eu.mao?.i ?? null, agua: naAgua };
        if (!eu.morto) {
          bichos(v, dt, pausado);
          if (!pausado && eu.vida < 30 && (prazo.coracao -= dt) <= 0) {
            prazo.coracao = 0.6 + eu.vida / 60;
            toca('coracao');
          }
          if (!pausado && eu.fome < 12 && (prazo.barriga -= dt) <= 0) {
            prazo.barriga = entre(30, 60);
            toca('barriga');
          }
        } else ameaca = hostil = false;
        if (!mudo) soltos(dt, estado, biomas);
      } else {
        perto = { agua: 0, mar: 0, brejo: 0, caldeirao: 0 };
        ameaca = hostil = false;
        grilosVoltam = 0;
        antes = { mao: undefined, agua: false };
        vistos.clear();
      }
      memoria = decidir(
        memoria,
        {
          jogando: !!v,
          fase: v ? faseDe(v.tempo) : null,
          caverna,
          morto: !!v?.eu.morto,
          ameaca,
          luta: pede.luta,
          anoiteceu: pede.anoiteceu,
          dura: faixas.duracoes(),
          salto,
        },
        ctx.currentTime,
      );
      pede = { luta: false, anoiteceu: false };
      motor.barra.musica.gain.setTargetAtTime(volumeMusica * motor.nivelDa('musica'), ctx.currentTime, 0.15);
      const bioma = Object.entries(biomas).reduce((a, b) => (b[1] > a[1] ? b : a), [null, 0])[0];
      faixas.quadro(memoria.estado, { bioma, volume: volumeMusica, perto: hostil, fase: v ? faseDe(v.tempo) : null, salto });

      const seco = 1 - chuva;
      const forte = Math.max(0, vento);
      const aberto = caverna ? 0 : 1;
      const niveis = {
        vento_dia: aberto * (1 - noite) * (0.45 + 0.55 * forte),
        vento_noite: aberto * noite * (0.6 + 0.4 * forte) + (1 - aberto) * 0.3,
        grilos: aberto * (v && ctx.currentTime >= grilosVoltam ? zero1(noite * 1.5 - 0.3) * seco : 0),
        brejo: aberto * perto.brejo * seco,
        fogo,
        agua: perto.agua,
        mar: perto.mar,
        chuva: aberto * chuva,
        goteira: caverna ? 1 : chuva * 0.6,
        avesso: v ? noite * 0.8 : 0.4,
        caldeirao: perto.caldeirao,
      };
      const tem = {};
      for (const [n, c] of Object.entries(camas)) tem[n] = c.nivel(mudo ? 0 : zero1(niveis[n]), n === 'fogo' ? 0.3 : n === 'grilos' && ctx.currentTime < grilosVoltam ? 0.05 : 1);
      return {
        vento: tem.vento_dia && tem.vento_noite,
        fogo: tem.fogo,
        chuva: tem.chuva,
        fundo: tem.avesso,
      };
    },
  };
}
