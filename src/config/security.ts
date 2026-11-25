export const securitySource = {
  dataset: "https://medata.app.medellin.gov.co/node/16668",
  csv: "https://medata.app.medellin.gov.co/sites/default/files/distribution/1-027-23-000305/consolidado_cantidad_casos_criminalidad_por_anio.csv",
  license: "https://creativecommons.org/licenses/by-sa/4.0/",
};

export interface SecurityObservation {
  year: number;
  category: string;
  count: number;
}
