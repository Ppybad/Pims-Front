import { Component, EventEmitter, Input, OnInit, Output, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { CheckboxModule } from 'primeng/checkbox';
import { ButtonModule } from 'primeng/button';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { AutoCompleteModule } from 'primeng/autocomplete';
import { UsuariosService } from '../../../core/services/usuarios.service';
import { NotificationService } from '../../../core/services/notification.service';
import { UsuarioForm } from '../../../core/interfaces/usuario.model';

@Component({
  selector: 'app-modal-usuario',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    DialogModule,
    InputTextModule,
    CheckboxModule,
    ButtonModule,
    ProgressSpinnerModule,
    AutoCompleteModule
  ],
  templateUrl: './modal-usuario.html',
  styleUrls: ['./modal-usuario.scss']
})
export class ModalUsuarioComponent implements OnInit, OnChanges {
  @Input() visible: boolean = false;
  @Input() usuarioData: UsuarioForm | null = null;
  @Input() usuarioId: number | null = null; // ID del usuario para cargar datos desde API
  @Input() modo: 'crear' | 'editar' = 'editar';
  @Output() visibleChange = new EventEmitter<boolean>();
  @Output() usuarioActualizado = new EventEmitter<UsuarioForm>();
  @Output() usuarioCreado = new EventEmitter<UsuarioForm>();
  @Output() cerrarModal = new EventEmitter<void>();

  formularioUsuario: FormGroup;
  mostrarContrasena: boolean = false;
  cargandoPuestos: boolean = false;
  cargandoRutas: boolean = false;
  cargandoUsuario: boolean = false;

  // Opciones para los dropdowns
  opcionesGenero = [
    { label: 'Masculino', value: 'Masculino' },
    { label: 'Femenino', value: 'Femenino' },
    { label: 'Otro', value: 'Otro' }
  ];
  opcionesPuesto: { label: string; value: string }[] = [];
  opcionesRuta: { label: string; value: string }[] = [];
  rutasFiltradas: string[] = [];
  combosDinamicosConfig = {
    puesto: {
      loader: () => this.usuariosService.cargarPuestos().then(opciones =>
        opciones.map(op => ({ label: op.label, value: op.valor }))
      )
    },
    ruta: {
      loader: () => this.usuariosService.cargarRutas().then(opciones =>
        opciones.map(op => ({ label: op.label, value: op.valor }))
      )
    }
  };

  constructor(
    private fb: FormBuilder,
    private usuariosService: UsuariosService,
    private notificationService: NotificationService
  ) {
    this.formularioUsuario = this.crearFormulario();
    console.log('Modo:', this.modo);
  }

  ngOnInit(): void {
    console.log('ngOnInit - Modo:', this.modo);
    // La lógica de inicialización se maneja en ngOnChanges
    // que se ejecuta antes que ngOnInit
  }

  ngOnChanges(changes: SimpleChanges): void {
    console.log('ngOnChanges - Cambios detectados:', changes);
    console.log('ngOnChanges - Modo actual:', this.modo);
    
    // Actualizar validaciones según el modo
    this.actualizarValidaciones();
    
    // Cargar catálogos y datos cuando el modal se abra
    if (changes['visible'] && this.visible) {
      console.log('ngOnChanges - Modal abierto, iniciando carga...');
      this.inicializarModal();
    }
    
    // Solo cargar datos si hay cambios relevantes (pero no si ya se está manejando por visible)
    if ((changes['modo'] || changes['usuarioData'] || changes['usuarioId']) && !changes['visible']) {
      if (this.modo === 'editar' && (this.usuarioData || this.usuarioId)) {
        console.log('ngOnChanges - Cargando datos de usuario...');
        this.inicializarModal();
      } else if (this.modo === 'crear') {
        console.log('ngOnChanges - Limpiando formulario para crear...');
        this.limpiarFormulario();
      }
    }
  }

  get tituloModal(): string {
    return this.modo === 'crear' ? 'Nuevo Usuario' : 'Editar Usuario';
  }

  get textoBoton(): string {
    return this.modo === 'crear' ? 'Crear' : 'Actualizar';
  }

  get cargandoDatos(): boolean {
    return this.cargandoPuestos || this.cargandoRutas || this.cargandoUsuario;
  }

  get esCrear(): boolean {
    return this.modo === 'crear';
  }

  get esEditar(): boolean {
    return this.modo === 'editar';
  }

  private crearFormulario(): FormGroup {
    return this.fb.group({
      // Información Personal
      nombres: ['', [Validators.required, Validators.minLength(2)]],
      apellidoPaterno: ['', [Validators.required, Validators.minLength(2)]],
      apellidoMaterno: ['', [Validators.required, Validators.minLength(2)]],
      fechaNacimiento: ['', [Validators.required]],
      genero: ['', [Validators.required]],
      celular: ['', [Validators.pattern(/^\d{10}$/)]],
      telefono: ['', [Validators.pattern(/^\d{10}$/)]],
      correoElectronico: ['', [Validators.required, Validators.email]],
      
      // Información de la cuenta
      usuario: ['', [Validators.required, Validators.minLength(3)]],
      puesto: ['', [Validators.required]],
      contrasena: [''],
      habilitado: [true],
      ruta: ['', [Validators.required]]
    });
  }

  private async cargarDatosUsuario(): Promise<void> {
    if (this.usuarioId && this.modo === 'editar') {
      this.cargandoUsuario = true;
      try {
        const usuarioForm = await this.usuariosService.obtenerUsuarioFormPorId(this.usuarioId);
        if (usuarioForm) {
          this.formularioUsuario.patchValue(usuarioForm);
        }
      } catch (error) {
        this.notificationService.toastError(String(error), 'Error al cargar datos del usuario');
      } finally {
        this.cargandoUsuario = false;
      }
    } else if (this.usuarioData && this.modo === 'editar') {
      this.formularioUsuario.patchValue(this.usuarioData);
    }
  }

  private limpiarFormulario(): void {
    this.formularioUsuario.reset({
      nombres: '',
      apellidoPaterno: '',
      apellidoMaterno: '',
      fechaNacimiento: '',
      genero: '',
      celular: '',
      telefono: '',
      correoElectronico: '',
      usuario: '',
      puesto: '',
      contrasena: '',
      habilitado: true,
      ruta: ''
    });
    console.log('limpiarFormulario - Formulario limpiado');
  }

  private async cargarPuestos(): Promise<void> {
    try {
      this.cargandoPuestos = true;
      const opciones = await this.combosDinamicosConfig.puesto.loader();
      this.opcionesPuesto = opciones;
    } catch (error) {
      this.notificationService.toastError(String(error), 'Error al cargar puestos');
      this.opcionesPuesto = [];
    } finally {
      this.cargandoPuestos = false;
    }
  }



  private async cargarRutas(): Promise<void> {
    try {
      this.cargandoRutas = true;
      const opciones = await this.combosDinamicosConfig.ruta.loader();
      this.opcionesRuta = opciones;
      this.rutasFiltradas = this.opcionesRuta.map(op => op.label);
    } catch (error) {
      this.notificationService.toastError(String(error), 'Error al cargar rutas');
      this.opcionesRuta = [];
    } finally {
      this.cargandoRutas = false;
    }
  }

  private async inicializarModal(): Promise<void> {
    try {
      console.log('Inicializando modal...');
      
      // Cargar catálogos siempre
      const promesaCatalogos = this.cargarCatalogos();
      
      // Cargar datos del usuario solo en modo edición
      let promesaUsuario: Promise<void> = Promise.resolve();
      if (this.modo === 'editar' && (this.usuarioData || this.usuarioId)) {
        promesaUsuario = this.cargarDatosUsuario();
      }
      
      // Esperar a que ambas cargas terminen
      await Promise.all([promesaCatalogos, promesaUsuario]);
      
      // Establecer valores en los combos después de que todo esté cargado
      if (this.modo === 'editar') {
        this.establecerValoresCombos();
      }
      
    } catch (error) {
      this.notificationService.toastError(String(error), 'Error al inicializar modal');
    }
  }

  private async cargarCatalogos(): Promise<void> {
    console.log('🔄 Iniciando carga de catálogos...');
    
    // Ejecutar todas las cargas en paralelo para mejor rendimiento
    try {
      await Promise.all([
        this.cargarPuestos(),
        this.cargarRutas()
      ]);
      console.log('✅ Todos los catálogos cargados exitosamente');
    } catch (error) {
      this.notificationService.toastError(String(error), 'Error al cargar catálogos');
    }
  }

  private establecerValoresCombos(): void {
    const valoresFormulario = this.formularioUsuario.value;
    
    // Establecer puesto si existe en las opciones
    if (valoresFormulario.puesto && this.opcionesPuesto.length > 0) {
      const puestoEncontrado = this.opcionesPuesto.find(opcion => 
        opcion.value === valoresFormulario.puesto || 
        opcion.label === valoresFormulario.puesto
      );
      
      if (puestoEncontrado) {
        this.formularioUsuario.patchValue({ puesto: puestoEncontrado.value });
        console.log('Puesto establecido:', puestoEncontrado.value);
      } else {
        console.warn('Puesto no encontrado en opciones:', valoresFormulario.puesto);
        // Si no se encuentra, dejar la primera opción (vacía)
        this.formularioUsuario.patchValue({ puesto: '' });
      }
    }
    
    if (valoresFormulario.ruta && this.opcionesRuta.length > 0) {
      const rutaEncontrada = this.opcionesRuta.find(opcion =>
        opcion.value === valoresFormulario.ruta ||
        opcion.label === valoresFormulario.ruta
      );

      if (rutaEncontrada) {
        this.formularioUsuario.patchValue({ ruta: rutaEncontrada.label });
        console.log('Ruta establecida:', rutaEncontrada.label);
      } else {
        console.warn('Ruta no encontrada en opciones:', valoresFormulario.ruta);
        this.formularioUsuario.patchValue({ ruta: '' });
      }
    }
  }

  private actualizarValidaciones(): void {
    if (!this.formularioUsuario) return;
    
    const contrasenaControl = this.formularioUsuario.get('contrasena');
    if (contrasenaControl) {
      if (this.modo === 'crear') {
        contrasenaControl.setValidators([Validators.required, Validators.minLength(6)]);
      } else {
        contrasenaControl.setValidators([Validators.minLength(6)]);
      }
      contrasenaControl.updateValueAndValidity();
    }
  }

  // Getters para validaciones
  get nombres() { return this.formularioUsuario.get('nombres'); }
  get apellidoPaterno() { return this.formularioUsuario.get('apellidoPaterno'); }
  get apellidoMaterno() { return this.formularioUsuario.get('apellidoMaterno'); }
  get fechaNacimiento() { return this.formularioUsuario.get('fechaNacimiento'); }
  get genero() { return this.formularioUsuario.get('genero'); }
  get celular() { return this.formularioUsuario.get('celular'); }
  get telefono() { return this.formularioUsuario.get('telefono'); }
  get correoElectronico() { return this.formularioUsuario.get('correoElectronico'); }
  get usuario() { return this.formularioUsuario.get('usuario'); }
  get puesto() { return this.formularioUsuario.get('puesto'); }
  get contrasena() { return this.formularioUsuario.get('contrasena'); }
  get ruta() { return this.formularioUsuario.get('ruta'); }

  get mostrarRuta(): boolean {
    const puestoValor = this.formularioUsuario.get('puesto')?.value;
    if (!puestoValor) {
      return false;
    }
    const puesto = this.opcionesPuesto.find(p => p.value === puestoValor);
    if (!puesto) {
      return false;
    }
    const puestosConRuta = ['PIMS-RESPI'];
    return puestosConRuta.includes(puesto.label);
  }

  filtrarRutas(event: any): void {
    const query = (event.query || '').toLowerCase();
    this.rutasFiltradas = this.opcionesRuta
      .map(op => op.label)
      .filter(label => label.toLowerCase().includes(query));
  }

  // Métodos para mostrar errores
  mostrarError(campo: string): boolean {
    const control = this.formularioUsuario.get(campo);
    return !!(control && control.invalid && (control.dirty || control.touched));
  }

  obtenerMensajeError(campo: string): string {
    const control = this.formularioUsuario.get(campo);
    if (!control || !control.errors) {
      return '';
    }
    if (control.errors['required']) {
      return 'Campo requerido';
    }
    if (control.errors['minlength']) {
      return `Mínimo ${control.errors['minlength'].requiredLength} caracteres`;
    }
    if (control.errors['email']) {
      return 'Formato de correo inválido';
    }
    if (control.errors['pattern']) {
      return 'Formato inválido';
    }
    return 'Valor inválido';
  }

  toggleMostrarContrasena(): void {
    this.mostrarContrasena = !this.mostrarContrasena;
  }

  async onActualizar(): Promise<void> {
    if (this.formularioUsuario.valid) {
      const formValue = this.formularioUsuario.value as UsuarioForm;
      const rutaLabel = formValue.ruta;
      const rutaEncontrada = this.opcionesRuta.find(opcion =>
        opcion.label === rutaLabel || opcion.value === rutaLabel
      );
      const rutaValor = rutaEncontrada ? rutaEncontrada.value : rutaLabel;
      const payload: UsuarioForm = {
        ...formValue,
        ruta: rutaValor,
        id: this.modo === 'editar' ? (this.usuarioId ?? this.usuarioData?.id) : undefined
      };

      const exito = await this.usuariosService.guardarUsuario(payload);
      if (exito) {
        if (this.modo === 'crear') {
          this.usuarioCreado.emit(payload);
        } else {
          this.usuarioActualizado.emit(payload);
        }
        this.onCerrar();
      }
    } else {
      this.marcarCamposComoTocados();
      this.notificationService.error('Atención', 'Por favor complete los campos requeridoss');
    }
  }

  private marcarCamposComoTocados(): void {
    Object.keys(this.formularioUsuario.controls).forEach(key => {
      this.formularioUsuario.get(key)?.markAsTouched();
    });
  }

  onCerrar(): void {
    this.visible = false;
    this.visibleChange.emit(false);
    this.cerrarModal.emit();
    this.formularioUsuario.reset();
    this.mostrarContrasena = false;
  }
}
