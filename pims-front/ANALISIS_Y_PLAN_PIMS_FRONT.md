# Análisis y Plan Técnico del Frontend PIMS

## Resumen del Proyecto
- Frontend en Angular 20 con componentes standalone y routing basado en `Routes`.
- UI con PrimeNG, temas de PrimeUIX y uso de Chart.js para visualizaciones.
- Comunicación con backend ya existente (rutas bajo `/PIMS`) mediante utilidades HTTP centralizadas.
- Proxy de desarrollo configurado para `/PIMS` hacia `http://localhost:8084` ([proxy.conf.json](file:///c:/Users/Pepe/Documents/pims-front/Pims-Front/pims-front/proxy.conf.json)).

## Stack y Entradas
- Angular CLI 20.3.5, TypeScript 5.9.x ([package.json](file:///c:/Users/Pepe/Documents/pims-front/Pims-Front/pims-front/package.json)).
- Bootstrap de la app: [main.ts](file:///c:/Users/Pepe/Documents/pims-front/Pims-Front/pims-front/src/main.ts), [App](file:///c:/Users/Pepe/Documents/pims-front/Pims-Front/pims-front/src/app/app.ts).
- Configuración de proveedores: [app.config.ts](file:///c:/Users/Pepe/Documents/pims-front/Pims-Front/pims-front/src/app/app.config.ts).
- Ruteo principal: [app.routes.ts](file:///c:/Users/Pepe/Documents/pims-front/Pims-Front/pims-front/src/app/app.routes.ts).
- Estilos globales: [styles.scss](file:///c:/Users/Pepe/Documents/pims-front/Pims-Front/pims-front/src/styles.scss).

## Estructura de Código
- Layout principal con menú y barra lateral: [main-layout.ts](file:///c:/Users/Pepe/Documents/pims-front/Pims-Front/pims-front/src/app/layouts/main-layout/main-layout.ts).
- Módulos funcionales (standalone):
  - Dashboard: [dashboard.ts](file:///c:/Users/Pepe/Documents/pims-front/Pims-Front/pims-front/src/app/modules/dashboard/dashboard.ts)
  - Clientes: [clientes.ts](file:///c:/Users/Pepe/Documents/pims-front/Pims-Front/pims-front/src/app/modules/clientes/clientes.ts)
  - Usuarios: [usuarios.ts](file:///c:/Users/Pepe/Documents/pims-front/Pims-Front/pims-front/src/app/modules/usuarios/usuarios.ts)
  - Reportes, indicadores, nutrición, psicología, etc. en `src/app/modules/*`
- Shared reutilizable:
  - Buscador: [buscador.ts](file:///c:/Users/Pepe/Documents/pims-front/Pims-Front/pims-front/src/app/shared/buscador/buscador.ts)
  - Modales Cliente/Usuario: [modal-cliente.ts](file:///c:/Users/Pepe/Documents/pims-front/Pims-Front/pims-front/src/app/shared/modals/cliente/modal-cliente.ts), [modal-usuario.ts](file:///c:/Users/Pepe/Documents/pims-front/Pims-Front/pims-front/src/app/shared/modals/usuario/modal-usuario.ts)
  - Menú/Sidebar: [menubar.ts](file:///c:/Users/Pepe/Documents/pims-front/Pims-Front/pims-front/src/app/shared/menubar/menubar.ts), [sidebar.ts](file:///c:/Users/Pepe/Documents/pims-front/Pims-Front/pims-front/src/app/shared/sidebar/sidebar.ts)
- Core/Servicios y utilidades:
  - Autenticación y bloqueo: [auth.ts](file:///c:/Users/Pepe/Documents/pims-front/Pims-Front/pims-front/src/app/core/services/auth.ts), guard: [auth.guard.ts](file:///c:/Users/Pepe/Documents/pims-front/Pims-Front/pims-front/src/app/core/services/auth.guard.ts)
  - HTTP y helpers: [http-utils.ts](file:///c:/Users/Pepe/Documents/pims-front/Pims-Front/pims-front/src/app/core/utils/http-utils.ts)
  - Combos y clientes: [combos.service.ts](file:///c:/Users/Pepe/Documents/pims-front/Pims-Front/pims-front/src/app/core/services/combos.service.ts), [clientes.service.ts](file:///c:/Users/Pepe/Documents/pims-front/Pims-Front/pims-front/src/app/core/services/clientes.service.ts)
  - Config en runtime: [runtime-config.ts](file:///c:/Users/Pepe/Documents/pims-front/Pims-Front/pims-front/src/app/core/runtime-config.ts)
  - Guías internas existentes: [GUIA_DESARROLLO_MAESTRA.md](file:///c:/Users/Pepe/Documents/pims-front/Pims-Front/pims-front/GUIA_DESARROLLO_MAESTRA.md)

## Flujo de Autenticación y Acceso
- Login via POST a `/PIMS/AccesoWebApp?bnd=1` desde [auth.ts](file:///c:/Users/Pepe/Documents/pims-front/Pims-Front/pims-front/src/app/core/services/auth.ts#L303-L342).
- Estado de sesión y bloqueo mediante `localStorage/sessionStorage` y señales.
- Guard funcional controla acceso y redirección: [auth.guard.ts](file:///c:/Users/Pepe/Documents/pims-front/Pims-Front/pims-front/src/app/core/services/auth.guard.ts).
- El layout muestra overlay de bloqueo (lock) mientras mantiene rutas cargadas en background.

## Comunicación con Backend
- Utilidad HTTP centralizada que normaliza headers y parsing; soporta `FormData` y JSON: [http-utils.ts](file:///c:/Users/Pepe/Documents/pims-front/Pims-Front/pims-front/src/app/core/utils/http-utils.ts).
- Los servicios de dominio (clientes/combos) consumen endpoints `/PIMS/*` y mapean respuestas flexibles.
- Configuración de base URL en runtime vía `assets/env-config.json` según [runtime-config.ts](file:///c:/Users/Pepe/Documents/pims-front/Pims-Front/pims-front/src/app/core/runtime-config.ts) (ver “Brechas”).

## Observaciones de Configuración
- `angular.json` ya incluye `src/assets/**` como assets; habilita runtime-config y otros recursos ([angular.json](file:///c:/Users/Pepe/Documents/pims-front/Pims-Front/pims-front/angular.json)).
- `styles.scss` importa `primeicons` y capas CSS; PrimeNG/PrimeUIX están operativos tras instalación de dependencias.
- PrimeNG configurado con tema según PrimeUIX; dependencias actualizadas en `package.json`.
- `Swal` migrado a importación formal `import Swal from 'sweetalert2'` en módulos clave.

## Brechas Técnicas

### Resueltas
- Dependencias faltantes instaladas: primeng, primeicons, @primeuix/themes, chart.js, sweetalert2.
- Assets `src/assets/**` incluidos en `angular.json` y habilitado `env-config.json` para runtime-config.
- Guard de autenticación migrado a `inject(Router)` y eliminado uso de `window`.
- Temas/estilos PrimeNG/PrimeUIX configurados y verificados; PrimeIcons cargando correctamente.
- SweetAlert migrado a importación formal en módulos clave; sin globales.

### Pendientes
- Presupuestos (budgets) de Angular excedidos en bundle y algunos SCSS; requiere ajuste de budgets y/o lazy loading.
- Advertencia CommonJS de `sweetalert2`; considerar `allowedCommonJsDependencies` o versión ESM.
- Testing insuficiente: agregar pruebas para `http-utils`, `auth`, flujos de modales (tratamiento, vigencia).
- Optimización de carga inicial: lazy loading para módulos pesados (Dashboard, Clientes, Usuarios).
- Estrategia de configuración: consolidar uso entre `environments` y `runtime-config`.

## Plan de Tareas Priorizado

### Alta
- Ajustar budgets de Angular y habilitar lazy loading en módulos grandes (Dashboard, Clientes, Usuarios).
- Configurar `allowedCommonJsDependencies` para `sweetalert2` o migrar a versión ESM compatible.
- Implementar servicio central de notificaciones/toasts y homogenizar manejo de errores desde `http-utils`.
- Validar y documentar headers críticos en HTTP (`X-Requested-With`, charset) con backend.
- Añadir pruebas unitarias mínimas para `auth`, `http-utils` y flujos de modales (tratamiento, vigencia).
- Consolidar estrategia de configuración entre `environments` y `runtime-config` y documentarla.

### Media
- Revisar sesión y bloqueo para estados edge (multi-tab, timeouts) y consolidar overlay.
- Optimizar carga de gráficos (Chart.js) por ruta y evaluar code-splitting adicional.
- Mejorar accesibilidad en formularios y componentes (labels/aria).
- Documentar contratos de backend para tratamientos sin dosis/tabletas y definir placeholders.

### Baja
- Accesibilidad (roles/aria) y i18n básico en plantillas.
- Optimización de tablas (trackBy, virtualización en listados grandes).
- Consolidar documentación interna: integrar esta guía con la existente en [GUIA_DESARROLLO_MAESTRA.md](file:///c:/Users/Pepe/Documents/pims-front/Pims-Front/pims-front/GUIA_DESARROLLO_MAESTRA.md).

## Recomendaciones de Implementación
- Scripts de desarrollo:
  - `npm start` usa proxy para `/PIMS`; preferir endpoints relativos (`/PIMS/...`) en desarrollo.
  - Para producción sin proxy, usar `assets/env-config.json` con `backendUrl` y `http-utils` construye la URL completa.
- Estándares:
  - Mantener componentes standalone con `CommonModule` y módulos de PrimeNG en `imports`.
  - Normalizar respuestas en servicios (data, total) y reutilizar `BuscadorBaseService`.
- Pruebas:
  - Usar Karma/Jasmine ya configurados (`ng test`); crear specs para servicios y guards críticos.

## Próximos Pasos Sugeridos
- Mantener dependencias actualizadas y verificar build/servido.
- Consolidar `env-config.json` bajo `src/assets` para despliegues sin proxy.
- Revisar `auth.guard` y notificaciones para escenarios edge.
- Evaluar lazy loading y revisar performance inicial.
- Crear pruebas unitarias mínimas para asegurar regresiones controladas.

## Actualizaciones y Cambios Recientes

### Implementado
- Dependencias instaladas y configuradas: primeng, primeicons, @primeuix/themes, chart.js, sweetalert2 ([package.json](file:///c:/Users/Pepe/Documents/pims-front/Pims-Front/pims-front/package.json)).
- Inclusión de `src/assets/**` en `angular.json` para habilitar runtime-config y recursos estáticos.
- Migración de `Swal` global a importación formal en Login, Dashboard y modales.
- Refactor de `auth.guard.ts` para usar `inject(Router)` y eliminar dependencias de `window`.
- Ajuste de `styles.scss` para capas y carga de PrimeIcons.
- Unificación de login en Angular usando `Auth.loginBackend` y manejo de mensajes de error robusto ([login.ts](file:///c:/Users/Pepe/Documents/pims-front/Pims-Front/pims-front/src/app/modules/login/login.ts), [auth.ts](file:///c:/Users/Pepe/Documents/pims-front/Pims-Front/pims-front/src/app/core/services/auth.ts)).
- Dashboard: manejo de validación inicial sin bloquear UI; retorno consistente de `{ success, data }` ([dashboard.ts](file:///c:/Users/Pepe/Documents/pims-front/Pims-Front/pims-front/src/app/modules/dashboard/dashboard.ts)).
- Modal Cliente:
  - Mapeo corregido de Especialidad del médico a `especialidadMedico`.
  - Campo Iniciales enlazado a `iniciales` y cálculo robusto tolerando faltantes y acentos.
  - Presentación de medicamento enlazada a `idPresentacionMedicamento`; dependientes Frascos/Jeringa se muestran según selección.
  - Lógica de “Otra vigencia de folio (meses)” actualizada para calcular fecha con fallback entre `fechaInicioTratamiento` y `fechaFolioAprobacion`.
  - Tratamiento oncología: carga de detalle (dosis/tabletas) mapeada a `dosisOncologia` y `tabletasPorDia`.

### Observaciones de Build
- Presupuestos (budgets) de Angular excedidos en bundle inicial y algunos SCSS; evaluar ajuste de budgets o lazy loading.
- Advertencia por dependencia CommonJS de `sweetalert2`; considerar `allowedCommonJsDependencies` o revisar versión ESM compatible.

### Pendientes Relevantes
- Añadir pruebas unitarias para `auth`, `http-utils`, y flujos de modales críticos (tratamiento, vigencia).
- Revisar contratos del backend para tratamientos que no devuelven dosis/tabletas y documentar casos vacíos.
- Optimizar tamaño inicial: lazy loading en módulos pesados, división de dependencias y revisión de estilos.

---

Este documento complementa y no sustituye la guía interna existente. Úsalo como hoja de ruta para cerrar brechas y estructurar el trabajo del frontend PIMS.
