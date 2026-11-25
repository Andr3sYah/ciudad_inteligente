# Base de datos

PostgreSQL en Neon. F2-02 verificó una consulta de solo lectura por conexión directa y por pool sobre PostgreSQL 18.7. La base configurada anuncia PostGIS 3.6.4. Las pruebas de escritura usaron un contenedor aislado con PostgreSQL 17 y PostGIS 3.5.

## Aplicar la migración

Configura `DATABASE_URL_DIRECT` en el entorno del proceso con la URL directa del entorno elegido. Usa el propietario de migración con permiso para instalar PostGIS y crear roles. Desde la raíz, con el cliente `psql`:

```sh
psql -X "$DATABASE_URL_DIRECT" -f db/migrate.sql
```

En PowerShell usa `$env:DATABASE_URL_DIRECT` para referenciar la variable del entorno. El lanzador registra las versiones y serializa las migraciones con un bloqueo transaccional. La versión 1 crea el esquema `ciudad`, las referencias de ciudad, fuente y territorio, la jerarquía y el índice GiST.

Concede `ciudad_reader` al login del servidor para lecturas públicas y `ciudad_ingest` al login de importación. Mantén fuera de esos logins la titularidad de las tablas. RLS filtra los borradores para el lector. La función `ciudad.territories_in_bounds` usa un filtro fijo de publicación y la ventana espacial para permitir el índice GiST bajo el rol de lectura. El borrado se reserva a operaciones de mantenimiento.

## Prueba aislada

Usa una base PostGIS de prueba vacía, aplica dos veces `db/migrate.sql` y ejecuta `psql -X "$DATABASE_URL_DIRECT" -f tests/integration/reference.sql`. El script comprueba permisos, RLS, integridad y plan espacial. Revierte todos sus datos de prueba.

La versión 2 añade la bitácora privada ciudad.geo_sync_runs. El rol de ingesta puede registrar y consultar ejecuciones y el lector público carece de acceso. Cada corrida confirmada guarda tiempos, resultado y conteos sin almacenar secretos ni mensajes del proveedor. La ingesta territorial y su entrada de éxito se confirman juntas. El punto de restauración permite revertir escrituras parciales y guardar el resultado de error en la misma transacción.
