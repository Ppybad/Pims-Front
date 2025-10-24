// EJEMPLO: Cómo implementar el buscador en otros módulos
// Este archivo muestra cómo replicar el patrón en un buscador de productos

import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BuscadorComponent, CampoBusqueda } from '../../shared/buscador/buscador';
import { BuscadorBaseService, ConfiguracionBuscador, EstadoBuscador } from '../services/buscador-base.service';

@Component({
  selector: 'app-productos',
  standalone: true,
  imports: [CommonModule, BuscadorComponent],
  template: `
    <app-buscador 
      [campos]="camposBuscador"
      [mostrarNuevo]="true"
      tituloNuevo="Nuevo Producto"
      (buscar)="buscarProductos($event)"
      (limpiar)="limpiarBuscador()"
      (nuevo)="nuevoProducto()">
    </app-buscador>

    <div *ngIf="cargando">Cargando...</div>
    
    <div *ngIf="resultados.length > 0">
      <table>
        <thead>
          <tr>
            <th>Código</th>
            <th>Nombre</th>
            <th>Categoría</th>
            <th>Precio</th>
          </tr>
        </thead>
        <tbody>
          <tr *ngFor="let producto of resultados">
            <td>{{ producto.codigo }}</td>
            <td>{{ producto.nombre }}</td>
            <td>{{ producto.categoria }}</td>
            <td>{{ producto.precio | currency }}</td>
          </tr>
        </tbody>
      </table>
      
      <div class="paginacion">
        <button (click)="cambiarPagina(-1)" [disabled]="pagina <= 1">Anterior</button>
        <span>Página {{ pagina }} de {{ totalPaginas }}</span>
        <button (click)="cambiarPagina(1)" [disabled]="pagina >= totalPaginas">Siguiente</button>
      </div>
    </div>
  `
})
export class ProductosComponent {
  
  // 1. Definir campos del buscador específicos para productos
  camposBuscador: CampoBusqueda[] = [
    { nombre: 'codigo', label: 'Código', tipo: 'text' as const },
    { nombre: 'nombre', label: 'Nombre', tipo: 'text' as const },
    { nombre: 'categoria', label: 'Categoría', tipo: 'select' as const, opciones: [
      { valor: '', label: '-- seleccione --' },
      { valor: 'electronica', label: 'Electrónica' },
      { valor: 'ropa', label: 'Ropa' },
      { valor: 'hogar', label: 'Hogar' }
    ] }
  ];

  // 2. Configurar el buscador específico para productos
  private configuracionBuscador: ConfiguracionBuscador = {
    endpoint: '/PIMS/Producto?bnd=20', // Endpoint específico para productos
    limit: 15, // Diferente cantidad de registros
    useFormData: true,
    procesarRespuesta: (data: any) => this.procesarProductos(data),
    obtenerTotal: (data: any) => data.totalProductos || data.total || 0
  };

  // 3. Estado del buscador (igual para todos)
  estado: EstadoBuscador = {
    resultados: [],
    todosLosResultados: [],
    pagina: 1,
    totalPaginas: 1,
    cargando: false,
    filtrosActuales: {}
  };

  constructor(private buscadorService: BuscadorBaseService) {}

  // 4. Getters para acceso fácil (igual para todos)
  get resultados() { return this.estado.resultados; }
  get pagina() { return this.estado.pagina; }
  get totalPaginas() { return this.estado.totalPaginas; }
  get cargando() { return this.estado.cargando; }

  // 5. Métodos del buscador (igual para todos)
  async buscarProductos(filtros: any) {
    const resultado = await this.buscadorService.ejecutarBusqueda(
      this.configuracionBuscador,
      this.estado,
      filtros
    );

    if (!resultado.success) {
      this.mostrarError(resultado.error || 'Error al buscar productos');
    }
  }

  async limpiarBuscador() {
    this.buscadorService.limpiarResultados(this.estado);
  }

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

  nuevoProducto() {
    alert('Nuevo producto');
  }

  // 6. Función específica para procesar la respuesta de productos
  private procesarProductos(data: any): any[] {
    if (data.productos && Array.isArray(data.productos)) {
      return data.productos.map((producto: any) => ({
        codigo: producto.codigo || '',
        nombre: producto.nombre || '',
        categoria: producto.categoria || '',
        precio: producto.precio || 0
      }));
    }
    
    if (Array.isArray(data)) {
      return data.map((producto: any) => ({
        codigo: producto.codigo || '',
        nombre: producto.nombre || '',
        categoria: producto.categoria || '',
        precio: producto.precio || 0
      }));
    }

    console.warn('Estructura de respuesta de productos no reconocida:', data);
    return [];
  }

  private mostrarError(mensaje: string) {
    console.error(mensaje);
    alert(mensaje);
  }
}

// ===== PATRÓN PARA REPLICAR EN OTROS BUSCADORES =====

/*
PASOS PARA CREAR UN NUEVO BUSCADOR:

1. Definir camposBuscador específicos para tu entidad
2. Configurar configuracionBuscador con:
   - endpoint específico
   - limit
   - función procesarRespuesta personalizada
   - función obtenerTotal personalizada
3. Crear estado: EstadoBuscador (siempre igual)
4. Inyectar BuscadorBaseService en constructor
5. Crear getters para acceso fácil (siempre iguales)
6. Implementar métodos buscar, limpiar, cambiarPagina (siempre iguales)
7. Crear función procesarRespuesta específica para tu entidad
8. Usar el componente app-buscador en tu template

VENTAJAS:
- Código reutilizable
- Manejo consistente de errores
- Paginación automática
- Fácil mantenimiento
- Patrón estandarizado
*/