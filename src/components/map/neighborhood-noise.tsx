"use client";

import { useId } from "react";
import { noiseReportUrl } from "@/config/noise";
import noise from "@/data/medellin-noise-2022.json";

// Correspondencias entre la lista territorial de la Alcaldía y los nombres de la tabla 7.
export const communeNoiseNames: Readonly<Partial<Record<string, readonly string[]>>> = {
  "01": [
    "Popular", "Aldea Pablo VI", "Carpinelo", "El Compromiso", "Granizal", "La Avanzada",
    "La Esperanza No 2", "Moscú No 2", "San Pablo", "Santo Domingo Savio No 1",
    "Santo Domingo Savio No 2", "Villa Guadalupe",
  ],
  "02": [
    "Santa Cruz", "Andalucía", "La Francia", "La Frontera", "La Isla", "La Rosa", "Moscú No 1",
    "Pablo VI", "Playón de Los Comuneros", "Villa Del Socorro", "Villa Niza",
  ],
  "03": [
    "La Salle", "Campo Valdés No 2", "El Pomar", "El Raizal", "La Cruz", "Las Granjas",
    "Manrique Central No 2", "Manrique Oriental", "Maria Cano Carambolas", "Oriente",
    "San Jose La Cima No 1", "San Jose La Cima No 2", "Santa Inés", "Versalles No 1", "Versalles No 2",
  ],
  "04": [
    "Aranjuez", "Berlín", "Bermejal Los Álamos", "Brasilia", "Campo Valdés No 1", "La Piñuela",
    "Las Esmeraldas", "Manrique Central No 1", "Miranda", "Moravia", "Palermo",
    "San Isidro", "San Pedro", "Sevilla",
  ],
  "05": [
    "Castilla", "Alfonso Lopez", "Belalcázar", "Boyacá", "Caribe", "El Progreso", "Florencia",
    "Francisco Antonio Zea", "Girardot", "Hector Abad Gómez", "Las Brisas", "Tejelo", "Toscana", "Tricentenario",
  ],
  "06": [
    "Doce de Octubre No 1", "Doce de Octubre No 2", "El Progreso No 2", "El Triunfo", "Kennedy",
    "La Esperanza", "Mirador del Doce", "Pedregal", "Picachito", "Picacho", "San Martin de Porras", "Santander",
  ],
  "07": [
    "Robledo", "Altamira", "Aures No 1", "Aures No 2", "Bello Horizonte", "Bosques de San Pablo",
    "Cerro El Volador", "Cordoba", "Cucaracho", "El Diamante", "Facultad de Minas", "Fuente Clara",
    "La Pilarica", "Lopez de Mesa", "Monteclaro", "Nueva Villa de la Iguana", "Olaya Herrera",
    "Pajarito", "Palenque", "San German", "Santa Margarita", "Villa Flora",
  ],
  "08": [
    "Villa Hermosa", "Batallón Girardot", "El Pinal", "Enciso", "La Ladera", "La Libertad", "La Mansión",
    "La Sierra", "Las Estancias", "Llanaditas", "Los Mangos", "San Antonio", "San Miguel", "Sucre",
    "Trece de Noviembre", "Villa Liliam", "Villa Turbay", "Villatina",
  ],
  "09": [
    "Buenos Aires", "Alejandro Echavarria", "Asomadera No 1", "Asomadera No 2", "Asomadera No 3",
    "Barrios de Jesus", "Bombona No 2", "Caicedo", "Cataluña", "El Salvador", "Gerona", "Juan Pablo II",
    "La Milagrosa", "Loreto", "Los Cerros El Vergel", "Miraflores", "Ocho de Marzo",
  ],
  "10": [
    "La Candelaria", "Bombona No 1", "Boston", "Calle Nueva", "Colon", "Corazón de Jesus",
    "El Chagualo", "Estación Villa", "Guayaquil", "Jesus Nazareno", "Las Palmas", "Los Ángeles",
    "Perpetuo Socorro", "Prado", "San Benito", "San Diego", "Villa Nueva",
  ],
  "11": [
    "Laureles", "Bolivariana", "Carlos E Restrepo", "Cuarta Brigada", "El Estadio", "El Velódromo",
    "Florida Nueva", "La Castellana", "Las Acacias", "Lorena", "Los Colores", "Los Conquistadores",
    "Naranjal", "San Joaquín", "Suramericana",
  ],
  "12": [
    "La América", "Calasanz", "Calasanz Parte Alta", "Campo Alegre", "Cristóbal", "El Danubio",
    "Ferrini", "La Floresta", "Los Pinos", "Santa Lucia", "Santa Monica", "Santa Teresita", "Simón Bolivar",
  ],
  "13": [
    "San Javier No 1", "San Javier No 2", "Antonio Nariño", "Belencito", "Betania", "Blanquizal",
    "Eduardo Santos", "El Corazón", "El Pesebre", "El Salado", "El Socorro", "Juan XXIII La Quiebra",
    "La Pradera", "Las Independencias", "Los Alcázares", "Metropolitano", "Nuevos Conquistadores",
    "Santa Rosa de Lima", "Veinte de Julio",
  ],
  "14": [
    "El Poblado", "Alejandria", "Altos del Poblado", "Astorga", "Barrio Colombia", "Castropol",
    "El Castillo", "El Diamante No 2", "El Tesoro", "La Aguacatala", "La Florida", "Lalinde",
    "Las Lomas No 1", "Las Lomas No 2", "Los Balsos No 1", "Los Balsos No 2", "Los Naranjos",
    "Manila", "Patio Bonito", "San Lucas", "Santa Maria de Los Ángeles", "Simesa", "Villa Carlota",
  ],
  "15": [
    "Guayabal", "Campo Amor", "Cristo Rey", "El Rodeo", "La Colina", "Noel", "Parque Juan Pablo II",
    "Santa Fe", "Tenche", "Trinidad",
  ],
  "16": [
    "Belén", "Altavista", "Cerro Nutibara", "Diego Echavarria", "El Nogal - Los Almendros",
    "El Rincón", "Fatima", "Granada", "La Gloria", "La Hondonada", "La Mota", "La Palma",
    "Las Mercedes", "Las Playas", "Las Violetas", "Loma de Los Bernal", "Los Alpes", "Miravalle",
    "Nueva Villa del Aburra", "Rosales", "San Bernardo",
  ],
};
const level = new Intl.NumberFormat("es-CO", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function NeighborhoodNoise({ code, names, neighborhood, onNeighborhoodChange }: {
  code: string;
  names: readonly string[];
  neighborhood?: string;
  onNeighborhoodChange: (name: string) => void;
}) {
  const id = useId();
  const selected = neighborhood && names.includes(neighborhood) ? neighborhood : names[0];
  const matches = noise.filter(({ name }) => name === selected);
  const reading = matches.length === 1 ? matches[0] : undefined;

  return (
    <section aria-labelledby={id + "-title"} className="mt-3 border-t border-emerald-200 pt-3">
      <h3 id={id + "-title"} className="font-semibold">Ruido ambiental por barrio</h3>
      <label htmlFor={id} className="mt-2 block text-xs font-medium">Barrio de la Comuna {Number(code)}</label>
      <select id={id} value={selected} onChange={(event) => onNeighborhoodChange(event.target.value)}
        className="mt-1 w-full rounded-lg border border-emerald-200 bg-white px-2 py-2 text-sm">
        {names.map((name) => <option key={name}>{name}</option>)}
      </select>
      {reading ? (
        <dl className="mt-2 grid grid-cols-2 divide-x divide-emerald-200 rounded-lg bg-white py-2">
          <div className="px-3"><dt className="text-xs text-stone-600">Día</dt><dd className="font-semibold tabular-nums">{reading.day > 0 ? level.format(reading.day) + " dB(A)" : "Sin dato"}</dd></div>
          <div className="px-3"><dt className="text-xs text-stone-600">Noche</dt><dd className="font-semibold tabular-nums">{reading.night > 0 ? level.format(reading.night) + " dB(A)" : "Sin dato"}</dd></div>
        </dl>
      ) : <p className="mt-2 text-xs text-stone-700">Sin lectura conciliada para este barrio.</p>}
      <p className="mt-2 text-xs leading-relaxed text-stone-700">
        Estimación por barrio de 2022. El nivel puede variar entre calles y viviendas.{" "}
        <a className="underline" href={noiseReportUrl + "#page=" + (reading?.page ?? 30)}>Informe del Área Metropolitana</a>.
      </p>
    </section>
  );
}
