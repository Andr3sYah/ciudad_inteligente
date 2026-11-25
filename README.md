# Evaluador inteligente de barrios de Medellín

Plataforma pública de inteligencia urbana con Next.js, PostgreSQL en Neon y PostGIS.

## Arranque local

Con Node.js 20.20 o posterior y npm:

```sh
npm ci
npm run dev
```

Abre [localhost:3000](http://localhost:3000). La página inicial de arranque funciona sin credenciales. La configuración prevista para el núcleo se documenta en `.env.example`.

## Verificación

```sh
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install --only-shell chromium
npm run test:e2e
```

Playwright arranca la compilación de producción en el puerto local 3190. En Linux CI se instalan también las dependencias de Chromium con `--with-deps`.

- [Plan y criterios de aceptación](PLAN.md)
- [Progreso](PROGRESS.md) y [decisiones](DECISIONS.md)
- [Fuentes de datos](docs/DATA_SOURCES.md)
- [Arquitectura](docs/ARCHITECTURE.md), [base de datos](docs/DATABASE.md) y [metodología](docs/SCORING_METHODOLOGY.md)
- [Limitaciones](docs/KNOWN_ISSUES.md)

## Verificar la fuente de límites

Ejecuta `npm run geo:import` para descargar y conciliar los límites sin conexión a la base. Con `npm run geo:import -- --stage`, define antes `DATABASE_URL_INGEST` en el entorno del proceso con un login del rol de ingesta. Ese comando solo guarda borradores. Consulta [las migraciones y la prueba PostGIS](docs/DATABASE.md).

## Antes de desplegar en Vercel

Los pushes a Git tienen desactivado el despliegue automático mediante vercel.json. Cuando esté lista la configuración de producción, el despliegue será un paso explícito.

- [ ] Probar DATABASE_URL con un login del rol ciudad_reader en la base de producción.
- [ ] Verificar DATABASE_URL_DIRECT para aplicar migraciones fuera del proceso web.
- [ ] Verificar DATABASE_URL_INGEST para la sincronización mediante un login de ingesta.
- [ ] Confirmar las variables de autenticación y sincronización que consuma la aplicación. AUTH_SECRET y SYNC_SECRET son nombres reservados en el plan.
- [ ] Confirmar publicación autorizada de la cartografía, build y pruebas de humo antes de desplegar.

Ejecuta npm run check:deployment para probar desde el entorno actual las conexiones y los permisos de Neon en modo lectura, y comprobar la presencia de variables reservadas de autenticación y sincronización. El resultado imprime los nombres y estados, sin valores.

El mapa base está en /mapa. La búsqueda y las fichas usan únicamente territorios publicados con licencia registrada. Si la cartografía todavía no está disponible, el mapa base se puede navegar. Véanse los [avisos de terceros](docs/THIRD_PARTY_NOTICES.md).
