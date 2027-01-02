// A busca de caminho de quadrado em quadrado. Quem chama diz por onde se passa e onde acaba: o Pontinho (pontinhos/rota.js) e o golem
// (contornar.js) têm corpos diferentes, e a conta é a mesma.
const VAO = [[1, 0], [0, 1], [-1, 0], [0, -1]]; // na mesma ordem de `beirasDe` (casa.js)

// do quadrado (x0, z0) até o primeiro em que `chegou`. Devolve uma função que olha mais `n` quadrados a cada chamada, para a conta poder se
// dividir em vários passos do mundo, e que responde [{ x, z }, ...] com a partida, null (não há caminho) ou undefined (ainda não acabou).
// `falta(x, z)` é quanto ainda falta, sem exagerar; `dentro(x, z)` limita a área; `livre(x, z)` diz se cabe no quadrado, e
// `passa(x, z, k, u, w)`, se dá para ir de (x, z) ao vizinho `k`, que é (u, w)
export function buscar(x0, z0, { falta, chegou, dentro, passa, livre }) {
  const comeco = { x: x0, z: z0, g: 0, de: null, feito: false, f: falta(x0, z0) };
  const vistos = new Map([[`${x0},${z0}`, comeco]]);
  const fila = [comeco];
  return (n) => {
    for (; fila.length && n > 0; n--) {
      let i = 0;
      for (let k = 1; k < fila.length; k++) if (fila[k].f < fila[i].f) i = k;
      const q = fila[i];
      fila[i] = fila.at(-1);
      fila.pop();
      q.feito = true;
      if (chegou(q.x, q.z)) {
        const lista = [];
        for (let p = q; p; p = p.de) lista.unshift({ x: p.x, z: p.z });
        return lista;
      }
      VAO.forEach(([dx, dz], k) => {
        const [x, z] = [q.x + dx, q.z + dz];
        if (!dentro(x, z)) return;
        const chave = `${x},${z}`;
        const ja = vistos.get(chave);
        const g = q.g + 1;
        if (ja && (ja.feito || ja.g <= g)) return;
        if (!passa(q.x, q.z, k, x, z) || (!ja && !livre(x, z))) return;
        const novo = ja ?? { x, z, feito: false };
        Object.assign(novo, { g, de: q });
        novo.f = g + falta(x, z) * 1.001;
        if (ja) return;
        vistos.set(chave, novo);
        fila.push(novo);
      });
    }
    return fila.length ? undefined : null;
  };
}
