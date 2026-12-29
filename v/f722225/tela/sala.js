// Jogar com amigos: abrir a sala, entrar pelo código, o link e os motivos de não dar certo.
import { Visita } from './rede/visita.js';
import { abrirSala, entrarNaSala, limparCodigo } from './rede/transporte.js';
import * as salvar from './salvar.js';
import { app, estado } from './estado.js';
import { abrirMenu, encerrar, ligar, ouvir } from './partida.js';

const { prefs } = salvar;
const MOTIVOS = {
  'sala-nao-existe': 'Não achei essa sala. Confira o código com quem criou o mundo.',
  'sem-internet': 'Não consegui falar com a internet. Confira a conexão e tente de novo.',
  'sem-caminho': 'As duas redes não conseguiram se ligar. Tente outra rede, como a do celular.',
  cheia: 'Esse mundo já está com 6 pessoas.',
  versao: 'Vocês estão em versões diferentes do jogo. Os dois precisam atualizar o jogo.',
  fechou: 'Quem criou o mundo saiu. Ele continua salvo com essa pessoa.',
  'outra-aba': 'Você entrou neste mundo por outra aba.',
  caiu: 'A ligação com o mundo caiu.',
  demorou: 'A ligação demorou demais. Tente de novo.',
  sumiu: 'Ele continua salvo com essa pessoa. Se foi a sua internet que caiu, entre de novo com o mesmo código.',
};

export function limparLink() {
  history.replaceState(null, '', location.pathname + location.search);
}

export async function abrirSalaDoMundo() {
  const { menu, painel } = app;
  const p = estado.partida;
  menu.esperando('Abrindo a sala…');
  try {
    const s = await abrirSala();
    if (p !== estado.partida) {
      s.fechar();
      return;
    }
    p.abrir(s);
    estado.codigo = s.codigo;
  } catch (e) {
    painel.aviso(MOTIVOS[e.motivo] ?? MOTIVOS['sem-internet'], 'forte');
  }
  if (p === estado.partida) abrirMenu();
}

// o endereço do aplicativo (jogo://) só existe ali dentro, e o de dentro de outra página (itch.io) muda a cada versão: nos dois o
// convite leva ao site
const SITE = 'https://willianjohan.github.io/stitchlight/';
export const enderecoDoConvite = (codigo, { protocol, origin, pathname }, dentroDeOutra) =>
  `${protocol === 'jogo:' || dentroDeOutra ? SITE : origin + pathname}#${codigo}`;
// dentro de outra página o navegador costuma negar a área de transferência; este jeito antigo ainda passa
function copiarSemPedir(texto) {
  const c = document.createElement('textarea');
  c.value = texto;
  c.readOnly = true;
  c.style.cssText = 'position:fixed;top:0;opacity:0';
  const antes = document.activeElement;
  document.body.append(c);
  c.select();
  const deu = document.execCommand('copy');
  c.remove();
  antes?.focus();
  return deu;
}
export async function copiarLink() {
  const dentroDeOutra = window.self !== window.top;
  const url = enderecoDoConvite(estado.codigo, location, dentroDeOutra);
  try {
    if (dentroDeOutra && copiarSemPedir(url)) return true;
    if (app.controles.toque && navigator.share) {
      await navigator.share({ title: 'Stitchlight', url });
      return true;
    }
    await navigator.clipboard.writeText(url);
    return true;
  } catch {
    return false;
  }
}

let tentando = null;
export async function entrar(texto) {
  const { menu, painel } = app;
  const c = limparCodigo(texto);
  if (c.length !== 5) {
    menu.inicio('O código tem 5 letras ou números.');
    return;
  }
  const vez = {};
  tentando = vez;
  const desiste = () => {
    tentando = null;
    vez.v?.fechar();
    limparLink();
    menu.inicio();
  };
  menu.esperando('Entrando no mundo…', desiste);
  try {
    const link = await entrarNaSala(c);
    if (tentando !== vez) {
      link.fechar();
      return;
    }
    menu.esperando('Entrando no mundo…', desiste);
    vez.v = new Visita(
      link,
      { nome: prefs.get('nome'), cor: prefs.get('cor'), skin: prefs.get('skin'), chave: prefs.get('chave') },
      {
        aoEvento: ouvir,
        reconectar: () => entrarNaSala(c),
        aoPronto(v) {
          if (estado.partida === v) {
            estado.corpo = { x: v.eu.x, z: v.eu.z, a: 0 };
            painel.aviso('Ligação refeita.');
            return;
          }
          if (tentando !== vez) return;
          tentando = null;
          estado.codigo = c;
          ligar(v);
        },
        aoFim(motivo) {
          const jogava = estado.partida === vez.v;
          if (jogava) encerrar();
          else if (tentando !== vez) return;
          tentando = null;
          limparLink();
          if (jogava && (motivo === 'fechou' || motivo === 'sumiu'))
            menu.saiu(motivo === 'sumiu' ? MOTIVOS.sumiu : 'Ele continua salvo com essa pessoa.');
          else menu.inicio(MOTIVOS[motivo] ?? MOTIVOS.caiu);
        },
      },
    );
  } catch (e) {
    if (tentando === vez) {
      tentando = null;
      menu.inicio(MOTIVOS[e.motivo] ?? MOTIVOS['sem-internet']);
    }
  }
}
