export const projectName = "Ciudad Inteligente Colombia";

export function formatColombianNumber(value: number) {
  return new Intl.NumberFormat("es-CO").format(value);
}
