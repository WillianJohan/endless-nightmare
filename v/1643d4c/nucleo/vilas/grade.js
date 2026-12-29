// O que o montador e os traçados dividem sobre a grade de blocos.
export const LADOS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
export const AO_REDOR = [...LADOS, [1, 1], [1, -1], [-1, 1], [-1, -1]];
export const k = (x, z) => `${x},${z}`;
