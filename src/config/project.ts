export const projectName = "Evaluador inteligente de barrios de Medellín";

export function formatColombianNumber(value: number) {
  return new Intl.NumberFormat("es-CO").format(value);
}
