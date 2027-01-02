// Desenha, a cada quadro, o que está parado no mundo (coisas, enfeites, peças e o que está largado), os tiros, as poças, a
// prévia do que se vai construir e o destaque do que se vai usar.
import { ITENS, PECAS } from '../../nucleo/dados/itens.js';
import { ARREMESSOS } from '../../nucleo/dados/combate.js';
import { VOLTA, FOGO } from '../../nucleo/dados/regras.js';
import { receitaDoFogo } from '../../nucleo/forno.js';
import { tem } from './arte/registro.js';
import { ARVORE_NOVA } from './fichas/coisas.js';
import { pintada } from './arte/etiqueta.js';
import { ENCANTOS } from '../../nucleo/dados/encantos.js';
import { encantoDe } from '../../nucleo/encantos.js';
import { F } from './particulas.js';
import { AREA, MIRA, ONDA, RASTRO } from './efeitos.js';
import { corDaArma } from './eventos.js';
import { HABILIDADES } from '../../nucleo/dados/habilidades.js';
import { BRANCO, EMITE } from './pintor.js';
import { andarDe } from './andares.js';
import { MONTADA, daCasa, desenharCerca } from './cercas.js';
import { MUROS, desenharPedra, desenharPortaoCidade, desenharTorre } from './muroPedra.js';
import { desenharFio } from './fios.js';
import { desenharTocha } from './tochas.js';
import { desenharMuro } from './muros.js';
import { desenharCasa, desenharVao } from './paredes.js';
import { medidas } from '../../nucleo/terreno.js';
import { areasDe } from '../../nucleo/areas.js';
import { carreteisDe } from '../../nucleo/cidade/area.js';
import { ehSaida } from '../../nucleo/descida.js';

// tamanho e balanço de cada peça no mundo
const CHAMA = {
  fogueira: { larg: 1.75, alto: 1.8, y: 0.06 },
  fogueiraPedra: { larg: 2.25, alto: 2.3, y: 0.08 },
  fogueiraGigante: { larg: 4.1, alto: 4, y: 0.2 },
};
const CONTRALUZ = [0.5, 0.74, 1.05, 1];
const CONTRALUZ_DIA = [0.88, 0.96, 1.04, 1];
const PECA_ESC = { cerca: 1, casa: 1.15, casaPedra: 1.15, barraca: 1.05, bancada: 1, fogueira: 1.1, fogueiraPedra: 1.15 };
const PECA_CHATA = new Set(['tapete', 'tapeteLa', 'armadilha', 'placaPisar', 'noAvesso', 'ampulheta', ...Object.keys(PECAS).filter((i) => PECAS[i].piso || PECAS[i].fio)]);
const SOB_TUDO = -1e5; // o chão construído fica por baixo do que é chato também

const PROPRIAS = { torreCidade: desenharTorre, portaoCidade: desenharPortaoCidade };
const montada = (pintor, p, op) => (PROPRIAS[p.tipo] ?? (daCasa(p.tipo) ? desenharCasa : MUROS[p.tipo] ? desenharPedra : desenharCerca))(pintor, p, op);

// onde o pé do desenho de uma peça fica
export function peDaPeca(tipo, x, z) {
  const d = PECAS[tipo];
  if (PECA_CHATA.has(tipo)) return [x + d.w / 2, z + d.h / 2];
  return [x + d.w / 2, z + d.h - (d.h > 1 ? 0.3 : 0.28)];
}
// quanto da plantação já cresceu, de 0 (plantada agora) a 1 (pronta)
const crescido = (p, tempo) => (tempo - (p.desde ?? 0)) / PECAS[p.tipo].colhe.cada;
export function nomeDaPeca(p, tempo) {
  let nome = `c_${p.tipo}`;
  if (PECAS[p.tipo].logica) nome += `.${p.g ?? 0}`;
  if (p.k && tem(`${nome}.k${p.k}`)) nome += `.k${p.k}`;
  if (p.tipo === 'descida' && p.la && ehSaida(p)) nome += '.saida';
  else if (p.queimou && tem(`${nome}.queimado`)) nome += '.queimado';
  else if (p.on && tem(`${nome}.on`)) nome += '.on';
  else if (p.aberto && tem(`${nome}.aberto`)) nome += '.aberto';
  else if ((p.pegou || p.itens?.some(Boolean)) && tem(`${nome}.cheia`)) nome += '.cheia';
  else if (PECAS[p.tipo].colhe && crescido(p, tempo) < 1) nome += crescido(p, tempo) < 0.5 ? '.broto' : '.meio';
  else if (tem(`${nome}.base`)) nome += '.base';
  return tem(nome) ? pintada(nome, p.cor) : 'i_embrulho';
}

// brasa que pulsa, a chama e, por cima dela, as pedras da frente
function fogo(pintor, tipo, x, z, esc, flip, semente, forca) {
  const t = pintor.J.t + semente;
  const f = CHAMA[tipo] ?? CHAMA.fogueira;
  const pulsa = (0.72 + 0.14 * Math.sin(t * 2.3) + 0.08 * Math.sin(t * 5.9)) * (0.6 + 0.4 * forca);
  const nome = tem(`fogo.brasa.${tipo}`) ? tipo : 'fogueira';
  pintor.sprite(`fogo.brasa.${nome}`, x, z, { esc, flip, extra: 0.001, tint: [pulsa * 1.25, pulsa, pulsa, 1], flags: EMITE });
  pintor.chama(x, f.y, z, f.larg * (0.6 + 0.4 * forca), f.alto, semente, forca, 0.002);
}

// o que assa aparece em cima do fogo; o que ficou pronto sobe e balança, para se ver de longe
function noFogo(pintor, p, x, z) {
  const cheios = p.forno.filter(Boolean);
  cheios.forEach((l, k) => {
    const i = l.feito ? receitaDoFogo(p.tipo, l.i).da : l.i;
    const nome = tem(`i_${i}`) ? `i_${i}` : 'i_embrulho';
    const y = l.feito ? 1.25 + 0.08 * Math.sin(pintor.J.t * 3 + k) : 0.75;
    pintor.sprite(nome, x + (k - (cheios.length - 1) / 2) * 0.5, z + 0.05, { esc: l.feito ? 0.6 : 0.42, y, sombra: 0 });
  });
}

function peca(pintor, p, tempo, mira) {
  if (MONTADA.has(p.tipo)) return montada(pintor, p, { mira });
  if (PECAS[p.tipo].fio) return desenharFio(pintor, p, { mira });
  const d = PECAS[p.tipo];
  if (d.encosta) return desenharTocha(pintor, p, tempo, { mira });
  const [x, z] = peDaPeca(p.tipo, p.x, p.z);
  const chato = PECA_CHATA.has(p.tipo);
  const esc = PECA_ESC[p.tipo] ?? 1;
  const nome = nomeDaPeca(p, tempo);
  const alto = d.h > 1 || ['lampiao', 'farol', 'posteCristal', 'estandarte', 'estante', 'luzRua', 'luzRedstone', 'sino', 'golem', 'torreAgulhas', 'paraRaios'].includes(p.tipo);
  pintor.sprite(nome, x, z, { esc, flip: !!p.v, chato, sombra: chato ? 0 : 1, flags: (alto ? 1 : 0) | ((d.luz?.fio || d.logica || d.paraRaio) && p.on ? EMITE : 0), mira, extra: d.piso ? SOB_TUDO : 0 });
  const arde = d.cozinha && pintor.J.terreno.acesa(p, tempo);
  if (arde) {
    const resta = pintor.J.terreno.resta(p, tempo);
    // fogo no fim: chama pequena, e no último trecho pequena e falhando
    const forca = resta <= FOGO.fim ? 0.12 + 0.1 * Math.sin(pintor.J.t * 17) : resta <= FOGO.fraco ? 0.4 : 1;
    fogo(pintor, p.tipo, x, z, esc, !!p.v, p.x * 1.7 + p.z * 0.9 + 40, forca);
  }
  if (tem(`fogo.frente.${p.tipo}`)) {
    // a luz vem de trás destas pedras: a face que se vê fica fria, e o contraste com a chama é o que a faz parecer quente
    const tint = !arde ? BRANCO : pintor.J.noite > 0.5 ? CONTRALUZ : CONTRALUZ_DIA;
    pintor.sprite(`fogo.frente.${p.tipo}`, x, z, { esc, flip: !!p.v, extra: 0.004, tint });
  }
  if (p.forno) noFogo(pintor, p, x, z);
  // o que a Costuradeira está fazendo, em cima da mesa dela
  if (p.faz) pintor.sprite(tem(`i_${p.faz}`) ? `i_${p.faz}` : 'i_embrulho', x + 0.42, z + 0.02, { esc: 0.42, y: 0.72, sombra: 0, extra: 0.003 });
}

// itens: os parados que o Mundo guarda; alvo: com o que dá para mexer
export function desenharParados(pintor, itens, tempo, alvo, dt, levando = null, grade = 0) {
  const J = pintor.J;
  for (const o of itens) {
    if (!pintor.visivel(o.x, o.z, o.raioTela)) continue;
    if (o.peca) {
      if (o.peca.id === levando?.id) continue; // está na mão de quem constrói
      peca(pintor, o.peca, tempo, (alvo?.k === 'peca' || alvo?.k === 'ordem') && alvo.id === o.peca.id);
      continue;
    }
    if (o.vao) {
      desenharVao(pintor, o.vao);
      continue;
    }
    if (o.laje) {
      pintor.sprite(o.laje.tipo.endsWith('Pedra') ? 'c_chaoPedra' : 'c_chaoTabua', o.x, o.z, { chato: true, extra: SOB_TUDO });
      // construindo, os quadrados do piso aparecem como os do chão
      if (grade && andarDe(o.z) === grade) pintor.sprite('obra_bloco', o.x, o.z, { chato: true, tint: [1, 1, 1, 0.22], flags: EMITE, av: 0 });
      continue;
    }
    if (o.muro) {
      desenharMuro(pintor, o.muro);
      continue;
    }
    if (o.solto) {
      const s = o.solto;
      const trouxa = s.i === 'trouxa';
      const encanto = encantoDe(s) ?? ENCANTOS[ITENS[s.i]?.encanta];
      if (encanto) J.part.desenhar(F.halo, s.x, 0.35, s.z, 1.3, 1.3, 0, encanto.cor, 0.45, 1);
      const nome = tem(`i_${s.i}`) ? `i_${s.i}` : 'i_embrulho';
      const y = 0.06 + 0.05 * Math.sin(J.t * 2.6 + s.x * 3 + s.z);
      const esc = trouxa ? 1.15 : 0.62;
      pintor.sprite(nome, s.x, s.z, { esc, y, mira: alvo?.k === 'solto' && alvo.id === s.id });
      pintor.contato(s.x, s.z, trouxa ? 1 : 0.55, 0.8);
      // um brilhozinho de vez em quando, para não sumir no capim
      const k = Math.sin(J.t * 2.1 + s.x * 5 + s.z * 3);
      if (k > 0.8) J.part.desenhar(
        F.estrela, s.x + 0.15, 0.6, s.z, 0.3 * (k - 0.8) * 5, 0.3 * (k - 0.8) * 5, J.t, [1, 0.95, 0.75], 0.9, 1, 1
      );
      continue;
    }
    const op = o.op;
    const mirado = (alvo?.k === 'coisa' || alvo?.k === 'toco') && o.coisa && o.coisa.x === alvo.cx && o.coisa.z === alvo.cz;
    let dobra = o.dobra ?? 0;
    if (o.treme > 0) {
      o.treme -= dt;
      dobra += Math.sin(o.treme * 60) * o.treme * 0.25;
    }
    op.dobra = dobra;
    op.mira = mirado;
    if (o.broto) crescendo(pintor, o, tempo);
    else pintor.sprite(o.nome, o.x, o.z, op);
  }
}

// A árvore cortada volta em três tempos: o toco, o toco com brotos no corte e a árvore nova, que toma o lugar dele. Toco e árvore
// nunca aparecem juntos: um tronco em cima do outro fica feio. A muda plantada faz o mesmo caminho, sem toco: o broto sai logo, do montinho de terra
const BROTA = 0.12; // da espera toda, quando saem os brotos
const CRESCIDA = 0.93; // o tamanho, perto do de adulta, com que ela espera o fim
function crescendo(pintor, o, tempo) {
  const { volta, adulta, jovem, corte, folhas, arvore, muda } = o.broto;
  const brota = muda ? 0 : BROTA;
  const k = Math.min(1, 1 - (volta - tempo) / VOLTA.arvore);
  if (k >= ARVORE_NOVA) {
    const q = (k - ARVORE_NOVA) / (1 - ARVORE_NOVA);
    Object.assign(arvore.op, { esc: adulta * (jovem + (CRESCIDA - jovem) * q), dobra: o.op.dobra, mira: o.op.mira });
    pintor.sprite(arvore.nome, o.x, o.z, arvore.op);
    return;
  }
  pintor.sprite(o.nome, o.x, o.z, o.op);
  if (k < brota) return;
  const q = (k - brota) / (ARVORE_NOVA - brota);
  // o desenho fica de frente para a câmera, e ela olha de cima: a altura do corte, medida no desenho, é maior no mundo
  const y = (corte * pintor.J.salto(o.x, o.z)) / pintor.J.camera.Up.y;
  Object.assign(folhas.op, { esc: o.op.esc * (0.45 + 0.5 * q), y, dobra: o.op.dobra });
  pintor.sprite(folhas.nome, o.x, o.z + 0.02, folhas.op);
}

export function desenharTiros(c, vista) {
  const pintor = c.pintor;
  const part = c.part;
  for (const t of vista.tiros) {
    // a posição anda entre um passo e outro da simulação
    let q = c.tiros.get(t.id);
    if (!q) c.tiros.set(t.id, (q = { x: t.x, z: t.z }));
    q.x += (t.x - q.x) * 0.6;
    q.z += (t.z - q.z) * 0.6;
    q.visto = c.quadros;
    const ang = c.anguloNaTela(t.vx, 0, t.vz);
    const y = 0.75;
    pintor.contato(q.x, q.z, 0.4, 0.7);
    if (t.tipo === 'flecha') pintor.sprite('tiro.flecha', q.x, q.z, { y, rot: ang, esc: 1 });
    else if (t.tipo === 'lancada') {
      const [, , cor] = corDaArma(t.arma);
      part.desenhar(F.halo, q.x, y, q.z, 1.5, 1.5, 0, cor, 0.35, 1);
      pintor.sprite('tiro.lanca', q.x, q.z, { y, rot: ang, esc: 1 });
      part.criar({ forma: F.risco, x: q.x, y, z: q.z, tam: 0.1, alonga: 8, rot: ang, vida: 0.18, cor, add: 1, entra: 0 });
    } else if (t.tipo === 'centelha') {
      const [, , cor] = corDaArma(t.arma);
      part.desenhar(F.halo, q.x, y, q.z, 1, 1, 0, cor, 0.45, 1);
      part.desenhar(F.risco, q.x, y, q.z, 0.75, 0.17, ang, cor, 1, 0, 1);
      part.desenhar(F.bola, q.x, y, q.z, 0.2, 0.2, 0, [1, 0.98, 0.9], 1, 0, 1);
      if (Math.random() < 0.6) part.criar({ forma: F.bola, x: q.x, y, z: q.z, tam: 0.11, cresce: -0.7, vida: 0.26, cor, add: 1, entra: 0 });
    } else if (t.tipo === 'orbe') {
      // a esfera e, no chão, até onde ela fere
      const [, hex, cor] = corDaArma(t.arma);
      const pulsa = 1 + 0.08 * Math.sin(c.t * 14);
      part.desenhar(F.halo, q.x, y, q.z, 2.6 * pulsa, 2.6 * pulsa, 0, cor, 0.5, 1);
      part.desenhar(F.bola, q.x, y, q.z, 0.66 * pulsa, 0.66 * pulsa, 0, cor, 1, 0, 1);
      part.desenhar(F.bola, q.x, y, q.z, 0.36, 0.36, 0, [1, 0.98, 0.92], 1, 0, 1);
      for (let i = 0; i < 3; i++) part.desenhar(F.aro, q.x, y, q.z, 1.05, 0.42, c.t * 5 + i * 1.05, cor, 0.8, 1, 1);
      if (c.t - (q.marca ?? -1) > 0.22) {
        q.marca = c.t;
        c.fx.criar({ modo: ONDA, x: q.x, z: q.z, raio: t.r, cor: hex, vida: 0.34, a: 0.6 });
      }
    } else if (t.tipo === 'estrela') {
      // o lugar marcado no chão, e ela descendo até ele
      const [, hex, cor] = corDaArma(t.arma);
      q.nasceu ??= c.t;
      const falta = Math.max(0, 1 - (c.t - q.nasceu) / HABILIDADES.cajado.cai);
      if (!q.marca) {
        q.marca = true;
        c.fx.criar({ modo: MIRA, x: t.x, z: t.z, raio: t.r, cor: hex, vida: HABILIDADES.cajado.cai, some: 0.15 });
      }
      const alto = 0.4 + falta * 6;
      part.desenhar(F.halo, q.x, alto, q.z, 2.4, 2.4, 0, cor, 0.55, 1);
      part.desenhar(F.estrela, q.x, alto, q.z, 1.2, 1.2, c.t * 6, cor, 1, 1, 1);
      part.desenhar(F.estrela, q.x, alto, q.z, 0.6, 0.6, -c.t * 6, [1, 1, 0.95], 1, 1, 1);
      part.criar({ forma: F.risco, x: q.x, y: alto + 0.5, z: q.z, tam: 0.16, alonga: 6, rot: Math.PI / 2, vida: 0.22, cor, add: 1, entra: 0 });
    } else if (t.tipo === 'chuva') {
      // onde vai cair, marcado no chão desde o tiro; as flechas vêm no evento `choveu`
      if (c.t - (q.marca ?? -1) > 0.3) {
        q.marca = c.t;
        c.fx.criar({ modo: MIRA, x: t.x, z: t.z, raio: t.r, cor: 0xffd98a, vida: 0.45, some: 0.5 });
      }
    } else if (t.tipo === 'bumerangue') {
      const [, , cor] = corDaArma(t.arma);
      part.desenhar(F.halo, q.x, y, q.z, 1.3, 1.3, 0, cor, 0.3, 1);
      pintor.sprite(tem(`i_${t.arma}`) ? `i_${t.arma}` : 'i_embrulho', q.x, q.z, { y, rot: c.t * 22, esc: 0.85 });
      part.criar({ forma: F.risco, x: q.x, y, z: q.z, tam: 0.1, alonga: 4, rot: c.t * 22, vida: 0.16, cor, add: 1, entra: 0 });
    } else if (t.tipo === 'agulhada') {
      const cor = [0.85, 0.95, 1];
      part.desenhar(F.halo, q.x, y, q.z, 0.7, 0.7, 0, cor, 0.35, 1);
      part.desenhar(F.risco, q.x, y, q.z, 0.9, 0.12, ang, cor, 1, 0, 1);
    } else if (ARREMESSOS[t.tipo]) pintor.sprite(tem(`i_${t.tipo}`) ? `i_${t.tipo}` : 'i_embrulho', q.x, q.z, { y, rot: c.t * 9, esc: 0.7 });
    else if (t.tipo === 'cuspe') {
      part.desenhar(F.halo, q.x, y, q.z, 1, 1, 0, [0.5, 0.95, 0.3], 0.35, 1);
      part.desenhar(F.gota, q.x, y, q.z, 0.45, 0.6, ang + Math.PI / 2, [0.62, 0.95, 0.36], 1, 0, 1);
    } else if (t.tipo === 'teia') {
      // o novelinho de teia da aranha, girando com os fios soltos
      part.desenhar(F.halo, q.x, y, q.z, 0.9, 0.9, 0, [0.85, 0.9, 1], 0.3, 1);
      part.desenhar(F.bola, q.x, y, q.z, 0.34, 0.34, 0, [0.95, 0.96, 1], 1, 0, 1);
      for (let i = 0; i < 3; i++) part.desenhar(F.risco, q.x, y, q.z, 0.8, 0.07, c.t * 9 + i * 1.05, [0.95, 0.96, 1], 0.9, 0, 1);
    } else if (t.tipo === 'farpa' || t.tipo === 'estilhaco') {
      part.desenhar(F.halo, q.x, y, q.z, 1.1, 1.1, 0, [0.78, 0.45, 1], 0.45, 1);
      part.desenhar(F.risco, q.x, y, q.z, 0.75, 0.2, ang, [1, 0.86, 1], 1, 0, 1);
    } else if (t.tipo === 'onda') {
      // a onda de corte: crescentes que nascem uma atrás da outra enquanto ela anda
      const [, hex, cor] = corDaArma(t.arma);
      part.desenhar(F.halo, q.x, y, q.z, 1.8, 1.8, 0, cor, 0.35, 1);
      if (c.t - (q.solta ?? -1) > 0.05) {
        q.solta = c.t;
        const a = Math.atan2(t.vz, t.vx);
        c.fx.criar({ modo: RASTRO, x: q.x - Math.cos(a) * 1.1, z: q.z - Math.sin(a) * 1.1, raio: 1.6, ang: a, arco: 1.9, cor: hex, vida: 0.2, some: 0.6 });
      }
    } else if (t.tipo === 'brasa') {
      // a bola de fogo: miolo claro, casca laranja e as fagulhas que ficam para trás
      part.desenhar(F.halo, q.x, y, q.z, 2, 2, 0, [1, 0.5, 0.15], 0.5, 1);
      part.desenhar(F.bola, q.x, y, q.z, 0.56, 0.56, 0, [0.95, 0.32, 0.12], 1, 0, 1);
      part.desenhar(F.bola, q.x, y, q.z, 0.34, 0.34, 0, [1, 0.85, 0.4], 1, 0, 1);
      if (Math.random() < 0.85) part.criar({ forma: F.bola, x: q.x, y: y + (Math.random() - 0.5) * 0.3, z: q.z, vy: 0.7, tam: 0.24, cresce: -0.5, vida: 0.4, cor: Math.random() < 0.4 ? [1, 0.82, 0.35] : [1, 0.45, 0.14], add: 1, entra: 0 });
    } else if (t.tipo === 'agulha') {
      part.desenhar(F.halo, q.x, y, q.z, 1.6, 1.6, 0, [0.2, 0.95, 0.75], 0.45, 1);
      pintor.sprite('tiro.agulha', q.x, q.z, { y, rot: ang, flags: EMITE });
      if (Math.random() < 0.8) part.criar(
        {
          forma: F.bola,
          x: q.x,
          y: y + (Math.random() - 0.5) * 0.3,
          z: q.z,
          tam: 0.14,
          cresce: -0.8,
          vida: 0.3,
          cor: [0.4, 1, 0.85],
          add: 1,
          entra: 0
        }
      );
    } else {
      // o novelo: uma bola de linha que rola soltando fio
      part.desenhar(F.halo, q.x, y, q.z, 1.5, 1.5, 0, [1, 0.3, 0.4], 0.4, 1);
      part.desenhar(F.bola, q.x, y, q.z, 0.62, 0.62, 0, [0.85, 0.2, 0.3], 1, 0, 1);
      for (let i = 0; i < 3; i++) part.desenhar(F.aro, q.x, y, q.z, 0.55, 0.3, c.t * 11 + i * 2.1, [1, 0.62, 0.62], 0.9, 0, 1);
      if (Math.random() < 0.7) part.criar(
        {
          forma: F.risco,
          x: q.x,
          y,
          z: q.z,
          tam: 0.07,
          alonga: 5,
          rot: ang + (Math.random() - 0.5),
          vida: 0.5,
          cor: [0.9, 0.25, 0.32],
          entra: 0
        }
      );
    }
  }
  for (const [id, q] of c.tiros) if (q.visto !== c.quadros) c.tiros.delete(id);
  for (const p of vista.pocas) {
    const some = Math.min(1, p.t);
    if (p.tipo === 'esporo') {
      // a nuvem no chão: a mancha do tamanho que fere e o pó que fica subindo
      pintor.sprite('poca_acida', p.x, p.z, { chato: true, esc: 2.1 * p.r, tint: [0.9, 0.6, 1, 0.6 * some], flags: EMITE });
      if (Math.random() < 0.3) part.criar({ forma: F.fumaca, x: p.x + (Math.random() - 0.5) * 1.6 * p.r, y: 0.2, z: p.z + (Math.random() - 0.5) * 1.6 * p.r, vy: 0.5, tam: 0.6, cresce: 0.5, vida: 0.9, cor: [0.66, 0.42, 0.72] });
      continue;
    }
    if (p.tipo === 'fogo') {
      pintor.sprite('chao_queimado', p.x, p.z, { chato: true, esc: p.r, tint: [1, 1, 1, some], flags: EMITE });
      for (let k = 0; k < 6; k++) {
        const a = k * 1.05 + p.x;
        const d = k ? p.r * 0.62 : 0;
        pintor.chama(p.x + Math.cos(a) * d, 0.02, p.z + Math.sin(a) * d * 0.8, 1, (k ? 0.9 : 1.3) * (0.4 + 0.6 * some), k * 7 + p.x * 3, 0.35 + 0.4 * some);
      }
      continue;
    }
    if (p.tipo === 'nevoa') {
      pintor.sprite('chao_nevoa', p.x, p.z, { chato: true, esc: p.r, tint: [1, 1, 1, some], flags: EMITE });
      if (Math.random() < 0.5) part.criar({ forma: F.fumaca, x: p.x + (Math.random() - 0.5) * 1.7 * p.r, y: 0.2, z: p.z + (Math.random() - 0.5) * 1.5 * p.r, vy: 0.35, tam: 0.9, cresce: 0.5, a: 0.6 * some, vida: 1.2, cor: [0.45, 0.68, 0.92] });
      continue;
    }
    pintor.sprite('poca_acida', p.x, p.z, { chato: true, esc: 1.9, tint: [1, 1, 1, 0.85 * some], flags: EMITE });
    if (Math.random() < 0.06) part.criar(
      {
        forma: F.bola,
        x: p.x + (Math.random() - 0.5) * 1.4,
        y: 0.1,
        z: p.z + (Math.random() - 0.5) * 0.9,
        vy: 0.5,
        tam: 0.12,
        vida: 0.7,
        cor: [0.7, 1, 0.45],
        add: 1
      }
    );
  }
}

// As bolinhas de fio: pulam de quem caiu, balançam no chão e correm para quem chega perto. O tamanho diz quanto valem
const AZUL = [0.37, 0.83, 0.94];
export function desenharBolinhas(c, vista) {
  for (const o of vista.bolinhas ?? []) {
    let q = c.bolinhas.get(o.id);
    if (!q) c.bolinhas.set(o.id, (q = { x: o.x, z: o.z, de: c.t, fase: (o.x * 7 + o.z * 13) % 6 }));
    q.x += (o.x - q.x) * 0.4;
    q.z += (o.z - q.z) * 0.4;
    q.visto = c.quadros;
    const t = c.t - q.de;
    const tam = o.n >= 20 ? 0.46 : o.n >= 5 ? 0.33 : 0.23;
    const y = 0.24 + tam / 2 + Math.sin(c.t * 3 + q.fase) * 0.06 + (t < 0.45 ? Math.sin((t / 0.45) * Math.PI) * 0.8 : 0);
    c.pintor.contato(q.x, q.z, tam * 0.9, 0.6);
    c.part.desenhar(F.halo, q.x, y, q.z, tam * 3.4, tam * 3.4, 0, AZUL, 0.42 + 0.1 * Math.sin(c.t * 5 + q.fase), 1);
    c.part.desenhar(F.bola, q.x, y, q.z, tam * 1.3, tam * 1.3, 0, [0.07, 0.2, 0.32], 1, 0, 1);
    c.part.desenhar(F.bola, q.x, y, q.z, tam, tam, 0, AZUL, 1, 0, 1);
    c.part.desenhar(F.bola, q.x - tam * 0.16, y + tam * 0.18, q.z, tam * 0.3, tam * 0.3, 0, [0.93, 1, 1], 1, 0, 1);
  }
  for (const [id, q] of c.bolinhas) if (q.visto !== c.quadros) c.bolinhas.delete(id);
}

export function desenharObra(c, obra) {
  if (!obra || !PECAS[obra.tipo]) return;
  const d = medidas(obra);
  const cor = obra.cabe ? [0.55, 1, 0.5] : [1, 0.32, 0.3];
  const canto = obra.vai && !obra.desce ? obra.vai : obra; // o telhado mirado rente à parede acende só o quarto
  for (let j = 0; j < d.h; j++)
    for (let i = 0; i < d.w; i++) c.pintor.sprite(
      'obra_bloco',
      canto.x + i + 0.5,
      canto.z + j + 0.5,
      { chato: true, tint: [1, 1, 1, 0.9], add: [...cor, 1], flags: EMITE, extra: 1, av: 0 }
    );
  // o telhado mostra os quadrados que vai cobrir
  for (const [x, z] of obra.cobre ?? []) c.pintor.sprite(
    'obra_bloco', x + 0.5, z + 0.5, { chato: true, tint: [1, 1, 1, 0.9], add: [...cor, 1], flags: EMITE, extra: 1, av: 0 }
  );
  if (PECAS[obra.tipo].teto) return;
  const op = { tint: [1, 1, 1, 0.78], add: [...cor, 0.42], flags: EMITE, av: 0 };
  if (MONTADA.has(obra.tipo)) {
    montada(c.pintor, obra, { ...op, sombra: 0 });
    return;
  }
  if (PECAS[obra.tipo].encosta) {
    desenharTocha(c.pintor, obra, 0, { ...op, extra: 2, sombra: 0 });
    return;
  }
  const [x, z] = peDaPeca(obra.tipo, obra.x, obra.z);
  const nome = PECAS[obra.tipo].logica ? nomeDaPeca(obra, 0) : tem(`c_${obra.tipo}`) ? pintada(`c_${obra.tipo}`, obra.cor) : 'i_embrulho';
  c.pintor.sprite(
    nome,
    x,
    z,
    { esc: PECA_ESC[obra.tipo] ?? 1, flip: !!obra.v, chato: PECA_CHATA.has(obra.tipo), extra: 2, ...op }
  );
}

const raioDaMira = (alvo) => (alvo.k === 'solto' ? 0.55 : alvo.k === 'peca' && alvo.p ? Math.max(0.75, PECAS[alvo.p.tipo].w * 0.62) : 0.72);
// até onde a construção que está na mão age: uma área por alcance, que anda com ela. Com um Carretel na mão, a cidade que já existe também
// aparece, para se ver onde o círculo novo encosta
const COR_DA_AREA = { cidade: 0x7be08a, oficina: 0x8fd0ff, bau: 0x8fd0ff, luz: 0xffa238, defesa: 0xff7a6b, olho: 0xd9a2ff, cesto: 0xff9fd0, criacao: 0xc9e27a, raio: 0xbfe0ff };
export function marcarAreas(c, obra, cidade = null) {
  marcarCidade(c, obra, cidade);
  const tipo = obra && PECAS[obra.tipo] ? obra.tipo : null;
  if (c.areas?.tipo !== tipo || c.areas?.l.some((e) => e.fim)) {
    for (const e of c.areas?.l ?? []) e.fim = true;
    c.areas = tipo && { tipo, l: areasDe(tipo).map(({ r, de }) => c.fx.criar({ modo: AREA, x: 0, z: 0, raio: r, arco: r, cor: COR_DA_AREA[de], vida: 1e6, some: 1e-6 })).filter(Boolean) };
  }
  if (!tipo) return;
  const { w, h } = medidas(obra);
  for (const e of c.areas.l) Object.assign(e, { x: obra.x + w / 2, z: obra.z + h / 2 });
}
function marcarCidade(c, obra, cidade) {
  const mudando = obra?.move;
  const outros = cidade && !cidade.falta && PECAS[obra?.tipo]?.funda ? carreteisDe(cidade).filter((o) => !(mudando && o.x === mudando.x && o.z === mudando.z)) : [];
  const chave = outros.map((o) => `${o.x},${o.z}`).join(';');
  if ((c.daCidade?.chave ?? '') === chave && !c.daCidade?.l.some((e) => e.fim)) return;
  for (const e of c.daCidade?.l ?? []) e.fim = true;
  c.daCidade = chave ? { chave, l: outros.map((o) => c.fx.criar({ modo: AREA, x: o.x + 0.5, z: o.z + 0.5, raio: cidade.raio, arco: cidade.raio, cor: COR_DA_AREA.cidade, a: 0.7, vida: 1e6, some: 1e-6 })).filter(Boolean) } : null;
}
// o anel no chão em volta do que se vai usar; o contorno claro vai no próprio desenho
export function marcarAlvo(c, alvo) {
  const chave = alvo ? `${alvo.k}:${alvo.id ?? ''}:${alvo.x},${alvo.z}` : null;
  if (c.anel && (c.anel.chave !== chave || c.anel.fim)) {
    c.anel.fim = true;
    c.anel = null;
  }
  if (!alvo) return;
  if (andarDe(alvo.z)) {
    c.pintor.sprite('anel_mira', alvo.x, alvo.z, { chato: true, esc: raioDaMira(alvo) * 2, flags: EMITE, av: 0, extra: 5 });
    return;
  }
  if (!c.anel) {
    const raio = raioDaMira(alvo);
    c.anel = c.fx.criar({ modo: MIRA, x: alvo.x, z: alvo.z, raio, cor: 0xffe08a, vida: 1e6, some: 1e-6, chave });
  }
}
