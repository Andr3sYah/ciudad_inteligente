# Progreso

## 25 de noviembre de 2026

- F1 completada. El usuario aprobó el plan. Se verificaron fuentes, credenciales por operación y acceso de solo lectura a Neon.
- F2-01 completada. Next.js App Router, TypeScript estricto, Tailwind, ESLint, Vitest, Playwright y flujo de GitHub Actions. La instalación inicial desde copia limpia, sus pruebas y su build pasaron sin .env. La auditoría inicial motivó una actualización de Vitest a 4.1.12.
- F2-02 completada. Se verificó la URL directa de Neon en lectura. La migración se aplicó dos veces en una base PostgreSQL/PostGIS aislada, con prueba de privilegios, RLS, geometría, jerarquía, versión e índice espacial. Neon no recibió migraciones ni cargas.
- F2-03 validada técnicamente y bloqueada para publicación. La descarga oficial preparó 322 borradores (249 barrios, 16 comunas, 5 corregimientos y 52 veredas) con 33 exclusiones revisadas. La segunda importación modificó cero filas. Queda por verificar la licencia de reutilización y vigencia de la fuente vectorial. F3-01 espera esa validación.
- Revisión final local aprobada con `npm run lint`, `npm run typecheck`, `npm test` (4 pruebas), `npm run build` y `npm run test:e2e` (1 prueba). La última instalación registró cero vulnerabilidades por npm audit. La configuración de CI se añadió al repositorio y queda pendiente de ejecución remota.

Al retomar, revisar [PLAN.md](PLAN.md), el [catálogo de fuentes](docs/DATA_SOURCES.md) y el estado de Git.

## Seguimiento de despliegue

Vercel queda en espera hasta revisar las variables y aprobar el despliegue. Se desactivaron los despliegues automáticos por Git. El comando npm run check:deployment resume la preparación de variables sin imprimir valores. El servicio alternativo de Catastro tiene licencia explícita CC BY 4.0 y sus solicitudes de datos devolvieron HTTP 502. La cartografía de producción sigue pendiente.
