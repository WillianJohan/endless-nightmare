// Índice dos itens e das construções. Cada assunto mora num arquivo de itens/ ou de pecas/; assunto novo ganha arquivo e uma
// linha aqui. Os campos: `receita` com `banca` pede bancada perto; `usos` é quanto aguenta antes de quebrar. Nas peças, `luz` é luz
// forte: nasce com tantos segundos e guarda até `max`; `so` limita o combustível.
import { juntar } from '../juntar.js';
import { MATERIAIS } from './itens/materiais.js';
import { COMIDA } from './itens/comida.js';
import { FERRAMENTAS } from './itens/ferramentas.js';
import { ARMAS } from './itens/armas.js';
import { VESTIR } from './itens/vestir.js';
import { TRAJES } from './itens/trajes.js';
import { ACHADOS } from './itens/achados.js';
import { PRATOS } from './itens/pratos.js';
import { FORJADOS } from './itens/forjados.js';
import { METAL } from './itens/metal.js';
import { ESCUDOS } from './itens/escudos.js';
import { FRAGMENTOS } from './itens/fragmentos.js';
import { FAZENDA } from './itens/fazenda.js';
import { FOGUEIRAS } from './pecas/fogueiras.js';
import { OFICINA } from './pecas/oficina.js';
import { DEFESA } from './pecas/defesa.js';
import { MORADIA } from './pecas/moradia.js';
import { LUZES } from './pecas/luzes.js';
import { FORJA } from './pecas/forja.js';
import { FORTES } from './pecas/fortes.js';
import { ADORNOS } from './pecas/adornos.js';
import { PISOS } from './pecas/pisos.js';
import { CASA } from './pecas/casa.js';
import { DA_CIDADE } from './pecas/cidade.js';
import { CIRCUITO } from './pecas/circuito.js';
import { DOS_DUENDES } from './pecas/duendes.js';
import { PLANTIO } from './pecas/plantio.js';
import { FAZENDINHA } from './pecas/fazenda.js';
import { DOS_PONTINHOS } from './pecas/pontinhos.js';
import { CIDADANIA } from './pecas/cidadania.js';

// Tudo o que cabe na bolsa
export const ITENS = juntar('item', MATERIAIS, COMIDA, FERRAMENTAS, ARMAS, VESTIR, TRAJES, ACHADOS, PRATOS, FORJADOS, METAL, ESCUDOS, FRAGMENTOS, FAZENDA);
// Construções
export const PECAS = juntar('peça', FOGUEIRAS, OFICINA, DEFESA, MORADIA, LUZES, FORJA, FORTES, ADORNOS, PISOS, CASA, FAZENDINHA, CIRCUITO, DA_CIDADE, DOS_DUENDES, DOS_PONTINHOS, CIDADANIA, PLANTIO);
