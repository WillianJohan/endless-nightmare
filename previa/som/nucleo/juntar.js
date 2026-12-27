// Junta os pedaços de um registro (um objeto por arquivo) e recusa nome repetido, para um assunto não apagar o outro sem aviso.
export function juntar(oQue, ...partes) {
  const tudo = {};
  for (const parte of partes) {
    for (const [nome, valor] of Object.entries(parte)) {
      if (Object.hasOwn(tudo, nome)) throw new Error(`${oQue} repetido: ${nome}`);
      tudo[nome] = valor;
    }
  }
  return tudo;
}
