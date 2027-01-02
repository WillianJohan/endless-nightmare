// A cidade de quem joga (`m.cidade`, uma por mundo ou null): o que se salva, quem está no mundo e o caminho a pé. Vem depois de `viajantes`:
// quem mora na cidade não pode estar também na lista deles. O relógio é o do mundo, então com o jogo fechado nada acontece aqui.
import { anotarBando, bandidoCaiu, cuidarDoAtaque } from '../cidade/ataque.js';
import { anotarTodos, cuidarDaGente, moradoresNoMundo } from '../cidade/gente.js';
import { chunkNaGrade, cuidarDaGrade } from '../cidade/grade.js';
import { cuidarDasCasas } from '../cidade/casas.js';
import { marcarNoTerreno, mexeu, moveuPeca, olharCarretel } from '../cidade/fundar.js';
import { andarHoras, olharPrazo } from '../cidade/horas.js';
import { anotarQuemVeio, atenderPedidos } from '../cidade/prefeito.js';
import { lembrarQuebrada } from '../cidade/reparos.js';
import { conferirCerca, darNota, primeiroDia } from '../cidade/segura.js';
import { especieDe } from '../derrotas.js';
import { limparCidade } from '../salvo/mundo/cidade.js';

function umSegundo(m) {
  olharCarretel(m);
  olharPrazo(m);
  if (!m.cidade) return;
  anotarQuemVeio(m);
  andarHoras(m);
  if (!m.cidade) return;
  cuidarDoAtaque(m);
  atenderPedidos(m);
  const c = m.cidade;
  // a cerca muda com a obra: vale na nota do amanhecer, mas a tela já mostra
  if (m.grade?.pronta && m.cercaEm !== m.grade.vez) {
    m.cercaEm = m.grade.vez;
    conferirCerca(m);
    mexeu(m);
  }
  if (primeiroDia(c, m.tempo) && c.carretel) darNota(m);
}

export const cidade = {
  nome: 'cidade',
  iniciar(m, dados) {
    m.cidade = limparCidade(dados.cidade);
    Object.assign(m, { casas: null, armazens: null, leitos: new Map(), vagas: 0, vaos: [] }); // o que se vê das casas agora (../cidade/casas.js)
    m.foraDaCidade = new Map(); // quem saiu para trabalhar e sumiu da vista (../cidade/encenar.js)
    m.recolhidos = new Set(); // quem dorme onde não se vê: casa pronta, barraca ou andar de cima
    marcarNoTerreno(m);
    m.grade = null; // o chão por onde os moradores andam (../cidade/grade.js)
    for (const { id } of [...(m.cidade?.gente ?? []), ...(m.cidade?.pedidos ?? [])]) {
      m.viajantes.delete(id);
      m.amigosFora.delete(id);
    }
  },
  passo(m) {
    cuidarDasCasas(m);
    if (m.passos % 20 === 5 && m.cidade) umSegundo(m);
    if (m.passos % 20 === 15 && (m.cidade || m.grade || moradoresNoMundo(m).length)) cuidarDaGente(m);
    cuidarDaGrade(m);
  },
  aoCarregarChunk: chunkNaGrade,
  aoMoverPeca: moveuPeca,
  aoQuebrarPeca: lembrarQuebrada,
  aoDerrotar(m, { quem, por, ajudaram }) {
    if (quem.bando) bandidoCaiu(m, quem, [por, ...ajudaram].filter((o) => o && especieDe(o) === 'pessoa'));
  },
  cabecalho(m) {
    if (!m.cidade) return {};
    anotarTodos(m);
    anotarBando(m);
    return { cidade: structuredClone(m.cidade) };
  },
};
