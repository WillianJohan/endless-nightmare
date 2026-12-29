// O que já se negociou hoje em cada feirinha de duendes: { vila: { dia, feitas: { oferta: vezes } } }. Sem isto, sair e voltar ao
// mundo encheria as bancas de novo. Vem de arquivo: o que estiver torto fica de fora.
const VILA = /^duendes:-?\d{1,7},-?\d{1,7}$/;
const OFERTA = /^\d{1,9}:\d{1,2}:\d{1,2}$/;
const objeto = (v) => v && typeof v === 'object' && !Array.isArray(v);

export function limparFeiras(valor) {
  if (!objeto(valor)) return {};
  const limpo = Object.entries(valor).flatMap(([vila, f]) => {
    if (!VILA.test(vila) || !objeto(f) || !Number.isInteger(f.dia) || !objeto(f.feitas)) return [];
    const feitas = Object.entries(f.feitas).filter(([o, n]) => OFERTA.test(o) && Number.isInteger(n) && n > 0 && n < 100).slice(0, 100);
    return feitas.length ? [[vila, { dia: f.dia, feitas: Object.fromEntries(feitas) }]] : [];
  });
  return Object.fromEntries(limpo.slice(-100));
}
export const feiras = { campo: 'feiras', limpar: limparFeiras };
