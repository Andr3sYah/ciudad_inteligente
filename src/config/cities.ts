export const cities = [
  { slug: "bogota", name: "Bogotá", department: "Distrito Capital", center: [4.665, -74.09], dataUrl: "https://datosabiertos.bogota.gov.co/" },
  { slug: "medellin", name: "Medellín", department: "Antioquia", center: [6.25, -75.57], dataUrl: "https://medata.app.medellin.gov.co/" },
  { slug: "envigado", name: "Envigado", department: "Antioquia", center: [6.171, -75.587], dataUrl: "https://sigeme.envigado.gov.co/mapgis9/mapa.jsp?aplicacion=4&css=resources%2Fapp_envigado.css" },
  { slug: "itagui", name: "Itagüí", department: "Antioquia", center: [6.173, -75.614], dataUrl: "https://itagui.gov.co/transparencia/datos_abiertos/0/" },
  { slug: "cali", name: "Cali", department: "Valle del Cauca", center: [3.437, -76.522], dataUrl: "https://www.cali.gov.co/boletines/publicaciones/194203/consulta-los-datos-abiertos-de-santiago-de-cali/" },
  { slug: "barranquilla", name: "Barranquilla", department: "Atlántico", center: [10.975, -74.806], dataUrl: "https://barranquilla.gov.co/publicacion-de-datos-abiertos" },
  { slug: "cartagena", name: "Cartagena", department: "Bolívar", center: [10.39, -75.49], dataUrl: "https://datosabiertos.cartagena.gov.co/" },
  { slug: "bucaramanga", name: "Bucaramanga", department: "Santander", center: [7.12, -73.12], dataUrl: "https://www.bucaramanga.gov.co/atencion-y-servicios-a-la-ciudadania/centro-de-analitica-de-datos/" },
] as const;

export const additionalCities = cities.filter(({ slug }) => slug !== "medellin");
