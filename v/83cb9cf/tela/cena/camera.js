// Câmera ortográfica inclinada. `angulo` é o giro em volta de quem joga: ela fica em jogador + d*(sen θ, cos θ).
import * as T from '../../vendor/three/three.module.js';
import { limita } from './matriz.js';

// de pé, a vista de sempre; deitada, o chão some mais longe e se enxerga um terço a mais para a frente
const GRAUS = { dePe: 50, deitada: 35 };
const DIST = 90;
export const LONGE_MAX = 0.3; // o zoom mais afastado: mais que isto, a tela passaria do mundo que está carregado

export class Camera {
  constructor() {
    this.cam = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 300);
    this.alvo = { x: 0, z: 0, sobe: 0 }; // o ponto no meio da tela: no chão, e a altura do piso de quem joga
    this.angulo = 0;
    this.anguloQuer = 0;
    this.zoom = 1;
    this.zoomQuer = 1;
    this.freio = 0; // enquanto o chão de longe não está montado, o zoom não passa daqui para longe
    this.inclina = 0; // 0 de pé, 1 deitada
    this.inclinaQuer = 0;
    this.seno = Math.sin((GRAUS.dePe * Math.PI) / 180);
    this.R = new T.Vector3();
    this.F = new T.Vector3();
    this.Up = new T.Vector3();
    this.treme = 0;
    this.soco = { x: 0, z: 0 }; // tranco numa direção do mundo, que volta sozinho
    this.meiaL = 12.5;
    this.meiaA = 7;
    this.t = 0;
    this.base = [7, 1.78];
  }
  // a tela mudou: em tela pequena cabem menos blocos (tudo fica maior); em pé, garante uma largura mínima
  medir(w, h) {
    const aspecto = w / h;
    let meia = limita(h / 110, 5.2, 7);
    if (meia * aspecto < 6) meia = Math.min(9, 6 / aspecto);
    this.base = [meia, aspecto];
  }
  // do meio ao canto da tela, em blocos do chão
  get alcance() {
    return Math.hypot(this.meiaL, this.meiaA / this.seno);
  }
  // o mesmo, já no zoom que se pediu
  get alcancePedido() {
    return (this.alcance * this.zoom) / this.zoomQuer;
  }
  // `perto`: até onde a tela pode enxergar por enquanto, em blocos; 0 solta
  segurar(perto) {
    this.freio = perto ? (this.alcance * this.zoom) / perto : 0;
  }
  tremer(f) {
    this.treme = Math.max(this.treme, f);
  }
  empurrar(dx, dz, f) {
    this.soco.x = limita(this.soco.x + dx * f, -0.4, 0.4);
    this.soco.z = limita(this.soco.z + dz * f, -0.4, 0.4);
  }
  // `quem`: { x, z, sobe }, já no lugar do térreo
  atualizar(dt, quem, ja, origem) {
    this.t += dt;
    const k = 1 - Math.exp(-dt * 10);
    this.angulo += (this.anguloQuer - this.angulo) * k;
    this.zoom += (Math.max(this.zoomQuer, this.freio) - this.zoom) * k;
    this.inclina += (this.inclinaQuer - this.inclina) * k;
    // chegou: para de vez, em vez de se aproximar para sempre
    if (Math.abs(this.anguloQuer - this.angulo) < 1e-4) this.angulo = this.anguloQuer;
    if (Math.abs(this.inclinaQuer - this.inclina) < 1e-4) this.inclina = this.inclinaQuer;
    const pitch = ((GRAUS.dePe + (GRAUS.deitada - GRAUS.dePe) * this.inclina) * Math.PI) / 180;
    const cosseno = Math.cos(pitch);
    this.seno = Math.sin(pitch);
    const s = Math.sin(this.angulo);
    const c = Math.cos(this.angulo);
    this.F.set(-s, 0, -c);
    this.R.set(c, 0, -s);
    this.Up.copy(this.F).multiplyScalar(this.seno);
    this.Up.y = cosseno;
    // um pouco à frente de quem joga, para ele ficar pouco abaixo do meio
    const x = quem.x + this.F.x * 0.45;
    const z = quem.z + this.F.z * 0.45;
    const q = ja || Math.hypot(x - this.alvo.x, z - this.alvo.z) > 10 ? 1 : 1 - Math.exp(-dt * 7);
    this.alvo.x += (x - this.alvo.x) * q;
    this.alvo.z += (z - this.alvo.z) * q;
    this.alvo.sobe += ((quem.sobe ?? 0) - this.alvo.sobe) * q;
    this.treme *= Math.exp(-dt * 11);
    const volta = Math.exp(-dt * 13);
    this.soco.x *= volta;
    this.soco.z *= volta;
    const { x: sx, z: sz } = this.soco;
    const tx = Math.sin(this.t * 83) * this.treme + sx * this.R.x + sz * this.R.z;
    const ty = Math.cos(this.t * 67) * this.treme + sx * this.Up.x + sz * this.Up.z;
    this.meiaA = this.base[0] / this.zoom;
    this.meiaL = this.meiaA * this.base[1];
    const cam = this.cam;
    cam.left = -this.meiaL;
    cam.right = this.meiaL;
    cam.top = this.meiaA;
    cam.bottom = -this.meiaA;
    const ax = this.alvo.x - origem.x;
    const az = this.alvo.z - origem.z;
    const ay = this.alvo.sobe / cosseno;
    cam.position.set(ax - this.F.x * cosseno * DIST, ay + this.seno * DIST, az - this.F.z * cosseno * DIST);
    cam.up.copy(this.Up);
    cam.lookAt(ax, ay, az);
    cam.position.addScaledVector(this.R, tx).addScaledVector(this.Up, ty);
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
  }
  // posição na tela do ponto (x, z) a `alto` blocos acima, de -1 a 1
  naTela(x, z, alto = 0) {
    const ax = x - this.alvo.x;
    const az = z - this.alvo.z;
    return [(ax * this.R.x + az * this.R.z) / this.meiaL, (ax * this.Up.x + alto - this.alvo.sobe + az * this.Up.z) / this.meiaA];
  }
  // o ponto debaixo de (nx, ny), de -1 a 1, no piso que fica nesta altura
  noChao(nx, ny, sobe = 0) {
    const lado = nx * this.meiaL;
    const frente = (ny * this.meiaA + this.alvo.sobe - sobe) / this.seno;
    return { x: this.alvo.x + this.R.x * lado + this.F.x * frente, z: this.alvo.z + this.R.z * lado + this.F.z * frente };
  }
}
