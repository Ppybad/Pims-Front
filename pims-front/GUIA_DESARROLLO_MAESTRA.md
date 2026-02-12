# 📘 GUÍA MAESTRA DE DESARROLLO PIMS

¡Bienvenido al equipo! Este documento es tu mapa de navegación para entender, extender y mantener la aplicación PIMS. Aquí encontrarás desde la arquitectura general hasta guías paso a paso para crear nuevos componentes.

---

## 🏗️ 1. Arquitectura General

PIMS utiliza una arquitectura modular basada en **Angular Standalone Components**.

### Principios Clave
1.  **Backend Agnostic (parcial)**: Usamos un servicio HTTP genérico (`http-utils.ts`) que normaliza las peticiones a un backend legacy (ASP.NET/PHP) que responde usualmente en estructuras no estándar.
2.  **Estado Local**: Preferimos manejar el estado (paginación, filtros) en el cliente para reducir la carga al servidor y mejorar la UX.
3.  **Configuración sobre Código**: Los componentes complejos (Buscadores, Modales Dinámicos) se controlan mediante objetos de configuración en lugar de lógica dispersa.

### Estructura de Directorios Clave
```
src/app/
├── core/
│   ├── services/       # Servicios globales (Combos, BuscadorBase)
│   └── utils/          # Utilidades puras (http-utils)
├── shared/
│   ├── buscador/       # Componente reutilizable de búsqueda
│   └── modals/         # Modales de negocio (Cliente, Producto)
└── modules/            # Páginas principales de la aplicación
```

---

## 🚀 2. Flujo de Trabajo: Agregando un Nuevo Campo

Imagina que te piden: *"Agrega un campo 'Tipo de Envío' en el formulario de Cliente"*.

### Paso 1: Backend (Concepto)
El backend espera parámetros específicos. Asegúrate de saber:
- El `bnd` (bandera) para cargar el combo: Ej. `bnd=999`.
- El nombre del campo para guardar: Ej. `idTipoEnvio`.

### Paso 2: Servicio (`CombosService`)
Crea el método que descarga los datos.
**Archivo:** `src/app/core/services/combos.service.ts`

```typescript
async cargarTiposEnvio(): Promise<OpcionCombo[]> {
  // Usamos httpPost genérico. 'bnd' es la clave del backend.
  const res = await httpPost<any>('/PIMS/ComboLoader', { bnd: 999 }, undefined, true);
  // Siempre mapeamos a { valor, label } para estandarizar
  return res.data ? res.data.map((i: any) => ({ valor: i.id, label: i.desc })) : [];
}
```

### Paso 3: Componente (`ModalCliente`)
Declara la variable y agrégala al `FormGroup`.
**Archivo:** `src/app/shared/modals/cliente/modal-cliente.ts`

```typescript
// 1. Variable para opciones
opcionesTipoEnvio: OpcionCombo[] = [];

// 2. Agregar al formulario
this.formularioCliente = this.fb.group({
  // ...
  tipoEnvio: [''] // Inicialmente vacío
});
```

### Paso 4: Vista (`modal-cliente.html`)
Usa el componente `app-select` y envuélvelo en un `div` con control de visibilidad.

```html
<div *ngIf="visibilidad['divTipoEnvio']" class="col-md-6">
  <label>Tipo de Envío</label>
  <app-select 
      [options]="opcionesTipoEnvio" 
      formControlName="tipoEnvio">
  </app-select>
</div>
```

---

## 🧩 3. Módulo de Combos Dinámicos (Lazy Loading)

Para optimizar, los combos **NO** se cargan al inicio. Se cargan solo cuando se muestran.

### ¿Cómo configurarlo?
En `modal-cliente.ts`, busca `combosDinamicosConfig` y agrega tu nuevo campo:

```typescript
private combosDinamicosConfig = [
  // ...
  {
    trigger: 'divTipoEnvio', // El mismo nombre que usaste en el *ngIf
    items: [
      { 
        target: 'opcionesTipoEnvio', 
        loader: () => this.combosService.cargarTiposEnvio() 
      }
    ]
  }
];
```

### ¿Cómo activarlo?
En `aplicarLogicaAdicional()`, define cuándo se ve el campo:

```typescript
// Si el usuario seleccionó "Envío a Domicilio" (id 5)
if (this.formulario.get('metodoEntrega')?.value == 5) {
    this.visibilidad['divTipoEnvio'] = true;
}
```

¡Listo! El sistema detectará que `divTipoEnvio` es true y llamará automáticamente a tu servicio.

---

## 🔍 4. Módulo de Buscadores Genéricos

Si necesitas crear una pantalla de búsqueda (ej. "Buscar Productos"), **NO** crees la tabla y los filtros desde cero. Usa `BuscadorComponent`.

### Implementación Rápida

1.  **Importar**: `BuscadorComponent` y `BuscadorBaseService`.
2.  **Definir Campos**:
    ```typescript
    campos = [
      { nombre: 'sku', label: 'SKU', tipo: 'text' },
      { nombre: 'categoria', label: 'Categoría', tipo: 'select', opciones: [...] }
    ];
    ```
3.  **Configurar**:
    ```typescript
    config = {
      endpoint: '/PIMS/Producto?bnd=20', // Endpoint de búsqueda
      limit: 10,                         // Registros por página
      useFormData: true,                 // Formato de envío
      procesarRespuesta: (data) => data.productos // Mapeo de respuesta
    };
    ```
4.  **Conectar en HTML**:
    ```html
    <app-buscador 
      [campos]="campos" 
      (buscar)="buscar($event)">
    </app-buscador>
    
    <!-- Tabla de Resultados -->
    <tr *ngFor="let item of resultados">...</tr>
    ```

El buscador maneja automáticamente:
*   Petición HTTP.
*   Loading state.
*   Errores.
*   **Paginación Local** (Navegación instantánea sin recargar).

---

## 📜 5. Reglas de Negocio y Validación

El sistema usa un enfoque centralizado para validaciones complejas en `modal-cliente.ts`.

### Ciclo de Validación
1.  **Cambio de Valor**: El usuario cambia un input.
2.  **`aplicarLogicaAdicional()`**: Se ejecuta esta función monolítica.
    *   Limpia todas las visibilidades (`visibilidad = {}`).
    *   Recalcula qué campos se ven según las reglas (`if (p === 1) ...`).
    *   Llama a `cargarCombosVisibles()` para traer datos necesarios.
    *   Llama a `actualizarValidadores()` para poner `Validators.required` solo en campos visibles.

### Consejo Pro
Si necesitas agregar una regla compleja (ej. *"Si es antibiótico, pide cédula"*), **NO** uses `Validators.required` en la definición del FormBuilder. Agrégalo dinámicamente en `actualizarValidadores()` basándote en la visibilidad.

---

## 🧰 6. Caja de Herramientas (Core Utils)

En `src/app/core/utils/` encontrarás funciones vitales que debes usar en lugar de `fetch` o `HttpClient` directos. Estas utilidades están diseñadas para manejar las peculiaridades de nuestro backend legacy.

### `http-utils.ts`

El corazón de la comunicación. Maneja automáticamente:
- **Cookies de Sesión**: `credentials: 'include'` siempre activo.
- **Headers Legacy**: `X-Requested-With: XMLHttpRequest`.
- **Parsing Resiliente**: Intenta JSON, si falla usa `eval` (para respuestas no estrictas), si falla devuelve texto.
- **Encoding**: Soporte para `ISO-8859-15` o `UTF-8`.

#### Interfaces Principales

```typescript
export interface HttpRequestOptions {
  endpoint: string;
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  headers?: Record<string, string>;
  body?: any;
  useFormData?: boolean; // true = application/x-www-form-urlencoded (Legacy standard)
  parseResponse?: boolean; // false = recibir texto crudo
  responseEncoding?: string; // Ej: 'ISO-8859-15' para caracteres especiales legacy
}

export interface HttpResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  status?: number;
  error?: string;
}
```

#### Funciones Disponibles

1.  **`httpRequest<T>(options)`**: La función maestra. Úsala cuando necesites control total (headers custom, encoding específico, etc).
2.  **`httpPost<T>(endpoint, body, headers, useFormData)`**: Wrapper común.
    *   `useFormData: true` -> **CRÍTICO** para la mayoría de endpoints viejos (ASP/PHP) que esperan `FormCollection`.
    *   `useFormData: false` -> Envía JSON body.
3.  **`httpGet<T>(endpoint)`**: Wrapper simple para lecturas.

#### Ejemplos de Uso

**Caso 1: Guardado estándar (Legacy Form Data)**
```typescript
import { httpPost } from 'src/app/core/utils/http-utils';

async guardar() {
  const payload = { id: 1, nombre: 'Juan' };
  // El 4to parámetro 'true' fuerza el formato x-www-form-urlencoded
  const res = await httpPost<any>('/PIMS/Guardar', payload, undefined, true);
  
  if (res.success) {
    console.log('Guardado!', res.data);
  } else {
    console.error('Error:', res.message || res.error);
  }
}
```

**Caso 2: Consumo de API Externa (JSON estricto)**
```typescript
import { httpRequest } from 'src/app/core/utils/http-utils';

async consultarAPI() {
  const res = await httpRequest<MyInterface>({
    endpoint: 'https://api.externa.com/datos',
    method: 'POST',
    body: { query: 'test' },
    useFormData: false, // Envía JSON
    headers: { 'Authorization': 'Bearer ...' }
  });
}
```

#### Calcular Fechas (Helper manual)
```typescript
// Sumar 3 meses a una fecha string 'YYYY-MM-DD'
const sumarMeses = (fechaStr: string, meses: number): string => {
    if (!fechaStr) return '';
    const d = new Date(fechaStr + 'T12:00:00'); // T12 para evitar líos de zona horaria
    d.setMonth(d.getMonth() + meses);
    return d.toISOString().split('T')[0];
};
```

---

## 🆘 Troubleshooting Común

*   **El combo no carga**: Verifica que el nombre del `trigger` en `combosDinamicosConfig` coincida EXACTAMENTE con el key en `this.visibilidad['...']`.
*   **El buscador no trae datos**: Revisa la pestaña Network. ¿El backend espera `FormData` o `JSON`? Ajusta `useFormData: true/false`.
*   **Validación fantasma**: Un campo oculto impide guardar. Asegúrate de que `actualizarValidadores()` esté deshabilitando (`disable()`) los controles ocultos.
*   **Error de CORS o 401**: Asegúrate de que `http-utils` esté enviando `credentials: 'include'`. Esto ya está configurado por defecto, pero si usas `fetch` manual, fallará.

---
*Documento generado automáticamente para el equipo de desarrollo PIMS - 2026*
