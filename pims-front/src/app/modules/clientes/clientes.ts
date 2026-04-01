import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BuscadorComponent, CampoBusqueda } from '../../shared/buscador/buscador';
import { ClientesService, Cliente } from '../../core/services/clientes.service';
import { EstadoBuscador } from '../../core/services/buscador-base.service';
import { ClienteBusquedaRequest, ClienteListadoItem } from '../../core/interfaces/cliente.model';
import { NotificationService } from '../../core/services/notification.service';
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
  filtros: ClienteBusquedaRequest = {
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
  get clientes(): ClienteListadoItem[] {
    return this.estadoBuscador.resultados as ClienteListadoItem[];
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
    return 10;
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
    private notificationService: NotificationService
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
      const opcionesHospital = await this.clientesService.cargarHospitales();
      const campoHospital = this.camposBuscador.find(campo => campo.nombre === 'hospital');
      if (campoHospital && campoHospital.tipo === 'select') {
        campoHospital.opciones = opcionesHospital;
      }
    } catch (error) {
      this.notificationService.toastError(String(error), 'Error al cargar hospitales');
    }
  }

  /**
   * Cargar opciones de molécula dinámicamente desde el endpoint
   */
  async cargarOpcionesMolecula(): Promise<void> {
    try {
      const opcionesMolecula = await this.clientesService.cargarMoleculas();
      const campoMolecula = this.camposBuscador.find(campo => campo.nombre === 'molecula');
      if (campoMolecula && campoMolecula.tipo === 'select') {
        campoMolecula.opciones = opcionesMolecula;
      }
    } catch (error) {
      this.notificationService.toastError(String(error), 'Error al cargar moléculas');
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
    if (filtrosBuscador) {
      this.filtros = {
        ...this.filtros,
        ...filtrosBuscador
      };
      this.estadoBuscador.pagina = 1;
    }
    await this.clientesService.buscarClientes(this.estadoBuscador, this.filtros);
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
    this.estadoBuscador.resultados = [];
    this.estadoBuscador.todosLosResultados = [];
    this.estadoBuscador.pagina = 1;
    this.estadoBuscador.totalPaginas = 0;
    this.estadoBuscador.totalRegistros = 0;
    this.estadoBuscador.filtrosActuales = {};
    this.buscarClientes();
  }

  /**
   * Manejar cambio en los filtros de búsqueda
   */
  onFiltrosChange(filtros: any) {
    this.filtros = {
      ...this.filtros,
      ...filtros
    };
    this.estadoBuscador.pagina = 1;
    this.buscarClientes(this.filtros);
  }

  /**
   * Maneja cambios de página
   */
  onPaginaChange(pagina: number) {
    if (pagina >= 1 && pagina <= this.totalPaginas) {
      const delta = pagina - this.estadoBuscador.pagina;
      if (delta !== 0) {
        this.cambiarPagina(pagina);
      }
    }
  }

  /**
   * Maneja cambios en registros por página
   */
  onRegistrosPorPaginaChange(registros: number) {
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
    this.estadoBuscador.resultados = [];
    this.estadoBuscador.todosLosResultados = [];
    this.estadoBuscador.pagina = 1;
    this.estadoBuscador.totalPaginas = 0;
    this.estadoBuscador.totalRegistros = 0;
    this.estadoBuscador.filtrosActuales = {};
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

  verCliente(cliente: ClienteListadoItem) {
    this.notificationService.toast('info', 'Cliente', `Ver detalles de: ${cliente.nombreCompleto}`);
  }

  editarCliente(cliente: ClienteListadoItem) {
    this.modoModalCliente = 'editar';
    this.clienteSeleccionado = null;
    this.clienteIdSeleccionado = cliente.folio;
    this.mostrarModalCliente = true;
  }

  async eliminarCliente(cliente: ClienteListadoItem) {
    const ok = await this.notificationService.confirm(
      'Confirmar eliminación',
      `¿Estás seguro de que deseas eliminar al cliente "${cliente.nombreCompleto}"?`
    );
    if (!ok) {
      return;
    }
    this.estadoBuscador.cargando = true;
    try {
      const response = await this.clientesService.eliminarCliente(cliente.folio);
      if (response.success) {
        await this.buscarClientes(this.filtros);
      }
    } finally {
      this.estadoBuscador.cargando = false;
    }
  }

  /**
   * Cambiar página
   */
  async cambiarPagina(nuevaPagina: number) {
    const delta = nuevaPagina - this.estadoBuscador.pagina;
    if (delta === 0) {
      return;
    }
    await this.clientesService.cambiarPagina(this.estadoBuscador, delta);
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
