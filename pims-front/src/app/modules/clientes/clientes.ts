import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BuscadorComponent, CampoBusqueda } from '../../shared/buscador/buscador';
import { ClientesService, Cliente } from '../../core/services/clientes.service';
import { BuscadorBaseService, ConfiguracionBuscador, EstadoBuscador } from '../../core/services/buscador-base.service';
import { BusquedaClientesRequest } from '../../core/interfaces/clientes-busqueda.interface';
import { CombosService, OpcionCombo } from '../../core/services/combos.service';
import { ModalClienteComponent } from '../../shared/modals/cliente/modal-cliente';
import { ModalAccionSecundariaComponent } from '../../shared/modals/accion-secundaria/modal-accion-secundaria';
import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-clientes',
  standalone: true,
  imports: [CommonModule, BuscadorComponent, ModalClienteComponent, ModalAccionSecundariaComponent, DialogModule, ButtonModule, InputTextModule, ReactiveFormsModule],
  templateUrl: './clientes.html',
  styleUrls: ['./clientes.scss']
})
// Clase Clientes
export class Clientes implements OnInit {

  // Configuración del buscador
  camposBuscador: CampoBusqueda[] = [
    { nombre: 'folio', label: 'Folio', tipo: 'text' },
    { nombre: 'nombre', label: 'Nombre', tipo: 'text' },
    { nombre: 'apaterno', label: 'A. Paterno', tipo: 'text' },
    { nombre: 'amaterno', label: 'A. Materno', tipo: 'text' },
    { 
      nombre: 'hospital', 
      label: 'Hospital', 
      tipo: 'select', 
      opciones: [
        { valor: '0', label: '-- seleccione --' },
        { valor: 'hospital_general', label: 'Hospital General' },
        { valor: 'hospital_central', label: 'Hospital Central' },
        { valor: 'clinica_norte', label: 'Clínica Norte' },
        { valor: 'centro_medico', label: 'Centro Médico' }
      ],
      valorPorDefecto: '0'
    },
    { 
      nombre: 'molecula', 
      label: 'Molécula', 
      tipo: 'select', 
      opciones: [
        { valor: '0', label: '-- seleccione --' },
        { valor: 'paracetamol', label: 'Paracetamol' },
        { valor: 'ibuprofeno', label: 'Ibuprofeno' },
        { valor: 'aspirina', label: 'Aspirina' },
        { valor: 'amoxicilina', label: 'Amoxicilina' }
      ],
      valorPorDefecto: '0'
    }
  ];

  // Configuración para BuscadorBaseService
  configuracionBuscador: ConfiguracionBuscador = {
    endpoint: '/PIMS/RegistroProspecto?bnd=3',
    limit: 10,
    useFormData: true, // CRÍTICO: Enviar como form-urlencoded igual que JSP
    procesarRespuesta: (data: any) => data.records || data.clientes || [],
    obtenerTotal: (data: any) => {
      // El backend devuelve total como string, convertir a número
      const total = data.total || data.totalRegistros || 0;
      return typeof total === 'string' ? parseInt(total, 10) : total;
    }
  };

  // Estado del buscador
  estadoBuscador: EstadoBuscador = {
    resultados: [],
    todosLosResultados: [],
    pagina: 1,
    totalPaginas: 0,
    totalRegistros: 0,
    cargando: false,
    filtrosActuales: {}
  };

  // Filtros de búsqueda
  filtros: BusquedaClientesRequest = {
    folio: '',
    nombre: '',
    apaterno: '',
    amaterno: '',
    hospital: '0',
    molecula: '0',
    start: '0',
    limit: '10'
  };

  // Estado del modal de cliente
  mostrarModalCliente: boolean = false;
  clienteSeleccionado: Cliente | null = null;
  clienteIdSeleccionado: string | number | null = null;
  modoModalCliente: 'crear' | 'editar' = 'crear';
  
  // Estado del modal secundario
  mostrarModalSecundario: boolean = false;

  // Propiedades para compatibilidad con el template
  get clientes(): Cliente[] {
    return this.estadoBuscador.resultados;
  }

  get cargando(): boolean {
    return this.estadoBuscador.cargando;
  }

  get paginaActual(): number {
    return this.estadoBuscador.pagina;
  }

  get totalPaginas(): number {
    return this.estadoBuscador.totalPaginas;
  }

  get totalRegistros(): number {
    return this.estadoBuscador.totalRegistros || 0;
  }

  get registrosPorPagina(): number {
    return this.configuracionBuscador.limit || 10;
  }

  get pagina(): number {
    return this.paginaActual;
  }
  
  get paginasVisibles(): number[] {
    const paginas: number[] = [];
    const inicio = Math.max(1, this.pagina - 2);
    const fin = Math.min(this.totalPaginas, this.pagina + 2);
    
    for (let i = inicio; i <= fin; i++) {
      paginas.push(i);
    }
    
    return paginas;
  }
  
  // Referencia a Math para el template
  Math = Math;

  constructor(
    private clientesService: ClientesService,
    private buscadorBaseService: BuscadorBaseService,
    private combosService: CombosService
  ) {}

  async ngOnInit() {
    console.log('ClientesComponent ngOnInit');
    
    // Cargar opciones de hospital y molécula dinámicamente
    await this.cargarOpcionesHospital();
    await this.cargarOpcionesMolecula();
    
    // Ejecutar búsqueda inicial
    this.buscarClientes();
  }

  /**
   * Cargar opciones de hospital dinámicamente desde el endpoint
   */
  async cargarOpcionesHospital(): Promise<void> {
    try {
      console.log('Cargando opciones de hospital...');
      
      const opcionesHospital = await this.combosService.cargarHospitales();
      
      // Actualizar las opciones del campo hospital en camposBuscador
      const campoHospital = this.camposBuscador.find(campo => campo.nombre === 'hospital');
      if (campoHospital && campoHospital.tipo === 'select') {
        campoHospital.opciones = opcionesHospital;
        console.log('Opciones de hospital actualizadas:', opcionesHospital);
      } else {
        console.warn('No se encontró el campo hospital en camposBuscador');
      }
      
    } catch (error) {
      console.error('Error al cargar opciones de hospital:', error);
      // En caso de error, mantener las opciones estáticas como fallback
    }
  }

  /**
   * Cargar opciones de molécula dinámicamente desde el endpoint
   */
  async cargarOpcionesMolecula(): Promise<void> {
    try {
      console.log(' Cargando opciones de molécula...');
      
      const opcionesMolecula = await this.combosService.cargarMoleculas();
      
      // Actualizar las opciones del campo molécula en camposBuscador
      const campoMolecula = this.camposBuscador.find(campo => campo.nombre === 'molecula');
      if (campoMolecula && campoMolecula.tipo === 'select') {
        campoMolecula.opciones = opcionesMolecula;
        console.log('Opciones de molécula actualizadas:', opcionesMolecula);
      } else {
        console.warn('No se encontró el campo molécula en camposBuscador');
      }
      
    } catch (error) {
      console.error('Error al cargar opciones de molécula:', error);
      // En caso de error, mantener las opciones estáticas como fallback
    }
  }

  // Getter para compatibilidad con el template
  get resultados() {
    return this.clientes;
  }

  /**
   * Ejecutar búsqueda de clientes usando BuscadorBaseService
   */
  async buscarClientes(filtrosBuscador?: any) {
    try {
      // Si hay filtros del buscador, actualizarlos
      if (filtrosBuscador) {
        this.filtros = {
          ...this.filtros,
          ...filtrosBuscador
        };
        // Reiniciar paginación
        this.estadoBuscador.pagina = 1;
      }

      // Calcular el start basado en la página actual
      const limit = parseInt(this.filtros.limit || '10');
      const start = ((this.estadoBuscador.pagina - 1) * limit).toString();
      
      // Preparar filtros con start calculado
      const filtrosParaEnviar = {
        ...this.filtros,
        start: start,
        limit: this.filtros.limit
      };

      // Ejecutar búsqueda usando BuscadorBaseService
      const resultado = await this.buscadorBaseService.ejecutarBusqueda(
        this.configuracionBuscador,
        this.estadoBuscador,
        filtrosParaEnviar
      );

      if (!resultado.success) {
        console.error('Error al buscar clientes:', resultado.error);
      }
    } catch (error) {
      console.error('Error en buscarClientes:', error);
    }
  }

  /**
   * Limpiar filtros del buscador
   */
  limpiarBuscador() {
    this.filtros = {
      folio: '',
      nombre: '',
      apaterno: '',
      amaterno: '',
      hospital: '0',
      molecula: '0',
      start: '0',
      limit: '10'
    };
    
    // Limpiar resultados del buscador base
    this.buscadorBaseService.limpiarResultados(this.estadoBuscador);
    
    // Ejecutar nueva búsqueda
    this.buscarClientes();
  }

  /**
   * Manejar cambio en los filtros de búsqueda
   */
  onFiltrosChange(filtros: any) {
    // Actualizar filtros y resetear a primera página
    this.filtros = {
      ...this.filtros,
      ...filtros,
      pagina: 1,
      limite: this.registrosPorPagina
    };
    // Reiniciar página a 1 a través del estado del buscador
    this.estadoBuscador.pagina = 1;
    
    // Ejecutar búsqueda
    this.buscarClientes();
  }

  /**
   * Maneja cambios de página
   */
  onPaginaChange(pagina: number) {
    if (pagina >= 1 && pagina <= this.totalPaginas) {
      this.estadoBuscador.pagina = pagina;
      this.buscarClientes();
    }
  }

  /**
   * Maneja cambios en registros por página
   */
  onRegistrosPorPaginaChange(registros: number) {
    this.configuracionBuscador.limit = registros;
    this.filtros.limit = registros.toString();
    this.estadoBuscador.pagina = 1;
    this.buscarClientes();
  }

  /**
   * Limpiar filtros de búsqueda
   */
  limpiarFiltros() {
    this.filtros = {
      folio: '',
      nombre: '',
      apaterno: '',
      amaterno: '',
      hospital: '0',
      molecula: '0',
      start: '0',
      limit: this.registrosPorPagina.toString()
    };
    
    // Limpiar resultados del buscador base
    this.buscadorBaseService.limpiarResultados(this.estadoBuscador);
    
    // Ejecutar nueva búsqueda
    this.buscarClientes();
  }

  /**
   * Obtener texto del estado del cliente
   */
  getEstadoTexto(estatus: string): string {
    return estatus || 'Sin estado';
  }

  /**
   * Obtener clase CSS para el estado
   */
  getEstadoClase(estatus: string): string {
    return estatus === 'Activo' ? 'estado-activo' : 'estado-inactivo';
  }

  /**
   * Formatear teléfono para mostrar
   */
  formatearTelefono(telefono?: string): string {
    if (!telefono) return '-';
    return telefono;
  }

  /**
   * Formatear email para mostrar
   */
  formatearEmail(email?: string): string {
    if (!email) return '-';
    return email;
  }

  /**
   * Formatear RFC para mostrar
   */
  formatearRFC(rfc?: string): string {
    if (!rfc) return '-';
    return rfc.toUpperCase();
  }

  /**
   * Obtener iniciales del nombre para el avatar
   */
  obtenerIniciales(nombre?: string): string {
    if (!nombre) return '??';
    
    const palabras = nombre.trim().split(' ');
    if (palabras.length === 1) {
      return palabras[0].substring(0, 2).toUpperCase();
    }
    
    return (palabras[0].charAt(0) + palabras[palabras.length - 1].charAt(0)).toUpperCase();
  }

  /**
   * Ver detalles del cliente
   */
  verCliente(cliente: Cliente) {
    console.log('Ver cliente:', cliente);
    // TODO: Implementar navegación a vista de detalles
    alert(`Ver detalles de: ${cliente.nombreCompleto}`);
  }

  /**
   * Editar cliente
   */
  editarCliente(cliente: Cliente) {
    console.log('Editar cliente:', cliente);
    // Abrir modal en modo edición con el cliente seleccionado
    this.modoModalCliente = 'editar';
    this.clienteSeleccionado = cliente;
    this.clienteIdSeleccionado = (cliente?.idPaciente as any) ?? null;
    this.mostrarModalCliente = true;
  }

  /**
   * Eliminar cliente
   */
  async eliminarCliente(cliente: Cliente) {
    if (confirm(`¿Estás seguro de que deseas eliminar al cliente "${cliente.nombreCompleto}"?`)) {
      try {
        this.estadoBuscador.cargando = true;
        const response = await this.clientesService.eliminarCliente(cliente.idPaciente);
        
        if (response.success) {
          alert('Cliente eliminado correctamente');
          // Recargar la lista
          await this.buscarClientes();
        } else {
          alert('Error al eliminar el cliente: ' + (response.error || 'Error desconocido'));
        }
      } catch (error) {
        console.error('Error al eliminar cliente:', error);
        alert('Error al eliminar el cliente');
      } finally {
        this.estadoBuscador.cargando = false;
      }
    }
  }

  /**
   * Cambiar página
   */
  async cambiarPagina(nuevaPagina: number) {
    try {
      // Calcular el delta de páginas
      const delta = nuevaPagina - this.estadoBuscador.pagina;
      
      // Usar el servicio base para cambiar página
      const resultado = await this.buscadorBaseService.cambiarPagina(
        this.configuracionBuscador,
        this.estadoBuscador,
        delta
      );
      
      if (!resultado.success) {
        console.error('Error al cambiar página:', resultado.error);
      }
    } catch (error) {
      console.error('Error al cambiar página:', error);
    }
  }

  /**
   * Crear nuevo cliente
   */
  nuevoCliente() {
    console.log('Crear nuevo cliente');
    // Abrir modal en modo creación y limpiar selección
    this.modoModalCliente = 'crear';
    this.clienteSeleccionado = null;
    this.clienteIdSeleccionado = null;
    this.mostrarModalCliente = true;
  }
  
  // Abrir modal secundario
  abrirModalSecundario() {
    this.mostrarModalSecundario = true;
  }
  cerrarModalSecundario() {
    this.mostrarModalSecundario = false;
  }

  // Handlers del modal
  onClienteCreado(nuevo: Cliente) {
    // Refrescar resultados o insertar el nuevo provisionalmente
    this.mostrarModalCliente = false;
    this.buscarClientes();
  }

  onClienteActualizado(actualizado: Cliente) {
    this.mostrarModalCliente = false;
    this.buscarClientes();
  }

  onCerrarModalCliente() {
    this.mostrarModalCliente = false;
    this.clienteSeleccionado = null;
    this.clienteIdSeleccionado = null;
  }
}
