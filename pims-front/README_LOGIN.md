# Login estático y desarrollo (PIMS Front)

Este archivo explica cómo usar el login estático que se añadió en `src/assets/login.html` y cómo asegurarse de que las peticiones al backend no den problemas de CORS en desarrollo.

Resumen
- Página de login estática: `http://localhost:4200/assets/login.html` (o se redirige automáticamente desde `/`)
- Proxy de desarrollo: `proxy.conf.json` reenvía `/PIMS` a `http://localhost:8084` para evitar CORS sin tocar el backend.

Pasos para ejecutar
1. Instala dependencias (si no lo has hecho):

```powershell
npm install
```

2. Arranca el dev-server (usa el proxy):

```powershell
npm start
```

3. Abre en el navegador:

- http://localhost:4200/  (redirige automáticamente a la página de login estático)
- o directamente: http://localhost:4200/assets/login.html

Qué hace la página estática (`src/assets/login.html`)
- Usa jQuery y SweetAlert (CDN) para conservar tu función `enviarDatos` prácticamente intacta.
- Envía la petición POST a `/PIMS/AccesoWebApp?bnd=1` (ruta relativa) — el dev-server la reenvía a `http://localhost:8084` por el proxy.
- Si la respuesta contiene `{ success: true, idUsuario, idpuesto }` guarda info en `sessionStorage` y redirige a `/PIMS/webResponsive/bienvenida.jsp?resul=1`.

Sobre CORS y el proxy
- El proxy (`proxy.conf.json`) evita que el navegador bloquee las llamadas a `http://localhost:8084` durante desarrollo. No se modifica nada del backend.
- El archivo `proxy.conf.json` se encuentra en la raíz y contiene una regla para `"/PIMS"`.

Si el proxy no está activo
- Cambia la URL en el AJAX a la absoluta `http://localhost:8084/PIMS/AccesoWebApp?bnd=1` o activa CORS en el backend (si puedes).

Problemas comunes
- Si ves errores CORS en la consola del navegador: asegúrate de que `npm start` se inició con el `--proxy-config proxy.conf.json` (este repo ya actualiza el script `start`).
- Si la respuesta del servidor no es JSON válido, la página mostrará un error de respuesta no válida. Revisa la consola del navegador para detalles.

Seguridad
- Esta página usa CDN para jQuery/SweetAlert por rapidez. En producción conviene empaquetar y servir recursos localmente y usar HTTPS.

Si quieres que haga más cambios (por ejemplo: eliminar archivos Angular sobrantes, mover el login a la raíz, o convertir el login a `fetch` en vez de `$.ajax`), dime y lo hago.
