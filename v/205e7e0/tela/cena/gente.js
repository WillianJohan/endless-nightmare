// As pessoas: posição mostrada, o gesto do momento (pelos eventos e pelo que a vista diz) e o desenho de cada uma.
import { medidas } from '../../nucleo/terreno.js';
import { LEITO, chaveDaCama } from './paredes.js';
import { ITENS } from '../../nucleo/dados/itens.js';
import { ladoDo } from '../../nucleo/maos.js';
import { encantoDe } from '../../nucleo/encantos.js';
import { tem } from './arte/registro.js';
import { ehSorteado } from '../../nucleo/dados/skins.js';
import { SKINS } from './arte/bonecos/comum.js';
import { registrarSorteado } from './arte/bonecos/sorteado.js';
import { poseBoneco, golpeDe, duracao, mola, DASH, POUSO, APANHAR, MAGIA } from './boneco.js';
import { F } from './particulas.js';
import { limita, suave } from './matriz.js';
import { BRANCO, NADA, EMITE, MOLHADO } from './pintor.js';
import { ANDAR } from '../../nucleo/andares.js';
import { ALTO, alturaEm, andarDe } from './andares.js';

const TOCO = 0.7; // segundos em que a ferramenta fica à vista depois de cada batida: uma seguida da outra não a esconde
const SOME = 0.2; // segundos de cada figura do rastro do dash
const AFUNDA = 0.5; // blocos do boneco debaixo da água, quando nada

// quem ainda não escolheu o boneco aparece pelo da cor da roupa
const PELA_COR = ['remendo', 'breu', 'palha', 'brejeiro', 'lilica', 'rubi'];
export const skinDe = (j) => {
  if (ehSorteado(j.skin)) return registrarSorteado(j.skin); // antes de tudo: é o que marca a ficha dele como em uso
  if (SKINS.has(j.skin)) return j.skin;
  return j.skin === undefined ? (PELA_COR[j.cor] ?? 'remendo') : 'remendo';
};
export const estiloDe = (item) => {
  const e = ITENS[item]?.mao?.estilo;
  if (e) return e;
  if (!item) return 'mao';
  if (/^adaga|^lamina/.test(item)) return 'adaga';
  if (/^machado|^clava|^picareta/.test(item)) return 'machado';
  if (/^lanca|^cajado/.test(item)) return 'lanca';
  if (/^arco|^besta/.test(item)) return 'arco';
  if (/^espada/.test(item)) return 'espada';
  return 'mao';
};

export class Gente {
  constructor(corpos) {
    this.corpos = corpos; // id -> { x, z, ... }: quem escreve o nome em cima lê daqui
    this.fantasmas = [];
  }
  limpar() {
    this.corpos.clear();
    this.fantasmas.length = 0;
  }
  corpo(id, x, z) {
    let c = this.corpos.get(id);
    if (!c) {
      c = {
        x,
        z,
        anim: 'parado',
        ta: 0,
        t: 0,
        fase: 0,
        mola: 0,
        molaV: 0,
        espelho: 1,
        costas: false,
        dir: [0.3, 1],
        n: 1,
        semente: (this.corpos.size * 2.7) % 9,
        pisca: 0,
        poeira: 0
      };
      this.corpos.set(id, c);
    }
    return c;
  }
  // um evento que mexe no gesto de alguém. `esq`: quem bate é a mão esquerda; `ferramenta`: o que aparece na direita enquanto se coleta
  gesto(id, anim, extra) {
    const c = this.corpos.get(id);
    if (!c) return null;
    Object.assign(c, { anim, ta: 0, esq: false, ferramenta: null, toco: TOCO }, extra);
    return c;
  }
  passo(vista, dt, eu) {
    // quem jogou o bumerangue, ou a lança, fica de mão vazia até ela voltar
    const jogou = new Set((vista.tiros ?? []).filter((t) => t.tipo === 'bumerangue' || t.tipo === 'lancada').map((t) => `${t.j}|${ladoDo(t)}`));
    for (const j of vista.jogadores) {
      if (!j.on) continue;
      const c = this.corpo(j.id, j.x, j.z);
      c.z += (andarDe(j.z) - andarDe(c.z)) * ANDAR; // mudou de andar no meio da escada: segue do mesmo ponto
      const d = Math.hypot(j.x - c.x, j.z - c.z);
      const k = j.id === eu || d > 5 ? 1 : 1 - Math.exp(-dt * 14);
      const dx = (j.x - c.x) * k;
      const dz = (j.z - c.z) * k;
      c.x += dx;
      c.z += dz;
      const vel = d > 5 ? 0 : Math.hypot(dx, dz) / Math.max(dt, 0.001);
      c.vel = (c.vel ?? 0) + (vel - (c.vel ?? 0)) * Math.min(1, dt * 14);
      c.vx = dx / Math.max(dt, 0.001);
      c.vz = dz / Math.max(dt, 0.001);
      c.t += dt;
      c.ta += dt;
      c.visto = true;
      c.mao = j.mao?.i ?? null;
      c.esquerda = jogou.has(`${j.id}|esquerda`) ? null : (j.esquerda?.i ?? null);
      c.vazia = jogou.has(`${j.id}|mao`);
      // acabou a batida: a arma volta à vista
      if (c.ferramenta && (c.toco -= dt) <= 0) c.ferramenta = null;
      c.encanto = c.vazia || c.ferramenta ? null : encantoDe(j.mao);
      c.encantoEsq = c.esquerda ? encantoDe(j.esquerda) : null;
      if (c.forca > 0) c.forca -= dt;
      c.estilo = estiloDe(c.ferramenta ?? c.mao);
      if (!['golpe', 'dash', 'magia', 'apanhar'].includes(c.anim)) c.dir = [Math.cos(j.a ?? 1.5), Math.sin(j.a ?? 1.5)];
      const andando = c.vel > 0.5;
      const naAgua = !!vista.terreno?.naAgua(c.x, c.z);
      // entra e sai aos poucos, em vez de cair num degrau
      c.nada = limita((c.nada ?? (naAgua ? 1 : 0)) + (naAgua ? dt : -dt) * 4);
      const livre = c.anim === 'nadar' || c.anim === 'parado' || c.anim === 'andar' || c.anim === 'carregar' || c.anim === 'dorme';
      // saiu andando no meio da freada: a passada toma o lugar dela
      const seguiu = c.ta > POUSO + 0.12 && Math.hypot(c.vx, c.vz) > 3;
      const acabou =
        (
          c.anim === 'golpe' && c.ta >= duracao(c.golpeEstilo, c.n)
        ) || (c.anim === 'dash' && (c.ta >= DASH || seguiu)) || (c.anim === 'magia' && c.ta >= MAGIA) || (
          c.anim === 'apanhar' && c.ta >= APANHAR
        ) || (c.anim === 'usar' && c.ta >= 0.3);
      if (acabou || livre) {
        const quer = j.dorme ? 'dorme' : (j.carga ?? 0) > 0.08 ? 'carregar' : c.nada > 0.5 ? 'nadar' : andando ? 'andar' : 'parado';
        if (quer !== c.anim) {
          c.anim = quer;
          c.ta = 0;
        }
      }
      if (c.anim === 'nadar') c.fase += dt * (2.6 + Math.min(6, c.vel * 2));
      if (c.anim === 'andar') c.fase += dt * Math.min(16, c.vel * 3.1);
      c.morto = !!j.morto;
      const leito = j.dorme && vista.terreno?.peca?.(j.dorme);
      c.leito = leito?.tipo === 'cama' && c.anim === 'dorme' ? leito : null;
      c.skin = skinDe(j);
      const seu = SKINS.get(c.skin).veste; // a roupa que vem no boneco sorteado; o que a pessoa vestiu por cima vale mais
      c.corpoVeste = j.corpo?.i ?? seu?.corpo ?? null;
      c.cabeca = j.cabeca?.i ?? seu?.cabeca ?? null;
      c.pes = j.pes?.i ?? seu?.pes ?? null;
      c.capa = j.capa?.i ?? seu?.capa ?? null;
      c.mochila = j.mochila ? (j.mochila.i ?? 'mochila') : (seu?.mochila ?? null);
      c.escala = j.escala ?? 1;
      const lado = c.vx * this.R.x + c.vz * this.R.z;
      mola(c, dt, limita(lado * c.espelho, -6, 6), c.anim === 'andar' ? Math.cos(c.fase * 2) * 4 : 0);
    }
    for (const [id, c] of this.corpos) {
      if (!c.visto) this.corpos.delete(id);
      else c.visto = false;
    }
    let n = 0;
    for (const f of this.fantasmas) if ((f.t += dt) < SOME) this.fantasmas[n++] = f;
    this.fantasmas.length = n;
  }
  // pose do momento, virada para onde olha em relação à câmera
  pose(c, camera) {
    const lado = c.dir[0] * camera.R.x + c.dir[1] * camera.R.z;
    const fundo = c.dir[0] * camera.F.x + c.dir[1] * camera.F.z;
    if (lado > 0.16) c.espelho = 1;
    else if (lado < -0.16) c.espelho = -1;
    c.costas = c.anim !== 'dorme' && (c.costas ? fundo > 0.45 : fundo > 0.62);
    const estilo = c.anim === 'golpe' ? c.golpeEstilo : c.estilo;
    const desenhoDe = (i) => (c.anim !== 'dorme' && i && tem(`arma.${i}`) ? `arma.${i}` : null);
    const arma = desenhoDe(c.ferramenta ?? (c.vazia ? null : c.mao));
    return poseBoneco(
      {
        ...c,
        lado: Math.min(1, Math.abs(lado) * 1.3),
        estilo,
        arma,
        outra: desenhoDe(c.esquerda),
        escudo: !!ITENS[c.esquerda]?.escudo,
        estiloEsq: estiloDe(c.esquerda),
        estiloDir: c.estilo,
        corpo: c.corpoVeste && tem(`veste.${c.corpoVeste}`) ? c.corpoVeste : null,
        cabeca: c.cabeca && tem(`veste.${c.cabeca}`) ? c.cabeca : null,
        pes: c.pes && tem(`veste.${c.pes}`) ? c.pes : null,
        capa: c.capa && tem(`veste.${c.capa}`) ? c.capa : null,
        mochila: c.mochila ? (tem(`veste.${c.mochila}`) ? c.mochila : 'mochila') : null
      }
    );
  }
  desenhar(pintor, id, c, mira) {
    if (c.morto) return;
    const J = pintor.J;
    this.#faiscar(J, c);
    // quem dorme na cama deita em cima dela
    if (c.leito) return this.#deitado(pintor, c);
    const pose = this.pose(c, J.camera);
    const av = J.avesso(c.x, c.z);
    let add = NADA;
    if (c.anim === 'apanhar' && c.ta < 0.12) add = [1, 0.3, 0.35, 0.8];
    else if (c.anim === 'carregar' && c.ta > 0.55) add = [1, 0.8, 0.4, 0.3 + 0.3 * Math.sin(J.t * 24)];
    // gente nunca leva OCULTA: a transparência é só do cenário que tampa
    const fundo = c.nada > 0 ? AFUNDA * suave(c.nada) : 0;
    c.fundo = fundo;
    const sobe = ((alturaEm(J.terreno, c.x, c.z) - andarDe(c.z) * ALTO) || 0) / (J.camera.Up?.y ?? 1);
    if (fundo) {
      pintor.figura(pose, c.x, -fundo, c.z, c.espelho, av, { add, mira, tint: BRANCO, sombra: 0, flags: MOLHADO, escala: c.escala });
      pintor.anel(c.x, c.z, 0.95 * c.nada, c.vel);
    } else pintor.figura(pose, c.x, sobe, c.z, c.espelho, av, { add, mira, tint: BRANCO, extra: sobe ? 0.2 : 0, escala: c.escala });
    if (fundo < 0.2 && !sobe) pintor.contato(c.x, c.z, c.anim === 'dash' ? 1.6 : c.anim === 'dorme' ? 2 : 1.3, 1);
    if (av && !c.costas && c.anim !== 'dash' && pose.rosto !== 'piscar' && pose.rosto !== 'sono') this.olho(pintor, c, pose, av);
    if (c.anim === 'dash' && c.ta < POUSO - 0.02 && J.t - (c.ultimoFantasma ?? 0) > 0.045) {
      c.ultimoFantasma = J.t;
      this.fantasmas.push({ pose, x: c.x, z: c.z, espelho: c.espelho, av, fundo, t: 0 });
    }
  }
  // da arma encantada sobem faíscas da cor do encantamento
  #faiscar(J, c) {
    // o tônico: fagulhas de mel subindo do corpo
    if (c.forca > 0 && Math.random() < 0.16)
      J.part.criar({ forma: F.estrela, x: c.x + (Math.random() - 0.5) * 0.9, y: 0.2 + Math.random() * 0.5, z: c.z + 0.05, vy: 1.3, tam: 0.16, cresce: -0.4, vida: 0.7, cor: [1, 0.76, 0.26], add: 1, entra: 0 });
    for (const [encanto, s] of [[c.encanto, 0.55], [c.encantoEsq, -0.55]]) {
      if (!encanto || c.anim === 'dorme' || Math.random() > 0.12) continue;
      J.part.criar({
        forma: F.bola, x: c.x + J.camera.R.x * c.espelho * s + (Math.random() - 0.5) * 0.4, y: 0.7 + Math.random() * 0.7,
        z: c.z + J.camera.R.z * c.espelho * s, vy: 0.7, tam: 0.1, cresce: -0.5, vida: 0.6, cor: encanto.cor, add: 1, entra: 0,
      });
    }
  }
  #deitado(pintor, c) {
    const { w, h } = medidas(c.leito);
    const [x, z] = [c.leito.x + w / 2, c.leito.z + h / 2];
    const extra = chaveDaCama(pintor, c.leito) - pintor.chave(x, z) + 0.01;
    pintor.figura(this.pose(c, pintor.J.camera), x, LEITO, z, c.espelho, pintor.J.avesso(x, z), { tint: BRANCO, sombra: 0, extra });
  }
  rastros(pintor) {
    for (const f of this.fantasmas) {
      // só as peças cheias, sem o traço: vulto claro de pano, que encolhe e some
      const k = 1 - f.t / SOME;
      const cor = f.av ? [0.62, 0.5, 1, 0.8] : [1, 0.93, 0.78, 0.72];
      pintor.figura({ silhueta: [], cheio: f.pose.cheio.filter((p) => !p.aura) }, f.x, -f.fundo, f.z, f.espelho, f.av, { tint: [1, 1, 1, 0.42 * k * k], add: cor, sombra: 0, extra: -3, escala: 0.8 + 0.2 * k, flags: f.fundo ? MOLHADO : 0 });
    }
  }
  // no avesso o boneco ganha um olho de bicho por cima do olho bom
  olho(pintor, c, pose, av) {
    const J = pintor.J;
    const r = J.atlas.pega('luz_olho', av);
    if (!r) return;
    const [ma, mb, mc, md, tx, ty] = pose.cab;
    const k = (c.escala ?? 1) / 64;
    const m = c.espelho * k;
    const e = 0.66;
    const q = 0.66;
    const [cx, cy] = pose.ficha.olho;
    const x0 = (cx + 1) * e - r.ax * q;
    const y0 = cy * e - r.ay * q * 1.15;
    const w = r.w * q;
    const h = r.h * q * 1.15;
    pintor.recorte(
      pintor.chave(c.x, c.z, 0.002),
      av,
      r,
      c.x,
      0,
      c.z,
      [ma * w * m, -mb * w * k],
      [mc * h * m, -md * h * k],
      [(ma * x0 + mc * y0 + e * tx) * m, -(mb * x0 + md * y0 + e * ty) * k],
      BRANCO,
      NADA,
      0,
      0,
      EMITE
    );
  }
}
export { golpeDe };
