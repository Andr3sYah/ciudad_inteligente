// Anexo DANE «Variación anual del IPC en 2026, según ciudades», columna Octubre.
export const cityInflation = {
  period: "octubre de 2026",
  national: 6.30,
  source: "https://www.dane.gov.co/files/operaciones/IPC/oct2026/anex-IPC-CiudadesAnuales-oct2026.xlsx",
  cities: [
    { slug: "barranquilla", name: "Barranquilla", annual: 6.02 },
    { slug: "bogota", name: "Bogotá", annual: 5.89 },
    { slug: "bucaramanga", name: "Bucaramanga", annual: 7.15 },
    { slug: "cali", name: "Cali", annual: 6.68 },
    { slug: "cartagena", name: "Cartagena", annual: 6.40 },
    { slug: "medellin", name: "Medellín", annual: 7.11 },
  ],
};
