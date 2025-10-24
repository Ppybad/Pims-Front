import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { BuscadorComponent, CampoBusqueda } from '../../shared/buscador/buscador';
import { BuscadorBaseService, ConfiguracionBuscador, EstadoBuscador } from '../../core/services/buscador-base.service';
import { ModalUsuarioComponent, Usuario } from '../../shared/modals/usuario/modal-usuario';
import { httpGet } from '../../core/utils/http-utils';

@Component({
  selector: 'app-usuarios',
  standalone: true,
  imports: [CommonModule, BuscadorComponent, ModalUsuarioComponent],
  templateUrl: './usuarios.html',
  styleUrls: ['./usuarios.scss']
})
export class Usuarios implements OnInit {
  // Opciones dinámicas para puestos
  opcionesPuestos: { valor: string; label: string }[] = [
    { valor: '0', label: '-- seleccione --' }
  ];

  camposBuscador: CampoBusqueda[] = [
    { nombre: 'nombre', label: 'Nombre', tipo: 'text' as const },
    { nombre: 'apaterno', label: 'A. Paterno', tipo: 'text' as const },
    { nombre: 'amaterno', label: 'A. Materno', tipo: 'text' as const },
    { nombre: 'puesto', label: 'Puesto', tipo: 'select' as const, opciones: this.opcionesPuestos }
  ];

  // Configuración del buscador
  private configuracionBuscador: ConfiguracionBuscador = {
    endpoint: '/PIMS/Usuario?bnd=15',
    limit: 10,
    useFormData: true,
    procesarRespuesta: (data: any) => this.procesarUsuarios(data),
    obtenerTotal: (data: any) => {
      // El backend devuelve total como string, convertir a número
      const total = data.total || data.totalRegistros || 0;
      return typeof total === 'string' ? parseInt(total, 10) : total;
    }
  };

  // Estado del buscador
  estado: EstadoBuscador = {
    resultados: [],
    todosLosResultados: [],
    pagina: 1,
    totalPaginas: 1,
    cargando: false,
    filtrosActuales: {}
  };

  // Propiedades para el modal
  mostrarModalEditar: boolean = false;
  usuarioSeleccionado: Usuario | null = null;
  usuarioIdSeleccionado: number | null = null;
  modoModal: 'crear' | 'editar' = 'editar';

  constructor(
    private buscadorService: BuscadorBaseService,
    private http: HttpClient
  ) {}

  ngOnInit(): void {
    console.log('🚀 Componente Usuarios inicializado - ngOnInit ejecutado');
    this.cargarPuestos();
  }

  async cargarPuestos(): Promise<void> {
    try {
      console.log('📋 Cargando puestos desde /PIMS/Usuario?bnd=13...');
      
      // 🔥 PETICIÓN HTTP REAL usando httpGet reutilizable
      const response = await httpGet<any>('/PIMS/Usuario?bnd=13');
      
      if (response.success && response.data) {
        console.log('📦 Respuesta del servidor:', response.data);
        
        // La respuesta tiene estructura {data: [...]}
        const puestosFromAPI = Array.isArray(response.data.data) ? response.data.data : [];
        
        this.opcionesPuestos = [
          { valor: '0', label: '-- seleccione --' },
          ...puestosFromAPI.map((puesto: any) => ({
            valor: puesto.idPuesto,
            label: puesto.puesto
          }))
        ];
        
        console.log('✅ Puestos cargados exitosamente:', this.opcionesPuestos);
      } else {
        console.warn('⚠️ Respuesta sin datos válidos:', response);
        throw new Error(response.message || 'No se pudieron cargar los puestos');
      }

      // Actualizar las opciones en el campo de búsqueda
      const campoPuesto = this.camposBuscador.find(campo => campo.nombre === 'puesto');
      if (campoPuesto) {
        campoPuesto.opciones = this.opcionesPuestos;
      }
      
    } catch (error) {
      console.error('❌ Error al cargar puestos:', error);
      // Mantener opciones por defecto en caso de error
      this.opcionesPuestos = [
        { valor: '0', label: '-- seleccione --' },
        { valor: 'ADMINISTRADOR', label: 'ADMINISTRADOR' },
        { valor: 'SUPERVISOR', label: 'SUPERVISOR' },
        { valor: 'NUTRIÓLOGO', label: 'NUTRIÓLOGO' },
        { valor: 'PIMS', label: 'PIMS' }
      ];
      
      // Actualizar también el campo de búsqueda con opciones por defecto
      const campoPuesto = this.camposBuscador.find(campo => campo.nombre === 'puesto');
      if (campoPuesto) {
        campoPuesto.opciones = this.opcionesPuestos;
      }
    }
  }

  // Getter para acceso fácil a las propiedades del estado
  get resultados() { return this.estado.resultados; }
  get pagina() { return this.estado.pagina; }
  get totalPaginas() { return this.estado.totalPaginas; }
  get cargando() { return this.estado.cargando; }
  get totalRegistros() { return this.estado.totalRegistros || 0; }

  async buscarUsuarios(filtros: any) {
    console.log('🔍 Iniciando búsqueda con filtros:', filtros);
    console.log('📊 Estado antes de la búsqueda:', this.estado);
    
    const resultado = await this.buscadorService.ejecutarBusqueda(
      this.configuracionBuscador,
      this.estado,
      filtros
    );

    console.log('✅ Resultado de la búsqueda:', resultado);
    console.log('📊 Estado después de la búsqueda:', this.estado);
    console.log('📋 Resultados procesados:', this.estado.resultados);

    if (!resultado.success) {
      this.mostrarError(resultado.error || 'Error al buscar usuarios');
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

  nuevoUsuario() {
    this.modoModal = 'crear';
    this.usuarioSeleccionado = null;
    this.usuarioIdSeleccionado = null;
    this.mostrarModalEditar = true;
  }

  editarUsuario(usuario: any) {
    console.log('Editando usuario:', usuario);
    
    this.modoModal = 'editar';
    
    // Configurar para cargar datos desde API
    this.usuarioIdSeleccionado = usuario.idUsuario;
    this.usuarioSeleccionado = null; // Limpiar datos previos para forzar carga desde API
    
    // Mostrar el modal - los datos se cargarán automáticamente desde el API
    this.mostrarModalEditar = true;
  }

  eliminarUsuario(usuario: any) {
    // Aquí implementarías la confirmación y eliminación del usuario
    console.log('Eliminando usuario:', usuario);
    if (confirm(`¿Está seguro de eliminar al usuario ${usuario.nombreCompleto}?`)) {
      alert(`Usuario ${usuario.nombreCompleto} eliminado`);
      // Aquí harías la llamada al backend para eliminar
      // Después refrescarías la búsqueda
    }
  }

  // Métodos para manejar el modal
  onUsuarioActualizado(usuarioActualizado: Usuario) {
    console.log('Usuario actualizado:', usuarioActualizado);
    
    // Aquí implementarías la llamada al backend para guardar los cambios
    // Por ahora solo mostramos un mensaje
    console.log('Datos listos para enviar al backend:', usuarioActualizado);
    
    // Después de guardar exitosamente, podrías refrescar la búsqueda
    // this.buscarUsuarios(this.estado.filtrosActuales);
  }

  onUsuarioCreado(nuevoUsuario: Usuario) {
    console.log('Usuario creado:', nuevoUsuario);
    
    // Aquí implementarías la llamada al backend para crear el usuario
    // Por ahora solo mostramos un mensaje
    console.log('Datos del nuevo usuario listos para enviar al backend:', nuevoUsuario);
    
    // Después de crear exitosamente, podrías refrescar la búsqueda
    // this.buscarUsuarios(this.estado.filtrosActuales);
  }

  onCerrarModal() {
    this.mostrarModalEditar = false;
    this.usuarioSeleccionado = null;
  }

  // Función de prueba para cargar datos de ejemplo
  cargarDatosPrueba() {
    console.log('🧪 Cargando datos de prueba...');
    this.estado.resultados = [
      {
        nombreCompleto: 'Juan Pérez García',
        usuario: 'jperez',
        puesto: 'Administrador'
      },
      {
        nombreCompleto: 'María López Rodríguez',
        usuario: 'mlopez',
        puesto: 'Usuario'
      },
      {
        nombreCompleto: 'Carlos Martínez Silva',
        usuario: 'cmartinez',
        puesto: 'Usuario'
      }
    ];
    this.estado.totalRegistros = 3;
    this.estado.totalPaginas = 1;
    this.estado.pagina = 1;
    console.log('✅ Datos de prueba cargados:', this.estado.resultados);
  }

  /**
   * Procesa la respuesta específica de usuarios
   */
  private procesarUsuarios(data: any): any[] {
    console.log('🔄 Procesando datos del backend:', data);
    console.log('🔍 Tipo de datos:', typeof data);
    console.log('📝 Claves disponibles:', Object.keys(data || {}));
    
    // Estructura real del backend: data.records
    if (data.records && Array.isArray(data.records)) {
      console.log('✅ Encontrados usuarios en data.records:', data.records.length);
      const procesados = data.records.map((usuario: any) => ({
        nombreCompleto: `${usuario.nombreCompleto || ''}`.trim() || 
                       `${usuario.nombre || ''} ${usuario.apaterno || ''} ${usuario.amaterno || ''}`.trim(),
        usuario: usuario.usuario || usuario.username || '',
        puesto: usuario.puesto || usuario.rol || '',
        idUsuario: usuario.idUsuario || ''
      }));
      console.log('📋 Usuarios procesados desde records:', procesados);
      return procesados;
    }
    
    // Fallback: data.usuarios
    if (data.usuarios && Array.isArray(data.usuarios)) {
      console.log('✅ Encontrados usuarios en data.usuarios:', data.usuarios.length);
      const procesados = data.usuarios.map((usuario: any) => ({
        nombreCompleto: `${usuario.nombreCompleto || ''}`.trim() || 
                       `${usuario.nombre || ''} ${usuario.apaterno || ''} ${usuario.amaterno || ''}`.trim(),
        usuario: usuario.usuario || usuario.username || '',
        puesto: usuario.puesto || usuario.rol || '',
        idUsuario: usuario.idUsuario || ''
      }));
      console.log('📋 Usuarios procesados desde usuarios:', procesados);
      return procesados;
    }
    
    // Fallback: Array directo
    if (Array.isArray(data)) {
      console.log('✅ Data es un array directo:', data.length);
      const procesados = data.map((usuario: any) => ({
        nombreCompleto: `${usuario.nombreCompleto || ''}`.trim() || 
                       `${usuario.nombre || ''} ${usuario.apaterno || ''} ${usuario.amaterno || ''}`.trim(),
        usuario: usuario.usuario || usuario.username || '',
        puesto: usuario.puesto || usuario.rol || '',
        idUsuario: usuario.idUsuario || ''
      }));
      console.log('📋 Usuarios procesados (array directo):', procesados);
      return procesados;
    }

    console.warn('⚠️ Estructura de respuesta de usuarios no reconocida:', data);
    return [];
  }

  private mostrarError(mensaje: string) {
    // Aquí puedes implementar tu sistema de notificaciones
    console.error(mensaje);
    alert(mensaje); // Temporal, reemplazar por tu sistema de notificaciones
  }

  // Funciones auxiliares para la tabla
  obtenerIniciales(nombreCompleto: string): string {
    if (!nombreCompleto) return '??';
    
    const palabras = nombreCompleto.trim().split(' ');
    if (palabras.length === 1) {
      return palabras[0].substring(0, 2).toUpperCase();
    }
    
    return (palabras[0].charAt(0) + palabras[1].charAt(0)).toUpperCase();
  }

  async irAPagina(pagina: number) {
    if (pagina < 1 || pagina > this.totalPaginas || pagina === this.pagina) {
      return;
    }

    this.estado.pagina = pagina;
    const resultado = await this.buscadorService.ejecutarBusqueda(
      this.configuracionBuscador,
      this.estado,
      this.estado.filtrosActuales
    );

    if (!resultado.success) {
      this.mostrarError(resultado.error || 'Error al cambiar página');
    }
  }

  obtenerPaginasVisibles(): (number | string)[] {
    const paginas: (number | string)[] = [];
    const paginaActual = this.pagina;
    const totalPaginas = this.totalPaginas;

    if (totalPaginas <= 7) {
      // Si hay 7 páginas o menos, mostrar todas
      for (let i = 1; i <= totalPaginas; i++) {
        paginas.push(i);
      }
    } else {
      // Lógica para mostrar páginas con puntos suspensivos
      if (paginaActual <= 4) {
        // Mostrar: 1, 2, 3, 4, 5, ..., última
        for (let i = 1; i <= 5; i++) {
          paginas.push(i);
        }
        paginas.push('...');
        paginas.push(totalPaginas);
      } else if (paginaActual >= totalPaginas - 3) {
        // Mostrar: 1, ..., antepenúltima, penúltima, última
        paginas.push(1);
        paginas.push('...');
        for (let i = totalPaginas - 4; i <= totalPaginas; i++) {
          paginas.push(i);
        }
      } else {
        // Mostrar: 1, ..., actual-1, actual, actual+1, ..., última
        paginas.push(1);
        paginas.push('...');
        for (let i = paginaActual - 1; i <= paginaActual + 1; i++) {
          paginas.push(i);
        }
        paginas.push('...');
        paginas.push(totalPaginas);
      }
    }

    return paginas;
  }

  // Función Math para el template
  Math = Math;
}