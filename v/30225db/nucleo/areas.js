// Até onde cada construção age, em blocos: o que a tela mostra enquanto se escolhe o lugar dela. Só lê os números que as regras usam.
import { CIDADE_SUA } from './dados/cidade.js';
import { GOLEM_DE_BASE } from './dados/golem.js';
import { ITENS, PECAS } from './dados/itens.js';
import { OLHO_VE } from './dados/pecas/circuito.js';
import { PONTINHO } from './dados/pontinhos.js';
import { REBANHO } from './dados/criacao.js';
import { BASE_PERTO } from './dados/regras.js';
import { soDela } from './maquinas.js';

// as construções de que alguma receita precisa por perto
const OFICINAS = new Set([...Object.values(ITENS), ...Object.values(PECAS)].map((d) => (d.banca === true ? 'bancada' : d.banca)).filter(Boolean));

// [{ r, de }], da maior para a menor. `de`: 'cidade', 'oficina', 'bau', 'luz', 'defesa', 'olho', 'cesto', 'criacao' ou 'raio'
export function areasDe(tipo) {
  const d = PECAS[tipo];
  const l = [];
  if (d.funda) l.push({ r: CIDADE_SUA.raio, de: 'cidade' });
  if (OFICINAS.has(tipo)) l.push({ r: BASE_PERTO, de: 'oficina' });
  else if (d.guarda && !d.minera && !d.ninho && !soDela(tipo)) l.push({ r: BASE_PERTO, de: 'bau' });
  if (d.luz) l.push({ r: d.luz.raio, de: 'luz' });
  if (d.torre) l.push({ r: d.torre.alcance, de: 'defesa' });
  if (d.golem) l.push({ r: GOLEM_DE_BASE.territorio, de: 'defesa' });
  if (d.aciona === 'olho') l.push({ r: OLHO_VE, de: 'olho' });
  if (d.cesto) l.push({ r: PONTINHO.casa, de: 'cesto' });
  if (d.cocho || d.ninho) l.push({ r: REBANHO.acha, de: 'criacao' });
  if (d.paraRaio) l.push({ r: d.paraRaio, de: 'raio' });
  return l.sort((a, b) => b.r - a.r);
}
