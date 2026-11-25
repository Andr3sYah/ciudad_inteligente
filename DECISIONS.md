# Decisiones técnicas

- **D01. Neon y PostGIS.** Usar PostgreSQL de Neon según confirmación del usuario. La URL existente pasa por el pool; reservar conexión directa para migraciones una vez aprobado el arranque.
- **D02. Territorio jerárquico.** Modelar comuna, corregimiento, barrio y vereda en una tabla tipada para reutilizar el catálogo y añadir ciudades. Conciliar fuentes por códigos y validar la relación padre.
- **D03. Entrega inicial basada en cartografía oficial.** Priorizar GeoMedellín y OSM por la evidencia de acceso. Habilitar cada fuente temática al validar licencia y respuesta utilizable.
- **D04. Sincronización fuera de la navegación.** Ejecutar la recopilación mediante CLI o programador autenticado y servir lecturas desde PostgreSQL.
- **D05. Resultados auditables.** Versionar fórmulas y mostrar cobertura, periodo, procedencia y nivel territorial. Habilitar NLP después de validar la recolección.
