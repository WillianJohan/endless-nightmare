// A simulação inteira. Só o dono do mundo roda isto; não sabe nada de tela nem de rede.
import { doForno } from './forno.js';
import { ARMADURA, CHUNK, VIVOS, DESCARTE, GENTE, GERADOR, LIBERA_OBRA, LUGARES, LUZ_MARGEM, RENASCER, diaDe, ehNoite } from './dados/regras.js';
import { abrirEspaco } from './bichos.js';
import { ITENS, PECAS } from './dados/itens.js';
import { ateOChao, cairDe, cairDoAndar, gentePresaPor, noAlto, noTerreo, pisaEm } from './andares.js';
import { Terreno, chaveDe } from './terreno.js';
import { emPilhas, novo, porNaBolsa } from './bolsa.js';
import { skinValida } from './dados/skins.js';
import { executar } from './comandos.js';
import { causaDeGolpe, esquivar } from './esquiva.js';
import { raioNaMao, seguraDe } from './maos.js';
import { aparar } from './segundos.js';
import { parar, prontoParaLutar } from './combate.js';
import { descansar } from './estamina.js';
import { perderFioDasTrouxas, prontoParaEvoluir } from './nivel.js';
import { forcaDe, modoValido, vale } from './dificuldade.js';
import { naCaverna } from './cavernas.js';
import { SISTEMAS } from './sistemas/indice.js';
import { ferirViajante } from './viajantes.js';
import { ferirGolem } from './golem.js';
import { diaNovo } from './fama.js';
import { culpados, marcarAutor } from './derrotas.js';

export class Mundo {
  constructor(dados = {}) {
    const {
      nome = 'Mundo',
      semente = 'avesso',
      tempo = 0,
      prox = 1,
      jogadores = {},
      registros = [],
      id = null,
      formato,
      teste = false,
      dificuldade,
    } = dados;
    // salvo sem versão é do gerador 1; mundo novo usa o atual
    const { gerador = formato ? 1 : GERADOR } = dados;
    this.id = id;
    this.teste = !!teste; // mundo do modo de teste: nunca é salvo
    this.nome = nome;
    this.dificuldade = modoValido(dificuldade); // quem criou pode trocar no meio do jogo
    this.semente = String(semente);
    this.tempo = tempo;
    this.prox = prox;
    this.terreno = new Terreno(this.semente, gerador);
    for (const [chave, r] of registros) this.terreno.receber(chave, r);
    this.jogadores = jogadores;
    for (const j of Object.values(jogadores)) {
      j.on = false;
      j.sumiu = 0;
      j.oficinas ??= this.#oficinasDePe();
    }
    this.faltam = []; // chunks da beirada que ainda vão entrar: [x, z]
    this.bichos = new Map();
    this.tiros = [];
    this.pocas = [];
    this.brilhos = []; // luz fraca que o cristal deixa no chão
    this.eventos = [];
    this.passos = 0;
    this.sorte = Math.random;
    for (const s of SISTEMAS) s.iniciar?.(this, dados);
  }

  // mundo de antes de `oficinas`: a peça não diz quem a fez, então as que estão de pé valem para todos os que já moravam nele
  #oficinasDePe() {
    const ha = new Set([...this.terreno.registros.values()].flatMap((r) => Object.values(r.pecas ?? {}).map((p) => !p.vila && p.tipo)));
    return LIBERA_OBRA.filter((o) => ha.has(o));
  }

  // ---- pessoas
  entrar({ nome, cor = 0, chave = null, dono = false, skin }) {
    nome =
      String(nome ?? '')
        .replace(/[\u0000-\u001f<>]/g, '')
        .trim()
        .slice(0, 14) || 'Alguém';
    cor = Number.isInteger(cor) && cor >= 0 && cor <= 5 ? cor : 0;
    let j = Object.values(this.jogadores).find((o) => (dono ? o.dono : chave && o.chave === chave));
    if (!j) {
      const id = `p${this.prox++}`;
      j = {
        id,
        nome,
        cor,
        chave,
        dono,
        x: 0,
        z: 0,
        a: 0,
        vida: GENTE.vida,
        fome: GENTE.fome,
        bolsa: Array(GENTE.espacos).fill(null),
        mao: null,
        esquerda: null,
        machado: null,
        picareta: null,
        corpo: null,
        cabeca: null,
        pes: null,
        capa: null,
        mochila: null,
        cama: null,
        trouxas: [],
        oficinas: [],
        morto: 0,
      };
      const vagas = [
        [0, 0],
        [1.2, 0],
        [-1.2, 0],
        [0, 1.2],
        [0, -1.2],
        [1.2, 1.2],
      ];
      [j.x, j.z] = vagas[Object.keys(this.jogadores).length % vagas.length];
      this.jogadores[id] = j;
    }
    Object.assign(j, { nome, cor, on: true, sumiu: 0, recarga: 0, folga: 2, escuro: 0, dorme: null, v: (j.v ?? 0) + 1 });
    if (chave) j.chave = chave;
    prontoParaLutar(j);
    prontoParaEvoluir(j);
    j.fama ??= 0;
    j.famaDia ??= diaNovo(diaDe(this.tempo));
    // quem não disse (página antiga) fica com o boneco que o personagem já tinha
    j.skin = skinValida(skin ?? j.skin);
    this.chunksVivos();
    return j;
  }
  sair(id) {
    const j = this.jogadores[id];
    if (j) {
      j.on = false;
      j.dorme = null;
    }
  }
  get presentes() {
    return Object.values(this.jogadores).filter((j) => j.on);
  }
  get vivos() {
    return Object.values(this.jogadores).filter((j) => j.on && !j.morto);
  }

  evento(t, x, z, mais) {
    this.eventos.push({ t, x: Math.round(x * 100) / 100, z: Math.round(z * 100) / 100, ...mais });
  }
  comando(id, c) {
    const j = this.jogadores[id];
    if (!j?.on || !c || typeof c !== 'object') return false;
    return executar(this, j, c);
  }

  // ---- coisas no chão
  // mais do que uma pilha comum (da bolsa de quem é forte) cai em várias; devolve a última
  largar(coisa, x, z, espalha = 0.5) {
    if (coisa.i !== 'trouxa' && coisa.n > ITENS[coisa.i].pilha) return emPilhas(coisa).map((e) => this.largar(e, x, z, espalha || 0.3)).at(-1);
    for (let k = 0; k < 6 && espalha; k++) {
      const nx = x + (this.sorte() - 0.5) * 2 * espalha;
      const nz = z + (this.sorte() - 0.5) * 2 * espalha;
      if (!this.terreno.solido(nx, nz, 0.15, this.tempo)) {
        x = nx;
        z = nz;
        break;
      }
    }
    z = ateOChao(this.terreno, x, z); // solto no ar, cai
    const chave = chaveDe(x, z);
    const s = { ...coisa, id: `${chave}|s${this.prox++}`, x: Math.round(x * 100) / 100, z: Math.round(z * 100) / 100 };
    this.terreno.registro(chave).soltos[s.id] = s;
    this.terreno.mudou(chave);
    return s;
  }
  solto(id) {
    return this.terreno.registros.get(String(id).split('|')[0])?.soltos[id] ?? null;
  }
  tirarSolto(s) {
    const chave = s.id.split('|')[0];
    delete this.terreno.registro(chave).soltos[s.id];
    this.terreno.mudou(chave);
  }
  // `quebrou`: foi de tanto apanhar, e não porque alguém desmontou
  derrubar(p, quebrou = false) {
    if (p.vila) return;
    if (quebrou) for (const s of SISTEMAS) s.aoQuebrarPeca?.(this, p);
    // a construção some e o que ela guardava cai no chão
    const z = p.z + 0.5;
    const presos = PECAS[p.tipo].sobe ? gentePresaPor(this, p) : [];
    for (const e of p.itens ?? []) if (e) this.largar(e, p.x + 0.5, z, 1.2);
    for (const [i, n] of [...Object.entries(p.pegou ?? {}), ...doForno(p), ...Object.entries(p.comida ?? {})]) if (n) this.largar(novo(i, n), p.x + 0.5, z, 0.6);
    for (const e of (p.pontinhos ?? []).flatMap((po) => po.carga)) this.largar(e, p.x + 0.5, z, 1.2);
    this.terreno.tirarPeca(p);
    cairDe(this, pisaEm(p));
    cairDoAndar(this, presos.filter((j) => noAlto(j.z)));
    for (const j of Object.values(this.jogadores)) if (j.dorme === p.id) j.dorme = null;
  }

  // ---- dano e morte
  // `quem` é o ser que feriu, se houver: fica anotado para o caso de derrubar (./derrotas.js)
  ferir(j, dano, causa, direto = false, quem = null) {
    if (j.golem || j.viajante) marcarAutor(this, j, quem);
    if (j.golem) return ferirGolem(this, j, dano);
    if (j.viajante) return ferirViajante(this, j, dano, null);
    if (j.morto || !j.on || j.protegido > 0) return;
    // no instante invencível do rolamento nada encosta; a fome continua
    if (j.invencivel > 0) return void esquivar(this, j, causa);
    if (aparar(this, j, causa, quem)) return; // a guarda do Contra-ataque
    if (causa === 'bicho' && (ehNoite(this.tempo) || naCaverna(j.z))) dano *= vale(this).dano * forcaDe(this, quem);
    if (!direto) {
      dano = this.#aparaNoEscudo(j, dano, causa, quem);
      // cada peça corta a parte dela do que as outras deixaram passar, e se gasta nisso
      for (const lugar of ARMADURA) {
        const e = j[lugar];
        if (!e) continue;
        const d = ITENS[e.i];
        const corta = (causa === 'bicho' && d.noite && (ehNoite(this.tempo) || naCaverna(j.z)) && d.noite) || d[lugar];
        e.u -= dano * corta;
        dano *= 1 - corta;
        if (e.u <= 0) {
          j[lugar] = null;
          this.evento('quebrou', j.x, j.z, { j: j.id });
        }
        j.v++;
      }
    }
    marcarAutor(this, j, quem);
    j.vida -= dano;
    if (causa !== 'fome') {
      j.calma = vale(this).calma;
      j.dorme = null;
      // apanhar solta a carga e estraga o remendo
      j.carregaEm = null;
      j.carga = 0;
      j.cura = null;
      j.rajada = null;
      this.evento('ferido', j.x, j.z, { j: j.id, causa, n: Math.round(dano) });
    }
    if (j.vida <= 0) this.matar(j, causa);
  }
  // o escudo fica na frente da armadura: segura a parte dele, se gasta nisso e devolve o que passou
  #aparaNoEscudo(j, dano, causa, quem) {
    const segura = causaDeGolpe(causa) ? dano * seguraDe(j, quem) : 0;
    if (!segura) return dano;
    j.esquerda.u -= segura;
    this.evento('escudou', j.x, j.z, { j: j.id, a: Math.round(Math.atan2(quem.z - j.z, quem.x - j.x) * 100) / 100 });
    if (j.esquerda.u <= 0) {
      j.esquerda = null;
      this.evento('quebrou', j.x, j.z, { j: j.id });
    }
    j.v++;
    return dano - segura;
  }
  // alguém caiu: avisa quem quiser saber, com o culpado
  derrotou(quem, causa, morreu = true) {
    const [por = null, ...ajudaram] = culpados(this, quem);
    const caso = { quem, por, ajudaram, causa, morreu };
    for (const s of SISTEMAS) s.aoDerrotar?.(this, caso);
  }
  // uma peça mudou de lugar, e talvez de id
  moveuPeca(de, para) {
    for (const s of SISTEMAS) s.aoMoverPeca?.(this, de, para);
  }
  matar(j, causa) {
    this.derrotou(j, causa);
    j.vida = 0;
    j.morto = GENTE.renasce;
    j.dorme = null;
    parar(j);
    j.forca = j.sequencia = j.eco = j.ecoa = j.bencao = null;
    j.rola = j.invencivel = j.extra = j.embalo = j.revide = 0;
    // o que estava em uso vem primeiro: ao abrir a trouxa, é o que volta para os lugares
    const itens = [...LUGARES.map((l) => j[l]), ...j.bolsa].filter(Boolean).flatMap(emPilhas);
    const { fio } = j;
    const sumiu = perderFioDasTrouxas(this, j);
    if (itens.length || fio) {
      const s = this.largar({ i: 'trouxa', itens, de: j.nome, ...(fio && { fio }) }, j.x, j.z, 0);
      j.trouxas.push({ id: s.id, x: s.x, z: s.z });
    }
    j.bolsa = Array(GENTE.espacos).fill(null);
    for (const l of LUGARES) j[l] = null;
    j.fio = 0;
    j.v++;
    // o nível fica. `fio` caiu na trouxa nova, e `sumiu` é o que ainda estava nas de antes
    this.evento('morreu', j.x, j.z, { j: j.id, causa, ...(fio && { fio }), ...(sumiu && { sumiu }) });
  }
  // chegou de repente num lugar ocupado: vai para o ponto livre mais perto
  desencaixar(j) {
    if (!this.terreno.solido(j.x, j.z, GENTE.raio, this.tempo)) return;
    for (let d = 1; d < 12; d++) {
      for (let k = 0; k < 16; k++) {
        const x = j.x + Math.cos((k * Math.PI) / 8) * d;
        const z = j.z + Math.sin((k * Math.PI) / 8) * d;
        if (this.terreno.solido(x, z, GENTE.raio, this.tempo)) continue;
        j.x = x;
        j.z = z;
        return;
      }
    }
  }
  renascer(j) {
    const cama = j.cama && this.terreno.peca(j.cama.id);
    if (cama) {
      j.x = j.cama.x;
      j.z = j.cama.z;
    } else {
      j.cama = null;
      j.x = 0;
      j.z = 0;
    }
    this.chunksVivos();
    this.desencaixar(j);
    Object.assign(j, { morto: 0, vida: GENTE.vidaAoVoltar, fome: GENTE.fomeAoVoltar, escuro: 0, salto: (j.salto ?? 0) + 1, folga: 2 });
    if (ehNoite(this.tempo)) j.esquerda = novo('tocha');
    j.protegido = RENASCER.protegido;
    j.paz = RENASCER.paz;
    j.busca = j.trouxas.length > 0; // ainda vai buscar o que caiu: ver sistemas/gente.js
    j.calma = 0;
    descansar(j);
    this.#limparVolta(j);
    j.v++;
    this.evento('renasceu', j.x, j.z, { j: j.id });
  }

  // não se renasce no meio do perigo: quem ataca sai de perto (ver ./bichos.js), e o ácido no chão seca
  #limparVolta(j) {
    const perto = (o) => Math.hypot(o.x - j.x, o.z - j.z) < RENASCER.livre;
    abrirEspaco(this, j);
    this.tiros = this.tiros.filter((t) => t.tipo !== 'cuspe' || !perto(t));
    this.pocas = this.pocas.filter((p) => !perto(p));
  }

  // luz forte, ou dormindo numa construção protegida: bicho do avesso só alcança se tomar coragem (e nunca quem dorme)
  abrigado(j) {
    return !!j.dorme || !!this.terreno.luzForte(j.x, j.z, this.tempo, LUZ_MARGEM);
  }
  // está em alguma luz, forte ou de tocha, na mão ou colocada?
  naLuz(j) {
    return this.abrigado(j) || this.luzDeMao(j) || !!this.terreno.luzFraca(j.x, j.z, this.tempo);
  }
  // `quente`: só a que chamusca (a dos vaga-lumes é fria)
  luzDeMao(j, quente = false) {
    if (this.brilhos.some((o) => Math.hypot(o.x - j.x, o.z - j.z) <= o.r)) return true;
    if (this.pocas.some((o) => o.tipo === 'fogo' && Math.hypot(o.x - j.x, o.z - j.z) <= o.r + 2)) return true;
    return this.vivos.some((o) => {
      const raio = raioNaMao(o, quente);
      return raio > 0 && Math.hypot(o.x - j.x, o.z - j.z) <= raio;
    });
  }

  // ---- memória
  // `aosPoucos`: o que ainda está longe de todos entra um por passo (`chunkQueFalta`), sem prender o jogo ao cruzar uma divisa
  chunksVivos(aosPoucos = false) {
    this.faltam = [];
    // quem está num andar de cima mantém vivo também o térreo
    const gente = this.presentes.flatMap((j) => [...new Set([j.z, noTerreo(j.z)])].map((z) => [Math.floor(j.x / CHUNK), Math.floor(z / CHUNK)]));
    for (const [px, pz] of gente) {
      for (let z = pz - VIVOS; z <= pz + VIVOS; z++) {
        for (let x = px - VIVOS; x <= px + VIVOS; x++) {
          if (this.terreno.chunks.has(`${x},${z}`)) continue;
          if (aosPoucos && Math.max(Math.abs(x - px), Math.abs(z - pz)) === VIVOS) this.faltam.push([x, z]);
          else this.#carregar(x, z);
        }
      }
    }
    for (const c of [...this.terreno.chunks.values()]) {
      if (gente.some(([x, z]) => Math.max(Math.abs(c.cx - x), Math.abs(c.cz - z)) <= DESCARTE)) continue;
      for (const s of SISTEMAS) s.aoSoltarChunk?.(this, c);
      this.terreno.soltar(c.chave);
    }
  }

  #carregar(x, z) {
    const c = this.terreno.carregar(x, z);
    this.terreno.crescer(c.chave, this.tempo);
    for (const s of SISTEMAS) s.aoCarregarChunk?.(this, c);
  }
  chunkQueFalta() {
    const q = this.faltam.shift();
    if (q && !this.terreno.chunks.has(`${q[0]},${q[1]}`)) this.#carregar(...q);
  }

  // ---- um passo de 1/20 s
  passo() {
    const dormindo = this.vivos.length > 0 && this.vivos.every((j) => j.dorme);
    const vezes = dormindo ? GENTE.sonoAcelera : 1;
    for (let k = 0; k < vezes; k++) this.#umPasso();
  }
  #umPasso() {
    for (const s of SISTEMAS) s.passo?.(this);
  }
  trocarItem(j, de, para) {
    const k = j.bolsa.findIndex((o) => o?.i === de);
    if (--j.bolsa[k].n <= 0) j.bolsa[k] = null;
    this.dar(j, novo(para));
  }
  dar(j, coisa, calado = false) {
    // o que não cabe cai no pé, com aviso (`calado`: quem chama já avisa)
    const sobra = porNaBolsa(j, coisa);
    if (sobra) {
      this.largar(sobra, j.x, j.z, 0);
      if (!calado) this.evento('cheia', j.x, j.z, { j: j.id, i: coisa.i });
    }
    j.v++;
    return sobra;
  }

  // ---- salvar
  guardarTudo() {
    for (const s of SISTEMAS) s.guardar?.(this);
  }
  cabecalho() {
    const jogadores = {};
    for (const [id, j] of Object.entries(this.jogadores)) {
      jogadores[id] = { ...j, on: false, dorme: null };
    }
    const dosSistemas = Object.assign({}, ...SISTEMAS.map((s) => s.cabecalho?.(this)));
    return {
      ...dosSistemas,
      formato: 1,
      gerador: this.terreno.versaoGerador,
      id: this.id,
      nome: this.nome,
      dificuldade: this.dificuldade,
      semente: this.semente,
      tempo: this.tempo,
      prox: this.prox,
      dia: diaDe(this.tempo),
      jogadores,
    };
  }
}
