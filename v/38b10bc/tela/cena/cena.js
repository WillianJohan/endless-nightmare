// Junta tudo o que aparece no mundo. Recebe a `vista` (o estado que a partida mostra) e desenha. Cada assunto mora no seu
// módulo; aqui ficam o contrato com o resto da tela, a ordem do quadro, a hora do dia e as passadas de desenho.
import { Interior } from './paredes.js';
import * as T from '../../vendor/three/three.module.js';
import { ANDAR } from '../../nucleo/andares.js';
import { nivelDe } from '../../nucleo/cavernas.js';
import { ALTO, Andares, alturaEm, andarDe, chaoDe } from './andares.js';
import { DIA, ehNoite, faseDe } from '../../nucleo/dados/regras.js';
import { estado } from '../estado.js';
import { Atlas } from './arte/atlas.js';
import { DESENHOS } from './arte/registro.js';
import { uni } from './luz.js';
import { distSegura, luzesFortes } from './borda.js';
import { Lote, CAMPOS_SPRITE, CAMPOS_SOMBRA, materialSprite, materialSombra } from './lotes.js';
import { Particulas, F } from './particulas.js';
import { AREA, Efeitos, MIRA } from './efeitos.js';
import { Camera, LONGE_MAX } from './camera.js';
import { Pos } from './pos.js';
import { Pintor } from './pintor.js';
import { materialChao, ruido } from './chao.js';
import { Mundo, PERTO } from './mundo.js';
import { Folego } from './folego.js';
import { Gente, skinDe } from './gente.js';
import { Bichos } from './bichos.js';
import { fichaBicho } from './arte/bichos/registro.js';
import { Viajantes } from './viajantes.js';
import { Pontinhos } from './pontinhos.js';
import { Ambiente } from './ambiente.js';
import { Clima } from './clima.js';
import { Queda } from './queda.js';
import { REACOES } from './eventos.js';
import { luzesDePecas, outrasLuzes, ligarLuzes, ligarFortes } from './luzes.js';
import { desenharParados, desenharTiros, desenharBolinhas, desenharObra, marcarAlvo, marcarAreas } from './parados.js';
import { LIGA } from './cercas.js';
import { FOLHAS, Qualidade, NIVEIS } from './qualidade.js';
import { avisarProgresso } from './aviso.js';
import { limita } from './matriz.js';

T.ColorManagement.enabled = false; // as cores da arte já estão prontas para a tela
const ondula = (a) => 1 + 0.035 * Math.sin(a * 3 + 1) + 0.03 * Math.sin(a * 5);
const mistura = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const VIRADA = 2.1; // segundos para o círculo tomar a tela

export class Cena {
  constructor(tela) {
    const r = (this.r = new T.WebGLRenderer({ canvas: tela, antialias: false, powerPreference: 'high-performance' }));
    r.outputColorSpace = T.LinearSRGBColorSpace;
    r.info.autoReset = false;
    r.autoClear = false;
    this.tela = tela;
    this.qualidade = new Qualidade((n) => this.#aplicar(n));
    this.atlas = new Atlas(this.#folha());
    this.atlas.ligar(r);
    uni.uRuido.value = ruido();

    this.cena = new T.Scene();
    this.cenaSombra = new T.Scene();
    const [dia, noite] = this.atlas.paginas.map((p) => p.textura);
    this.interior = new Interior();
    this.andares = new Andares();
    this.lote = new Lote(16000, materialSprite(dia, noite), CAMPOS_SPRITE, true);
    this.lote.mesh.renderOrder = 2;
    this.lote.mesh.layers.enable(1);
    this.sombras = new Lote(18000, materialSombra(dia, noite), CAMPOS_SOMBRA, false);
    this.part = new Particulas();
    this.part.andares = this.andares;
    this.cena.add(this.lote.mesh, this.part.lote.mesh);
    this.cenaSombra.add(this.sombras.mesh);
    this.fx = new Efeitos(this.cena);
    this.chao = materialChao();
    this.mundo = new Mundo(this.cena, this.chao);
    const meio = () => new T.WebGLRenderTarget(4, 4, { depthBuffer: false });
    this.rtSombra = meio();
    this.rtReflexo = meio();
    this.chao.uniforms.uSombra.value = this.rtSombra.texture;
    this.chao.uniforms.uReflexo.value = this.rtReflexo.texture;
    this.pos = new Pos(r);

    this.camera = new Camera();
    this.origem = { x: 0, z: 0 };
    this.corpos = new Map(); // gente mostrada: id -> { x, z }
    this.gente = new Gente(this.corpos);
    this.gente.R = this.camera.R;
    this.folego = new Folego();
    this.bichos = new Bichos();
    this.prontos = new Set();
    this.viajantes = new Viajantes(this.camera);
    this.pontinhos = new Pontinhos();
    this.tiros = new Map();
    this.bolinhas = new Map();
    this.pintor = new Pintor(this);
    this.ambiente = new Ambiente();
    this.clima = new Clima();
    this.queda = new Queda(this.cena);
    this.mundo.aoMontar = (nomes) => this.atlas.pedir([...nomes].filter((n) => DESENHOS.has(n)), this.noite > 0.5 ? 1 : 0);
    this.temps = [];
    this.adiados = [];
    this.fortes = [];
    this.vira = { x: 0, z: 0, r: 999, novo: 0, antes: 0, t: -1 };
    this.t = 0;
    this.quadros = 0;
    this.noite = 0;
    this.baixo = 0; // em que nível de caverna; 0 é fora delas
    this.pausa = 0;
    this.clarao = 0;
    this.dor = 0;
    this.separa = 0; // as cores se separam na beira da tela: pancada
    this.vel = { x: 0, z: 0 }; // o borrão do dash, na direção do mundo
    this.efeitos = 1; // ajuste: quanto a tela treme e reage (0 a 1)
    this.andar = 0; // o de quem joga
    this.novo = true;

    addEventListener('resize', () => this.#medir());
    tela.addEventListener('webglcontextrestored', () => this.atlas.esvaziar());
    this.#aplicar(NIVEIS[this.qualidade.nivel]);
    this.#aquecer();
  }

  // ---- contrato com o resto da tela
  get angulo() {
    return this.camera.angulo;
  }
  set angulo(a) {
    this.camera.angulo = this.camera.anguloQuer = a;
  }
  girar(delta) {
    this.camera.anguloQuer += delta;
  }
  // k > 1 afasta
  zoom(k) {
    this.camera.zoomQuer = limita(this.camera.zoomQuer / k, LONGE_MAX, 1.7);
    return this.camera.zoomQuer;
  }
  // de 0 (de pé, a vista de sempre) a 1 (deitada, enxerga mais longe)
  inclinar(q) {
    return (this.camera.inclinaQuer = limita(q, 0, 1));
  }
  // quanto a lua clareia a noite: 0 no jogo, que é breu, e 1 na abertura, onde se quer ver a mata
  luar(q) {
    uni.uLuar.value = q;
  }
  altura() {
    return 0; // o chão é plano; o relevo é só pintado
  }
  naTela(x, z, alto = 0) {
    const [nx, ny] = this.camera.naTela(x, chaoDe(z), alto + alturaEm(this.terreno, x, z));
    return { x: ((nx + 1) * innerWidth) / 2, y: ((1 - ny) * innerHeight) / 2 };
  }
  // `sobe`: quantos andares acima
  noChao(px, py, sobe = 0) {
    const n = this.andar + sobe; // aponta-se para o piso do andar em que se está
    const p = this.camera.noChao((px / innerWidth) * 2 - 1, 1 - (py / innerHeight) * 2, n * ALTO);
    return { x: p.x, z: p.z + n * ANDAR };
  }
  // de quantos em quantos segundos o minimapa se refaz neste aparelho
  get minimapaCada() {
    return NIVEIS[this.qualidade.nivel].mapa;
  }
  ajustar(fps) {
    // enquanto os desenhos da abertura são feitos, a conta não diz nada do jogo
    if (this.avisando) this.folga = 1;
    else if (this.folga > 0) this.folga--;
    else this.qualidade.medir(fps);
  }
  // o que a pessoa escolheu nos Ajustes: null deixa o jogo decidir
  escolherQualidade(nivel) {
    this.qualidade.escolher(nivel);
    if (!this.atlas.trocar(this.#folha())) return;
    this.prontos.clear();
    const [dia, noite] = this.atlas.paginas.map((p) => p.textura);
    for (const l of [this.lote, this.sombras]) {
      l.mesh.material.uniforms.uDia.value = dia;
      l.mesh.material.uniforms.uNoite.value = noite;
    }
  }
  trocarMundo(terreno) {
    this.mundo.limpar();
    this.terreno = terreno;
    this.chao.uniforms.uPelado.value = (terreno.versaoGerador ?? 1) < 2 ? 1 : 0;
    this.gente.limpar();
    this.pintor.tampas.limpar();
    this.interior.limpar();
    this.andares.limpar();
    this.bichos.limpar();
    this.viajantes.limpar();
    this.pontinhos.limpar();
    this.tiros.clear();
    this.bolinhas.clear();
    this.part.limpar();
    this.fx.limpar();
    this.temps.length = 0;
    this.adiados.length = 0;
    this.anel = null;
    this.novo = true;
  }
  evento(e) {
    if (this.terreno && !this.novo) REACOES[e.t]?.(this, e);
  }

  // ---- o que os módulos usam
  // 1 onde o mundo está do avesso
  avesso(x, z) {
    const v = this.vira;
    const dx = x - v.x;
    const dz = chaoDe(z) - v.z;
    const escuro = v.t >= 0 && Math.hypot(dx, dz) - v.r * ondula(Math.atan2(dz, dx) + 2) < 0 ? v.novo : v.antes;
    return escuro && distSegura(x, z, this.fortes) >= 0 ? 1 : 0;
  }
  // o pulinho de quem a virada acabou de alcançar
  salto(x, z) {
    const v = this.vira;
    if (v.t < 0) return 1;
    const d = Math.abs(Math.hypot(x - v.x, chaoDe(z) - v.z) - v.r);
    return d < 1.6 ? 1 + 0.2 * Math.sin((1 - d / 1.6) * Math.PI * 0.8) : 1;
  }
  anguloNaTela(vx, vy, vz) {
    const c = this.camera;
    return Math.atan2(vx * c.Up.x + vy * c.Up.y + vz * c.Up.z, vx * c.R.x + vz * c.R.z);
  }
  // a tela responde a uma pancada: tremida, tranco numa direção e cores separadas na beira
  impacto({ treme = 0, dir = null, tranco = 0, separa = 0, clarao = 0, pausa = 0 }) {
    this.camera.tremer(treme * this.efeitos);
    if (dir) this.camera.empurrar(dir[0], dir[1], tranco * this.efeitos);
    this.separa = Math.max(this.separa, separa);
    this.clarao = Math.max(this.clarao, clarao);
    this.pausa = Math.max(this.pausa, pausa);
  }
  luzTemp(l, vida) {
    this.temps.push({ ...l, vida, peso: 20, firme: true });
  }
  depois(s, fn) {
    if (s <= 0) fn();
    else this.adiados.push({ s, fn });
  }
  tremerArvore(x, z) {
    for (const o of this.mundo.itens()) if (o.coisa && o.coisa.x === x && o.coisa.z === z) o.treme = 0.35;
  }

  // ---- abertura, tamanho e qualidade
  #folha() {
    const [ka, lado] = FOLHAS[this.qualidade.folha];
    return { ka, lado: Math.min(lado, this.r.capabilities.maxTextureSize) };
  }
  // os desenhos mais comuns entram no atlas aos poucos, antes de fazer falta
  #aquecer() {
    const primeiros = new RegExp([
      /^(arvore|pinheiro|salgueiro|toco|moita|arbusto|frutinha|pedra|pedregulho|silex|graveto|capim0|cogumelo)/,
      /^(e_(capim|folhinha|flor|trevo|samambaia|pedrinha)|fogo\.|c_fogueira|sombra_|folego_|luz_|remendo\.|b\.coelho)/,
    ].map((r) => r.source).join('|'));
    const nomes = [...DESENHOS.keys()].filter((n) => primeiros.test(n));
    this.atlas.pedir(nomes, 0);
    this.avisando = true;
  }
  // os desenhos de um bicho ficam prontos antes de ele aparecer
  #prepararBichos(a) {
    for (const { b, x, z } of this.bichos.corpos.values())
      if (!b.sumido && Math.hypot(x - a.x, z - a.z) < 32) this.#preparar(b.roupa ?? b.tipo, !!b.virou);
  }
  #preparar(tipo, virou) {
    const k = `${tipo}|${virou}|${this.noite > 0.5}`;
    if (this.prontos.has(k)) return;
    this.prontos.add(k);
    const nomes = fichaBicho(tipo, virou).pecas.flatMap((p) => (p.solta ? [p.nome] : [p.nome, `${p.nome}:c`]));
    this.atlas.pedir(nomes.filter((n) => DESENHOS.has(n)), virou || this.noite > 0.5 ? 1 : 0);
  }
  #medir() {
    const n = NIVEIS[this.qualidade.nivel];
    const w = innerWidth || 1;
    const h = innerHeight || 1;
    this.r.setPixelRatio(Math.min(devicePixelRatio || 1, n.nitidez));
    this.r.setSize(w, h, false);
    const v = this.r.getDrawingBufferSize(uni.uRes.value);
    const meio = [Math.ceil(v.x / 2), Math.ceil(v.y / 2)];
    this.rtSombra.setSize(...meio);
    this.rtReflexo.setSize(...(n.reflexo ? meio : [4, 4]));
    this.pos.medir(v.x, v.y, n);
    this.camera.medir(w, h);
  }
  #aplicar(n) {
    this.part.quanto = n.particulas;
    this.queda.quanto(n.gotas);
    for (const m of [this.chao, this.lote.mesh.material]) {
      if (!m.defines.DIRETO === n.acabamento) continue;
      m.defines = n.acabamento ? {} : { DIRETO: 1 };
      m.needsUpdate = true;
    }
    this.chao.uniforms.uComReflexo.value = n.reflexo ? 1 : 0;
    if (this.mundo.decor !== n.decor) {
      this.mundo.decor = n.decor;
      this.mundo.limpar();
    }
    this.#medir();
  }

  // ---- hora do dia
  #hora(tempo, eu, dt) {
    const h = tempo % DIA.total;
    const noite = DIA.claro + DIA.entardecer;
    const dia = [1, 1, 1];
    const tarde = [1.06, 0.8, 0.66];
    const fim = [0.66, 0.6, 0.78];
    let ceu = dia;
    let n = ehNoite(tempo) ? Math.min(1, (h - noite) / 4) : 0;
    if (h < 14 && tempo > 14) ceu = mistura([1.04, 0.84, 0.8], dia, h / 14);
    else if (h >= DIA.claro && h < noite) {
      const k = (h - DIA.claro) / DIA.entardecer;
      ceu = k < 0.6 ? mistura(dia, tarde, k / 0.6) : mistura(tarde, fim, (k - 0.6) / 0.4);
    }
    if (this.baixo) n = 1; // embaixo da terra é sempre noite
    this.noite = n;

    // a virada é um círculo que cresce a partir de quem joga
    const v = this.vira;
    const escuro = this.baixo || ehNoite(tempo) ? 1 : 0;
    if (this.novo) Object.assign(v, { novo: escuro, antes: escuro, r: 999, t: -1 });
    else if (escuro !== v.novo) {
      Object.assign(v, { x: eu.x, z: chaoDe(eu.z), r: 0.4, antes: v.novo, novo: escuro, t: 0 });
      this.camera.tremer(0.14);
      this.clarao = 0.18;
    }
    if (v.t >= 0) {
      v.t += dt;
      const q = Math.min(1, v.t / VIRADA);
      v.r = 0.4 + 42 * q * q * (1.6 - 0.6 * q);
      if (q >= 1) Object.assign(v, { t: -1, antes: v.novo, r: 999 });
      else
        this.part.varias(3, () => {
          const a = Math.random() * 6.283;
          return {
            forma: F.retalho,
            x: v.x + Math.cos(a) * v.r,
            y: 0.1 + Math.random() * 0.8,
            z: v.z + Math.sin(a) * v.r,
            vy: 0.5 + Math.random() * 1.5,
            g: 3,
            tam: 0.12 + Math.random() * 0.12,
            giro: -8 + Math.random() * 16,
            cor: [1, 0.27, 0.38],
            vida: 0.4 + Math.random() * 0.5,
            semLuz: 1
          };
        });
    }
    // enquanto o círculo do anoitecer cresce, o que ainda é dia fica com a cor do fim da tarde
    uni.uCeu.value.set(...(v.t >= 0 && v.novo ? fim : ceu));
    uni.uVira.value.set(v.x - this.origem.x, v.z - this.origem.z, v.r, v.novo);
    uni.uAntes.value = v.antes;
  }

  // ---- o quadro
  // `grade`: o chão quadriculado de quem está no modo construção; `sobe`: quantos andares acima de quem joga se constrói
  atualizar(vista, dt, obra, grade = !!obra, sobe = 0) {
    if (vista.terreno && vista.terreno !== this.terreno) this.trocarMundo(vista.terreno);
    const eu = vista.eu;
    this.eu = eu.id;
    this.quadros++;
    this.r.info.reset();
    // a pausa curta do impacto segura os gestos, não a câmera
    const lento = this.pausa > 0 ? 0.12 : 1;
    this.pausa = Math.max(0, this.pausa - dt);
    const d = dt * lento;
    this.t += d;
    uni.uT.value = this.t % 1000;
    this.clarao *= Math.exp(-dt * 14);
    this.dor *= Math.exp(-dt * 4);
    this.separa *= Math.exp(-dt * 9);
    this.vel.x *= Math.exp(-dt * 11);
    this.vel.z *= Math.exp(-dt * 11);

    // segue a figura mostrada; no fundo do menu quem se olha não é a figura
    const fig = this.corpos.get(eu.id);
    const quem = fig && Math.hypot(fig.x - eu.x, fig.z - eu.z) < 2 ? fig : eu;
    // mudou de nível de caverna: é outro lugar, a câmera não viaja até lá. De um andar para o outro ela sobe junto
    if (this.baixo !== nivelDe(eu.z)) {
      this.baixo = nivelDe(eu.z);
      this.novo = true;
    }
    this.andar = andarDe(quem.z);
    const pe = { x: quem.x, z: chaoDe(quem.z), sobe: alturaEm(vista.terreno, quem.x, quem.z) };
    this.camera.atualizar(dt, pe, this.novo, this.origem);
    const a = this.camera.alvo;
    if (Math.max(Math.abs(a.x - this.origem.x), Math.abs(a.z - this.origem.z)) > 600) {
      this.origem = { x: Math.round(a.x / 512) * 512, z: Math.round(a.z / 512) * 512 };
      this.camera.atualizar(0, pe, false, this.origem);
    }
    this.#hora(vista.tempo, vista.vira ?? eu, dt);
    const terreno = this.terreno;
    const recem = this.novo;
    const olho = sobe ? { x: quem.x, z: quem.z + sobe * ANDAR } : quem; // o que some é por quem está no andar da obra
    this.andares.passo(terreno, olho, this.camera, recem ? 1 : dt, grade, sobe);
    this.mundo.atualizar(terreno, a.x, a.z, this.origem, this.novo, this.andares.pisos, this.camera.alcancePedido, this.andares.laje);
    this.camera.segurar(this.mundo.montou(terreno, dt) ? 0 : PERTO);
    this.mundo.mostrar(this.camera);

    let n = 0;
    for (const x of this.adiados) {
      if ((x.s -= d) <= 0) x.fn();
      else this.adiados[n++] = x;
    }
    this.adiados.length = n;
    n = 0;
    for (const l of this.temps) {
      if ((l.vida -= d) > 0) {
        if (l.vida < 0.15) l.i *= 0.8;
        this.temps[n++] = l;
      }
    }
    this.temps.length = n;

    this.gente.passo(vista, d, eu.id);
    // o golem é desenhado pelas mesmas peças dos bichos
    this.bichos.passo(vista.golens?.length ? { ...vista, bichos: [...vista.bichos, ...vista.golens] } : vista, d, this.camera, this.t);
    this.viajantes.passo(vista, d);
    this.pontinhos.passo(vista, d, this.camera);
    this.novo = false;

    // luzes: as que valem para a regra e as que só clareiam
    this.fortes = luzesFortes(terreno, vista.tempo, a.x, a.z);
    ligarFortes(this, this.fortes);
    const itens = [...this.mundo.itens()];
    const perto = itens.filter((o) => this.pintor.visivel(o.x, o.z, 7));
    const vivas = ligarLuzes(this, [...luzesDePecas(this, terreno, vista.tempo), ...outrasLuzes(this, vista, perto), ...this.viajantes.luzes(), ...this.pontinhos.luzes()]);
    const q = NIVEIS[this.qualidade.nivel];
    this.pintor.luzesSombra = vivas.filter((l) => l.r >= 3 && l.halo).slice(0, q.sombrasDeLuz);
    uni.uEu.value.set(pe.x - this.origem.x, pe.z - this.origem.z);
    uni.uR.value.copy(this.camera.R);
    uni.uUp.value.copy(this.camera.Up);

    this.acende = this.part.acende = false;
    this.pintor.quadro();
    this.lote.limpar();
    this.sombras.limpar();
    this.part.lote.limpar();
    this.part.origem = this.origem;

    const alvo = vista.alvo !== undefined ? vista.alvo : estado.alvo;
    marcarAlvo(this, alvo);
    marcarAreas(this, obra, terreno.cidade);
    this.obraLiga = obra && LIGA.has(obra.tipo) && obra.cabe ? obra : null; // as cercas em volta já mostram a ligação
    this.interior.passo(terreno, olho, !!obra || !!estado.reforma, d);
    desenharParados(this.pintor, itens, vista.tempo, alvo, d, obra?.move, grade ? this.andar + sobe : 0);
    desenharObra(this, obra);
    this.bichos.desenhar(this.pintor);
    let meu = null;
    for (const j of vista.jogadores) {
      if (!j.on) continue;
      const c = this.corpos.get(j.id);
      if (j.id === eu.id) meu = c;
      if (c && this.pintor.visivel(c.x, c.z)) this.gente.desenhar(this.pintor, j.id, c, false);
    }
    this.folego.desenhar(this.pintor, meu, eu, d);
    this.viajantes.desenhar(this.pintor);
    this.pontinhos.desenhar(this.pintor, this.part, alvo);
    this.gente.rastros(this.pintor);
    desenharTiros(this, vista);
    desenharBolinhas(this, vista);
    this.pintor.foco(meu?.x ?? eu.x, meu?.z ?? eu.z, sobe);

    const copas = perto.filter((o) => o.copa);
    this.ambiente.passo(this, d, vivas.filter((l) => l.fogo), copas, perto.filter((o) => o.esporo));
    this.clima.passo(this, terreno, vista.tempo, { x: eu.x, z: chaoDe(eu.z) }, dt, recem);
    this.queda.passo(a, this.origem, terreno, this.interior.celas, this.pintor.piso(this.andar));
    this.part.passo(d);
    for (const l of vivas) {
      if (!l.halo) continue;
      const av = this.avesso(l.x, l.z);
      const tam = l.r * (l.r > 6 ? 0.42 : 0.55);
      // o fogo já tem o brilho da própria chama: o halo só tinge o ar em volta, sem lavar o desenho
      const f = (l.fogo ? 0.5 : 1) * (av || this.noite > 0 ? 0.13 : 0.08) * Math.min(1.2, l.i) * (1 + 0.08 * Math.sin(this.t * 13 + l.x));
      this.part.desenhar(F.halo, l.x, l.h, l.z, tam, tam, 0, l.fogo ? [1, 0.26, 0.16] : l.cor, f, 1);
      if (!l.fogo) this.part.desenhar(F.halo, l.x, l.h, l.z, tam * 0.36, tam * 0.36, 0, [1, 0.72, 0.4], f * 0.7, 1);
    }
    this.part.enfileirar();
    this.fx.passo(d, this.origem);

    this.lote.enviar();
    this.sombras.enviar();
    this.part.lote.enviar();
    this.chao.uniforms.uGrade.value = grade ? 1 : 0;
    this.chao.uniforms.uDireita.value.set(this.camera.R.x, this.camera.R.z);
    this.chao.uniforms.uFoco.value.set(eu.x - this.origem.x, chaoDe(eu.z) - this.origem.z);
    this.#desenhar(q);

    // o que ainda falta no atlas, um pouco por quadro
    // depois da abertura, só uma pontinha de cada quadro. Os do avesso entram na fila ao entardecer, antes de o mundo virar
    const fase = faseDe(vista.tempo);
    if (!this.avisando && this.fase !== fase) {
      this.fase = fase;
      if (fase === 'entardecer') {
        this.atlas.pedir([...this.atlas.paginas[0].mapa.keys()], 1);
        for (const { b, x, z } of this.bichos.corpos.values()) if (Math.hypot(x - a.x, z - a.z) < 32) this.#preparar(b.tipo, true);
      }
    }
    if (!this.avisando && this.quadros % 20 === 0) this.#prepararBichos(a);
    const p = this.atlas.aquecer(this.quadros < 4 ? 0 : this.avisando ? Math.min(30, Math.max(7, dt * 300)) : 3);
    if (this.avisando) {
      avisarProgresso(p);
      if (p >= 1) {
        this.avisando = false;
        const doAvesso = /^(arvore|pinheiro|salgueiro|toco|broto|cova|moita|e_|capim|b\.coelho)/;
        this.atlas.pedir([...DESENHOS.keys()].filter((n) => this.atlas.paginas[0].mapa.has(n) && doAvesso.test(n)), 1);
      }
    }
  }

  #desenhar(q) {
    const r = this.r;
    const cam = this.camera.cam;
    // de dia, sem nada aceso à vista, o brilho sairia vazio: nem se desenha
    const brilho = q.brilho && (this.acende || this.part.acende || this.noite > 0 || this.vira.t >= 0 || this.fx.vivos.some((e) => e.mesh.material.uniforms.uModo.value !== MIRA && e.mesh.material.uniforms.uModo.value !== AREA));
    r.setClearColor(0x000000, 0);
    r.setRenderTarget(this.rtSombra);
    r.clear();
    r.render(this.cenaSombra, cam);
    const agua = q.reflexo && [...this.mundo.chunks.values()].some((c) => c.malha.userData.agua);
    if (agua) {
      const flip = this.lote.mesh.material.uniforms.uFlip;
      r.setRenderTarget(this.rtReflexo);
      r.clear();
      flip.value = -1;
      cam.layers.set(1);
      r.render(this.cena, cam);
      cam.layers.enableAll();
      flip.value = 1;
    }
    const u = this.pos.final.uniforms;
    const k = this.efeitos;
    const a = this.camera.alvo;
    u.uClarao.value = this.clarao * k;
    u.uDor.value = this.dor * (0.25 + 0.75 * k);
    u.uSepara.value = this.separa * k * 0.007;
    u.uNoiteTela.value = this.avesso(a.x + 7, a.z + 3);
    const acesos = () => {
      uni.uSoGlow.value = 1;
      r.setRenderTarget(this.pos.glow);
      r.clear();
      r.render(this.cena, cam);
      uni.uSoGlow.value = 0;
      this.pos.brilhar();
    };
    // direto na tela. O que é aceso vai antes: trocar de alvo no meio da tela custa caro no celular
    if (!q.acabamento) {
      if (brilho) acesos();
      r.setRenderTarget(null);
      r.setClearColor(0x17121a, 1);
      r.clear();
      r.render(this.cena, cam);
      this.pos.tempo(this.camera, this.origem);
      this.pos.cobrir(brilho);
      return;
    }
    r.setRenderTarget(this.pos.principal);
    r.clear();
    r.render(this.cena, cam);
    if (brilho) acesos();
    const { R, Up, meiaL, meiaA } = this.camera;
    const { x, z } = this.vel;
    u.uVel.value.set(((x * R.x + z * R.z) / meiaL) * k, ((x * Up.x + z * Up.z) / meiaA) * k);
    r.setRenderTarget(null);
    this.pos.compor(this.camera, this.origem, brilho);
  }
}
export { skinDe };
