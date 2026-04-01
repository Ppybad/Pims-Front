import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BuscadorComponent, CampoBusqueda } from '../../shared/buscador/buscador';
import { EstadoBuscador } from '../../core/services/buscador-base.service';
import { ModalUsuarioComponent } from '../../shared/modals/usuario/modal-usuario';
import { UsuariosService } from '../../core/services/usuarios.service';
import { NotificationService } from '../../core/services/notification.service';
import { obtenerInicialesDesdeNombre } from '../../core/utils/texto.util';
import { calcularPaginasVisibles } from '../../core/utils/paginacion.util';
import { UsuarioForm } from '../../core/interfaces/usuario.model';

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

  estado: EstadoBuscador = {
    resultados: [],
    todosLosResultados: [],
    pagina: 1,
    totalPaginas: 1,
    cargando: false,
    filtrosActuales: {}
  };

  mostrarModalEditar: boolean = false;
  usuarioIdSeleccionado: number | null = null;
  modoModal: 'crear' | 'editar' = 'editar';
  
  @ViewChild(BuscadorComponent) buscadorComponent!: BuscadorComponent;

  constructor(
    private usuariosService: UsuariosService,
    private notificationService: NotificationService
  ) {}

  ngOnInit(): void {
    this.cargarPuestos();
  }

  async cargarPuestos(): Promise<void> {
    try {
      const opciones = await this.usuariosService.cargarPuestos();
      this.opcionesPuestos = opciones;

      const campoPuesto = this.camposBuscador.find(campo => campo.nombre === 'puesto');
      if (campoPuesto) {
        campoPuesto.opciones = this.opcionesPuestos;
      }

      if (this.buscadorComponent && this.buscadorComponent.formulario) {
        this.buscadorComponent.formulario.patchValue({ puesto: '0' });
      }
    } catch (error) {
      this.notificationService.toastError(String(error), 'Error al cargar puestos');
    }
  }

  // Getter para acceso fácil a las propiedades del estado
  get resultados() { return this.estado.resultados; }
  get pagina() { return this.estado.pagina; }
  get totalPaginas() { return this.estado.totalPaginas; }
  get cargando() { return this.estado.cargando; }
  get totalRegistros() { return this.estado.totalRegistros || 0; }
  get paginasVisibles() {
    return calcularPaginasVisibles(this.pagina, this.totalPaginas);
  }

  async buscarUsuarios(filtros: any) {
    await this.usuariosService.buscarUsuarios(this.estado, filtros);
  }

  async limpiarBuscador() {
    this.estado.resultados = [];
    this.estado.todosLosResultados = [];
    this.estado.pagina = 1;
    this.estado.totalPaginas = 0;
    this.estado.totalRegistros = 0;
    this.estado.filtrosActuales = {};

    if (this.buscadorComponent && this.buscadorComponent.formulario) {
      this.buscadorComponent.formulario.patchValue({
        nombre: '',
        apaterno: '',
        amaterno: '',
        puesto: '0'
      });
    }
  }

  async cambiarPagina(delta: number) {
    await this.usuariosService.cambiarPagina(this.estado, delta);
  }

  nuevoUsuario() {
    this.modoModal = 'crear';
    this.usuarioIdSeleccionado = null;
    this.mostrarModalEditar = true;
  }

  editarUsuario(usuario: any) {
    this.modoModal = 'editar';
    this.usuarioIdSeleccionado = usuario.idUsuario;
    this.mostrarModalEditar = true;
  }

  async eliminarUsuario(usuario: any) {
    const ok = await this.notificationService.confirm(
      'Confirmar eliminación',
      `¿Está seguro de eliminar al usuario ${usuario.nombreCompleto}?`
    );
    if (!ok) {
      return;
    }
    this.notificationService.toastSuccess(`Usuario ${usuario.nombreCompleto} eliminado`, 'Usuarios');
    if (this.estado.filtrosActuales) {
      await this.buscarUsuarios(this.estado.filtrosActuales);
    }
  }

  // Métodos para manejar el modal
  async onUsuarioActualizado(_usuario?: UsuarioForm): Promise<void> {
    if (this.estado.filtrosActuales) {
      await this.buscarUsuarios(this.estado.filtrosActuales);
    }
  }

  async onUsuarioCreado(_usuario?: UsuarioForm): Promise<void> {
    if (this.estado.filtrosActuales) {
      await this.buscarUsuarios(this.estado.filtrosActuales);
    }
  }

  onCerrarModal() {
    this.mostrarModalEditar = false;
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

  async irAPagina(pagina: number) {
    if (pagina < 1 || pagina > this.totalPaginas || pagina === this.pagina) {
      return;
    }
    const delta = pagina - this.estado.pagina;
    await this.cambiarPagina(delta);
  }
 
  obtenerInicialesDesdeNombre = obtenerInicialesDesdeNombre;
 
  Math = Math;
}
