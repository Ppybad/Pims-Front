import { Injectable } from '@angular/core';
import { httpPost, HttpResponse } from '../utils/http-utils';

export interface ConfiguracionBuscador {
  endpoint: string;
  limit?: number;
  useFormData?: boolean;
  procesarRespuesta?: (data: any) => any[];
  obtenerTotal?: (data: any) => number;
}

export interface EstadoBuscador {
  resultados: any[];
  todosLosResultados: any[]; // Almacena todos los datos sin paginar
  pagina: number;
  totalPaginas: number;
  totalRegistros?: number;
  cargando: boolean;
  filtrosActuales: any;
}

@Injectable({
  providedIn: 'root'
})
export class BuscadorBaseService {

  /**
   * Ejecuta una búsqueda genérica con paginación
   */
  async ejecutarBusqueda(
    config: ConfiguracionBuscador,
    estado: EstadoBuscador,
    filtros: any
  ): Promise<{ success: boolean; error?: string }> {
    try {
      estado.cargando = true;
      estado.filtrosActuales = { ...filtros };

      // Preparar parámetros (mantenemos limit pero no pagina ya que usamos paginación local)
      const parametros = {
        ...filtros,
        limit: config.limit || 10
      };

      // Llamada al backend
      const result = await httpPost(
        config.endpoint,
        parametros,
        undefined,
        config.useFormData !== false // Por defecto true
      );

      if (result.success && result.data) {
        // Procesar respuesta
        this.procesarRespuesta(config, estado, result.data);
        return { success: true };
      } else {
        // Manejar error
        estado.resultados = [];
        return { 
          success: false, 
          error: result.error || result.message || 'Error en la búsqueda' 
        };
      }
    } catch (error) {
      estado.resultados = [];
      return { 
        success: false, 
        error: 'Error de conexión: ' + String(error) 
      };
    } finally {
      estado.cargando = false;
    }
  }

  /**
   * Cambia de página aplicando paginación local
   */
  async cambiarPagina(
    config: ConfiguracionBuscador,
    estado: EstadoBuscador,
    delta: number
  ): Promise<{ success: boolean; error?: string }> {
    const nuevaPagina = estado.pagina + delta;
    if (nuevaPagina >= 1 && nuevaPagina <= estado.totalPaginas) {
      estado.pagina = nuevaPagina;
      // Aplicar paginación local sin hacer nueva búsqueda al backend
      this.aplicarPaginacionLocal(config, estado);
      return { success: true };
    }
    return { success: false, error: 'Página fuera de rango' };
  }

  /**
   * Limpia los resultados del estado
   */
  limpiarResultados(estado: EstadoBuscador): void {
    estado.resultados = [];
    estado.todosLosResultados = [];
    estado.pagina = 1;
    estado.totalPaginas = 0;
    estado.totalRegistros = 0;
    estado.filtrosActuales = {};
  }

  /**
   * Procesa la respuesta del backend
   */
  private procesarRespuesta(
    config: ConfiguracionBuscador,
    estado: EstadoBuscador,
    data: any
  ): void {
    // Procesar todos los datos del backend
    if (config.procesarRespuesta) {
      estado.todosLosResultados = config.procesarRespuesta(data);
    } else {
      // Procesamiento por defecto
      estado.todosLosResultados = this.procesarRespuestaPorDefecto(data);
    }

    // Aplicar paginación local
    this.aplicarPaginacionLocal(config, estado);
  }

  /**
   * Aplica paginación local a los datos
   */
  private aplicarPaginacionLocal(
    config: ConfiguracionBuscador,
    estado: EstadoBuscador
  ): void {
    const limit = config.limit || 10;
    const inicio = (estado.pagina - 1) * limit;
    const fin = inicio + limit;

    console.log('🔄 Aplicando paginación local:', {
      totalDatos: estado.todosLosResultados.length,
      paginaActual: estado.pagina,
      limit,
      inicio,
      fin
    });

    // Obtener solo los elementos de la página actual
    estado.resultados = estado.todosLosResultados.slice(inicio, fin);

    // Calcular totales basados en todos los datos
    estado.totalRegistros = estado.todosLosResultados.length;
    estado.totalPaginas = Math.ceil(estado.totalRegistros / limit);

    console.log('📊 Resultado paginación:', {
      resultadosPagina: estado.resultados.length,
      totalRegistros: estado.totalRegistros,
      totalPaginas: estado.totalPaginas
    });
  }

  /**
   * Procesamiento por defecto de la respuesta
   */
  private procesarRespuestaPorDefecto(data: any): any[] {
    // Buscar arrays comunes en la respuesta
    if (data.resultados && Array.isArray(data.resultados)) {
      return data.resultados;
    }
    if (data.datos && Array.isArray(data.datos)) {
      return data.datos;
    }
    if (data.items && Array.isArray(data.items)) {
      return data.items;
    }
    if (Array.isArray(data)) {
      return data;
    }
    
    console.warn('Estructura de respuesta no reconocida:', data);
    return [];
  }

  /**
   * Obtener total por defecto
   */
  private obtenerTotalPorDefecto(data: any): number {
    return data.total || data.totalRegistros || data.count || 0;
  }
}