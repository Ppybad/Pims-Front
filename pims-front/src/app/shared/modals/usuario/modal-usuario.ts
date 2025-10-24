import { Component, EventEmitter, Input, OnInit, Output, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';

import { CheckboxModule } from 'primeng/checkbox';
import { ButtonModule } from 'primeng/button';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { httpPost, httpGet } from '../../../core/utils/http-utils';

export interface Usuario {
  id?: number;
  nombres: string;
  apellidoPaterno: string;
  apellidoMaterno: string;
  fechaNacimiento: string;
  genero: string;
  celular: string;
  telefono: string;
  correoElectronico: string;
  usuario: string;
  puesto: string;
  contrasena?: string;
  habilitado: boolean;
  ruta: string;
}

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
    ProgressSpinnerModule
  ],
  templateUrl: './modal-usuario.html',
  styleUrls: ['./modal-usuario.scss']
})
export class ModalUsuarioComponent implements OnInit, OnChanges {
  @Input() visible: boolean = false;
  @Input() usuarioData: Usuario | null = null;
  @Input() usuarioId: number | null = null; // ID del usuario para cargar datos desde API
  @Input() modo: 'crear' | 'editar' = 'editar';
  @Output() visibleChange = new EventEmitter<boolean>();
  @Output() usuarioActualizado = new EventEmitter<Usuario>();
  @Output() usuarioCreado = new EventEmitter<Usuario>();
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

  constructor(private fb: FormBuilder) {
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
    console.log('cargarDatosUsuario - Iniciando...');
    console.log('cargarDatosUsuario - usuarioData:', this.usuarioData);
    console.log('cargarDatosUsuario - usuarioId:', this.usuarioId);
    console.log('cargarDatosUsuario - modo:', this.modo);

    // Si tenemos usuarioId, cargamos los datos desde el API
    if (this.usuarioId && this.modo === 'editar') {
      this.cargandoUsuario = true;
      console.log('cargarDatosUsuario - Cargando datos del usuario desde API, ID:', this.usuarioId);

      try {
        const body = { id: this.usuarioId };
        console.log('cargarDatosUsuario - Request body:', body);
        
         const response = await httpPost('/PIMS/Usuario?bnd=16',body,undefined, // headers por defecto
        true // useFormData = true para application/x-www-form-urlencoded
        );
        
        console.log('Respuesta del API para edición:', response);

        if (response && response.data && response.data.data && response.data.data.length > 0) {
          const usuario = response.data.data[0]; // Tomamos el primer usuario del array
          console.log('Usuario encontrado:', usuario);
          
          // Mapear los datos del API al formulario según los nombres reales
          this.formularioUsuario.patchValue({
            nombres: usuario.nombre || '',
            apellidoPaterno: usuario.paterno || '',
            apellidoMaterno: usuario.materno || '',
            fechaNacimiento: usuario.nacimiento || '',
            genero: usuario.genero || '',
            celular: usuario.celular || '',
            telefono: usuario.telefono || usuario.telefono2 || '',
            correoElectronico: usuario.correo || '',
            usuario: usuario.usuario || '',
            puesto: usuario.puesto || '',
            contrasena: usuario.password || '',
            habilitado: usuario.activo === 'true' || usuario.activo === true,
            ruta: usuario.ruta || ''
          });

          console.log('Datos cargados en el formulario:', this.formularioUsuario.value);
        } else {
          console.warn('No se encontraron datos para el usuario con ID:', this.usuarioId);
          console.log('Estructura de respuesta:', response);
        }
      } catch (error) {
        console.error('Error al cargar datos del usuario:', error);
        // En caso de error, mantener el formulario limpio
      } finally {
        this.cargandoUsuario = false;
      }
    } else if (this.usuarioData && this.modo === 'editar') {
      // Si tenemos usuarioData (datos pasados directamente), los usamos
      console.log('cargarDatosUsuario - Usando datos pasados directamente:', this.usuarioData);
      this.formularioUsuario.patchValue({
        nombres: this.usuarioData.nombres || '',
        apellidoPaterno: this.usuarioData.apellidoPaterno || '',
        apellidoMaterno: this.usuarioData.apellidoMaterno || '',
        fechaNacimiento: this.usuarioData.fechaNacimiento || '',
        genero: this.usuarioData.genero || '',
        celular: this.usuarioData.celular || '',
        telefono: this.usuarioData.telefono || '',
        correoElectronico: this.usuarioData.correoElectronico || '',
        usuario: this.usuarioData.usuario || '',
        puesto: this.usuarioData.puesto || '',
        habilitado: this.usuarioData.habilitado !== undefined ? this.usuarioData.habilitado : true,
        ruta: this.usuarioData.ruta || ''
      });
      console.log('cargarDatosUsuario - Datos cargados desde usuarioData:', this.formularioUsuario.value);
    } else {
      console.log('cargarDatosUsuario - No hay datos para cargar o modo no es editar');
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
      console.log('📋 Cargando puestos desde /PIMS/Usuario?bnd=13...');
      
      const response = await httpGet<any>('/PIMS/Usuario?bnd=13');
      
      if (response.success && response.data && response.data.data) {
        console.log('📦 Respuesta del servidor para puestos:', response.data);
        
        const puestosFromAPI = Array.isArray(response.data.data) ? response.data.data : [];
        
        this.opcionesPuesto = [
          { label: 'Selecciona puesto', value: '' },
          ...puestosFromAPI.map((puesto: any) => ({
            label: puesto.puesto || puesto.nombre || puesto.descripcion,
            value: puesto.idPuesto || puesto.id || puesto.puesto
          }))
        ];
        
        console.log('✅ Puestos cargados exitosamente:', this.opcionesPuesto);
      } else {
        console.warn('⚠️ Respuesta sin datos válidos para puestos:', response);
        throw new Error(response.message || 'No se pudieron cargar los puestos');
      }
      
    } catch (error) {
      console.error('❌ Error al cargar puestos:', error);
      // En caso de error, mantener array vacío
      this.opcionesPuesto = [];
    } finally {
      this.cargandoPuestos = false;
    }
  }



  private async cargarRutas(): Promise<void> {
    try {
      this.cargandoRutas = true;
      
      const response = await httpGet<any>('/PIMS/Usuario?bnd=18');
      
      if (response.success && response.data && response.data.data) {
        console.log('📦 Respuesta del servidor para rutas:', response.data);
        
        const rutasFromAPI = Array.isArray(response.data.data) ? response.data.data : [];
        
        this.opcionesRuta = [
          { label: 'Selecciona ruta', value: '' },
          ...rutasFromAPI.map((ruta: any) => ({
            label: ruta.ruta || ruta.nombre || ruta.descripcion,
            value: ruta.idRuta || ruta.id || ruta.ruta
          }))
        ];
        
      } else {
        console.warn('⚠️ Respuesta sin datos válidos para rutas:', response);
        throw new Error(response.message || 'No se pudieron cargar las rutas');
      }
      
    } catch (error) {
      console.error('❌ Error al cargar rutas:', error);
      // En caso de error, mantener array vacío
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
      
      console.log('Modal inicializado exitosamente');
    } catch (error) {
      console.error('Error al inicializar modal:', error);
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
      console.error('❌ Error al cargar algunos catálogos:', error);
      // Los errores individuales ya se manejan en cada método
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
    
    // Establecer ruta si existe en las opciones
    if (valoresFormulario.ruta && this.opcionesRuta.length > 0) {
      const rutaEncontrada = this.opcionesRuta.find(opcion => 
        opcion.value === valoresFormulario.ruta || 
        opcion.label === valoresFormulario.ruta
      );
      
      if (rutaEncontrada) {
        this.formularioUsuario.patchValue({ ruta: rutaEncontrada.value });
        console.log('Ruta establecida:', rutaEncontrada.value);
      } else {
        console.warn('Ruta no encontrada en opciones:', valoresFormulario.ruta);
        // Si no se encuentra, dejar la primera opción (vacía)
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

  // Métodos para mostrar errores
  mostrarError(campo: string): boolean {
    const control = this.formularioUsuario.get(campo);
    return !!(control && control.invalid && (control.dirty || control.touched));
  }

  obtenerMensajeError(campo: string): string {
    const control = this.formularioUsuario.get(campo);
    if (control?.errors) {
      if (control.errors['required']) {
        return `${this.obtenerNombreCampo(campo)} es requerido`;
      }
      if (control.errors['minlength']) {
        return `${this.obtenerNombreCampo(campo)} debe tener al menos ${control.errors['minlength'].requiredLength} caracteres`;
      }
      if (control.errors['email']) {
        return 'Formato de correo electrónico inválido';
      }
      if (control.errors['pattern']) {
        return `${this.obtenerNombreCampo(campo)} debe tener 10 dígitos`;
      }
    }
    return '';
  }

  private obtenerNombreCampo(campo: string): string {
    const nombres: { [key: string]: string } = {
      'nombres': 'Nombres',
      'apellidoPaterno': 'Apellido Paterno',
      'apellidoMaterno': 'Apellido Materno',
      'fechaNacimiento': 'Fecha de Nacimiento',
      'genero': 'Género',
      'celular': 'Celular',
      'telefono': 'Teléfono',
      'correoElectronico': 'Correo Electrónico',
      'usuario': 'Usuario',
      'puesto': 'Puesto',
      'ruta': 'Ruta'
    };
    return nombres[campo] || campo;
  }

  toggleMostrarContrasena(): void {
    this.mostrarContrasena = !this.mostrarContrasena;
  }

  onActualizar(): void {
    if (this.formularioUsuario.valid) {
      const datosUsuario: Usuario = {
        ...this.formularioUsuario.value,
        id: this.modo === 'editar' ? this.usuarioData?.id : undefined
      };

      if (this.modo === 'crear') {
        // Aquí se implementará la llamada al servicio para crear el usuario
        console.log('Usuario a crear:', datosUsuario);
        
        // Emitir el evento con los datos del nuevo usuario
        this.usuarioCreado.emit(datosUsuario);
      } else {
        // Aquí se implementará la llamada al servicio para actualizar el usuario
        console.log('Usuario a actualizar:', datosUsuario);
        
        // Emitir el evento con los datos actualizados
        this.usuarioActualizado.emit(datosUsuario);
      }
      
      // Cerrar el modal
      this.onCerrar();
    } else {
      // Marcar todos los campos como tocados para mostrar errores
      this.marcarCamposComoTocados();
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