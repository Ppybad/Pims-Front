# Guía de Implementación - Buscadores Dinámicos

## Resumen del Sistema

El sistema de buscadores dinámicos utiliza:
- **Función HTTP genérica** (`httpRequest`, `httpPost`) para comunicación con backend
- **Servicio base** (`BuscadorBaseService`) para lógica común de búsqueda y **paginación local**
- **Componente reutilizable** (`BuscadorComponent`) para la interfaz
- **Configuración específica** por cada módulo
- **Paginación local instantánea** - Una sola consulta al backend, navegación rápida en frontend

## Características Principales

### ✅ Paginación Local
- **Una sola consulta** al backend obtiene todos los datos
- **Navegación instantánea** entre páginas sin nuevas consultas
- **Filtrado rápido** - Los datos ya están en memoria
- **Mejor experiencia de usuario** - Sin tiempos de espera

### ✅ Configuración Flexible
- Endpoints personalizables por módulo
- Procesamiento de respuesta adaptable
- Manejo de errores centralizado
- Soporte para FormData y JSON

## Estructura de Archivos

```
src/app/
├── core/
│   ├── utils/
│   │   └── http-utils.ts              # Funciones HTTP genéricas
│   └── services/
│       └── buscador-base.service.ts   # Servicio base para buscadores
├── shared/
│   └── buscador/
│       ├── buscador.ts                # Componente reutilizable
│       ├── buscador.html              # Template del buscador
│       └── buscador.scss              # Estilos del buscador
└── modules/
    ├── usuarios/
    │   └── usuarios.ts                # Implementación específica
    └── productos/
        └── productos.ts               # Ejemplo de implementación
```

## Pasos para Implementar un Nuevo Buscador

### 0. Imports Necesarios

```typescript
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BuscadorComponent, CampoBusqueda } from '../../shared/buscador/buscador';
import { BuscadorBaseService, ConfiguracionBuscador, EstadoBuscador } from '../../core/services/buscador-base.service';

@Component({
  selector: 'app-tu-modulo',
  standalone: true,
  imports: [CommonModule, BuscadorComponent],
  templateUrl: './tu-modulo.html',
  styleUrls: ['./tu-modulo.scss']
})
export class TuModuloComponent {
  // ... implementación
}
```

### 1. Definir Campos del Buscador

```typescript
camposBuscador: CampoBusqueda[] = [
  { nombre: 'campo1', label: 'Etiqueta 1', tipo: 'text' as const },
  { nombre: 'campo2', label: 'Etiqueta 2', tipo: 'select' as const, opciones: [
    { valor: '', label: '-- seleccione --' },
    { valor: 'opcion1', label: 'Opción 1' }
  ] }
];
```

### 2. Configurar el Buscador

```typescript
private configuracionBuscador: ConfiguracionBuscador = {
  endpoint: '/PIMS/TuEntidad?bnd=XX',
  limit: 10,                    // Registros por página (para paginación local)
  useFormData: true,            // true = form-urlencoded, false = JSON
  procesarRespuesta: (data: any) => this.procesarTuEntidad(data),
  obtenerTotal: (data: any) => data.total || 0  // Opcional, se calcula automáticamente
};
```

**Parámetros importantes:**
- `endpoint`: URL del backend (solo se envía `limit` + filtros, NO `pagina`)
- `limit`: Controla cuántos registros se muestran por página en el frontend
- `useFormData`: `true` para backends que esperan form-urlencoded
- `procesarRespuesta`: Función para adaptar la estructura de respuesta del backend
- `obtenerTotal`: Opcional, el sistema calcula automáticamente el total de registros

### 3. Crear Estado del Buscador

```typescript
estado: EstadoBuscador = {
  resultados: [],           // Datos de la página actual (se muestran en la tabla)
  todosLosResultados: [],   // TODOS los datos del backend (para paginación local)
  pagina: 1,               // Página actual
  totalPaginas: 1,         // Total de páginas calculado automáticamente
  totalRegistros: 0,       // Total de registros (calculado automáticamente)
  cargando: false,         // Estado de carga
  filtrosActuales: {}      // Últimos filtros aplicados
};
```

**Campos importantes:**
- `resultados`: Solo los datos de la página actual que se muestran en la tabla
- `todosLosResultados`: **CLAVE** - Almacena todos los datos para paginación local
- `totalRegistros` y `totalPaginas`: Se calculan automáticamente basados en `todosLosResultados`

### 4. Constructor e Inyección de Dependencias

```typescript
constructor(private buscadorService: BuscadorBaseService) {}
```

### 5. Implementar Métodos Estándar

```typescript
// Getters para acceso fácil desde el template
get resultados() { return this.estado.resultados; }
get pagina() { return this.estado.pagina; }
get totalPaginas() { return this.estado.totalPaginas; }
get totalRegistros() { return this.estado.totalRegistros; }
get cargando() { return this.estado.cargando; }

// Métodos de búsqueda
async buscarTuEntidad(filtros: any) {
  const resultado = await this.buscadorService.ejecutarBusqueda(
    this.configuracionBuscador,
    this.estado,
    filtros
  );
  if (!resultado.success) {
    this.mostrarError(resultado.error || 'Error al buscar');
  }
}

async limpiarBuscador() {
  this.buscadorService.limpiarResultados(this.estado);
}

// ⚡ Cambio de página INSTANTÁNEO (sin consulta al backend)
async cambiarPagina(delta: number) {
  const resultado = await this.buscadorService.cambiarPagina(
    this.configuracionBuscador,
    this.estado,
    delta
  );
  if (!resultado.success) {
    this.mostrarError(resultado.error || 'Error al cambiar página');
  }
}

// Método opcional para manejar errores
private mostrarError(mensaje: string) {
  console.error(mensaje);
  // Aquí puedes integrar tu sistema de notificaciones preferido
  // Ejemplo: this.toastr.error(mensaje);
}

// Método opcional para nuevos registros
nuevoRegistro() {
  // Implementar lógica para crear nuevo registro
  console.log('Crear nuevo registro');
}
```

### 6. Función de Procesamiento Específica

```typescript
private procesarTuEntidad(data: any): any[] {
  // Adaptar según la estructura de respuesta de tu backend
  if (data.tuEntidades && Array.isArray(data.tuEntidades)) {
    return data.tuEntidades.map((item: any) => ({
      campo1: item.campo1 || '',
      campo2: item.campo2 || '',
      // ... otros campos
    }));
  }
  
  if (Array.isArray(data)) {
    return data.map((item: any) => ({
      campo1: item.campo1 || '',
      campo2: item.campo2 || '',
      // ... otros campos
    }));
  }

  console.warn('Estructura de respuesta no reconocida:', data);
  return [];
}
```

### 7. Template HTML

```html
<app-buscador 
  [campos]="camposBuscador"
  [mostrarNuevo]="true"
  tituloNuevo="Nueva Entidad"
  (buscar)="buscarTuEntidad($event)"
  (limpiar)="limpiarBuscador()"
  (nuevo)="nuevaEntidad()">
</app-buscador>

<div *ngIf="cargando">Cargando...</div>

<div *ngIf="resultados.length > 0">
  <!-- Tu tabla o lista de resultados -->
  <table>
    <thead>
      <tr>
        <th>Campo 1</th>
        <th>Campo 2</th>
      </tr>
    </thead>
    <tbody>
      <tr *ngFor="let item of resultados">
        <td>{{ item.campo1 }}</td>
        <td>{{ item.campo2 }}</td>
      </tr>
    </tbody>
  </table>
  
  <!-- Paginación -->
  <div class="paginacion">
    <button (click)="cambiarPagina(-1)" [disabled]="pagina <= 1">Anterior</button>
    <span>Página {{ pagina }} de {{ totalPaginas }}</span>
    <button (click)="cambiarPagina(1)" [disabled]="pagina >= totalPaginas">Siguiente</button>
  </div>
</div>
```

### 8. Personalización de Estilos (Opcional)

El componente buscador incluye estilos base, pero puedes personalizarlos:

```scss
// En tu archivo .scss del módulo
:host ::ng-deep {
  // Personalizar el selector específico (ejemplo: puesto)
  select[formControlName="puesto"] {
    width: 100%;
    height: 50px;
    padding: 0.75rem;
    border: 1px solid #ddd;
    border-radius: 8px;
    font-size: 1rem;
    
    &:focus {
      border-color: #667eea;
      box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
    }
  }
  
  // Personalizar botones
  .buscador-acciones button {
    min-width: 120px;
    margin-left: 0.5rem;
  }
}
```

## Configuraciones Específicas por Backend

### Para diferentes estructuras de respuesta:

```typescript
// Backend que devuelve { data: [...], total: X }
obtenerTotal: (data: any) => data.total

// Backend que devuelve { items: [...], count: X }
obtenerTotal: (data: any) => data.count

// Backend que devuelve { usuarios: [...], totalUsuarios: X }
obtenerTotal: (data: any) => data.totalUsuarios
```

### Para diferentes endpoints:

```typescript
// Con parámetros en URL
endpoint: '/PIMS/Usuario?bnd=15&tipo=activo'

// Con parámetros dinámicos
endpoint: '/PIMS/Usuario?bnd=15'

// Diferentes entidades
endpoint: '/PIMS/Producto?bnd=20'
endpoint: '/PIMS/Cliente?bnd=25'
```

## Cómo Funciona la Paginación Local

### Flujo de Datos:
1. **Primera búsqueda**: Se envían filtros + `limit` al backend
2. **Backend responde**: Con TODOS los datos que coinciden con los filtros
3. **Frontend almacena**: Todos los datos en `todosLosResultados`
4. **Paginación local**: Se usa `slice()` para mostrar solo la página actual
5. **Navegación**: Cambiar página es instantáneo (sin nuevas consultas)

### Parámetros enviados al backend:
```javascript
// ✅ Se envía (para paginación local):
{
  nombre: "juan",
  puesto: "admin", 
  limit: 10        // Solo para indicar tamaño de página preferido
}

// ❌ NO se envía (paginación local):
{
  pagina: 2        // No se envía porque queremos todos los datos
}
```

## Ventajas del Sistema

1. **Reutilización**: Un solo componente para todos los buscadores
2. **Consistencia**: Misma lógica de paginación y manejo de errores
3. **Mantenibilidad**: Cambios centralizados en el servicio base
4. **Flexibilidad**: Configuración específica por módulo
5. **Escalabilidad**: Fácil agregar nuevos buscadores
6. **🚀 Paginación Instantánea**: Navegación sin esperas
7. **📊 Mejor UX**: Los usuarios ven resultados inmediatamente
8. **🔍 Filtrado Rápido**: Datos ya están en memoria

## Ejemplo Completo

Ver `ejemplo-buscador-productos.ts` para una implementación completa de referencia.

## Troubleshooting y Mejores Prácticas

### ❌ Problemas Comunes

**1. No se muestran resultados:**
- Verificar que `procesarRespuesta` retorne un array
- Revisar la estructura de respuesta del backend en DevTools
- Asegurar que `todosLosResultados` se esté llenando

**2. Paginación no funciona:**
- Verificar que `limit` esté configurado correctamente
- Revisar que `totalPaginas` se calcule automáticamente
- No enviar parámetro `pagina` al backend (se maneja localmente)

**3. Errores de compilación:**
- Verificar imports de `BuscadorComponent` y `BuscadorBaseService`
- Asegurar que el componente sea `standalone: true`
- Incluir `CommonModule` en imports

### ✅ Mejores Prácticas

- **Siempre inyectar** `BuscadorBaseService` en el constructor
- **Adaptar `procesarRespuesta`** según la estructura de tu backend
- **Usar `useFormData: true`** si tu backend espera form-urlencoded
- **Manejar errores** con `mostrarError` o tu sistema de notificaciones
- **Usar getters** para acceder al estado desde el template
- **No modificar** directamente el estado, usar los métodos del servicio

### 🔍 Debug Tips

```typescript
// Para debuggear la respuesta del backend:
private procesarTuEntidad(data: any): any[] {
  console.log('📥 Respuesta del backend:', data);
  // ... resto del procesamiento
}

// Para debuggear el estado:
async buscarTuEntidad(filtros: any) {
  console.log('🔍 Filtros enviados:', filtros);
  const resultado = await this.buscadorService.ejecutarBusqueda(/*...*/);
  console.log('📊 Estado después de búsqueda:', this.estado);
}
```

## Notas Importantes

- El sistema usa **paginación local** - una consulta obtiene todos los datos
- **NO se envía** parámetro `pagina` al backend (solo `limit` + filtros)
- La navegación entre páginas es **instantánea** (sin nuevas consultas)
- `todosLosResultados` almacena todos los datos, `resultados` solo la página actual