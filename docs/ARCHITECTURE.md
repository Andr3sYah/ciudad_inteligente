# Arquitectura propuesta

Una aplicación Next.js con consulta pública sin cuentas y sincronización restringida. Los adaptadores TypeScript entregan datos validados con Zod a servicios de ingesta. Los repositorios escriben en Neon/PostGIS. Las rutas públicas consultan datos normalizados y cacheados; React Leaflet, Turf y Recharts los presentan.

Las rutas públicas pueden consultar desde el servidor sin ejecutar sincronizaciones. La CLI y el programador autenticado comparten el servicio de ingesta, con concurrencia limitada, transacciones e historial de ejecuciones. Véanse módulos y controles en el [plan](../PLAN.md).

## Operación de la ingesta territorial

El CLI y la ruta autenticada comparten el ejecutor de sincronización. El bloqueo consultivo por fuente y ciudad coordina ambos puntos de entrada. Descarga, escritura y bitácora permanecen en el entorno de servidor. El endpoint público del mapa mantiene acceso exclusivo a los polígonos publicados con licencia registrada.

El resumen de la ficha usa un conjunto de datos estructurado por zona, año y fuente. El navegador presenta la proyección y el conteo de transporte de forma determinista. Ese mismo conjunto podrá alimentar un resumen opcional, sujeto a la validación de la configuración de IA y de la salida.
