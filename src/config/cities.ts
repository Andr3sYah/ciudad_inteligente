export const cities = [
  { slug: "bogota", name: "Bogotá", department: "Distrito Capital", center: [4.665, -74.09], dataUrl: "https://datosabiertos.bogota.gov.co/" },
  { slug: "medellin", name: "Medellín", department: "Antioquia", center: [6.25, -75.57], dataUrl: "https://medata.app.medellin.gov.co/" },
  { slug: "envigado", name: "Envigado", department: "Antioquia", center: [6.171, -75.587], dataUrl: "https://sigeme.envigado.gov.co/mapgis9/mapa.jsp?aplicacion=4&css=resources%2Fapp_envigado.css" },
  { slug: "itagui", name: "Itagüí", department: "Antioquia", center: [6.173, -75.614], dataUrl: "https://itagui.gov.co/transparencia/datos_abiertos/0/" },
  { slug: "bello", name: "Bello", department: "Antioquia", center: [6.337, -75.558], dataUrl: "https://datos.bello.gov.co/" },
  { slug: "sabaneta", name: "Sabaneta", department: "Antioquia", center: [6.151, -75.616], dataUrl: "https://sabaneta.gov.co/instrumentos/datos-abiertos" },
  { slug: "cali", name: "Cali", department: "Valle del Cauca", center: [3.437, -76.522], dataUrl: "https://www.cali.gov.co/boletines/publicaciones/194203/consulta-los-datos-abiertos-de-santiago-de-cali/" },
  { slug: "barranquilla", name: "Barranquilla", department: "Atlántico", center: [10.975, -74.806], dataUrl: "https://barranquilla.gov.co/publicacion-de-datos-abiertos" },
  { slug: "cartagena", name: "Cartagena", department: "Bolívar", center: [10.39, -75.49], dataUrl: "https://datosabiertos.cartagena.gov.co/" },
  { slug: "bucaramanga", name: "Bucaramanga", department: "Santander", center: [7.12, -73.12], dataUrl: "https://www.bucaramanga.gov.co/atencion-y-servicios-a-la-ciudadania/centro-de-analitica-de-datos/" },
  { slug: "manizales", name: "Manizales", department: "Caldas", center: [5.067, -75.518], dataUrl: "https://manizales.gov.co/transparencia-y-acceso-informacion-publica/publicacion-datos-abiertos/" },
  { slug: "armenia", name: "Armenia", department: "Quindío", center: [4.534, -75.681], dataUrl: "https://www.armenia.gov.co/atencion-y-servicio-a-la-ciudadania/datos-abiertos" },
  { slug: "pereira", name: "Pereira", department: "Risaralda", center: [4.814, -75.695], dataUrl: "https://www.pereira.gov.co/publicaciones/3342/datos-abiertos/" },
  { slug: "santa-marta", name: "Santa Marta", department: "Magdalena", center: [11.24, -74.21], dataUrl: "https://santamarta.gov.co/datos-abiertos" },
  { slug: "villavicencio", name: "Villavicencio", department: "Meta", center: [4.15, -73.64], dataUrl: "https://villavicencio.gov.co/consulta/datos-abiertos/" },
  { slug: "cucuta", name: "Cúcuta", department: "Norte de Santander", center: [7.89, -72.50], dataUrl: "https://ide.cucuta.gov.co/ideep_datos_abiertos/" },
] as const;

export const additionalCities = cities.filter(({ slug }) => slug !== "medellin");
