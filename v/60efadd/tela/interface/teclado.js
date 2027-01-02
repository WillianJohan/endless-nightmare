// Teclado desenhado na tela, para escrever nome, mundo, semente e código só com o controle. O teclado de verdade continua valendo.
import { el } from './base.js';
import { glifo } from '../entrada/glifos.js';
import { foco } from './foco.js';

const LETRAS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const DO_CODIGO = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // o mesmo alfabeto da sala: sem 0, O, 1, I e L
let aberto = null;

export function abrirTeclado(campo, { rotulo, aoPronto } = {}) {
  fecharTeclado();
  const codigo = campo.id === 'codigo';
  const max = campo.maxLength > 0 ? campo.maxLength : 40;
  const antes = campo.value;
  let texto = codigo ? '' : antes;
  let maiuscula = true;
  const visor = el('output.visor', { 'data-teste': 'visor' });
  const teclas = el(`.teclas${codigo ? '.docodigo' : ''}`);
  const escreve = () => {
    visor.textContent = texto || (codigo ? '_____' : ' ');
    campo.value = texto;
    campo.dispatchEvent(new Event('input', { bubbles: true }));
  };
  const pronto = (vale = true) => {
    if (!vale) {
      texto = antes;
      escreve();
    }
    fecharTeclado();
    foco.por(campo);
    if (vale) {
      campo.dispatchEvent(new CustomEvent('pronto'));
      aoPronto?.(texto);
    }
  };
  const poe = (c) => {
    if (texto.length >= max) return;
    texto += c;
    escreve();
    if (codigo && texto.length === max) pronto();
  };
  const apaga = () => {
    texto = texto.slice(0, -1);
    escreve();
  };
  const desenha = () => {
    teclas.replaceChildren(
      ...[...(codigo ? DO_CODIGO : LETRAS)].map((c) => {
        const l = codigo || maiuscula ? c : c.toLowerCase();
        return el('button', { 'data-foco': `letra:${c}`, onclick: () => poe(l) }, l);
      }),
    );
  };
  const acao = (nome, a, fn) => el('button.larga', { 'data-foco': `letra:${a}`, onclick: fn }, ...glifo(a, 'controle'), nome);
  const trocaCaixa = () => {
    maiuscula = !maiuscula;
    desenha();
  };
  const caixa = el(
    '.tecladotela',
    { role: 'dialog', ariaLabel: rotulo ?? 'Teclado' },
    el(
      '.folha.papel',
      {},
      el('h2', {}, rotulo ?? (codigo ? 'Código da sala' : 'Escreva')),
      visor,
      teclas,
      el(
        '.acoes',
        {},
        !codigo && el('button.larga', { 'data-foco': 'letra:caixa', onclick: trocaCaixa }, 'aA'),
        !codigo && acao('Espaço', 'espacoTexto', () => poe(' ')),
        acao('Apagar', 'apagar', apaga),
        acao('Pronto', 'pronto', () => pronto()),
      ),
    ),
  );
  desenha();
  document.body.append(caixa);
  aberto = {
    caixa,
    apagar: apaga,
    espaco: () => !codigo && poe(' '),
    pronto: () => pronto(),
    voltar: () => pronto(false),
    // o teclado de verdade: devolve true se a tecla foi usada aqui
    digitar(e) {
      const letra = e.key;
      if (e.code === 'Backspace') apaga();
      else if (e.code === 'Escape') pronto(false);
      else if (letra.length === 1) {
        const c = codigo ? letra.toUpperCase() : letra;
        if (!codigo || DO_CODIGO.includes(c)) poe(c);
      } else return false;
      e.preventDefault();
      return true;
    },
  };
  escreve();
  foco.esquecer();
  foco.atualizar(true);
}
export function fecharTeclado() {
  aberto?.caixa.remove();
  aberto = null;
}
export const noTeclado = (metodo, k) => aberto?.[metodo]?.(k);
