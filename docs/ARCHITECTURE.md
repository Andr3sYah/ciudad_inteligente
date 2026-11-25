# Arquitectura propuesta

Una aplicación Next.js con lectura pública y operaciones administrativas restringidas. Los adaptadores TypeScript entregan datos validados con Zod a servicios de ingesta. Los repositorios escriben en Neon/PostGIS. Las rutas públicas consultan datos normalizados y cacheados; React Leaflet, Turf y Recharts los presentan.

Las rutas públicas pueden consultar desde el servidor sin ejecutar sincronizaciones. La CLI y el programador autenticado comparten el servicio de ingesta, con concurrencia limitada, transacciones e historial de ejecuciones. Véanse módulos y controles en el [plan](../PLAN.md).
