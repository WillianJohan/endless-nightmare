// O que tampa quem joga fica transparente, e só isso: o que está atrás da pessoa, ou ao lado, nunca muda. Cada objeto some e
// volta inteiro, aos poucos.
const DURA = 0.22; // segundos para sumir ou voltar
const CORPO = 0.42; // meia largura da pessoa na tela, em blocos
// a beira do recorte é quase toda vazia, e não conta como tampar: nos lados, em partes da largura; no alto, em blocos
const MIOLO = 0.12;
const ALTO_VAZIO = 0.15;
// dois limites, o de sumir e o de continuar sumido: na beira o objeto não fica indo e voltando
const FOLGA = [0, 0.3];
const SOBE = [0.45, 0.3]; // até onde do corpo o objeto precisa subir: capim no pé não tampa

// `caixa`: { esq, dir, topo }, em blocos na tela, a partir do pé do objeto em (x, z)
export function tampa(caixa, x, z, { F, R, seno }, quem, sumido = false) {
  const dx = x - quem.x;
  const dz = z - quem.z;
  const frente = -(dx * F.x + dz * F.z);
  if (frente <= 0) return false;
  const lado = dx * R.x + dz * R.z;
  const beira = (caixa.dir - caixa.esq) * MIOLO;
  const folga = CORPO + FOLGA[+sumido];
  if (lado + caixa.esq + beira > folga || lado + caixa.dir - beira < -folga) return false;
  return caixa.topo - ALTO_VAZIO - frente * seno > SOBE[+sumido];
}

export class Tampas {
  constructor() {
    this.vivos = new Map(); // só o que está sumindo, sumido ou voltando
  }
  // quanto o objeto já sumiu, de 0 a 1
  quanto(caixa, x, z, camera, quem, t) {
    const chave = `${x},${z}`;
    let e = this.vivos.get(chave);
    const sim = !!quem && tampa(caixa, x, z, camera, quem, e?.sim);
    if (!e) {
      if (!sim) return 0;
      this.vivos.set(chave, (e = { k: 0, t }));
    }
    const passo = Math.max(0, t - e.t) / DURA;
    e.t = t;
    e.sim = sim;
    e.k = Math.min(1, Math.max(0, e.k + (sim ? passo : -passo)));
    if (!sim && e.k === 0) this.vivos.delete(chave);
    return e.k * e.k * (3 - 2 * e.k);
  }
  limpar() {
    this.vivos.clear();
  }
}
