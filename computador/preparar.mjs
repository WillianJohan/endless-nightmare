// Junta em computador/jogo/ os arquivos do jogo que vão dentro do aplicativo.
// Serve no repositório do código (arquivos na raiz) e no do site (arquivos em v/<versão>/, como o index.html aponta).
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const RAIZ = join(import.meta.dirname, '..');
const JOGO = join(import.meta.dirname, 'jogo');
const PASTAS = ['arte', 'nucleo', 'tela', 'vendor'];

const pagina = await readFile(join(RAIZ, 'index.html'), 'utf8');
const versao = pagina.match(/src="(v\/[0-9a-f]+\/)tela\//)?.[1] ?? '';
await rm(JOGO, { recursive: true, force: true });
await mkdir(JOGO);
for (const p of PASTAS) await cp(join(RAIZ, versao, p), join(JOGO, p), { recursive: true });
for (const p of ['icones', 'jogo.webmanifest']) await cp(join(RAIZ, p), join(JOGO, p), { recursive: true });
await writeFile(join(JOGO, 'index.html'), versao ? pagina.replaceAll(`"${versao}`, '"') : pagina);
// o pacote só aceita três números, até 65535 no Windows: 261228.1432 vira 26.1228.1432, que continua crescendo a cada publicação
const numero = pagina.match(/name="versao" content="(\d\d)(\d{4})\.(\d{4})"/)?.slice(1).map(Number);
if (numero) {
  const pacote = join(import.meta.dirname, 'package.json');
  const p = JSON.parse(await readFile(pacote, 'utf8'));
  p.version = numero.join('.');
  await writeFile(pacote, `${JSON.stringify(p, null, 2)}\n`);
}
console.log(`jogo preparado (${versao || 'código'})`);
