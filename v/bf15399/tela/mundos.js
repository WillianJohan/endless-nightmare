// O que o menu faz com os mundos guardados: jogar, criar, apagar, baixar e restaurar.
import { Mundo } from '../nucleo/mundo.js';
import { exportar, importar } from '../nucleo/salvo.js';
import * as salvar from './salvar.js';
import { app, estado } from './estado.js';
import { comecar, destrancar, trancar } from './partida.js';

export const { listar } = salvar;

export async function apagar(id) {
  const { menu } = app;
  if (!(await trancar(id))) return;
  await salvar.apagar(id);
  destrancar();
  menu.mundos();
}
export async function jogar(id) {
  const { menu } = app;
  if (!(await trancar(id))) return;
  try {
    comecar(new Mundo({ ...(await salvar.carregar(id)), comViajantes: true }));
  } catch {
    destrancar();
    menu.inicio('Não consegui abrir esse mundo.');
  }
}
export async function criar(nome, semente, dificuldade) {
  const { menu } = app;
  const m = new Mundo({ id: salvar.novoId(), nome, dificuldade, semente: semente || Math.random().toString(36).slice(2, 10), comViajantes: true });
  salvar.pedirGarantia();
  try {
    await salvar.gravar(m);
  } catch {
    menu.inicio('O navegador não deixou salvar o mundo. Pode ser falta de espaço ou janela anônima.');
    return;
  }
  await trancar(m.id);
  comecar(m);
}
export async function restaurar(arquivo) {
  const { menu } = app;
  try {
    const m = new Mundo({ ...importar(await arquivo.text()), id: salvar.novoId() });
    for (const k of m.terreno.registros.keys()) m.terreno.sujos.add(k);
    await salvar.gravar(m);
    menu.mundos();
  } catch (e) {
    menu.inicio(e.message || 'Não consegui restaurar.');
  }
}
export async function baixar(id) {
  try {
    let cab;
    let registros;
    if (id) ({ registros, ...cab } = await salvar.carregar(id));
    else {
      const { mundo } = estado.partida;
      mundo.guardarTudo();
      cab = mundo.cabecalho();
      registros = [...mundo.terreno.registros];
    }
    const url = URL.createObjectURL(new Blob([exportar(cab, registros)], { type: 'application/json' }));
    const a = Object.assign(document.createElement('a'), {
      href: url,
      download: `${cab.nome.replace(/[^\p{L}\p{N} _-]/gu, '') || 'mundo'} - dia ${cab.dia}.json`,
    });
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  } catch {
    app.painel.aviso('Não consegui baixar o mundo.', 'forte');
  }
}
