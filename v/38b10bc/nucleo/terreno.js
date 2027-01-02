// O terreno vivo: o que a semente gera, mais as diferenças que as pessoas fizeram. Serve igual para quem simula e para o visitante.
import { ARRANCADO, CHUNK, GERADOR, VOLTA, ehNoite, noiteEntre } from './dados/regras.js';
import { COISAS } from './dados/biomas.js';
import { PECAS } from './dados/itens.js';
import { semLugarNaCidade } from './cidade/area.js';
import { CIDADE_SUA } from './dados/cidade.js';
import { GOLEM_DE_BASE } from './dados/golem.js';
import { maisPedras } from './pedras.js';
import { NIVEIS, comCavernas, naCaverna, nivelDe } from './cavernas.js';
import { ANDAR, altoDemais, camadaDe, noAlto, noTerreo, passaNaEscada, rumoDaEscada, temChao, vaoEm } from './andares.js';
import { moradasDoComeco, sitiosDe } from './fauna.js';
import { Rocha, blocosDe } from './rocha.js';
import { Mudancas } from './mudancas.js';
import { voltaDe } from './volta.js';
import { fioDemais, quadradosNoCircuito } from './circuito.js';
import { MEIA, aCobrir, beirasDe, celasDo, chaveBeira, ladosDa } from './casa.js';
import { criarGerador, sementeDe } from './gerador.js';
import { BORDA, Vilas, ehDaVila } from './vilas/vivas.js';
import { VERSAO_VILAS } from './dados/vilas/indice.js';
import { MAQUINAS_POR_REGIAO } from './dados/pontinhos.js';

export const chaveDe = (x, z) => `${Math.floor(x / CHUNK)},${Math.floor(z / CHUNK)}`;
const indiceDe = (x, z) => (Math.floor(z) - Math.floor(z / CHUNK) * CHUNK) * CHUNK + (Math.floor(x) - Math.floor(x / CHUNK) * CHUNK);
const DESVIOS = [0.35, 0.7, 1.05, 1.4, 1.6]; // ângulos tentados para dar a volta
// o que trabalha sozinho e conta no limite por região
const ehMaquina = (tipo) => !!(PECAS[tipo].minera || PECAS[tipo].derrete || PECAS[tipo].costura || PECAS[tipo].torre);
const ROCHA_FINA = 0.55;
const AGUA_LIVRE = -0.006; // o bicho da água não encosta a barriga na margem
const registroNovo = (g) => ({ g, tirados: {}, pecas: {}, soltos: {}, bichos: {}, fauna: 0, daVila: {}, rebanho: {} });

export class Terreno {
  #gerador;

  // `semente` é o texto que o mundo guarda; `versao` é a do gerador dele
  constructor(semente, versao = GERADOR) {
    this.#gerador = comCavernas(criarGerador(sementeDe(semente), versao));
    this.rocha = new Rocha(this.#gerador); // o que se cavou nas cavernas
    this.versaoGerador = versao;
    this.semente = semente;
    this.chunks = new Map(); // só o que está perto: { cx, cz, coisas }
    this.registros = new Map(); // o que mudou, de todo lugar visitado
    this.versoes = new Map(); // sobe a cada mudança visível; a tela olha para isto
    this.mudancas = new Mudancas(); // o que mudou, para a rede
    this.celas = new Map(); // bloco ocupado -> peça
    this.pisos = new Map(); // bloco com chão construído -> peça; por cima dele cabe outra
    this.fios = new Map(); // bloco com fio -> peça; passa por baixo de tudo (circuito.js)
    this.fiacao = null; // só em quem simula: os quadrados do circuito que mudaram
    this.sensores = new Map(); // o que aciona sozinho (placa, sensor de sol, olho), pelo id
    this.logicos = new Map(); // o nó e a ampulheta, pelo id
    this.maquinas = new Map(); // minerador, fornalha, costuradeira, torre e cestinho, pelo id
    this.beiras = new Map(); // linha entre dois blocos (casa.js) -> parede, porta ou janela
    this.tetos = new Map(); // bloco coberto -> telhado
    this.luzes = new Map(); // peças que dão luz forte
    this.fracas = new Map(); // as que só clareiam (`luz.fraca`): fora de `luzes`, nenhuma regra de proteção as vê
    this.descidas = []; // as pontas das descidas abertas (descida.js), [x, z, xDaOutra, zDaOutra]; a visita recebe a lista pronta
    this.obras = 0; // sobe a cada construção posta, tirada ou mudada
    this.vigias = new Set(); // quem quer saber de obra: fn(x, z, w, h), a cada peça posta, tirada ou porta mexida
    this.sujos = new Set(); // chunks a gravar
    this.vilas = new Vilas(this, this.#gerador, (p) => this.#indexar(p), (p) => this.#desindexar(p), () => moradasDoComeco(this));
  }

  // raio que a coisa bloqueia neste mundo (0 se não bloqueia)
  raioDe(tipo) {
    const c = COISAS[tipo];
    return (this.versaoGerador > 1 && c.fino) || c.solido || 0;
  }

  // o mesmo, para uma coisa no lugar dela: a rocha encostada no que se cavou é mais fina
  raioEm(o) {
    return COISAS[o.tipo].rocha && this.rocha.finas.has(`${o.x},${o.z}`) ? ROCHA_FINA : this.raioDe(o.tipo);
  }

  // ---- o que a semente gera (ninguém fora daqui fala com o gerador)
  margem(x, z, pesos) {
    return noAlto(z) ? 1 : this.#gerador.margem(x, z, pesos); // menor que zero é água
  }
  altura(x, z) {
    return noAlto(z) ? 0 : this.#gerador.altura(x, z);
  }
  pesos(x, z) {
    return this.#gerador.pesos(x, noTerreo(z)); // de cada bioma, para o desenho misturar as bordas
  }
  bioma(x, z) {
    if (this.rocha.aberto(x, z)) return 'caverna';
    return this.#gerador.bioma(x, noTerreo(z)); // no andar de cima faz o tempo de fora
  }
  // de que bioma são os bichos daqui: do gerador 3 em diante, a divisa mistura os dois lados
  nicho(x, z) {
    return this.#gerador.nicho(x, noTerreo(z));
  }
  sorte(x, z, sal) {
    return this.#gerador.sorte(x, z, sal); // número fixo por bloco, para enfeite e variação
  }
  moradores(cx, cz) {
    if (noAlto(cz * CHUNK)) return [];
    // dentro da cerca não mora bicho
    const vilas = this.vilas.noChunk(cx, cz, 3);
    return this.#gerador.moradores(cx, cz).filter((b) => !vilas.some((v) => Math.hypot(b.x - v.x, b.z - v.z) < v.raio + 3));
  }
  mistura(x, z) {
    if (noAlto(z)) return { alto: 1 };
    const p = this.#gerador.mistura(x, z); // peso de cada bioma pelo nome
    const k = naCaverna(z) ? this.rocha.chao(x, z) : 0;
    return k > (p.caverna ?? 0) ? { caverna: k, vazio: 1 - k } : p;
  }
  trilha(x, z) {
    return noAlto(z) ? 0 : this.#gerador.trilha(x, z); // 0 a 1
  }
  // a estrada vista de dentro, só para o desenho: { lado, anda, so, ponte } ou null
  via(x, z) {
    return noAlto(z) ? null : this.#gerador.via(x, z);
  }
  lugaresPerto(x, z, r) {
    if (noAlto(z)) return [];
    const vilas = this.vilas.perto(x, z, r).map((v) => ({ id: v.id, tipo: v.ficha.tipo, x: v.x, z: v.z, raio: v.raio, nome: v.nome, frase: v.frase }));
    // o lugar que a vila cobriu deixa de existir
    const sobra = this.#gerador.lugaresPerto(x, z, r).filter((l) => !this.vilas.perto(l.x, l.z, BORDA).length);
    return [...sobra, ...vilas];
  }
  // a vila em que o ponto está (vilas/vivas.js, `dados`), ou null
  vilaEm(x, z) {
    return this.vilas.em(x, z);
  }
  // as vilas a até `r` blocos da cerca
  vilasPerto(x, z, r) {
    return this.vilas.perto(x, z, r).map((v) => this.vilas.dados(v));
  }
  enfeites(cx, cz) {
    if (noAlto(cz * CHUNK)) return [];
    let saida = this.#gerador.enfeites(cx, cz); // [{ tipo, x, z, v }], só desenho
    for (const v of this.vilas.noChunk(cx, cz)) {
      const daqui = this.vilas.dados(v).enfeites.filter((e) => Math.floor(e.x / CHUNK) === cx && Math.floor(e.z / CHUNK) === cz);
      saida = saida
        .filter((e) => Math.hypot(e.x - v.x, e.z - v.z) > v.raio + BORDA)
        .concat(daqui.map((e) => ({ tipo: e.tipo, x: e.x + 0.5, z: e.z + 0.5, v: Math.floor(this.sorte(e.x, e.z, 784) * 4) })));
    }
    return saida;
  }
  // o que a semente põe no chunk, sem guardar nem contar o que já foi tirado: é o que o mapa de papel desenha
  natureza(cx, cz) {
    return this.#coisas(cx, cz);
  }
  // a caverna deste ponto, por dentro ou pela boca; null se não há (cavernas.js)
  caverna(x, z) {
    return noAlto(z) ? null : this.#gerador.caverna(x, z);
  }
  podeSair(x, z) {
    return this.#gerador.podeSair(x, z);
  }
  bocasPerto(x, z, r) {
    return noAlto(z) ? [] : this.#gerador.bocasPerto(x, z, r);
  }
  // rocha da caverna, ou o vazio em volta de um andar de cima
  fechado(x, z) {
    return noAlto(z) ? !temChao(this, x, z) : this.rocha.fechado(x, z);
  }
  // o guardião de lá já caiu? O selo quebrado fica no registro do chunk, que é salvo e vai pela rede
  cavernaLivre(x, z) {
    const s = this.caverna(x, z)?.selo;
    return !!s && this.registros.get(chaveDe(s.x, s.z))?.tirados[indiceDe(s.x, s.z)] === -1;
  }

  // ---- registros
  registro(chave) {
    let r = this.registros.get(chave);
    if (!r) {
      r = { ...registroNovo(this.versaoGerador), vilas: VERSAO_VILAS }; // visitado já com as vilas no jogo
      this.registros.set(chave, r);
    }
    return r;
  }
  receber(chave, dados) {
    const antigo = this.registros.get(chave);
    if (antigo) for (const p of Object.values(antigo.pecas)) this.#desindexar(p);
    const r = { ...registroNovo(this.versaoGerador), ...dados };
    this.registros.set(chave, r);
    for (const p of Object.values(r.pecas)) this.#indexar(p);
    this.#plantios(chave);
    if (!(r.vilas >= VERSAO_VILAS)) this.vilas.vetar(chave, r.vilas ?? 0);
    this.vilas.refazer(chave);
    for (const [x, z] of blocosDe(chave, r.cavado)) this.#abrir(x, z, chave);
    this.mudancas.tudo(chave);
    this.versoes.set(chave, (this.versoes.get(chave) ?? 0) + 1);
  }
  // de quem hospeda chegaram só as peças que mudaram neste chunk (tela/rede/pecas.js)
  receberPecas(chave, { f = [], p = [], v = [], a = [], z = [] }) {
    const { pecas, daVila } = this.registros.get(chave);
    const sai = (id) => {
      if (pecas[id]) this.#desindexar(pecas[id]);
      delete pecas[id];
    };
    f.forEach(sai);
    for (const nova of p) {
      const q = pecas[nova.id];
      if (q && !q.celas && !q.la && ['tipo', 'x', 'z', 'g'].every((c) => q[c] === nova[c])) {
        // no mesmo lugar, muda por dentro: nada em volta precisa ser refeito
        for (const c of Object.keys(q)) if (!(c in nova)) delete q[c];
        Object.assign(q, nova);
        continue;
      }
      sai(nova.id);
      pecas[nova.id] = nova;
      this.#indexar(nova);
    }
    for (const [id, estado] of v) daVila[id] = estado;
    if (v.length) this.vilas.refazer(chave);
    for (const [ids, on] of [[a, true], [z, false]])
      for (const id of ids) {
        const q = pecas[`${chave}|${id}`];
        if (!q) continue;
        if (on) q.on = true;
        else delete q.on;
      }
    if (f.length || p.length || v.length) this.versoes.set(chave, (this.versoes.get(chave) ?? 0) + 1);
  }
  mudou(chave) {
    this.mudancas.tudo(chave);
    this.#mexeu(chave);
  }
  #mexeu(chave) {
    this.versoes.set(chave, (this.versoes.get(chave) ?? 0) + 1);
    this.sujos.add(chave);
  }

  // ---- chunks
  carregar(cx, cz) {
    const chave = `${cx},${cz}`;
    let c = this.chunks.get(chave);
    if (!c) {
      const coisas = this.#coisas(cx, cz);
      const sitios = sitiosDe(this, cx, cz, coisas).filter((s) => !this.vilas.perto(s.vagas[0].x, s.vagas[0].z, BORDA).length);
      for (const s of sitios) if (s.casa !== null) coisas.set(s.casa, s.coisa);
      c = { cx, cz, chave, coisas, sitios };
      this.chunks.set(chave, c);
      if (!this.registros.has(chave)) {
        this.registro(chave);
        this.sujos.add(chave);
      }
      this.#plantios(chave);
      this.#limparSobPecas(c);
      this.vilas.montar(chave);
      if (naCaverna(cz * CHUNK)) this.rocha.aplicar(c, this.registros);
    }
    return c;
  }
  #coisas(cx, cz) {
    if (noAlto(cz * CHUNK)) return new Map();
    const c = this.#gerador.coisas(cx, cz);
    if (naCaverna(cz * CHUNK)) return c;
    return this.#semVila(cx, cz, maisPedras(this.#gerador, cx, cz, c));
  }
  // no chão da vila a natureza não nasce
  #semVila(cx, cz, coisas) {
    for (const v of this.vilas.noChunk(cx, cz))
      for (const i of coisas.keys())
        if (Math.hypot(cx * CHUNK + (i % CHUNK) + 0.5 - v.x, cz * CHUNK + Math.floor(i / CHUNK) + 0.5 - v.z) <= v.raio + BORDA) coisas.delete(i);
    return coisas;
  }
  // construção de mundo antigo pode estar onde agora nasce pedra: ali ela não nasce
  #limparSobPecas(c) {
    const r = this.registros.get(c.chave);
    for (const p of Object.values(r.pecas)) {
      if (p.celas) continue;
      const { w, h } = medidas(p);
      for (let z = p.z; z < p.z + h; z++)
        for (let x = p.x; x < p.x + w; x++)
          if (chaveDe(x, z) === c.chave && c.coisas.has(indiceDe(x, z))) r.tirados[indiceDe(x, z)] ??= -1;
    }
  }
  soltar(chave) {
    this.chunks.delete(chave);
  }
  esquecer(chave) {
    // o visitante não guarda o que ficou longe: recebe de novo quando voltar
    for (const p of Object.values(this.registros.get(chave)?.pecas ?? {})) this.#desindexar(p);
    this.vilas.desmontar(chave);
    this.rocha.esquecer(chave, this.registros.get(chave)?.cavado);
    this.registros.delete(chave);
  }

  // ---- coisas da natureza
  coisaEm(x, z) {
    const chave = chaveDe(x, z);
    const tipo = this.chunks.get(chave)?.coisas.get(indiceDe(x, z));
    if (!tipo) return null;
    const volta = this.registros.get(chave)?.tirados[indiceDe(x, z)];
    return { tipo, x: Math.floor(x), z: Math.floor(z), tirado: volta !== undefined }; // só volta quando `crescer` tira da lista
  }
  tirar(x, z, volta) {
    const chave = chaveDe(x, z);
    const { tirados, plantadas } = this.registro(chave);
    const i = indiceDe(x, z);
    // obra por cima: o que já se arrancou continua arrancado, e a árvore plantada deixa de existir
    if (volta < 0 && (tirados[i] === ARRANCADO || plantadas?.[i])) return this.arrancar(x, z);
    tirados[i] = volta;
    this.#mudouNoChao(x, z, chave);
  }
  // o que ficou da árvore cortada, ou a muda que se plantou: { tipo, x, z, volta, muda }; null se não há, ou se há construção por cima
  tocoEm(x, z) {
    const c = this.coisaEm(x, z);
    if (!c?.tirado || !COISAS[c.tipo].toco || this.celas.has(`${c.x},${c.z}`) || this.temPiso(x, z) || this.coberto(x, z)) return null;
    const r = this.registros.get(chaveDe(x, z));
    const volta = r.tirados[indiceDe(x, z)];
    return volta === ARRANCADO ? null : { tipo: c.tipo, x: c.x, z: c.z, volta, muda: !!r.plantadas?.[indiceDe(x, z)]?.m };
  }
  // com raiz e tudo: ali não nasce mais nada sozinho
  arrancar(x, z) {
    const chave = chaveDe(x, z);
    const r = this.registro(chave);
    const i = indiceDe(x, z);
    r.tirados[i] = ARRANCADO;
    if (r.plantadas) delete r.plantadas[i];
    this.#mudouNoChao(x, z, chave);
  }
  // a muda entra na lista de espera da árvore cortada; `volta` é quando ela fica pronta
  plantar(x, z, tipo, volta) {
    const chave = chaveDe(x, z);
    const r = this.registro(chave);
    const i = indiceDe(x, z);
    (r.plantadas ??= {})[i] = { t: tipo, m: 1 };
    r.tirados[i] = volta;
    this.#plantios(chave);
    this.#mudouNoChao(x, z, chave);
  }
  // as árvores plantadas entram entre as coisas que a semente gera. A que se arrancou fica em `tirados`, e por isso não precisa sair daqui
  #plantios(chave) {
    const c = this.chunks.get(chave);
    if (c) for (const [i, { t }] of Object.entries(this.registros.get(chave)?.plantadas ?? {})) c.coisas.set(+i, t);
  }
  // mudou se dá para passar neste bloco: quem guarda o chão (a grade da cidade) confere de novo
  #mudouNoChao(x, z, chave) {
    this.mudou(chave);
    for (const fn of this.vigias) fn(Math.floor(x), Math.floor(z), 1, 1);
  }
  // a rocha deste bloco vira chão, para sempre
  cavar(x, z) {
    const chave = chaveDe(x, z);
    (this.registro(chave).cavado ??= {})[indiceDe(x, z)] = 1;
    this.#abrir(x, z, chave);
    this.mudou(chave);
  }
  // os chunks vizinhos em que apareceu rocha nova também se redesenham; o próprio, quem chama avisa
  #abrir(x, z, chave) {
    for (const k of this.rocha.abrir(x, z, this.chunks)) if (k !== chave) this.versoes.set(k, (this.versoes.get(k) ?? 0) + 1);
  }
  // o que já cresceu sai da lista; perto de construção, espera mais um pouco
  crescer(chave, tempo) {
    const r = this.registros.get(chave);
    const c = this.chunks.get(chave);
    if (!r || !c) return;
    for (const [i, volta] of Object.entries(r.tirados)) {
      // mundo salvo quando a espera era maior: vale a de agora
      const maior = tempo + voltaDe(c.coisas.get(+i));
      if (volta > maior) r.tirados[i] = maior;
      if (volta < 0 || volta > tempo) continue;
      const x = c.cx * CHUNK + (i % CHUNK);
      const z = c.cz * CHUNK + Math.floor(i / CHUNK);
      // a plantada foi alguém que pôs ali: construção por perto não a segura, só teto em cima
      const plantada = r.plantadas?.[i];
      if (plantada ? this.coberto(x, z) : this.pecaPerto(x, z, VOLTA.longeDePeca)) r.tirados[i] = tempo + 300;
      else {
        delete r.tirados[i];
        if (plantada) delete plantada.m;
      }
      this.#mudouNoChao(x, z, chave);
    }
  }
  pecaPerto(x, z, d) {
    for (let j = -d; j <= d; j++) for (let i = -d; i <= d; i++) {
      const k = `${x + i},${z + j}`;
      if (this.celas.has(k) || this.tetos.has(k) || this.beiras.has(`0:${k}`) || this.beiras.has(`1:${k}`)) return true;
    }
    return false;
  }

  // ---- construções
  #camada(tipo) {
    const d = PECAS[tipo];
    return d.piso ? this.pisos : d.fio ? this.fios : d.beira ? this.beiras : d.teto ? this.tetos : this.celas;
  }
  // em que chaves da camada dela a peça fica
  #chaves(p) {
    if (PECAS[p.tipo].beira) return [chaveBeira(p.x, p.z, p.g)];
    if (p.celas) return celasDo(p).map(String);
    const { w, h } = medidas(p);
    return Array.from({ length: w * h }, (_, k) => `${p.x + (k % w)},${p.z + Math.floor(k / w)}`);
  }
  #indexar(p) {
    this.obras++;
    for (const k of this.#chaves(p)) this.#camada(p.tipo).set(k, p);
    const { luz, aciona, logica } = PECAS[p.tipo];
    if (luz) (luz.fraca ? this.fracas : this.luzes).set(p.id, p);
    if (aciona && aciona !== 'mao') this.sensores.set(p.id, p);
    if (logica) this.logicos.set(p.id, p);
    if (ehMaquina(p.tipo) || PECAS[p.tipo].cesto) this.maquinas.set(p.id, p);
    this.fiar(p);
    this.#avisarObra(p);
    if (p.la && !this.descidasDeFora) this.descidas = [...this.descidas, [p.x, p.z, ...p.la]];
  }
  #avisarObra(p) {
    if (!this.vigias.size || PECAS[p.tipo].teto) return;
    const { w, h } = medidas(p);
    for (const fn of this.vigias) fn(p.x, p.z, w, h);
  }
  // o circuito em volta desta peça precisa ser refeito
  fiar(p) {
    if (this.fiacao) for (const k of quadradosNoCircuito(p)) this.fiacao.add(k);
  }
  #desindexar(p) {
    this.obras++;
    const camada = this.#camada(p.tipo);
    for (const k of this.#chaves(p)) if (camada.get(k)?.id === p.id) camada.delete(k);
    for (const l of [this.luzes, this.fracas, this.sensores, this.logicos, this.maquinas]) l.delete(p.id);
    this.fiar(p);
    this.#avisarObra(p);
    if (p.la && !this.descidasDeFora) this.descidas = this.descidas.filter(([x, z]) => x !== p.x || z !== p.z);
  }
  por(p) {
    const chave = chaveDe(p.x, p.z);
    this.registro(chave).pecas[p.id] = p;
    this.#indexar(p);
    this.mudancas.peca(chave, p.id);
    this.#mexeu(chave);
  }
  tirarPeca(p) {
    if (p.vila) return; // peça de vila não sai
    const chave = chaveDe(p.x, p.z);
    delete this.registro(chave).pecas[p.id];
    this.#desindexar(p);
    this.mudancas.peca(chave, p.id);
    this.#mexeu(chave);
  }
  pecaMudou(p) {
    const chave = chaveDe(p.x, p.z);
    if (p.vila) this.registro(chave).daVila[p.id] = Vilas.estado(p);
    if (PECAS[p.tipo].porta) this.#avisarObra(p);
    this.mudancas.peca(chave, p.id);
    this.#mexeu(chave);
  }
  // mudou só se a peça do circuito está ligada: a tela lê `on` a cada quadro, e nada precisa ser remontado
  acendeu(p) {
    const chave = chaveDe(p.x, p.z);
    this.mudancas.peca(chave, p.id, true);
    this.sujos.add(chave);
  }
  // a peça mora no chunk do canto dela: a busca olha os registros das peças indexadas
  peca(id) {
    const chave = String(id).split('|')[0];
    if (ehDaVila(id)) return /^-?\d+,-?\d+$/.test(chave) ? (this.vilas.montar(chave).find((p) => p.id === id) ?? null) : null;
    return this.registros.get(chave)?.pecas[id] ?? null;
  }
  // tudo o que está construído no chunk: do jogador e de vila
  pecasDe(chave) {
    return [...Object.values(this.registros.get(chave)?.pecas ?? {}), ...(this.vilas.montadas.get(chave) ?? [])];
  }
  // o lugar está carregado? No alto não há natureza: vale o chão embaixo dele
  #perto(x, z) {
    return this.chunks.has(chaveDe(x, z)) || (noAlto(z) && this.chunks.has(chaveDe(x, noTerreo(z))));
  }
  // `menos`: a peça que está sendo mudada de lugar não atrapalha a si mesma
  cabe(tipo, x, z, tempo, g, menos = null) {
    return !this.empecilho(tipo, x, z, tempo, g, menos);
  }
  // o que impede a peça de ficar ali: 'longe', 'peca', 'agua', 'parede', 'coisa', 'alto' ou 'emCima', no telhado 'coberto', no altar do golem 'golemAlto' ou 'golemPerto', no fio 'fioLongo', no Carretel 'soTerreo', 'vilaPerto' ou um dos motivos de `semLugarNaCidade` (cidade/area.js), e na descida
  // 'firme' ou 'ultimo'; na máquina, 'maquinas'; na muda, 'semTerra', 'terraDaVila', 'temMuda' ou 'toco'; null se cabe
  empecilho(tipo, x, z, tempo, g, menos = null) {
    if (altoDemais(z, menos)) return 'alto';
    if (PECAS[tipo].beira) return this.#naBeira(tipo, x, z, g, menos);
    if (PECAS[tipo].teto) return this.#semTeto(x, z);
    const d = medidas({ tipo, g });
    const { piso, desce } = PECAS[tipo];
    if (desce && nivelDe(z) >= NIVEIS) return 'ultimo';
    if (desce && (noAlto(z) || this.temPiso(x, z) || this.naAgua(x + 0.5, z + 0.5))) return 'firme';
    const camada = this.#camada(tipo);
    if (PECAS[tipo].sobe && (camadaDe(z) === 'caverna' || altoDemais(z + ANDAR, menos && { z: menos.z + ANDAR }))) return 'alto';
    if (PECAS[tipo].fio && fioDemais(this, x, z, menos)) return 'fioLongo';
    if (PECAS[tipo].funda) {
      const nao = this.#semCidade(x, z, menos);
      if (nao) return nao;
    }
    if (PECAS[tipo].planta) {
      const nao = this.#semTerra(x, z);
      if (nao) return nao;
    }
    if (PECAS[tipo].golem && noAlto(z)) return 'golemAlto';
    if (PECAS[tipo].golem && this.#golemPerto(x, z, menos)) return 'golemPerto';
    if (ehMaquina(tipo) && this.#regiaoCheia(x, z, menos)) return 'maquinas';
    for (let j = 0; j < d.h; j++) {
      for (let i = 0; i < d.w; i++) {
        const cx = x + i;
        const cz = z + j;
        if (!this.#perto(cx, cz)) return 'longe';
        if ((camada.get(`${cx},${cz}`) ?? menos) !== menos) return 'peca';
        // basta o meio do bloco estar fora da água: a margem cresce devagar, e uma ilha pequena é rasa inteira
        if (!piso && this.naAgua(cx + 0.5, cz + 0.5)) return 'agua';
        if (!noAlto(cz) && this.fechado(cx + 0.5, cz + 0.5)) return 'parede';
        const vao = vaoEm(this, cx, cz);
        if (vao && vao !== menos) return 'peca';
        // a escada sai no andar de cima: móvel no lugar dela atrapalha, chão ela fura
        const la = `${cx},${cz + ANDAR}`;
        if (PECAS[tipo].sobe && this.celas.has(la)) return 'emCima';
        const c = this.coisaEm(cx, cz, tempo);
        if (c && !c.tirado) return 'coisa';
        // peça grande não atravessa parede
        if ((i && this.beiras.has(chaveBeira(cx, cz, 1))) || (j && this.beiras.has(chaveBeira(cx, cz, 0)))) return 'peca';
      }
    }
    // pedregulho e rocha são maiores que o próprio bloco
    for (let j = -1; j <= d.h; j++)
      for (let i = -1; i <= d.w; i++) {
        const c = this.coisaEm(x + i, z + j, tempo);
        if (c && !c.tirado && this.raioEm(c) >= 0.7) return 'coisa';
      }
    return null;
  }
  // já há máquinas demais no chunk do ponto e nos oito em volta? Mudar uma de lugar dentro do mesmo chunk sempre pode
  #regiaoCheia(x, z, menos) {
    if (menos && chaveDe(menos.x, menos.z) === chaveDe(x, z)) return false;
    const c = (v) => Math.floor(v / CHUNK);
    let n = 0;
    for (const p of this.maquinas.values())
      if (ehMaquina(p.tipo) && p.id !== menos?.id && Math.abs(c(p.x) - c(x)) <= 1 && Math.abs(c(p.z) - c(z)) <= 1) n++;
    return n >= MAQUINAS_POR_REGIAO;
  }
  // o que impede de fincar o Carretel ali: no chão, longe das vilas e encostado na cidade que já existe; caídos todos, o próximo vai por perto
  #semCidade(x, z, menos) {
    if (camadaDe(z) !== 0) return 'soTerreo';
    const nao = semLugarNaCidade(this.cidade, x, z, menos);
    if (nao) return nao;
    return this.vilasPerto(x, z, CIDADE_SUA.longeDeVila).length ? 'vilaPerto' : null;
  }
  // o que impede de plantar ali, além do que impede qualquer obra: só em terra, a céu aberto, e onde não ficou nada do que havia
  #semTerra(x, z) {
    if (camadaDe(z) !== 0 || this.temPiso(x, z) || this.coberto(x, z)) return 'semTerra';
    if (this.vilas.perto(x + 0.5, z + 0.5, BORDA).length) return 'terraDaVila';
    const c = this.coisaEm(x, z);
    if (!c?.tirado || this.registros.get(chaveDe(x, z)).tirados[indiceDe(x, z)] === ARRANCADO) return null;
    const d = COISAS[c.tipo];
    return d.toco ? (this.tocoEm(x, z)?.muda ? 'temMuda' : 'toco') : d.some || d.mina ? null : 'coisa';
  }
  // já há um golem de base guardando este lugar?
  #golemPerto(x, z, menos) {
    const r = GOLEM_DE_BASE.longe;
    for (let j = Math.floor((z - r) / CHUNK); j <= Math.floor((z + r) / CHUNK); j++)
      for (let i = Math.floor((x - r) / CHUNK); i <= Math.floor((x + r) / CHUNK); i++)
        for (const p of Object.values(this.registros.get(`${i},${j}`)?.pecas ?? {}))
          if (PECAS[p.tipo].golem && p.id !== menos?.id && Math.hypot(p.x - x, p.z - z) < r) return true;
    return false;
  }
  #naBeira(tipo, x, z, g, menos) {
    const lados = ladosDa(x, z, g);
    if (lados.some(([a, b]) => !this.#perto(a, b))) return 'longe';
    const ha = this.beiras.get(chaveBeira(x, z, g));
    // porta, janela e parede se trocam no lugar; mudando uma de lugar, não
    if (ha && ha !== menos && (menos || ha.tipo === tipo)) return 'peca';
    const [a, b] = lados.map((c) => this.celas.get(String(c)));
    if (a && a === b) return 'peca';
    if (lados.every(([i, j]) => this.naAgua(i + 0.5, j + 0.5))) return 'agua';
    if (!noAlto(z) && lados.every(([i, j]) => this.fechado(i + 0.5, j + 0.5))) return 'parede';
    const [[i0, j0], [i1, j1]] = lados;
    for (let j = Math.min(j0, j1) - 1; j <= Math.max(j0, j1) + 1; j++)
      for (let i = Math.min(i0, i1) - 1; i <= Math.max(i0, i1) + 1; i++) {
        const c = this.coisaEm(i, j);
        const junto = lados.some((l) => l[0] === i && l[1] === j);
        if (c && !c.tirado && this.raioEm(c) >= (junto ? 0.01 : 0.7)) return 'coisa';
      }
    return null;
  }
  #semTeto(x, z) {
    if (!this.#perto(x, z)) return 'longe';
    if (this.tetos.has(`${x},${z}`)) return 'coberto';
    return aCobrir(this, x, z).some(([a, b]) => !this.#perto(a, b)) ? 'longe' : null;
  }
  // debaixo de um telhado, ou do chão do andar de cima?
  coberto(x, z) {
    const [a, b] = [Math.floor(x), Math.floor(z)];
    return this.tetos.has(`${a},${b}`) || (camadaDe(z) !== 'caverna' && this.pisos.has(`${a},${b + ANDAR}`));
  }
  // este chão segura alguma construção em cima da água? Sem ele, ela ficaria no ar
  sustenta(p) {
    if (!PECAS[p.tipo].piso || this.margem(p.x + 0.5, p.z + 0.5) >= 0) return false;
    if (this.celas.has(`${p.x},${p.z}`) || this.fios.has(`${p.x},${p.z}`)) return true;
    return beirasDe(p.x, p.z).some(([x, z, g, [a, b]]) => this.beiras.has(chaveBeira(x, z, g)) && this.naAgua(a + 0.5, b + 0.5));
  }

  // ---- luz
  resta(p, tempo) {
    const l = PECAS[p.tipo].luz;
    if (l.sempre || p.vila) return Infinity; // o fogo da vila ninguém precisa alimentar
    return Math.max(0, p.fogo.r - (l.noite ? noiteEntre(p.fogo.em, tempo) : tempo - p.fogo.em));
  }
  acesa(p, tempo) {
    const l = PECAS[p.tipo].luz;
    if (l.fio) return !!p.on;
    return (!l.noite || ehNoite(tempo) || naCaverna(p.z)) && this.resta(p, tempo) > 0;
  }
  // a luz forte que alcança o ponto, ou null. `folga` aumenta o raio
  luzForte(x, z, tempo, folga = 0) {
    return this.#alcanca(this.luzes, x, z, tempo, folga);
  }
  // a tocha colocada que clareia o ponto, ou null: tira do escuro, e só
  luzFraca(x, z, tempo) {
    return this.#alcanca(this.fracas, x, z, tempo, 0);
  }
  #alcanca(luzes, x, z, tempo, folga) {
    for (const p of luzes.values()) {
      const r = PECAS[p.tipo].luz.raio + folga;
      const dx = p.x + 0.5 - x;
      const dz = p.z + 0.5 - z;
      if (dx * dx + dz * dz <= r * r && this.acesa(p, tempo)) return p;
    }
    return null;
  }
  protegida(p, tempo) {
    // monstro não mexe na descida, que pode ser a única saída de alguém, nem na casa dos Pontinhos
    if (PECAS[p.tipo].desce || PECAS[p.tipo].cesto) return true;
    const d = medidas(p);
    if (PECAS[p.tipo].beira) return !!this.luzForte(p.x + d.w / 2, p.z + d.h / 2, tempo);
    for (let j = 0; j < d.h; j++) for (let i = 0; i < d.w; i++) if (this.luzForte(p.x + i + 0.5, p.z + j + 0.5, tempo)) return true;
    return false;
  }

  // ---- o que bloqueia
  temPiso(x, z) {
    return this.pisos.has(`${Math.floor(x)},${Math.floor(z)}`);
  }
  naAgua(x, z) {
    return this.margem(x, z) < 0 && !this.temPiso(x, z);
  }
  // `meio`: para quem vive em 'terra' a água é parede, para quem vive na 'agua' a terra é parede, e gente 'nada' passa nos dois, como o bicho da 'margem'.
  // Quem voa ('ar') só para na parede da caverna
  solido(x, z, raio, tempo, meio = 'terra') {
    if (meio === 'ar') return this.fechado(x, z);
    if (meio !== 'nada' && meio !== 'margem' && (meio === 'agua' ? this.margem(x, z) > AGUA_LIVRE || this.temPiso(x, z) : this.naAgua(x, z))) return true;
    if (this.fechado(x, z) || this.paredeEm(x, z, raio + MEIA)) return true;
    const bx = Math.floor(x);
    const bz = Math.floor(z);
    for (let j = -1; j <= 1; j++) {
      for (let i = -1; i <= 1; i++) {
        const cx = bx + i;
        const cz = bz + j;
        const p = this.celas.get(`${cx},${cz}`) ?? vaoEm(this, cx, cz);
        const sobe = meio === 'nada' && p && PECAS[p.tipo].sobe && passaNaEscada(this, p, x, z, raio);
        if (p && !sobe && !PECAS[p.tipo].passa && !p.aberto) {
          const dx = x - Math.max(cx, Math.min(cx + 1, x));
          const dz = z - Math.max(cz, Math.min(cz + 1, z));
          if (dx * dx + dz * dz < raio * raio) return true;
        }
        const c = this.coisaEm(cx, cz, tempo);
        if (c && !c.tirado && COISAS[c.tipo].solido) {
          const r = this.raioEm(c) + raio;
          const dx = x - cx - 0.5;
          const dz = z - cz - 0.5;
          if (dx * dx + dz * dz < r * r) return true;
        }
      }
    }
    return false;
  }
  // a parede, janela ou porta fechada a menos de `r` do ponto, ou null
  paredeEm(x, z, r) {
    if (!this.beiras.size) return null;
    const { floor, ceil } = Math;
    const olha = (a, b, g, i, j) => {
      const p = this.beiras.get(chaveBeira(i, j, g));
      if (!p || p.aberto) return null;
      const longe = b - Math.max(g ? j : i, Math.min((g ? j : i) + 1, b));
      return a * a + longe * longe < r * r ? p : null;
    };
    for (let i = ceil(x - r); i <= x + r; i++)
      for (let j = floor(z - r); j <= z + r; j++) {
        const p = olha(x - i, z, 1, i, j);
        if (p) return p;
      }
    for (let j = ceil(z - r); j <= z + r; j++)
      for (let i = floor(x - r); i <= x + r; i++) {
        const p = olha(z - j, x, 0, i, j);
        if (p) return p;
      }
    return null;
  }
  // ---- o que barra golpe e tiro
  // o sólido alto no ponto (a peça, ou a chave da coisa), ou null. Água e peça baixa não barram
  alto(x, z, tempo) {
    const bx = Math.floor(x);
    const bz = Math.floor(z);
    const p = this.celas.get(`${bx},${bz}`);
    if (p && !PECAS[p.tipo].passa && !PECAS[p.tipo].baixa && !p.aberto) return p;
    const parede = this.paredeEm(x, z, MEIA);
    if (parede) return parede;
    for (let j = -1; j <= 1; j++) {
      for (let i = -1; i <= 1; i++) {
        const c = this.coisaEm(bx + i, bz + j, tempo);
        const r = c && !c.tirado && this.raioEm(c);
        if (r && (x - c.x - 0.5) ** 2 + (z - c.z - 0.5) ** 2 < r * r) return `${c.x},${c.z}`;
      }
    }
    return null;
  }
  // o primeiro sólido alto na linha: { o, livre } (`livre` de 0 a 1 é até onde se vai), ou null. O que já envolve a saída não conta
  barreira(x0, z0, x1, z1, tempo, menos = null) {
    const de = this.alto(x0, z0, tempo);
    const n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 0.1);
    for (let k = 1; k <= n; k++) {
      const o = this.alto(x0 + ((x1 - x0) * k) / n, z0 + ((z1 - z0) * k) / n, tempo);
      if (o && o !== de && o !== menos) return { o, livre: (k - 1) / n };
    }
    return null;
  }
  linhaLivre(x0, z0, x1, z1, tempo) {
    return this.barreira(x0, z0, x1, z1, tempo)?.livre ?? 1;
  }
  // de `a` se alcança `b`? O que envolve o próprio alvo não o esconde
  ve(a, b, tempo) {
    return !this.barreira(a.x, a.z, b.x, b.z, tempo, this.alto(b.x, b.z, tempo));
  }

  // bateu num tronco ou pedra: desvia o passo para o lado livre e dá a volta, em vez de parar de frente
  #contornar(corpo, dx, dz, raio, tempo, meio) {
    const o = this.#redondoEm(corpo.x + dx, corpo.z + dz, raio, tempo);
    if (!o) return false;
    const lado = dx * (o.z + 0.5 - corpo.z) - dz * (o.x + 0.5 - corpo.x) > 0 ? -1 : 1;
    const passo = Math.hypot(dx, dz);
    const rumo = Math.atan2(dz, dx);
    for (const desvio of DESVIOS) {
      const a = rumo + lado * desvio;
      const x = corpo.x + Math.cos(a) * passo * 0.85;
      const z = corpo.z + Math.sin(a) * passo * 0.85;
      if (this.solido(x, z, raio, tempo, meio)) continue;
      corpo.x = x;
      corpo.z = z;
      return true;
    }
    return false;
  }
  // a coisa redonda que o corpo tocaria no ponto, ou null
  #redondoEm(x, z, raio, tempo) {
    for (let j = -1; j <= 1; j++) {
      for (let i = -1; i <= 1; i++) {
        const c = this.coisaEm(Math.floor(x) + i, Math.floor(z) + j, tempo);
        if (!c || c.tirado || !COISAS[c.tipo].solido) continue;
        if (Math.hypot(x - c.x - 0.5, z - c.z - 0.5) < this.raioEm(c) + raio) return c;
      }
    }
    return null;
  }

  // anda escorregando pelas paredes; `corpo` tem x e z. Devolve se saiu do lugar
  mover(corpo, dx, dz, raio, tempo, meio = 'terra') {
    if (this.solido(corpo.x, corpo.z, raio, tempo, meio)) {
      // preso dentro de algo: deixa sair
      corpo.x += dx;
      corpo.z += dz;
      return true;
    }
    if (!this.solido(corpo.x + dx, corpo.z + dz, raio, tempo, meio)) {
      corpo.x += dx;
      corpo.z += dz;
      return true;
    }
    const boca = meio === 'nada' && rumoDaEscada(this, corpo, dx, dz, raio);
    if (boca && !this.solido(corpo.x + boca.x, corpo.z + boca.z, raio, tempo, meio)) {
      corpo.x += boca.x;
      corpo.z += boca.z;
      return true;
    }
    if (this.#contornar(corpo, dx, dz, raio, tempo, meio)) return true;
    if (dx && !this.solido(corpo.x + dx, corpo.z, raio, tempo, meio)) {
      corpo.x += dx;
      return Math.abs(dx) > 1e-3;
    }
    if (dz && !this.solido(corpo.x, corpo.z + dz, raio, tempo, meio)) {
      corpo.z += dz;
      return Math.abs(dz) > 1e-3;
    }
    return false;
  }
}

// largura e fundo de uma peça no chão: a que gira (`gira`) troca um pelo outro conforme a direção `g` (0 a 3)
export function medidas(p) {
  if (p.celas) return { w: p.w, h: p.h }; // o telhado
  const { w, h, gira } = PECAS[p.tipo];
  return gira && p.g & 1 ? { w: h, h: w } : { w, h };
}
// distância de um ponto até a beira de uma construção
export function distPeca(p, x, z) {
  const d = medidas(p);
  return Math.hypot(x - Math.max(p.x, Math.min(p.x + d.w, x)), z - Math.max(p.z, Math.min(p.z + d.h, z)));
}
