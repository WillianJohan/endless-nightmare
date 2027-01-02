// Os números do povo das vilas que valem em toda parte. O que é de cada lugar (quantos moram, quem são, o que vendem, o que aceitam e
// o que pagam ao delator) fica em `povo`, na ficha dele. Tempo em segundos, distância em blocos.
export const POVO = {
  perto: 30, // a quantos blocos da cerca alguém faz o povo aparecer
  folga: 20, // e quanto mais longe ele some
  volta: 1200, // quem morre é substituído depois disto
  ve: { guarda: 14, morador: 9, dorme: 3 }, // de onde percebem o perigo
  sai: 3, // quanto passam da cerca atrás dele
  recua: 0.3, // com menos que esta parte da vida, corre para casa
  desiste: 4, // sem conseguir chegar no inimigo, larga dele por este tempo
  turno: 55, // quanto um guarda fica em cada posto
  sono: [30, 6], // depois de anoitecer ficam no fogo este tanto, e cada um demora mais isto para ir dormir
  faz: { trabalhar: [0.5, 25, 50], passear: [0.3, 12, 25], prosear: [0.2, 12, 20] }, // [chance, de, até]
  paradinha: 6, // quanto para quando alguém chega perto
  vigia: 9, // de até onde um morador vê quem mexe no baú
  cobra: { ve: 14, cada: 20 }, // de onde o guarda vai até quem deve, e de quanto em quanto fala
  portao: 4, // com a vila fechada, o portão que alguém abriu se fecha depois disto
};
// O estrago que cada coisa põe na conta de quem fez, até `max`. Pagar tudo é o que abre as portas
export const ESTRAGO = { briga: 1, roubo: 1, morte: 3, max: 6 };
// O bandido caguetado que não estava por perto volta para se vingar depois disto. O que assaltou e sumiu ainda pode ser entregue por `lembra`
export const JURA = { volta: [420, 900], lembra: 900, cabem: 20 };
// campo antigo do morador da cidade: a aparência agora vem de `skin` (../../pessoa.js), e isto só continua para o arquivo salvo não perdê-lo
export const ROUPAS = ['lenco', 'barba', 'cabelo', 'gorro', 'coque'];
