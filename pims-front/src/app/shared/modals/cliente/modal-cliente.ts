import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { CheckboxModule } from 'primeng/checkbox';
import { RadioButtonModule } from 'primeng/radiobutton';
import { AutoCompleteModule } from 'primeng/autocomplete';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { Cliente } from '../../../core/services/clientes.service';
import { CombosService, OpcionCombo } from '../../../core/services/combos.service';

@Component({
  selector: 'app-modal-cliente',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, DialogModule, InputTextModule, ButtonModule, CheckboxModule, RadioButtonModule, AutoCompleteModule, ProgressSpinnerModule],
  templateUrl: './modal-cliente.html',
  styleUrls: ['./modal-cliente.scss']
})
export class ModalClienteComponent implements OnInit, OnChanges {
  @Input() visible: boolean = false;
  @Output() visibleChange = new EventEmitter<boolean>();

  @Input() clienteData: Cliente | null = null;
  @Input() clienteId: string | number | null = null;
  @Input() modo: 'crear' | 'editar' = 'crear';

  @Output() clienteCreado = new EventEmitter<Cliente>();
  @Output() clienteActualizado = new EventEmitter<Cliente>();
  @Output() cerrarModal = new EventEmitter<void>();

  formularioCliente: FormGroup;
  // Catálogos básicos
  opcionesGenero = [
    { label: 'Masculino', value: 'Masculino' },
    { label: 'Femenino', value: 'Femenino' },
    { label: 'Otro', value: 'Otro' }
  ];
  opcionesHospital: OpcionCombo[] = [{ valor: '0', label: '-- seleccione --' }];
  opcionesMolecula: OpcionCombo[] = [{ valor: '0', label: '-- seleccione --' }];
  opcionesPatologia: OpcionCombo[] = [{ valor: '0', label: '-- seleccione --' }];
  opcionesTipoPersona: OpcionCombo[] = [{ valor: '0', label: '-- seleccione --' }];
  opcionesPerfil: OpcionCombo[] = [{ valor: '0', label: '-- seleccione --' }];
  opcionesEstado: OpcionCombo[] = [{ valor: '0', label: '-- seleccione --' }];
  opcionesInstitucion: OpcionCombo[] = [{ valor: '0', label: '-- seleccione --' }];
  opcionesSede: OpcionCombo[] = [{ valor: '0', label: '-- seleccione --' }];
  opcionesMunicipio: OpcionCombo[] = [{ valor: '0', label: '-- seleccione --' }];
  opcionesMedicosDatalist: string[] = [];
  sugerenciasMedicos: string[] = [];
  // Sugerencias para selects editables (Tratamiento)
  sugerenciasPatologia: string[] = [];
  sugerenciasMolecula: string[] = [];
  sugerenciasTipoPersona: string[] = [];
  sugerenciasPerfil: string[] = [];
  // Marcador para caso especial de Patología (ID 15)
  patologiaOtraActiva: boolean = false;
  // Indicadores de carga en cascada
  cargandoMoleculas: boolean = false;
  cargandoTipoPersona: boolean = false;
  cargandoPerfil: boolean = false;

  constructor(private fb: FormBuilder, private combosService: CombosService) {
    const telefonoRegex = /^\d{10}$/;
    const notDefaultValidator = (defaultVal: string) => (control: any) => {
      return control.value === defaultVal || control.value === '' || control.value == null
        ? { defaultValue: true } : null;
    };

    this.formularioCliente = this.fb.group({
      // Información persona
      nombres: ['', [Validators.required, Validators.minLength(2)]],
      apellidoPaterno: ['', [Validators.required, Validators.minLength(2)]],
      apellidoMaterno: ['', [Validators.required, Validators.minLength(2)]],
      fechaNacimiento: ['', [Validators.required]],
      edad: [''],
      genero: ['', [Validators.required]],
      correo: ['', [Validators.required, Validators.email]],
      telefono: ['', [Validators.pattern(telefonoRegex)]],
      celular: ['', [Validators.pattern(telefonoRegex)]],
      estado: ['0'],
      municipio: ['0'],
      inicialesPx: [''],

      // Institución
      institucion: ['0', [Validators.required, notDefaultValidator('0')]],
      sede: ['0', [Validators.required, notDefaultValidator('0')]],
      hospital: ['0', [Validators.required, notDefaultValidator('0')]],
      clues: [''],
      ciudad: [''],
      estadoInstitucion: [''],
      direccion: [''],

      // Médico
      nombreMedico: ['', [Validators.required]],
      idMedico: [''],
      especialidad: [''],
      correoMedico: ['', [Validators.email]],
      telefonoMedico: ['', [Validators.pattern(telefonoRegex)]],

      // Tratamiento (selects editables)
      patologia: ['', [Validators.required]],
      molecula: ['', [Validators.required]],
      tipoPersona: ['', [Validators.required]],
      perfil: ['', [Validators.required]],

      // Responsable/cuidador
      responsableNombre: ['', [Validators.required, Validators.minLength(2)]],
      responsableTelefono: ['', [Validators.pattern(telefonoRegex)]],
      responsableCorreo: ['', [Validators.email]],

      // Aviso de privacidad
      avisoPrivacidad: ['', [Validators.required]],

      // Campos que mapean al interface Cliente existente
      nombreCompleto: [''],
      fecha_reg: [''],
      TipoPX: [''],
      Estatus: [''],
      idMolecula: [''],
      idPatologia: [''],
      IdPerfil: [''],
      cAvisoPrivacidad: ['']
    });
  }

  async ngOnInit(): Promise<void> {
    await this.cargarCombos();
    const fechaCtrl = this.formularioCliente.get('fechaNacimiento');
    const edadCtrl = this.formularioCliente.get('edad');
    fechaCtrl?.valueChanges.subscribe((val: string) => {
      const edad = this.calcularEdad(val);
      edadCtrl?.setValue(edad, { emitEvent: false });
    });

    // Iniciales PX: se calculan a partir de nombre y apellidos
    const inicialesCtrl = this.formularioCliente.get('inicialesPx');
    const actualizarIniciales = () => {
      const valor = this.calcularIniciales();
      inicialesCtrl?.setValue(valor, { emitEvent: false });
    };
    ['nombres', 'apellidoPaterno', 'apellidoMaterno'].forEach((campo) => {
      this.formularioCliente.get(campo)?.valueChanges.subscribe(() => actualizarIniciales());
    });
    // Inicializa las iniciales al cargar
    actualizarIniciales();

    // Al cambiar Patología: limpiar y cargar moléculas según lógica solicitada
    const patCtrl = this.formularioCliente.get('patologia');
    const molCtrl = this.formularioCliente.get('molecula');
    const tipoCtrl = this.formularioCliente.get('tipoPersona');
    const perfilCtrl = this.formularioCliente.get('perfil');
    patCtrl?.valueChanges.subscribe(async (valor: string) => {
      const patId = this.obtenerPatologiaId(valor);
      await this.actualizarMoleculasPorPatologia(patId);
      // Limpiar valores de Molecula/Tipo/Perfil al cambiar Patología
      molCtrl?.setValue('', { emitEvent: false });
      tipoCtrl?.setValue('', { emitEvent: false });
      perfilCtrl?.setValue('', { emitEvent: false });
    });

    // Al cambiar Molécula: cargar Tipo Persona dependiente
    molCtrl?.valueChanges.subscribe(async (valor: string) => {
      const patId = this.obtenerPatologiaId(String(patCtrl?.value || ''));
      const molId = this.obtenerMoleculaId(String(valor || ''));
      // Limpiar Tipo Persona al cambiar Molécula
      tipoCtrl?.setValue('', { emitEvent: false });
      await this.actualizarTipoPersonaPorMolecula(patId, molId);
      // Limpiar Perfil al cambiar Molecula
      perfilCtrl?.setValue('', { emitEvent: false });
    });

    // Al cambiar Tipo Persona: cargar Perfil dependiente
    tipoCtrl?.valueChanges.subscribe(async (valor: string) => {
      const patId = this.obtenerPatologiaId(String(patCtrl?.value || ''));
      const molId = this.obtenerMoleculaId(String(molCtrl?.value || ''));
      const tipoId = this.obtenerTipoPersonaId(String(valor || ''));
      // Limpiar Perfil al cambiar Tipo Persona
      perfilCtrl?.setValue('', { emitEvent: false });
      await this.actualizarPerfilPorTipoPersona(patId, molId, tipoId);
    });

    // Municipios dependientes de Estado
    const estadoCtrl = this.formularioCliente.get('estado');
    const municipioCtrl = this.formularioCliente.get('municipio');
    estadoCtrl?.valueChanges.subscribe(async (edoVal: string) => {
      // Reiniciar municipio y opciones
      municipioCtrl?.setValue('0', { emitEvent: false });
      if (!edoVal || edoVal === '0') {
        this.opcionesMunicipio = [{ valor: '0', label: '-- seleccione --' }];
        return;
      }
      this.opcionesMunicipio = await this.combosService
        .cargarMunicipiosPorEstado(edoVal)
        .catch(() => [{ valor: '0', label: '-- seleccione --' }]);
    });
    // Hospitales dependientes de Institución y Sede
    const institucionCtrl = this.formularioCliente.get('institucion');
    const sedeCtrl = this.formularioCliente.get('sede');
    const hospitalCtrl = this.formularioCliente.get('hospital');
    const cluesCtrl = this.formularioCliente.get('clues');
    const ciudadCtrl = this.formularioCliente.get('ciudad');
    const estadoInstCtrl = this.formularioCliente.get('estadoInstitucion');
    const direccionCtrl = this.formularioCliente.get('direccion');

    // Al cambiar Institución: limpiar Sede y Hospital y campos relacionados
    institucionCtrl?.valueChanges.subscribe(() => {
      sedeCtrl?.setValue('0', { emitEvent: false });
      hospitalCtrl?.setValue('0', { emitEvent: false });
      this.opcionesHospital = [{ valor: '0', label: '-- seleccione --' }];
      cluesCtrl?.setValue('', { emitEvent: false });
      ciudadCtrl?.setValue('', { emitEvent: false });
      estadoInstCtrl?.setValue('', { emitEvent: false });
      direccionCtrl?.setValue('', { emitEvent: false });
      // Además, limpiar la cascada de Tratamiento: Patología, Molécula, Tipo Persona y Perfil
      const patCtrl = this.formularioCliente.get('patologia');
      const molCtrl = this.formularioCliente.get('molecula');
      const tipoCtrl = this.formularioCliente.get('tipoPersona');
      const perfilCtrl = this.formularioCliente.get('perfil');
      patCtrl?.setValue('', { emitEvent: false });
      molCtrl?.setValue('', { emitEvent: false });
      tipoCtrl?.setValue('', { emitEvent: false });
      perfilCtrl?.setValue('', { emitEvent: false });
      // Limpiar IDs vinculados
      this.formularioCliente.get('idPatologia')?.setValue('', { emitEvent: false });
      this.formularioCliente.get('idMolecula')?.setValue('', { emitEvent: false });
      this.formularioCliente.get('IdPerfil')?.setValue('', { emitEvent: false });
      // Reset opciones y sugerencias dependientes
      this.opcionesMolecula = [{ valor: '0', label: '-- seleccione --' }];
      this.sugerenciasMolecula = [];
      this.opcionesTipoPersona = [{ valor: '0', label: '-- seleccione --' }];
      this.sugerenciasTipoPersona = [];
      this.opcionesPerfil = [{ valor: '0', label: '-- seleccione --' }];
      this.sugerenciasPerfil = [];
      // Apagar indicadores de carga
      this.cargandoMoleculas = false;
      this.cargandoTipoPersona = false;
      this.cargandoPerfil = false;
    });

    // Al cambiar Sede: cargar hospitales si Institución y Sede válidas
    sedeCtrl?.valueChanges.subscribe(async (sedeVal: string) => {
      const institucionVal = String(institucionCtrl?.value || '0');
      hospitalCtrl?.setValue('0', { emitEvent: false });
      if (!sedeVal || sedeVal === '0' || !institucionVal || institucionVal === '0') {
        this.opcionesHospital = [{ valor: '0', label: '-- seleccione --' }];
        return;
      }
      this.opcionesHospital = await this.combosService
        .cargarHospitalesPorInstitucionYSede(institucionVal, sedeVal)
        .catch(() => [{ valor: '0', label: '-- seleccione --' }]);
      // Limpiar campos relacionados al hospital cada vez que se cambia sede
      cluesCtrl?.setValue('', { emitEvent: false });
      ciudadCtrl?.setValue('', { emitEvent: false });
      estadoInstCtrl?.setValue('', { emitEvent: false });
      direccionCtrl?.setValue('', { emitEvent: false });
    });

    // Al cambiar Hospital: cargar detalles (clues, ciudad, estado, dirección)
    hospitalCtrl?.valueChanges.subscribe(async (hospitalVal: string) => {
      const id = parseInt(String(hospitalVal || '0'), 10);
      if (!id || id <= 0) {
        cluesCtrl?.setValue('', { emitEvent: false });
        ciudadCtrl?.setValue('', { emitEvent: false });
        estadoInstCtrl?.setValue('', { emitEvent: false });
        direccionCtrl?.setValue('', { emitEvent: false });
        return;
      }
      const detalles = await this.combosService.cargarDetallesHospital(String(id)).catch(() => null);
      if (!detalles) {
        cluesCtrl?.setValue('', { emitEvent: false });
        ciudadCtrl?.setValue('', { emitEvent: false });
        estadoInstCtrl?.setValue('', { emitEvent: false });
        direccionCtrl?.setValue('', { emitEvent: false });
        return;
      }
      cluesCtrl?.setValue(detalles.clues, { emitEvent: false });
      ciudadCtrl?.setValue(detalles.ciudad, { emitEvent: false });
      estadoInstCtrl?.setValue(detalles.estado, { emitEvent: false });
      direccionCtrl?.setValue(detalles.direccion, { emitEvent: false });
    });

    // Al cambiar Nombre Médico: llenar especialidad/correo/telefono usando "Nombre - ID"
    const nombreMedCtrl = this.formularioCliente.get('nombreMedico');
    const especialidadCtrl = this.formularioCliente.get('especialidad');
    const correoMedCtrl = this.formularioCliente.get('correoMedico');
    const telefonoMedCtrl = this.formularioCliente.get('telefonoMedico');
    const idMedCtrl = this.formularioCliente.get('idMedico');
    nombreMedCtrl?.valueChanges.subscribe(async (valor: string) => {
      const v = String(valor || '').trim();
      // Espera formato: "Nombre ... - 123"
      const match = v.match(/-\s*(\d+)\s*$/);
      if (!match) {
        especialidadCtrl?.setValue('', { emitEvent: false });
        correoMedCtrl?.setValue('', { emitEvent: false });
        telefonoMedCtrl?.setValue('', { emitEvent: false });
        idMedCtrl?.setValue('', { emitEvent: false });
        return;
      }
      const medicoId = match[1];
      idMedCtrl?.setValue(medicoId, { emitEvent: false });
      const det = await this.combosService.cargarDetalleMedico(medicoId).catch(() => null);
      if (!det) {
        especialidadCtrl?.setValue('', { emitEvent: false });
        correoMedCtrl?.setValue('', { emitEvent: false });
        telefonoMedCtrl?.setValue('', { emitEvent: false });
        // Mantener idMedico ya extraído aún si detalles no llegan
        return;
      }
      especialidadCtrl?.setValue(det.especialidad, { emitEvent: false });
      correoMedCtrl?.setValue(det.correo, { emitEvent: false });
      telefonoMedCtrl?.setValue(det.telefono, { emitEvent: false });
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['visible'] && this.visible) {
      if (this.modo === 'editar' && this.clienteData) {
        this.formularioCliente.patchValue({
          // Mapeo básico desde Cliente
          nombreCompleto: this.clienteData.nombreCompleto || '',
          fecha_reg: this.clienteData.fecha_reg || '',
          TipoPX: this.clienteData.TipoPX || '',
          Estatus: this.clienteData.Estatus || '',
          genero: this.clienteData.genero || '',
          correo: this.clienteData.correo || '',
          telefono: this.clienteData.telefono || '',
          idMolecula: this.clienteData.idMolecula || '',
          idPatologia: this.clienteData.idPatologia || '',
          IdPerfil: this.clienteData.IdPerfil || '',
          cAvisoPrivacidad: this.clienteData.cAvisoPrivacidad || '',
          avisoPrivacidad: (this.clienteData.cAvisoPrivacidad || '').toUpperCase() === 'SI' ? 'SI' : (this.clienteData.cAvisoPrivacidad ? 'NO' : '')
        });
      } else if (this.modo === 'crear') {
        this.formularioCliente.reset({
          nombres: '', apellidoPaterno: '', apellidoMaterno: '', fechaNacimiento: '', edad: '', genero: '',
          correo: '', telefono: '', celular: '', estado: '0', municipio: '0', inicialesPx: '',
          institucion: '0', sede: '0', hospital: '0', clues: '', ciudad: '', estadoInstitucion: '', direccion: '',
          nombreMedico: '', idMedico: '', especialidad: '', correoMedico: '', telefonoMedico: '',
          patologia: '', molecula: '0', tipoPersona: '', perfil: '',
          responsableNombre: '', responsableTelefono: '', responsableCorreo: '',
          avisoPrivacidad: '',
          nombreCompleto: '', fecha_reg: '', TipoPX: '', Estatus: '', idMolecula: '', idPatologia: '', IdPerfil: '', cAvisoPrivacidad: ''
        });
      }
    }
  }

  get tituloModal(): string {
    return this.modo === 'crear' ? 'Registro Nuevo Paciente' : 'Editar Paciente';
  }

  get textoBoton(): string {
    return this.modo === 'crear' ? 'Crear' : 'Actualizar';
  }

  onGuardar(): void {
    if (this.formularioCliente.invalid) {
      this.formularioCliente.markAllAsTouched();
      return;
    }
    // Mapear al interface Cliente esperado
    const v = this.formularioCliente.value;
    const payload: Cliente = {
      idPaciente: String(this.clienteId ?? this.clienteData?.idPaciente ?? ''),
      nombreCompleto: v.nombreCompleto || `${v.nombres ?? ''} ${v.apellidoPaterno ?? ''} ${v.apellidoMaterno ?? ''}`.trim(),
      genero: v.genero || '',
      correo: v.correo || '',
      telefono: v.telefono || '',
      fecha_reg: v.fecha_reg || '',
      clnEstado: v.estado || '',
      idCDiagnostico: '',
      idPatologia: v.idPatologia || v.patologia || '',
      idMolecula: v.idMolecula || v.molecula || '',
      Estatus: v.Estatus || '',
      TipoPX: v.TipoPX || v.tipoPersona || '',
      cAvisoPrivacidad: v.cAvisoPrivacidad || (v.avisoPrivacidad || ''),
      IdPerfil: v.IdPerfil || v.perfil || '',
      perfilDes: ''
    };

    if (this.modo === 'crear') {
      this.clienteCreado.emit(payload);
    } else {
      this.clienteActualizado.emit(payload);
    }
    this.cerrar();
  }

  cerrar(): void {
    this.visible = false;
    this.visibleChange.emit(false);
    this.cerrarModal.emit();
  }

  private async cargarCombos(): Promise<void> {
    try {
      // No cargar moléculas inicialmente; quedará vacío y se poblará al cambiar Patología
      this.opcionesMolecula = [{ valor: '0', label: '-- seleccione --' }];
      // Cargar patología desde backend
      this.opcionesPatologia = await this.combosService.cargarPatologias().catch(() => [{ valor: '0', label: '-- seleccione --' }]);
      // Tipo Persona debe iniciar vacío y poblarse al seleccionar Molécula
      this.opcionesTipoPersona = [{ valor: '0', label: '-- seleccione --' }];
      this.opcionesPerfil = [{ valor: '0', label: '-- seleccione --' }];
      // Inicializar sugerencias para selects editables
      this.sugerenciasPatologia = this.opcionesPatologia.map(o => o.label).filter(Boolean);
      this.sugerenciasMolecula = [];
      this.sugerenciasTipoPersona = [];
      this.sugerenciasPerfil = this.opcionesPerfil.map(o => o.label).filter(Boolean);
      // Cargar estados (catálogo)
      this.opcionesEstado = await this.combosService.cargarEstados().catch(() => [{ valor: '0', label: '-- seleccione --' }]);
      // Cargar institución y sede
      this.opcionesInstitucion = await this.combosService.cargarInstituciones().catch(() => [{ valor: '0', label: '-- seleccione --' }]);
      this.opcionesSede = await this.combosService.cargarSedes().catch(() => [{ valor: '0', label: '-- seleccione --' }]);
      // Cargar lista de médicos para datalist
      this.opcionesMedicosDatalist = await this.combosService.cargarMedicosDatalist().catch(() => []);
      // Hospitales NO se cargan al abrir; quedan en '-- seleccione --' hasta seleccionar sede
      this.opcionesHospital = [{ valor: '0', label: '-- seleccione --' }];
    } catch (e) {
      console.warn('Error cargando combos en modal cliente:', e);
    }
  }

  // Helpers de validación (similar a modal de usuarios)
  mostrarError(controlName: string): boolean {
    const control = this.formularioCliente.get(controlName);
    return !!control && control.invalid && (control.dirty || control.touched);
  }

  // Obtiene el ID de Patología a partir del valor del control (etiqueta o ID)
  private obtenerPatologiaId(valor: string): string {
    const v = String(valor || '').trim();
    if (!v) return '0';
    if (/^\d+$/.test(v)) return v; // ya es ID
    const match = this.opcionesPatologia.find(o => o.label === v);
    return match?.valor || '0';
  }

  // Obtiene el ID de Molécula a partir del valor del control (etiqueta o ID)
  private obtenerMoleculaId(valor: string): string {
    const v = String(valor || '').trim();
    if (!v) return '0';
    if (/^\d+$/.test(v)) return v; // ya es ID
    const match = this.opcionesMolecula.find(o => o.label === v);
    return match?.valor || '0';
  }

  // Obtiene el ID de Tipo Persona a partir del valor del control (etiqueta o ID)
  private obtenerTipoPersonaId(valor: string): string {
    const v = String(valor || '').trim();
    if (!v) return '0';
    if (/^\d+$/.test(v)) return v; // ya es ID
    const match = this.opcionesTipoPersona.find(o => o.label === v);
    return match?.valor || '0';
  }

  // Lógica para poblar moléculas según patología seleccionada
  private async actualizarMoleculasPorPatologia(patId: string): Promise<void> {
    // Reset listas + indicador de carga
    this.cargandoMoleculas = true;
    this.opcionesMolecula = [{ valor: '0', label: '-- seleccione --' }];
    this.sugerenciasMolecula = [];
    const records = await this.combosService.cargarCatalogoMoleculas().catch(() => []);
    const pick = (idx: number) => records[idx] ? { valor: records[idx].p1, label: records[idx].p2 } : null;

    let seleccion: OpcionCombo[] = [];
    switch (patId) {
      case '1':
      case '24':
      case '25':
        seleccion = [pick(0)].filter(Boolean) as OpcionCombo[];
        break;
      case '2':
        seleccion = [pick(2), pick(3), pick(9), pick(12)].filter(Boolean) as OpcionCombo[];
        break;
      case '3':
      case '4':
        seleccion = [pick(4)].filter(Boolean) as OpcionCombo[];
        break;
      case '5':
        seleccion = [pick(5)].filter(Boolean) as OpcionCombo[];
        break;
      case '6':
        seleccion = [pick(6)].filter(Boolean) as OpcionCombo[];
        break;
      case '7':
        seleccion = [pick(2), pick(3), pick(0)].filter(Boolean) as OpcionCombo[];
        break;
      case '8':
      case '9':
      case '10':
      case '11':
        seleccion = [pick(0)].filter(Boolean) as OpcionCombo[];
        break;
      case '12':
      case '13':
      case '14':
        seleccion = [pick(7)].filter(Boolean) as OpcionCombo[];
        break;
      case '15':
        // Caso especial: "Otra Patología" -> preparar marcador, sin UI por ahora
        this.patologiaOtraActiva = true;
        seleccion = [];
        break;
      case '16':
        seleccion = [pick(10)].filter(Boolean) as OpcionCombo[];
        break;
      case '17':
      case '18':
      case '19':
      case '20':
      case '21':
      case '22':
      case '23':
        seleccion = [pick(11)].filter(Boolean) as OpcionCombo[];
        break;
      default:
        seleccion = [];
        break;
    }
    this.opcionesMolecula = [{ valor: '0', label: '-- seleccione --' }, ...seleccion];
    this.sugerenciasMolecula = this.opcionesMolecula.map(o => o.label).filter(Boolean);
    // Si no es el caso 15, desactivar marcador
    if (patId !== '15') this.patologiaOtraActiva = false;
    this.cargandoMoleculas = false;
  }

  // Lógica para poblar Tipo Persona según Patología y Molécula
  private async actualizarTipoPersonaPorMolecula(patId: string, molId: string): Promise<void> {
    // Reset + indicador de carga
    this.cargandoTipoPersona = true;
    this.opcionesTipoPersona = [{ valor: '0', label: '-- seleccione --' }];
    this.sugerenciasTipoPersona = [];
    if (!patId || patId === '0' || !molId || molId === '0') {
      this.cargandoTipoPersona = false;
      return;
    }
    const opciones = await this.combosService.cargarTipoPersonaPorPatologiaYMolecula(patId, molId, '0').catch(() => [{ valor: '0', label: '-- seleccione --' }]);
    this.opcionesTipoPersona = opciones;
    this.sugerenciasTipoPersona = this.opcionesTipoPersona.map(o => o.label).filter(Boolean);
    // Al actualizar Tipo Persona, también reiniciamos Perfil
    this.opcionesPerfil = [{ valor: '0', label: '-- seleccione --' }];
    this.sugerenciasPerfil = [];
    this.cargandoTipoPersona = false;
  }

  // Lógica para poblar Perfil según Patología, Molécula y Tipo Persona
  private async actualizarPerfilPorTipoPersona(patId: string, molId: string, tipoId: string): Promise<void> {
    // Reset + indicador de carga
    this.cargandoPerfil = true;
    this.opcionesPerfil = [{ valor: '0', label: '-- seleccione --' }];
    this.sugerenciasPerfil = [];
    if (!patId || patId === '0' || !molId || molId === '0' || !tipoId || tipoId === '0') {
      this.cargandoPerfil = false;
      return;
    }
    const opciones = await this.combosService.cargarPerfilesPorPatologiaMoleculaTipo(patId, molId, tipoId).catch(() => [{ valor: '0', label: '-- seleccione --' }]);
    this.opcionesPerfil = opciones;
    this.sugerenciasPerfil = this.opcionesPerfil.map(o => o.label).filter(Boolean);

    // Caso especial: Molecula=8 y Patologia ∈ {12,13,14} y TipoPersona ∈ {27,28,1212}
    if (molId === '8' && (patId === '12' || patId === '13' || patId === '14') && (tipoId === '27' || tipoId === '28' || tipoId === '1212')) {
      // Auto-seleccionar el primer perfil disponible (distinto de '-- seleccione --')
      const primera = this.opcionesPerfil.find((o) => o.valor !== '0');
      if (primera) {
        this.formularioCliente.get('perfil')?.setValue(primera.label, { emitEvent: false });
        // Ejecutar hooks equivalentes a mostrarcCamposOmalizumab y fnChangePerfil
        this.mostrarCamposOmalizumab();
        this.onPerfilChangeAuto();
      }
    }
    this.cargandoPerfil = false;
  }

  // Hook: mostrar campos específicos para Omalizumab (stub)
  private mostrarCamposOmalizumab(): void {
    // TODO: Integrar UI específica si aplica
    console.log('Mostrar campos Omalizumab (stub)');
  }

  // Hook: lógica adicional al cambiar perfil (stub)
  private onPerfilChangeAuto(): void {
    // TODO: Integrar efectos de cambio de perfil si aplica
    console.log('Ejecutar lógica adicional de cambio de perfil (stub)');
  }
  obtenerMensajeError(controlName: string): string {
    const control = this.formularioCliente.get(controlName);
    if (!control || !control.errors) return '';
    if (control.errors['required']) return `${this.obtenerNombreCampo(controlName)} es requerido`;
    if (control.errors['email']) return 'Formato de correo electrónico inválido';
    if (control.errors['pattern']) return `${this.obtenerNombreCampo(controlName)} debe tener 10 dígitos`;
    if (control.errors['defaultValue']) return 'Seleccione una opción válida';
    return 'Valor inválido';
  }

  // Evento de selección directa desde Autocomplete de Patología
  onPatologiaSelect(event: any): void {
    const val = typeof event === 'string' ? event : (event?.value ?? event);
    const patId = this.obtenerPatologiaId(String(val || ''));
    this.actualizarMoleculasPorPatologia(patId);
    // Limpiar campos dependientes
    this.formularioCliente.get('molecula')?.setValue('', { emitEvent: false });
    this.formularioCliente.get('tipoPersona')?.setValue('', { emitEvent: false });
    this.formularioCliente.get('perfil')?.setValue('', { emitEvent: false });
  }

  // Evento de selección directa desde Autocomplete de Molécula
  onMoleculaSelect(event: any): void {
    const val = typeof event === 'string' ? event : (event?.value ?? event);
    const patId = this.obtenerPatologiaId(String(this.formularioCliente.get('patologia')?.value || ''));
    const molId = this.obtenerMoleculaId(String(val || ''));
    // Limpiar Tipo Persona al seleccionar Molécula
    this.formularioCliente.get('tipoPersona')?.setValue('', { emitEvent: false });
    this.actualizarTipoPersonaPorMolecula(patId, molId);
    // Limpiar Perfil dependiente
    this.formularioCliente.get('perfil')?.setValue('', { emitEvent: false });
  }

  // Evento de selección directa desde Autocomplete de Tipo Persona
  onTipoPersonaSelect(event: any): void {
    const val = typeof event === 'string' ? event : (event?.value ?? event);
    const patId = this.obtenerPatologiaId(String(this.formularioCliente.get('patologia')?.value || ''));
    const molId = this.obtenerMoleculaId(String(this.formularioCliente.get('molecula')?.value || ''));
    const tipoId = this.obtenerTipoPersonaId(String(val || ''));
    // Limpiar Perfil al seleccionar Tipo Persona
    this.formularioCliente.get('perfil')?.setValue('', { emitEvent: false });
    this.actualizarPerfilPorTipoPersona(patId, molId, tipoId);
  }
  private obtenerNombreCampo(campo: string): string {
    const nombres: { [key: string]: string } = {
      nombres: 'Nombres',
      apellidoPaterno: 'Apellido Paterno',
      apellidoMaterno: 'Apellido Materno',
      estado: 'Estado',
      municipio: 'Municipio',
      fechaNacimiento: 'Fecha de Nacimiento',
      genero: 'Género',
      correo: 'Correo',
      telefono: 'Teléfono',
      celular: 'Celular',
      institucion: 'Institución',
      sede: 'Sede',
      hospital: 'Hospital',
      molecula: 'Molécula',
      patologia: 'Patología',
      tipoPersona: 'Tipo Persona',
      perfil: 'Perfil',
      nombreMedico: 'Nombre Médico',
      correoMedico: 'Correo electrónico',
      telefonoMedico: 'Teléfono Médico',
      avisoPrivacidad: 'Aviso de privacidad'
      ,
      responsableNombre: 'Nombre del responsable',
      responsableTelefono: 'Teléfono del responsable',
      responsableCorreo: 'Correo del responsable'
    };
    return nombres[campo] || campo;
  }

  // Cálculo de edad a partir de la fecha de nacimiento
  private calcularEdad(valorFecha: string): string {
    if (!valorFecha) return '';
    const hoy = new Date();
    const fechaNacimiento = new Date(valorFecha);
    if (isNaN(fechaNacimiento.getTime())) return '';
    let edad = hoy.getFullYear() - fechaNacimiento.getFullYear();
    const diferenciaMeses = hoy.getMonth() - fechaNacimiento.getMonth();
    if (diferenciaMeses < 0 || (diferenciaMeses === 0 && hoy.getDate() < fechaNacimiento.getDate())) {
      edad--;
    }
    return edad >= 0 ? String(edad) : '';
  }

  // Cálculo de iniciales del paciente (Nombre + Apellido Paterno + Apellido Materno)
  private calcularIniciales(): string {
    const nombre = (this.formularioCliente.get('nombres')?.value || '').trim();
    const apat = (this.formularioCliente.get('apellidoPaterno')?.value || '').trim();
    const amat = (this.formularioCliente.get('apellidoMaterno')?.value || '').trim();
    if (!nombre || !apat || !amat) return '';
    const ini = (s: string) => s.substring(0, 1).toUpperCase();
    return ini(nombre) + ini(apat) + ini(amat);
  }

  // Autocomplete: filtrar médicos localmente
  filtrarMedicos(event: any): void {
    const query = String(event?.query || '').toLowerCase();
    if (!query) {
      this.sugerenciasMedicos = this.opcionesMedicosDatalist.slice(0, 50);
      return;
    }
    this.sugerenciasMedicos = this.opcionesMedicosDatalist
      .filter((m) => m.toLowerCase().includes(query))
      .slice(0, 50);
  }

  // Autocomplete editable para Tratamiento
  filtrarPatologia(event: any): void {
    const q = String(event?.query || '').toLowerCase();
    const labels = this.opcionesPatologia.map(o => o.label).filter(Boolean);
    this.sugerenciasPatologia = labels.filter(l => l.toLowerCase().includes(q)).slice(0, 50);
  }

  filtrarMoleculaDropdown(event: any): void {
    const q = String(event?.query || '').toLowerCase();
    const labels = this.opcionesMolecula.map(o => o.label).filter(Boolean);
    this.sugerenciasMolecula = labels.filter(l => l.toLowerCase().includes(q)).slice(0, 50);
  }

  filtrarTipoPersona(event: any): void {
    const q = String(event?.query || '').toLowerCase();
    const labels = this.opcionesTipoPersona.map(o => o.label).filter(Boolean);
    this.sugerenciasTipoPersona = labels.filter(l => l.toLowerCase().includes(q)).slice(0, 50);
  }

  filtrarPerfil(event: any): void {
    const q = String(event?.query || '').toLowerCase();
    const labels = this.opcionesPerfil.map(o => o.label).filter(Boolean);
    this.sugerenciasPerfil = labels.filter(l => l.toLowerCase().includes(q)).slice(0, 50);
  }
}
