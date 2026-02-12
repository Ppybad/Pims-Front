# Manual de Integración: Combos Dinámicos y Reglas de Negocio

Este documento detalla el estándar para implementar nuevos catálogos (combos) en el sistema, utilizando la arquitectura de **Carga Perezosa (Lazy Loading)** basada en visibilidad.

## 🎯 Concepto General

En lugar de cargar todos los catálogos al iniciar el modal, el sistema solo carga los datos cuando el usuario **realmente los necesita**.

El flujo es:
1.  El usuario selecciona una opción (ej. un Perfil).
2.  Las **Reglas de Negocio** determinan que una sección debe ser visible.
3.  El **Motor de Carga** detecta la visibilidad y descarga el catálogo automáticamente.

---

## 🛠️ Guía de Implementación Paso a Paso

### Paso 1: El Servicio (`CombosService`)

Defina el método que consume el API. Debe retornar una `Promise` de `OpcionCombo[]`.

**Archivo:** `src/app/core/services/combos.service.ts`

```typescript
// Ejemplo: Cargar catálogo de "Tipos de Envío"
async cargarTiposEnvio(): Promise<OpcionCombo[]> {
  try {
    // bnd: Identificador del query en base de datos
    const response = await httpPost<any>('/PIMS/ComboLoader', { bnd: 999 }, undefined, true);
    
    if (response.success && response.data) {
      // Mapeo estándar para asegurar formato { valor, label }
      return response.data.map((item: any) => ({
        valor: item.id,
        label: item.descripcion
      }));
    }
    return [];
  } catch (error) {
    console.error('Error cargando tipos envío:', error);
    return [];
  }
}
```

---

### Paso 2: Preparar el Componente (`ModalCliente`)

Declare la variable donde se guardarán los datos y asegúrese de tener un identificador para la visibilidad (Trigger).

**Archivo:** `src/app/shared/modals/cliente/modal-cliente.ts`

```typescript
export class ModalClienteComponent {
  // 1. Variable para almacenar las opciones
  opcionesTiposEnvio: OpcionCombo[] = [];

  // 2. Variable de visibilidad (ya existe el objeto, solo defina el key mentalmente)
  // Key a usar: 'divTipoEnvio'
}
```

**Archivo HTML:** `modal-cliente.component.html`

```html
<!-- El *ngIf debe estar ligado al Trigger de visibilidad -->
<div *ngIf="visibilidad['divTipoEnvio']" class="col-md-4">
    <app-select 
        [options]="opcionesTiposEnvio" 
        formControlName="tipoEnvio">
    </app-select>
</div>
```

---

### Paso 3: Reglas de Negocio (Visibilidad)

Defina cuándo debe mostrarse este campo. Si el campo no se hace visible, el combo **nunca** se cargará (ahorrando recursos).

**Método:** `aplicarLogicaAdicional()`

```typescript
aplicarLogicaAdicional() {
    // ... lógica existente ...

    // Ejemplo: Mostrar solo si el Perfil (p) es 5 y la Molécula (m) es 10
    if (p === 5 && m === 10) {
        this.visibilidad['divTipoEnvio'] = true; // <--- Este es el Trigger
    }

    // ... al final del método siempre se llama al motor:
    this.cargarCombosVisibles();
}
```

---

### Paso 4: Configuración Centralizada (El "Pegamento")

Aquí es donde conectamos todo. Agregue una entrada en el arreglo `combosDinamicosConfig`.

**Propiedad:** `combosDinamicosConfig`

```typescript
private combosDinamicosConfig = [
  // ... otros combos ...
  {
    trigger: 'divTipoEnvio',       // ¿Qué sección visible dispara la carga?
    items: [
      { 
        target: 'opcionesTiposEnvio',             // ¿En qué variable guardo los datos?
        loader: () => this.combosService.cargarTiposEnvio() // ¿Qué servicio llamo?
      }
    ]
  }
];
```

---

## ⚡ Casos Avanzados

### Carga de múltiples combos con un solo Trigger
Si al mostrarse una sección (ej. `bloqueDetalle`) se deben cargar 3 combos distintos:

```typescript
{
  trigger: 'bloqueDetalle',
  items: [
    { target: 'opcionesComboA', loader: () => this.service.cargarA() },
    { target: 'opcionesComboB', loader: () => this.service.cargarB() },
    { target: 'opcionesComboC', loader: () => this.service.cargarC() }
  ]
}
```

### Efectos Secundarios (Guardar data cruda)
Si necesita la data completa del servicio para otros cálculos (como `dosis` o `tabletas` en Tratamientos):

```typescript
{ 
  trigger: 'divComplejo',
  items: [
    { 
      target: 'opcionesComplejas', 
      loader: async () => {
        // 1. Llamar al servicio
        const data = await this.combosService.cargarComplejoDetallado();
        
        // 2. Guardar data cruda para uso posterior (ej. en onChange)
        this.dataCrudaCompleja = data; 
        
        // 3. Retornar solo lo que necesita el combo visual
        return data.map(i => ({ valor: i.id, label: i.nombre }));
      } 
    }
  ]
}
```

## 🔄 Resumen del Flujo de Ejecución

1.  Usuario cambia un valor en el formulario.
2.  Se ejecuta `aplicarLogicaAdicional()`.
3.  Se evalúan los `if/else` y se ponen en `true` las banderas de `this.visibilidad`.
4.  Se ejecuta `this.cargarCombosVisibles()`.
5.  El motor recorre `combosDinamicosConfig`.
6.  Si encuentra un `trigger` visible con su `target` vacío -> **Llama al Loader**.
