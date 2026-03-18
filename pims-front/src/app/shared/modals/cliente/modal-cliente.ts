import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { CheckboxModule } from 'primeng/checkbox';
import { RadioButtonModule } from 'primeng/radiobutton';
import { AutoCompleteModule } from 'primeng/autocomplete';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { Cliente, ClientesService } from '../../../core/services/clientes.service';
import { CombosService, OpcionCombo } from '../../../core/services/combos.service';

import { NotificationService } from '../../../core/services/notification.service';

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
    { label: 'Masculino', value: 'MASCULINO' },
    { label: 'Femenino', value: 'FEMENINO' }
    // { label: 'Otro', value: 'Otro' }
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

  // Control de visibilidad de campos dinámicos
  visibilidad: { [key: string]: boolean } = {
    campoPerfil2: false, // Clasificación (Radios)
    divFechaFolioAprobacion: false,
    divFechaTratamiento: false,
    divVigenciaFolio: false,
    divFechaConfirmacionDx: false,
    divFechaVigencia: false,
    divTorreControl: false,
    divFolioCuponPruebas: false,
    divFechaFolioReceta: false,
    divFechaSometimiento: false,
    divFolioPepmae: false,
    divPrimeraInmunoDerma: false,
    divTMedicamentoReciAteriormente: false,
    divFrecuaneciaAplicacion: false,
    divPresentacionMedicamneto: false,
    divFrascosMedicamnetos: false,
    divJeringaPrellenada: false,
    divOTROVig: false,
    divDosificacion: false,
    divOTRODos: false,
    divPacientePediatrico: false,
    bloqueCamposSeleccionadosGIL: false,
    bloqueCamposSeleccionados: false,
    divTratamientoC: false, // Parte de bloqueCamposSeleccionados pero a veces independiente?
    divClasificasion: false, // Resometimiento
    divClasificaciones: false,
    divFechaClasificacion: false,
    divClasificacionClinica: false,
    divCodigoAutorizacion: false,
    pacs: false
  };

  // Opciones para selects fijos o dinámicos nuevos
  opcionesSiNo = [{ label: 'Si', value: '1' }, { label: 'No', value: '0' }];
  opcionesBenignaMaligna = [{ label: 'Maligna (cancer)', value: '1' }, { label: 'Benigna', value: '0' }];
  // Estos se deberían cargar de servicio o ser fijos según lógica
  opcionesVigenciaF: OpcionCombo[] = [{ valor: '0', label: '-- seleccione --' }];
  opcionesFrecuenciaAplicacion: OpcionCombo[] = [{ valor: '0', label: '-- seleccione --' }];
  opcionesPresentacionMedicamento: OpcionCombo[] = [{ valor: '0', label: '-- seleccione --' }];
  opcionesFrascosMedicamentos: OpcionCombo[] = [{ valor: '0', label: '-- seleccione --' }];
  opcionesJeringaPrellenada: OpcionCombo[] = [{ valor: '0', label: '-- seleccione --' }];
  opcionesDosificacion: OpcionCombo[] = [{ valor: '0', label: '-- seleccione --' }];
  opcionesDiagnosticoGIL: OpcionCombo[] = [{ valor: '0', label: '-- seleccione --' }];
  opcionesDiagnostico: OpcionCombo[] = [{ valor: '0', label: '-- seleccione --' }];
  opcionesTratamiento: OpcionCombo[] = [{ valor: '0', label: '-- seleccione --' }];
  opcionesClasificaciones: OpcionCombo[] = [{ valor: '0', label: '-- seleccione --' }];
  opcionesClasificacionClinica: OpcionCombo[] = [{ valor: '0', label: '-- seleccione --' }];

  // Definición de reglas de negocio
  // Estructura: clave = "moleculaId_patologiaId_tipoPersonaId" (o parciales si aplica)
  // Valor = lista de campos a mostrar
  private reglasNegocio: { [key: string]: string[] } = {
    // Caso: Paciente, Leucemia Meloide Cronica y Tasigna (mol=3, pat=2, tipo=27)
    '3_2_27': ['divFechaConfirmacionDx', 'divFechaTratamiento', 'divTorreControl', 'divFechaFolioAprobacion', 'divVigenciaFolio', 'divFechaVigencia', 'divDosificacion'],
    
    // Caso: Propecto, Leucemia Meloide Cronica y Tasigna (mol=3, pat=2, tipo=28)
    '3_2_28': ['campoPerfil2'], // Clasificación
    
    // Caso: mol=4, pat=2, tipo=27
    '4_2_27': ['divVigenciaFolio', 'divDosificacion'],
    
    // Caso: mol=10, pat=2, tipo=27
    '10_2_27': [], // Se maneja en aplicarLogicaAdicional por complejidad de Institución
    
    // Caso: mol=10, pat=2, tipo=28
    '10_2_28': ['campoPerfil2'],
    
    // Caso: mol=5, pat=3, tipo=27
    '5_3_27': ['divFechaTratamiento', 'divFechaConfirmacionDx'],
    
    // Caso: mol=5, pat=4, tipo=27
    '5_4_27': ['divFechaTratamiento', 'divFechaConfirmacionDx'],
    
    // Caso: mol=5, pat=4, tipo=28
    '5_4_28': [], // Se maneja en aplicarLogicaAdicional
    
    // Caso: mol=6, pat=5, tipo=27
    '6_5_27': ['divFechaConfirmacionDx', 'divFechaTratamiento', 'divTorreControl', 'divFechaSometimiento', 'divFechaFolioAprobacion', 'divVigenciaFolio', 'divFechaVigencia'],
    
    // Caso: mol=6, pat=5, tipo=28
    '6_5_28': [], // Se maneja en aplicarLogicaAdicional
    
    // Caso: mol=7, pat=6, tipo=27
    '7_6_27': ['divFechaTratamiento', 'divFechaConfirmacionDx'],
    
    // Caso: mol=7, pat=6, tipo=28
    '7_6_28': [], // Se maneja en aplicarLogicaAdicional
    
    // Caso: mol=1, pat=10, tipo=27 (comentado en original, pero estructura lista)
    '1_10_27': [], 
    
    // Caso: mol=1, pat=[8,9,11,24,25], tipo=27
    '1_8_27': ['divFechaTratamiento', 'divFechaConfirmacionDx', 'divDosificacion'],
    '1_9_27': ['divFechaTratamiento', 'divFechaConfirmacionDx', 'divDosificacion'],
    '1_11_27': ['divFechaTratamiento', 'divFechaConfirmacionDx', 'divDosificacion'],
    '1_24_27': ['divFechaTratamiento', 'divFechaConfirmacionDx', 'divDosificacion'],
    '1_25_27': ['divFechaTratamiento', 'divFechaConfirmacionDx', 'divDosificacion'],
    
    // Caso: mol=1, pat=[8,10], tipo=28
    '1_8_28': [], // Se maneja en aplicarLogicaAdicional
    '1_10_28': [], // Se maneja en aplicarLogicaAdicional
    
    // Caso: mol=11, pat=16, tipo=27
    '11_16_27': ['bloqueCamposSeleccionadosGIL', 'divFechaTratamiento', 'divFechaConfirmacionDx', 'divVigenciaFolio', 'divFechaFolioAprobacion', 'divTorreControl', 'divFechaVigencia', 'divDosificacion'],
    
    // Caso: mol=11, pat=16, tipo=28
    '11_16_28': ['bloqueCamposSeleccionadosGIL', 'divFolioCuponPruebas', 'divDosificacion'],
    
    // Caso: mol=12, pat=[17..23], tipo=27
    '12_17_27': ['divFechaFolioAprobacion', 'divFechaTratamiento', 'divVigenciaFolio', 'divFechaVigencia', 'divFechaSometimiento', 'divTorreControl', 'divFrecuaneciaAplicacion', 'divDosificacion', 'divPacientePediatrico'],
    '12_18_27': ['divFechaFolioAprobacion', 'divFechaTratamiento', 'divVigenciaFolio', 'divFechaVigencia', 'divFechaSometimiento', 'divTorreControl', 'divFrecuaneciaAplicacion', 'divDosificacion', 'divPacientePediatrico'],
    '12_19_27': ['divFechaFolioAprobacion', 'divFechaTratamiento', 'divVigenciaFolio', 'divFechaVigencia', 'divFechaSometimiento', 'divTorreControl', 'divFrecuaneciaAplicacion', 'divDosificacion', 'divPacientePediatrico'],
    '12_20_27': ['divFechaFolioAprobacion', 'divFechaTratamiento', 'divVigenciaFolio', 'divFechaVigencia', 'divFechaSometimiento', 'divTorreControl', 'divFrecuaneciaAplicacion', 'divDosificacion', 'divPacientePediatrico'],
    '12_21_27': ['divFechaFolioAprobacion', 'divFechaTratamiento', 'divVigenciaFolio', 'divFechaVigencia', 'divFechaSometimiento', 'divTorreControl', 'divFrecuaneciaAplicacion', 'divDosificacion', 'divPacientePediatrico'],
    '12_22_27': ['divFechaFolioAprobacion', 'divFechaTratamiento', 'divVigenciaFolio', 'divFechaVigencia', 'divFechaSometimiento', 'divTorreControl', 'divFrecuaneciaAplicacion', 'divDosificacion', 'divPacientePediatrico'],
    '12_23_27': ['divFechaFolioAprobacion', 'divFechaTratamiento', 'divVigenciaFolio', 'divFechaVigencia', 'divFechaSometimiento', 'divTorreControl', 'divFrecuaneciaAplicacion', 'divDosificacion', 'divPacientePediatrico'],
    
    // Caso: mol=12, pat=[17..23], tipo=28
    '12_17_28': ['divPrimeraInmunoDerma'],
    '12_18_28': ['divPrimeraInmunoDerma'],
    '12_19_28': ['divPrimeraInmunoDerma'],
    '12_20_28': ['divPrimeraInmunoDerma'],
    '12_21_28': ['divPrimeraInmunoDerma'],
    '12_22_28': ['divPrimeraInmunoDerma'],
    '12_23_28': ['divPrimeraInmunoDerma'],
    
    // Caso: mol=13, pat=2, tipo=27
    '13_2_27': ['divDosificacion', 'divVigenciaFolio']
  };

  constructor(private fb: FormBuilder, private combosService: CombosService, private cd: ChangeDetectorRef, private clientesService: ClientesService, private notification: NotificationService) {
    const telefonoRegex = /^\d{10}$/;
    const notDefaultValidator = (defaultVal: string) => (control: any) => {
      return control.value === defaultVal || control.value === '' || control.value == null
        ? { defaultValue: true } : null;
    };

    this.formularioCliente = this.fb.group({
      // Información persona
      nombre: ['', [Validators.required, Validators.minLength(2)]],
      apellidoPaterno: ['', [Validators.required, Validators.minLength(2)]], // Antes apat
      apellidoMaterno: ['', [Validators.required, Validators.minLength(2)]], // Antes amat
      fechaNacimiento: ['', [Validators.required]], // Antes fnac
      edad: [''],
      sexo: ['', [Validators.required]],
      correo: ['', [Validators.required, Validators.email]], // Antes mail
      telefono: ['', [Validators.required, Validators.pattern(telefonoRegex)]], // Antes tel
      celular: ['', [Validators.required, Validators.pattern(telefonoRegex)]], // Antes cel
      idEstado: ['0', [Validators.required, notDefaultValidator('0')]], // Antes estado
      idMunicipio: ['0', [Validators.required, notDefaultValidator('0')]], // Antes ciudad
      iniciales: [''], // Antes inicialesPx

      // Institución
      idInstitucion: ['0', [Validators.required, notDefaultValidator('0')]], // Antes institucion
      idSede: ['0', [Validators.required, notDefaultValidator('0')]], // Antes sede
      idHospital: ['0', [Validators.required, notDefaultValidator('0')]], // Antes hospital
      clues: [''],
      ciudad: [''], // Antes ciudadInst
      estadoInstitucion: [''], // Antes edo_inst
      direccion: [''],
      codigoAutorizacion: [''], // Antes codigo_auth

      // Médico
      nombreMedico: ['', [Validators.required]], // Antes medico_nombre
      idMedico: [''],
      especialidadMedico: [''], // Antes especialidad
      correoMedico: ['', [Validators.email]], // Antes medico_mail
      telefonoMedico: ['', [Validators.pattern(telefonoRegex)]], // Antes medico_tel

      // Tratamiento (selects editables)
      patologia: ['', [Validators.required]],
      idPatologia: ['0'],
      molecula: ['', [Validators.required]],
      idMolecula: ['0'],
      tipoPersona: ['', [Validators.required]], // Antes tipoPer
      idTipoPersona: ['0'],
      perfil: ['', [Validators.required]],
      idPerfil: ['0'],
      nombrePerfil: [''], // Antes perfil_nombre (Campo oculto para el label del perfil)

      // --- Campos Dinámicos de Tratamiento (Nuevos) ---
      // Clasificación (Radios)
      clasificacionRadios: [''], // Antes clasificacion_radios
      
      // Fechas y Folios
      fechaFolioAprobacion: [''], // Antes fecha_aprobacion
      fechaInicioTratamiento: [''], // Antes fecha_inicio_tx
      vigenciaFolio: ['0'], // Antes vigencia_folio
      fechaDiagnostico: [''], // Antes fecha_dx
      fechaVigencia: [''], // Antes fecha_vigencia
      torreControl: [''], // Antes torre_control
      folioCupon: [''], // Antes folio_cupon
      fechaFolioReceta: [''], // Antes fecha_receta
      fechaSometimiento: [''], // Antes fecha_sometimiento
      folioPepmae: [''], // Antes folio_pepmae
      
      // Inmuno-Derma
      primeraVezInmuno: [''], // Antes primera_vez_inmuno
      medicamentoPrevio: [''], // Antes medicamento_previo
      
      // Aplicación y Medicamento
      frecuenciaAplicacion: ['0'], // Antes frecuencia_app
      idPresentacionMedicamento: ['0'], // Antes presentacion_med
      numeroFrascos: ['0'], // Antes num_frascos
      jeringas: ['0'], // Antes jeringas
      otraVigencia: [''], // Antes otra_vigencia
      
      // Dosificación
      dosificacion: ['0'], // Antes dosificacion
      otraDosificacion: [''], // Antes otra_dosificacion
      
      // Pediátrico
      esPediatrico: ['null'], // Antes es_pediatrico
      
      // Diagnósticos GIL
      diagnosticoGil: [''], // Antes dx_gil
      idDiagnosticoGil: ['0'], // Antes idClnDiagnosticoGIL
      primeraVezEm: [''], // Antes primera_vez_em
      
      // Bloque Campos Seleccionados (Oncología/Mama?)
      diagnosticoOncologia: [''], // Antes diagnostico_oncologia
      idDiagnosticoOncologia: ['0'], // Antes idCDiagnostico
      resultadoQ: [''], // Antes resultado_q
      resultadoGm: [''], // Antes resultado_gm
      resultadoBm: [''], // Antes resultado_bm
      resultadoTc: [''], // Antes resultado_tc
      
      tratamientoOncologia: [''], // Antes tx_oncologia
      idTratamientoOncologia: ['0'], // Antes idClnTratamiento
      dosisOncologia: [''], // Antes dosis_oncologia
      tabletasPorDia: [''], // Antes tabletas_dia
      
      // Clasificaciones finales
      bndResometimiento: [false], // Antes bnd_resometimiento
      clasificaciones: ['0'], // Antes clasificaciones
      fechaClasificacion: [''], // Antes fecha_clasificacion
      clasificacionClinica: ['0'], // Antes clasificacion_clinica

      // PACS (Paciente Contactable)      
      esContactable: ['', [Validators.required]], // Antes pxContaxtable
      // Responsable/cuidador
      nombreResponsable: ['', [Validators.required, Validators.minLength(2)]], // Antes responsable_nombre
      telefonoResponsable: ['', [Validators.pattern(telefonoRegex)]], // Antes responsable_telefono
      correoResponsable: ['', [Validators.email]], // Antes responsable_correo

      // Aviso de privacidad
      avisoPrivacidad: ['', [Validators.required]], // Antes aviso_privacidad

      // Campos que mapean al interface Cliente existente
      nombreCompleto: [''],
      fechaRegistro: [''], // Antes fecha_reg
      tipoPaciente: [''], // Antes TipoPX
      estatus: [''], // Antes Estatus
      confirmacionAvisoPrivacidad: [''] // Antes cAvisoPrivacidad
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
    const inicialesCtrl = this.formularioCliente.get('iniciales');
    const actualizarIniciales = () => {
      const valor = this.calcularIniciales();
      inicialesCtrl?.setValue(valor, { emitEvent: false });
    };
    ['nombre', 'apellidoPaterno', 'apellidoMaterno'].forEach((campo) => {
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
      this.formularioCliente.get('idPatologia')?.setValue(patId, { emitEvent: false }); // Sincronizar ID
      await this.actualizarMoleculasPorPatologia(patId);
      // Limpiar valores de Molecula/Tipo/Perfil al cambiar Patología
      molCtrl?.setValue('', { emitEvent: false });
      tipoCtrl?.setValue('', { emitEvent: false });
      perfilCtrl?.setValue('', { emitEvent: false });
      const instId = String(this.formularioCliente.get('idInstitucion')?.value || '0');
      this.actualizarReglasNegocio('', patId, '', instId);
    });

    // Al cambiar Molécula: cargar Tipo Persona dependiente
    molCtrl?.valueChanges.subscribe(async (valor: string) => {
      const patId = this.obtenerPatologiaId(String(patCtrl?.value || ''));
      const molId = this.obtenerMoleculaId(String(valor || ''));
      this.formularioCliente.get('idMolecula')?.setValue(molId, { emitEvent: false }); // Sincronizar ID
      // Limpiar Tipo Persona al cambiar Molécula
      tipoCtrl?.setValue('', { emitEvent: false });
      await this.actualizarTipoPersonaPorMolecula(patId, molId);
      // Limpiar Perfil al cambiar Molecula
      perfilCtrl?.setValue('', { emitEvent: false });
      const instId = String(this.formularioCliente.get('idInstitucion')?.value || '0');
      this.actualizarReglasNegocio(molId, patId, '', instId);
    });

    // Al cambiar Tipo Persona: cargar Perfil dependiente pero SIN mostrar campos dinámicos aún
    tipoCtrl?.valueChanges.subscribe(async (valor: string) => {
      const patId = this.obtenerPatologiaId(String(patCtrl?.value || ''));
      const molId = this.obtenerMoleculaId(String(molCtrl?.value || ''));
      const tipoId = this.obtenerTipoPersonaId(String(valor || ''));
      this.formularioCliente.get('idTipoPersona')?.setValue(tipoId, { emitEvent: false }); // Sincronizar ID
      // Limpiar Perfil al cambiar Tipo Persona
      perfilCtrl?.setValue('', { emitEvent: false });
      await this.actualizarPerfilPorTipoPersona(patId, molId, tipoId);
      // Importante: aquí solo reseteamos la vista, los campos dinámicos se activan al elegir Perfil
      const instId = String(this.formularioCliente.get('idInstitucion')?.value || '0');
      this.actualizarReglasNegocio(molId, patId, '', instId);
    });

  const primeraVezEmCtrl = this.formularioCliente.get('primeraVezEm');
  primeraVezEmCtrl?.valueChanges.subscribe((val: any) => {
    const molId = String(this.formularioCliente.get('idMolecula')?.value || this.obtenerMoleculaId(String(this.formularioCliente.get('molecula')?.value || '')) || '0');
    const patId = String(this.formularioCliente.get('idPatologia')?.value || this.obtenerPatologiaId(String(this.formularioCliente.get('patologia')?.value || '')) || '0');
    if (molId === '11' && patId === '16') {
      // Mostrar "Tipo de medicamento estaba recibiendo anteriormente" cuando responde NO (val === '0')
      this.visibilidad['divTMedicamentoReciAteriormente'] = val === '0';
      // Asegurar que Folio de cupón no se activa aquí
      this.visibilidad['divFolioCuponPruebas'] = false;
      // Limpiar valores al ocultar/mostrar según corresponda
      if (!this.visibilidad['divTMedicamentoReciAteriormente']) {
        this.formularioCliente.get('medicamentoPrevio')?.setValue('', { emitEvent: false });
      }
      this.actualizarValidadores();
      this.asegurarHabilitacionCamposVisibles();
      this.cd.detectChanges();
    }
  });
  
  // Inmuno-Derma (Prospecto, Perfil B): mostrar "Medicamento previo" cuando responde NO
  const primeraVezInmunoCtrl = this.formularioCliente.get('primeraVezInmuno');
  primeraVezInmunoCtrl?.valueChanges.subscribe((val: any) => {
    const molId = String(this.formularioCliente.get('idMolecula')?.value || this.obtenerMoleculaId(String(this.formularioCliente.get('molecula')?.value || '')) || '0');
    const patId = String(this.formularioCliente.get('idPatologia')?.value || this.obtenerPatologiaId(String(this.formularioCliente.get('patologia')?.value || '')) || '0');
    const tipoId = String(this.formularioCliente.get('idTipoPersona')?.value || this.obtenerTipoPersonaId(String(this.formularioCliente.get('tipoPersona')?.value || '')) || '0');
    if (molId === '12' && ['17','18','19','20','21','22','23'].includes(patId) && tipoId === '28') {
      this.visibilidad['divTMedicamentoReciAteriormente'] = val === '0';
      if (!this.visibilidad['divTMedicamentoReciAteriormente']) {
        this.formularioCliente.get('medicamentoPrevio')?.setValue('', { emitEvent: false });
      }
      this.actualizarValidadores();
      this.asegurarHabilitacionCamposVisibles();
      this.cd.detectChanges();
    }
  });

    // Municipios dependientes de Estado
    const estadoCtrl = this.formularioCliente.get('idEstado');
    const municipioCtrl = this.formularioCliente.get('idMunicipio');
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
    const institucionCtrl = this.formularioCliente.get('idInstitucion');
    const sedeCtrl = this.formularioCliente.get('idSede');
    const hospitalCtrl = this.formularioCliente.get('idHospital');
    const cluesCtrl = this.formularioCliente.get('clues');
    const ciudadCtrl = this.formularioCliente.get('ciudad');
    const estadoInstCtrl = this.formularioCliente.get('estadoInstitucion');
    const direccionCtrl = this.formularioCliente.get('direccion');

    // Al cambiar Institución: limpiar Sede y Hospital y campos relacionados
    institucionCtrl?.valueChanges.subscribe((val) => {
      this.actualizarVisibilidadInstitucion(String(val || '0'));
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
      this.formularioCliente.get('idPerfil')?.setValue('', { emitEvent: false });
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
    const especialidadCtrl = this.formularioCliente.get('especialidadMedico');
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
        console.log('📝 Editando cliente, cargando datos...', this.clienteData);
        this.formularioCliente.patchValue({
          // Información persona
          nombre: this.clienteData.nombre || '',
          apellidoPaterno: this.clienteData.apellidoPaterno || '',
          apellidoMaterno: this.clienteData.apellidoMaterno || '',
          fechaNacimiento: this.clienteData.fechaNacimiento || '',
          edad: this.calcularEdad(this.clienteData.fechaNacimiento || ''), // Recalcular edad
          sexo: this.clienteData.genero || '',
          correo: this.clienteData.correo || '',
          telefono: this.clienteData.telefono || '',
          celular: this.clienteData.celular || '',
          idEstado: this.clienteData.idEstado || '0',
          idMunicipio: this.clienteData.idMunicipio || '0',
          iniciales: this.clienteData.iniciales || '',

          // Institución
          idInstitucion: this.clienteData.idInstitucion || '0',
          idSede: this.clienteData.idSede || '0',
          idHospital: this.clienteData.idHospital || '0',
          clues: this.clienteData.clues || '',
          ciudad: this.clienteData.ciudadInst || '',
          estadoInstitucion: this.clienteData.estadoInstitucion || '',
          direccion: this.clienteData.direccion || '',
          codigoAutorizacion: this.clienteData.codigoAutorizacion || '',

          // Médico
          nombreMedico: this.clienteData.nombreMedico || '',
          idMedico: this.clienteData.idMedico || '',
          especialidadMedico: this.clienteData.especialidadMedico || '',
          correoMedico: this.clienteData.correoMedico || '',
          telefonoMedico: this.clienteData.telefonoMedico || '',

          // Tratamiento
          patologia: this.clienteData.patologia || '',
          idPatologia: this.clienteData.idPatologia || '',
          molecula: this.clienteData.molecula || '',
          idMolecula: this.clienteData.idMolecula || '',
          tipoPersona: this.clienteData.tipoPersona || '',
          idTipoPersona: this.clienteData.idTipoPersona || '',
          perfil: this.clienteData.perfil || '',
          idPerfil: this.clienteData.idPerfil || '',
          nombrePerfil: this.clienteData.nombrePerfil || '',

          // Campos Dinámicos
          clasificacionRadios: this.clienteData.clasificacionRadios || '',
          fechaFolioAprobacion: this.clienteData.fechaFolioAprobacion || '',
          fechaInicioTratamiento: this.clienteData.fechaInicioTratamiento || '',
          vigenciaFolio: this.clienteData.vigenciaFolio || '0',
          fechaDiagnostico: this.clienteData.fechaDiagnostico || '',
          fechaVigencia: this.clienteData.fechaVigencia || '',
          torreControl: this.clienteData.torreControl || '',
          folioCupon: this.clienteData.folioCupon || '',
          fechaFolioReceta: this.clienteData.fechaFolioReceta || '',
          fechaSometimiento: this.clienteData.fechaSometimiento || '',
          folioPepmae: this.clienteData.folioPepmae || '',
          primeraVezInmuno: (this.clienteData['primeraVezInmunoDerma'] || this.clienteData['primeraVezInmuno'] || ''),
          medicamentoPrevio: this.clienteData.medicamentoPrevio || '',
          frecuenciaAplicacion: this.clienteData.frecuenciaAplicacion || '0',
          idPresentacionMedicamento: this.clienteData.idPresentacionMedicamento || '0',
          numeroFrascos: this.clienteData.numeroFrascos || '0',
          jeringas: this.clienteData.jeringas || '0',
          otraVigencia: this.clienteData.otraVigencia || '',
          dosificacion: this.clienteData.dosificacion || '0',
          otraDosificacion: this.clienteData.otraDosificacion || '',
          esPediatrico: this.clienteData.esPediatrico || 'null',
          
          // Diagnósticos GIL
          diagnosticoGil: this.clienteData.diagnosticoGil || '',
          idDiagnosticoGil: this.clienteData.idDiagnosticoGil || '0',
          primeraVezEm: this.clienteData.primeraVezEm || '',
          
          // Oncología
          diagnosticoOncologia: this.clienteData.diagnosticoOncologia || '',
          idDiagnosticoOncologia: this.clienteData.idDiagnosticoOncologia || '0',
          resultadoQ: this.clienteData.resultadoQ || '',
          resultadoGm: this.clienteData.resultadoGm || '',
          resultadoBm: this.clienteData.resultadoBm || '',
          resultadoTc: this.clienteData.resultadoTc || '',
          tratamientoOncologia: this.clienteData.tratamientoOncologia || '',
          idTratamientoOncologia: this.clienteData.idTratamientoOncologia || '0',
          dosisOncologia: this.clienteData.dosisOncologia || '',
          tabletasPorDia: this.clienteData.tabletasPorDia || '',

          // Clasificaciones
          bndResometimiento: this.clienteData.bndResometimiento || false,
          clasificaciones: this.clienteData.clasificaciones || '0',
          fechaClasificacion: this.clienteData.fechaClasificacion || '',
          clasificacionClinica: this.clienteData.clasificacionClinica || '0',

          // PACS y Responsable
          esContactable: this.clienteData.esContactable || '',
          nombreResponsable: this.clienteData.nombreResponsable || '',
          telefonoResponsable: this.clienteData.telefonoResponsable || '',
          correoResponsable: this.clienteData.correoResponsable || '',

          // Aviso de privacidad
          confirmacionAvisoPrivacidad: this.clienteData.confirmacionAvisoPrivacidad || '',
          avisoPrivacidad: (this.clienteData.avisoPrivacidad || '').toUpperCase() === 'SI' ? '1' : ((this.clienteData.avisoPrivacidad || '').toUpperCase() === 'NO' ? '0' : ''),

          // Campos extra
          nombreCompleto: this.clienteData.nombreCompleto || '',
          fechaRegistro: this.clienteData.fecha_reg || '',
          tipoPaciente: this.clienteData.TipoPX || '',
          estatus: this.clienteData.Estatus || ''
        });

        // Trigger manual de lógica de negocio tras cargar datos
        setTimeout(() => {
           // Simular cambio de estado para cargar municipios
           if (this.clienteData?.idEstado) {
               this.combosService.cargarMunicipiosPorEstado(this.clienteData.idEstado).then(opts => {
                   this.opcionesMunicipio = opts;
               });
           }
           // Simular cambio de Institución/Sede para cargar hospitales
           if (this.clienteData?.idInstitucion && this.clienteData?.idSede) {
               this.combosService.cargarHospitalesPorInstitucionYSede(this.clienteData.idInstitucion, this.clienteData.idSede).then(opts => {
                   this.opcionesHospital = opts;
               });
           }
           // Trigger reglas de negocio
           if (this.clienteData?.idMolecula && this.clienteData?.idPatologia && this.clienteData?.idTipoPersona) {
               this.actualizarReglasNegocio(
                   String(this.clienteData.idMolecula),
                   String(this.clienteData.idPatologia),
                   String(this.clienteData.idTipoPersona),
                   String(this.clienteData.idInstitucion || '0')
               );
           }
        }, 300);

      } else if (this.modo === 'crear') {
        this.formularioCliente.reset({
          nombre: '', apellidoPaterno: '', apellidoMaterno: '', fechaNacimiento: '', edad: '', sexo: '',
          correo: '', telefono: '', celular: '', idEstado: '0', idMunicipio: '0', iniciales: '',
          idInstitucion: '0', idSede: '0', idHospital: '0', clues: '', ciudad: '', estadoInstitucion: '', direccion: '',
          nombreMedico: '', idMedico: '', especialidadMedico: '', correoMedico: '', telefonoMedico: '',
          patologia: '', molecula: '', tipoPersona: '', perfil: '',
          nombreResponsable: '', telefonoResponsable: '', correoResponsable: '',
          avisoPrivacidad: '',
          nombreCompleto: '', fechaRegistro: '', tipoPaciente: '', estatus: '', idMolecula: '', idPatologia: '', idPerfil: '', confirmacionAvisoPrivacidad: ''
        });
      }
      
      // Resetear catálogos optimizados para asegurar carga fresca en cada apertura (solo se cargan si se necesitan)
      this.opcionesVigenciaF = [{ valor: '0', label: '-- seleccione --' }];
      this.opcionesFrecuenciaAplicacion = [{ valor: '0', label: '-- seleccione --' }];
      this.opcionesPresentacionMedicamento = [{ valor: '0', label: '-- seleccione --' }];
      this.opcionesFrascosMedicamentos = [{ valor: '0', label: '-- seleccione --' }];
      this.opcionesJeringaPrellenada = [{ valor: '0', label: '-- seleccione --' }];
      this.opcionesDiagnosticoGIL = [{ valor: '0', label: '-- seleccione --' }];
      this.opcionesClasificaciones = [{ valor: '0', label: '-- seleccione --' }];
      this.opcionesClasificacionClinica = [{ valor: '0', label: '-- seleccione --' }];
      this.opcionesDosificacion = [{ valor: '0', label: '-- seleccione --' }];
    }
  }

  get tituloModal(): string {
    return this.modo === 'crear' ? 'Registro Nuevo Paciente' : 'Editar Paciente';
  }

  get textoBoton(): string {
    return this.modo === 'crear' ? 'Crear' : 'Actualizar';
  }

  actualizarVisibilidadInstitucion(instId: string) {
    // Regla: Código de autorización solo si Institución es IMSS (1)
    if (instId === '1') {
      this.visibilidad['divCodigoAutorizacion'] = true;
    } else {
      this.visibilidad['divCodigoAutorizacion'] = false;
      this.formularioCliente.get('codigoAutorizacion')?.setValue('');
    }
    this.actualizarValidadores();
  }

  sanitizarCodigoAutorizacion(event: any) {
    const input = event.target as HTMLInputElement;
    const valorLimpio = input.value.replace(/[^0-9]/g, '');
    if (input.value !== valorLimpio) {
      input.value = valorLimpio;
      this.formularioCliente.get('codigoAutorizacion')?.setValue(valorLimpio);
    }
  }

  sanitizarInputNumerico(event: any, controlName: string) {
    const input = event.target as HTMLInputElement;
    const valorLimpio = input.value.replace(/[^0-9]/g, '');
    if (input.value !== valorLimpio) {
      input.value = valorLimpio;
      this.formularioCliente.get(controlName)?.setValue(valorLimpio);
    }
  }

  actualizarReglasNegocio(moleculaId: string, patologiaId: string, tipoPersonaId: string, institucionId: string) {
    // Resetear visibilidad de todos los campos dinámicos
    Object.keys(this.visibilidad).forEach(key => {
      this.visibilidad[key] = false;
    });
    this.resetCombosDinamicos();
    // Resetear estados de habilitación específicos
    this.formularioCliente.get('fechaSometimiento')?.enable();

    // Construir clave de búsqueda
    const clave = `${moleculaId}_${patologiaId}_${tipoPersonaId}`;
    console.log('Evaluando reglas para:', clave);

    const camposVisibles = this.reglasNegocio[clave];

    if (camposVisibles) {
      camposVisibles.forEach(campoId => {
        if (this.visibilidad.hasOwnProperty(campoId)) {
          this.visibilidad[campoId] = true;
          // Aquí podríamos agregar Validators.required dinámicamente
        }
      });
    }

    // Lógica específica adicional (Institución, cargas de catálogos, valores por defecto)
    this.aplicarLogicaAdicional(moleculaId, patologiaId, tipoPersonaId, institucionId);
    this.aplicarLogicaPerfil(moleculaId, patologiaId, tipoPersonaId);

    // Sincronizar estado habilitado/deshabilitado de los controles según la visibilidad final
    this.actualizarValidadores();
    this.asegurarHabilitacionCamposVisibles();
    this.limpiarValoresCamposOcultos();

    // Ejecutar carga de combos visibles con un pequeño delay para asegurar consistencia
    setTimeout(() => {
        this.cargarCombosVisibles();
    }, 200);
  }

  aplicarLogicaPerfil(moleculaId: string, patologiaId: string, tipoPersonaId: string) {
    let perfilId = this.formularioCliente.get('idPerfil')?.value;
    
    // Fallback mejorado: intentar recuperar ID desde el valor visible (string u objeto)
    if (!perfilId || perfilId === '0') {
        const perfilVal = this.formularioCliente.get('perfil')?.value;
        if (perfilVal) {
             if (typeof perfilVal === 'string') {
                 const match = this.opcionesPerfil.find(o => o.label === perfilVal || o.valor === perfilVal);
                 if (match) perfilId = match.valor;
             } else if (typeof perfilVal === 'object') {
                 if (perfilVal.valor) perfilId = perfilVal.valor;
                 else if (perfilVal.value) perfilId = perfilVal.value;
                 else if (perfilVal.label) {
                     const match = this.opcionesPerfil.find(o => o.label === perfilVal.label);
                     if (match) perfilId = match.valor;
                 }
             }
        }
    }

    const perfilObj = this.opcionesPerfil.find(x => x.valor === perfilId);
    // Normalizar label: quitar espacios extra y mayúsculas
    const perfilLabel = perfilObj ? perfilObj.label.trim().toUpperCase() : '';

    console.log('🔍 Debug Perfil:', { 
        idDetectado: perfilId, 
        labelDetectado: perfilLabel,
        inputMolecula: moleculaId,
        inputPatologia: patologiaId
    });

    const m = String(moleculaId);
    const p = String(patologiaId);

    // Lógica traducida de fnChangePerfil (Legacy)
    // Nota: El reset de visibilidad ya ocurre al inicio de actualizarReglasNegocio

    if (perfilLabel === 'PERFIL A') {
      console.log('✅ Entrando a lógica PERFIL A');
      this.visibilidad['pacs'] = true;

      if (['11', '3', '12'].includes(m)) {
        this.visibilidad['divClasificasion'] = true;
      } else if (['8', '9', '10', '24', '25'].includes(p)) {
        // 7 mostrar Combo de clasificaciones que traiga por default 'adherencia' (no editable)s y fecha de clasificaciones tambien combo de clasificacion de clinica 
        this.visibilidad['divClasificaciones'] = true;
        this.visibilidad['divFechaClasificacion'] = true;
        this.cargarClasificaciones('1293', 'fixed');
      } else if (p === '11') {
        this.visibilidad['divClasificaciones'] = true;
        this.visibilidad['divFechaClasificacion'] = true;
        this.visibilidad['divClasificacionClinica'] = true;

        this.cargarClasificaciones('1293', 'fixed');
      }
    } else if (perfilLabel === 'PERFIL J') {
      if (['8', '9', '24', '25'].includes(p)) {
        // 3 mostrar Combo de clasificaciones fecha de clasificaciones que traiga por default 'fase de pruebas' (no editable)s y fecha de clasificaciones 
        this.visibilidad['divClasificaciones'] = true;
        this.visibilidad['divFechaClasificacion'] = true;
        
        this.cargarClasificaciones('1288', 'fixed'); // Solo 1288, seleccionado y fijo
      }
    } else if (perfilLabel === 'PERFIL B') {
      if (['8', '9', '24', '25'].includes(p)) {
        // mostrar Combo de clasificaciones fecha de clasificaciones 
        this.visibilidad['divClasificaciones'] = true;
        this.visibilidad['divFechaClasificacion'] = true;
        
        this.cargarClasificaciones('', 'filter', ['1289', '1290', '1291']); // Filtrar lista (sin valorConfig '4')
      } else if (p === '10') {
        // 5 mostrar Combo de clasificaciones que traiga por default 'no hay pruebas' (no editable)s y fecha de clasificaciones 
        this.visibilidad['divClasificaciones'] = true;
        this.visibilidad['divFechaClasificacion'] = true;
        
        this.cargarClasificaciones('1292', 'fixed');
      } else if (p === '11') {
        // mostrar Combo de clasificaciones y fecha de clasificaciones tambien combo de clasificacion de clinica 
        this.visibilidad['divClasificaciones'] = true;
        this.visibilidad['divFechaClasificacion'] = true;
        this.visibilidad['divClasificacionClinica'] = true;        
        this.cargarClasificaciones('', 'filter', ['1290', '1291']); // Filtrar lista (sin valorConfig '6')
      }
    }
  }

  // Refactorizado para manejar lógica de filtrado y selección
  async cargarClasificaciones(valorConfig: string, modo: 'all' | 'fixed' | 'filter' = 'all', whitelist: string[] = []) {
    try {
        console.log(`🔄 CargarClasificaciones: modo=${modo}, valorConfig=${valorConfig}, whitelist=${whitelist.length}`);
        
        // Siempre cargar con bnd=142
        const opciones = await this.combosService.cargarComboGenerico('142');
        
        let opcionesFinales: OpcionCombo[] = [];

        // Normalizar inputs para comparación segura
        const valConf = String(valorConfig);
        const wList = whitelist.map(String);

        if (modo === 'fixed') {
            // Caso: Solo mostrar una opción y seleccionarla (no editable visualmente)
            const match = opciones.find(o => String(o.valor) === valConf);
            if (match) {
                opcionesFinales = [match];
                // Forzar seteo del valor y deshabilitar
                setTimeout(() => {
                    this.formularioCliente.get('clasificaciones')?.setValue(match.valor);
                    this.formularioCliente.get('clasificaciones')?.disable({ emitEvent: false });
                }, 50);
            } else {
                console.warn(`⚠️ No se encontró la opción fija ${valConf} en clasificaciones`);
                opcionesFinales = opciones; // Fallback a mostrar todo si falla
            }
        } else if (modo === 'filter') {
            // Caso: Filtrar opciones permitidas
            opcionesFinales = opciones.filter(o => wList.includes(String(o.valor)));
            // Agregar "seleccione" al inicio
            opcionesFinales.unshift({ valor: '0', label: '-- seleccione --' });
            
            // Si el valor actual no está en las opciones, resetear
            const currentVal = String(this.formularioCliente.get('clasificaciones')?.value || '');
            if (!opcionesFinales.some(o => String(o.valor) === currentVal)) {
                 this.formularioCliente.get('clasificaciones')?.setValue('');
            }
            // Habilitar si estaba deshabilitado
            this.formularioCliente.get('clasificaciones')?.enable({ emitEvent: false });
            
            // Si hay una preselección mandatoria por configuración
            if (valConf && opcionesFinales.some(o => String(o.valor) === valConf)) {
                 this.formularioCliente.get('clasificaciones')?.setValue(valConf);
            }

        } else {
            // Modo 'all': Mostrar todo (comportamiento default)
             opcionesFinales = opciones;
             this.formularioCliente.get('clasificaciones')?.enable({ emitEvent: false });
        }

        this.opcionesClasificaciones = opcionesFinales;
        console.log(`✅ Clasificaciones cargadas: ${opcionesFinales.length} opciones`);

    } catch(e) {
        console.error('Error cargando clasificaciones', e);
        this.opcionesClasificaciones = [{ valor: '0', label: '-- seleccione --' }];
    }
  }

  async cargarClasificacionClinica() {
      // Implementación directa del consumo bnd=143 para asegurar paridad con legacy
      try {
          console.log('🩺 Iniciando carga explícita de Clasificación Clínica (bnd=143)');
          const opciones = await this.combosService.cargarClasificacionClinica();
          
          // Asegurar que opciones tenga al menos el default
          if (!opciones || opciones.length === 0) {
              this.opcionesClasificacionClinica = [{ valor: '0', label: '-- seleccione --' }];
          } else {
              // Si el servicio no agrega el default, agregarlo
              if (opciones[0].valor !== '0') {
                  opciones.unshift({ valor: '0', label: '-- seleccione --' });
              }
              this.opcionesClasificacionClinica = opciones;
          }
          console.log(` Clasificación Clínica cargada: ${this.opcionesClasificacionClinica.length} opciones`);
      } catch(e) {
          console.error('Error cargando Clasificación Clínica', e);
          this.opcionesClasificacionClinica = [{ valor: '0', label: '-- seleccione --' }];
      }
  }

  async aplicarReglasOmalizumab(instId: number, perfilLabel: string) {
    // No deshabilitar por defecto; la visibilidad controla la habilitación

    const isPerfilA = perfilLabel.toUpperCase() === 'PERFIL A'; // Ajustar según valor real

    if (instId === 1) {
      try {
        let opciones = await this.combosService.cargarVigenciaFolio();
        opciones = opciones.filter(o => !['1', '2'].includes(o.valor));
        if (!opciones.find(o => o.valor === '0')) {
          opciones.unshift({ valor: '0', label: '-- seleccione --' });
        }
        const seen = new Set<string>();
        this.opcionesVigenciaF = opciones.filter(o => {
          const k = o.valor;
          if (seen.has(k)) return false;
          seen.add(k);
          return true;
        });
      } catch (e) {
        this.opcionesVigenciaF = [{ valor: '0', label: '-- seleccione --' }];
      }
      // Reglas de visibilidad para Inst 1
      if (isPerfilA) {
        this.visibilidad['divTorreControl'] = true;
        this.visibilidad['divFechaFolioAprobacion'] = true;
        this.visibilidad['divFechaTratamiento'] = true;
        this.visibilidad['divVigenciaFolio'] = true;
        this.visibilidad['divFechaVigencia'] = true;
        this.visibilidad['divFechaSometimiento'] = true;
        this.visibilidad['divFrecuaneciaAplicacion'] = true;
        this.visibilidad['divPresentacionMedicamneto'] = true;
        this.visibilidad['divDosificacion'] = true;
      }
      this.visibilidad['divPacientePediatrico'] = true;

    } else if (instId === 2 || instId === 3) {
      // Resetear VigenciaFolio para asegurar carga completa (por si venimos de Inst 1 filtrado)
      this.opcionesVigenciaF = [{ valor: '0', label: '-- seleccione --' }];

      // Reglas de visibilidad para Inst 2 o 3
      if (isPerfilA) {
        this.visibilidad['divFechaTratamiento'] = true;
        this.visibilidad['divVigenciaFolio'] = true;
        this.visibilidad['divFechaVigencia'] = true;
        this.visibilidad['divFechaSometimiento'] = true;
        this.visibilidad['divFrecuaneciaAplicacion'] = true;
        this.visibilidad['divPresentacionMedicamneto'] = true;
        this.visibilidad['divFechaFolioReceta'] = true;
        this.visibilidad['divDosificacion'] = true;
      }
      this.visibilidad['divPacientePediatrico'] = true;
    }
  }

  // Mapa de visibilidad a controles del formulario para validación automática
  visibilidadToControlMap: { [key: string]: string | string[] } = {
    'divFechaFolioAprobacion': 'fechaFolioAprobacion', // Antes fecha_aprobacion
    'divFechaTratamiento': 'fechaInicioTratamiento', // Antes fecha_inicio_tx
    'divVigenciaFolio': 'vigenciaFolio', // Antes vigencia_folio
    'divFechaConfirmacionDx': 'fechaDiagnostico', // Antes fecha_dx
    'divFechaVigencia': 'fechaVigencia', // Antes fecha_vigencia
    'divTorreControl': 'torreControl', // Antes torre_control
    'divFolioCuponPruebas': 'folioCupon', // Antes folio_cupon
    'divFechaFolioReceta': 'fechaFolioReceta', // Antes fecha_receta
    'divFechaSometimiento': 'fechaSometimiento', // Antes fecha_sometimiento
    'divFolioPepmae': 'folioPepmae', // Antes folio_pepmae
    'divPrimeraInmunoDerma': 'primeraVezInmuno', // Antes primera_vez_inmuno
    'divTMedicamentoReciAteriormente': 'medicamentoPrevio', // Antes medicamento_previo
    'divFrecuaneciaAplicacion': 'frecuenciaAplicacion', // Antes frecuencia_app
    'divPresentacionMedicamneto': 'idPresentacionMedicamento', // Antes presentacion_med
    'divFrascosMedicamnetos': 'numeroFrascos', // Antes num_frascos
    'divJeringaPrellenada': 'jeringas', // Antes jeringas (unchanged)
    'divOTROVig': 'otraVigencia', // Antes otra_vigencia
    'divDosificacion': 'dosificacion', // Antes dosificacion (unchanged)
    'divOTRODos': 'otraDosificacion', // Antes otra_dosificacion
    'divPacientePediatrico': 'esPediatrico', // Antes es_pediatrico
    'divClasificaciones': 'clasificaciones', // Antes clasificaciones_clinicas
    'divFechaClasificacion': 'fechaClasificacion', // Antes fecha_clasificacion
    'divClasificacionClinica': 'clasificacionClinica', // Antes clasificacion_clinica
    'campoPerfil2': 'clasificacionRadios', // Antes clasificacion_radios
    'bloqueCamposSeleccionadosGIL': ['diagnosticoGil', 'primeraVezEm'], // Antes ['dx_gil', 'primera_vez_em']
    'bloqueCamposSeleccionados': ['diagnosticoOncologia', 'resultadoQ', 'resultadoGm', 'resultadoBm', 'resultadoTc', 'tratamientoOncologia'], // Antes ['diagnostico_oncologia', 'resultado_q', 'resultado_gm', 'resultado_bm', 'resultado_tc', 'tx_oncologia']
    'divTratamientoC': ['tratamientoOncologia', 'dosisOncologia', 'tabletasPorDia'], // Antes ['tx_oncologia', 'dosis_oncologia', 'tabletas_dia']
    'divClasificasion': 'bndResometimiento', // Antes bnd_resometimiento
    'divCodigoAutorizacion': 'codigoAutorizacion', // Antes codigo_auth
    'pacs': 'esContactable' // Antes pxContaxtable
  };

  // Datos crudos para tratamientos (para obtener dosis/tabletas)
  tratamientosRaw: any[] = [];

  aplicarLogicaAdicional(moleculaId: string, patologiaId: string, tipoPersonaId: string, institucionId: string) {
    const m = parseInt(moleculaId) || 0;
    const p = parseInt(patologiaId) || 0;
    const tp = parseInt(tipoPersonaId) || 0;
    const inst = parseInt(institucionId) || 0;

    // --- Lógica Legacy traducida ---
    
    // Tasigna, LMC
    if (m === 3 && p === 2 && tp === 27) {
        // Campos base ya definidos en reglasNegocio['3_2_27']
        if (inst === 2) {
            this.visibilidad['divFolioPepmae'] = true;
        }
    } 
    // Omalizumab Logic (Molecula 8)
    else if (m === 8 && [12, 13, 14].includes(p) && [27, 28, 1212].includes(tp)) {
        // Reset default state
        this.formularioCliente.get('fechaSometimiento')?.enable();
        
        const perfilId = this.formularioCliente.get('idPerfil')?.value;
        const perfilObj = this.opcionesPerfil.find(x => x.valor === perfilId);
        const perfilLabel = perfilObj ? perfilObj.label : '';
        
        this.aplicarReglasOmalizumab(inst, perfilLabel);
    }
    else if (m === 3 && p === 2 && tp === 28) {
        // Base: campoPerfil2 (en reglasNegocio)
    }
    else if (m === 4 && p === 2 && tp === 27) {
        // Base: divVigenciaFolio, divDosificacion (en reglasNegocio)
    }
    else if (m === 10 && p === 2 && tp === 27) {
        // Institución [1..4]
        if ([1, 2, 3, 4].includes(inst)) {
            this.visibilidad['divFechaFolioAprobacion'] = true;
            this.visibilidad['divFechaTratamiento'] = true;
            this.visibilidad['divVigenciaFolio'] = true;
            this.visibilidad['divFechaConfirmacionDx'] = true;
            this.visibilidad['divFechaVigencia'] = true;
            this.visibilidad['divDosificacion'] = true;
        }
        // Institución != [2,5,6,7,8,9] -> TorreControl
        if (![2, 5, 6, 7, 8, 9].includes(inst)) {
             this.visibilidad['divTorreControl'] = true;
        }
        // Institución == 2 -> Pepmae
        if (inst === 2) {
             this.visibilidad['divFolioPepmae'] = true;
        }
        // Institución [5..9] -> FechaConfirmacionDx, FechaTratamiento
        if ([5, 6, 7, 8, 9].includes(inst)) {
             this.visibilidad['divFechaConfirmacionDx'] = true;
             this.visibilidad['divFechaTratamiento'] = true;
        }
    }
    else if (m === 10 && p === 2 && tp === 28) {
        this.visibilidad['campoPerfil2'] = true;
    }
    else if (m === 5 && p === 3 && tp === 27) {
        // Base: divFechaTratamiento, divFechaConfirmacionDx (en reglasNegocio)
        if (inst === 1) {
            this.visibilidad['divVigenciaFolio'] = true;
            this.visibilidad['divFechaFolioAprobacion'] = true;
            this.visibilidad['divTorreControl'] = true;
            this.visibilidad['divFechaVigencia'] = true;
        } else if (inst === 2) {
            this.visibilidad['divVigenciaFolio'] = true;
            this.visibilidad['divFolioPepmae'] = true;
        }
        if (![5, 6, 7, 8, 9].includes(inst)) {
            this.visibilidad['divDosificacion'] = true;
        }
    }
    else if (m === 5 && p === 4 && tp === 27) {
        // Base: divFechaTratamiento, divFechaConfirmacionDx (en reglasNegocio)
        if (![5, 6, 7, 8, 9].includes(inst)) {
            this.visibilidad['divDosificacion'] = true;
        }
    }
    else if (m === 5 && p === 4 && tp === 28) {
        if (inst === 1) {
            this.visibilidad['divVigenciaFolio'] = true;
            this.visibilidad['divFechaFolioAprobacion'] = true;
            this.visibilidad['divTorreControl'] = true;
            this.visibilidad['divFechaVigencia'] = true;
        }
        if (inst === 2) {
            this.visibilidad['divVigenciaFolio'] = true;
            this.visibilidad['divFolioPepmae'] = true;
        }
        if (![5, 6, 7, 8, 9].includes(inst)) {
            this.visibilidad['divDosificacion'] = true;
        }
    }
    else if (m === 6 && p === 5 && tp === 27) {
        // Base: Varios campos ya en reglasNegocio
        if (inst === 1 || inst === 2) {
            this.visibilidad['bloqueCamposSeleccionados'] = true;
            // Legacy: mostrarTratamientos(), mostratDiagnostico(...)
        }
    }
    else if (m === 6 && p === 5 && tp === 28) {
        if (inst === 1 || inst === 2) {
            this.visibilidad['bloqueCamposSeleccionados'] = true;
            // Legacy: mostrarTratamientos(), mostratDiagnostico(...)
        }
    }
    else if (m === 7 && p === 6 && tp === 27) {
        // Base: divFechaTratamiento, divFechaConfirmacionDx (en reglasNegocio)
        if (![5, 6, 7, 8, 9].includes(inst)) {
            this.visibilidad['divDosificacion'] = true;
        }
    }
    else if (m === 7 && p === 6 && tp === 28) {
        if (inst === 2) {
            this.visibilidad['divVigenciaFolio'] = true;
        }
        if (inst === 1) {
            this.visibilidad['divVigenciaFolio'] = true;
            this.visibilidad['divFechaFolioAprobacion'] = true;
            this.visibilidad['divTorreControl'] = true;
            this.visibilidad['divFechaVigencia'] = true;
        }
        if (inst === 2) {
            this.visibilidad['divFolioPepmae'] = true;
        }
        if (![5, 6, 7, 8, 9].includes(inst)) {
            this.visibilidad['divDosificacion'] = true;
        }
    }
    else if (m === 1 && [8, 9, 11, 24, 25].includes(p) && tp === 27) {
        // Base: divFechaTratamiento, divFechaConfirmacionDx, divDosificacion (en reglasNegocio)
        if (p === 11 && inst === 2) {
            this.visibilidad['divFolioPepmae'] = true;
        }
        // Legacy llama a traerDosificacion(117), que se maneja abajo
    }
    else if (m === 1 && [8, 10].includes(p) && tp === 28) {
        if (inst === 2) {
            this.visibilidad['divFolioPepmae'] = true;
        }
    }
    else if (m === 11 && p === 16 && tp === 27) {
        // Base: varios campos (en reglasNegocio)
        this.visibilidad['bloqueCamposSeleccionadosGIL'] = true;
    }
    else if (m === 11 && p === 16 && tp === 28) {
        this.visibilidad['bloqueCamposSeleccionadosGIL'] = true;
        this.visibilidad['divFolioCuponPruebas'] = true;
        this.visibilidad['divDosificacion'] = true;
    }
    else if (m === 12 && [17, 18, 19, 20, 21, 22, 23].includes(p) && tp === 27) {
        // Base: varios campos (en reglasNegocio)
        // Cosentyx logic
        this.mostrarVigFolioCosentyx();
    }
    else if (m === 12 && [17, 18, 19, 20, 21, 22, 23].includes(p) && tp === 28) {
        this.visibilidad['divPrimeraInmunoDerma'] = true;
    }
    else if (m === 13 && p === 2 && tp === 27) {
        this.visibilidad['divDosificacion'] = true;
        this.visibilidad['divVigenciaFolio'] = true;
        // La lógica de disable se maneja más abajo
    }

    // Sincronizar visibilidad de sub-bloques para evitar conflictos de validación
    if (this.visibilidad['bloqueCamposSeleccionados']) {
        this.visibilidad['divTratamientoC'] = true;
    }

    // Carga de catálogos dinámicos centralizada
    this.cargarCombosVisibles();

    // Lógica específica compleja (Dosificación)
    if (this.visibilidad['divDosificacion']) {
       // Cargar siempre la lógica específica de dosificación
       // Implementación de lógica legacy:
       // 1. Caso manual: Institución 3 o 4, Patología 5, Molécula 6
       if ((inst === 3 || inst === 4) && p === 5 && m === 6) {
           this.opcionesDosificacion = [
               { valor: '0', label: '-- seleccione --' },
               { valor: '4', label: '200 mg' },
               { valor: '3', label: '400 mg' },
               { valor: '2', label: '600 mg' }
           ];
       } 
       // 2. Caso bnd=117: Patología 8,9,10,11 y Molécula 1
       else if ((p === 8 || p === 9 || p === 10 || p === 11) && m === 1) {
           this.cargarDosificacionLogica('117');
       } 
       // 3. Caso defecto: bnd=112
       else {
           this.cargarDosificacionLogica('112');
       }

       // Lógica legacy específica para dosificación (cubierta por cargarDosificacionLogica)
       if (m === 1 && (p === 8 || p === 9 || p === 11 || p === 24 || p === 25) && tp === 27) {
           // La carga de opciones ya está manejada por el servicio y cargarDosificacionLogica('117')
           this.cargarDosificacionLogica('117');
       }
       
       if (m === 13 && p === 2 && tp === 27) {
           this.formularioCliente.get('dosificacion')?.setValue('18'); // Valor string '18'
           this.formularioCliente.get('dosificacion')?.disable();
       } else {
           this.formularioCliente.get('dosificacion')?.enable();
       }
    }

    // Actualizar validadores basados en la visibilidad final
    this.actualizarValidadores();
  }

  // Configuración centralizada de combos dinámicos
  private combosDinamicosConfig = [
    {
      trigger: 'divVigenciaFolio',
      items: [{ target: 'opcionesVigenciaF', loader: () => this.combosService.cargarVigenciaFolio() }]
    },
    {
      trigger: 'divFrecuaneciaAplicacion',
      items: [{ target: 'opcionesFrecuenciaAplicacion', loader: () => this.combosService.cargarFrecuenciaAplicacion() }]
    },
    {
      trigger: 'divPresentacionMedicamneto',
      items: [{ target: 'opcionesPresentacionMedicamento', loader: () => this.combosService.cargarPresentacionMedicamento() }]
    },
    {
      trigger: 'divFrascosMedicamnetos',
      items: [{ target: 'opcionesFrascosMedicamentos', loader: () => this.combosService.cargarFrascosMedicamentos() }]
    },
    {
      trigger: 'divJeringaPrellenada',
      items: [{ target: 'opcionesJeringaPrellenada', loader: () => this.combosService.cargarJeringaPrellenada() }]
    },
    {
      trigger: 'bloqueCamposSeleccionadosGIL',
      items: [{ 
        target: 'opcionesDiagnosticoGIL', 
        loader: () => {
          const patNombre = String(this.formularioCliente.get('patologia')?.value || '');
          const patId = this.obtenerPatologiaId(patNombre);
          return this.combosService.cargarDiagnostico(patId);
        }
      }]
    },
   //{
   //  trigger: 'divClasificaciones',
   //  items: [{ target: 'opcionesClasificaciones', loader: () => this.combosService.cargarClasificaciones() }]
   //},
   {
     trigger: 'divClasificacionClinica',
     items: [{ target: 'opcionesClasificacionClinica', loader: () => this.combosService.cargarClasificacionClinica() }]
   },
    {
      trigger: 'bloqueCamposSeleccionados',
      items: [
        { 
          target: 'opcionesDiagnostico', 
          loader: () => {
            // Obtener ID de patología actual
            const patNombre = this.formularioCliente.get('patologia')?.value;
            const patId = this.obtenerPatologiaId(patNombre);
            return this.combosService.cargarDiagnostico(patId);
          } 
        },
        { 
          target: 'opcionesTratamiento', 
          loader: async () => {
            // Usar el endpoint legacy (bnd=114)
            const opts = await this.combosService.cargarTratamientos();
            // Mapear a formato interno si es necesario, pero el servicio ya devuelve OpcionCombo[]
            // Nota: Si se requiere 'tratamientosRaw' para onTratamientoChange, 
            // se debería validar si el endpoint 114 trae esos datos. 
            // Por ahora priorizamos la paridad con el legacy solicitado.
            return opts;
          } 
        }
      ]
    }
  ];

  // Motor de carga genérica bajo demanda
  private async cargarCombosVisibles() {
    console.log('🔄 Ejecutando cargarCombosVisibles...');
    
    // Debug: ver claves activas
    const activas = Object.keys(this.visibilidad).filter(k => this.visibilidad[k]);
    console.log('👀 Visibilidad activa:', activas);

    for (const config of this.combosDinamicosConfig) {
      const visible = this.visibilidad[config.trigger];
      console.log(`🔎 Trigger: ${config.trigger}, Visible: ${visible}`);
      
      if (visible) {
        for (const item of config.items) {
          try {
            let opts = await item.loader();
            const haveDefault = Array.isArray(opts) && opts.some(o => o.valor === '0');
            if (!haveDefault) {
              opts = [{ valor: '0', label: '-- seleccione --' }, ...(opts || [])];
            }
            const seen = new Set<string>();
            const dedup = (opts || []).filter(o => {
              const k = o.valor;
              if (seen.has(k)) return false;
              seen.add(k);
              return true;
            });
            let final = dedup;
            if (item.target === 'opcionesVigenciaF') {
              const molId = String(this.formularioCliente.get('idMolecula')?.value || this.obtenerMoleculaId(String(this.formularioCliente.get('molecula')?.value || '')) || '0');
              const patId = String(this.formularioCliente.get('idPatologia')?.value || this.obtenerPatologiaId(String(this.formularioCliente.get('patologia')?.value || '')) || '0');
              const tipoId = String(this.formularioCliente.get('idTipoPersona')?.value || this.obtenerTipoPersonaId(String(this.formularioCliente.get('tipoPersona')?.value || '')) || '0');
              if (molId === '12' && ['17','18','19','20','21','22','23'].includes(patId) && tipoId === '27') {
                final = dedup.filter(o => ['0','1','2','4'].includes(String(o.valor)));
              }
            }
            (this as any)[item.target] = final;
            this.cd.detectChanges();
          } catch {}
        }
      }
    }
  }

  // Método auxiliar para limpiar validadores de campos ocultos y agregar a visibles
  actualizarValidadores() {
      // Recorrer el mapa de visibilidad y actualizar validadores
      Object.keys(this.visibilidadToControlMap).forEach(key => {
          const controls = this.visibilidadToControlMap[key];
          const isVisible = this.visibilidad[key];
          
          const controlNames = Array.isArray(controls) ? controls : [controls];
          
          controlNames.forEach(name => {
              const ctrl = this.formularioCliente.get(name);
              if (ctrl) {
                  if (isVisible) {
                      // Agregar validadores requeridos si no los tiene
                      // Nota: Esto es simplificado. En un escenario real, se debe saber qué validadores exactos lleva cada campo.
                      // Por ahora asumimos Validators.required para campos dinámicos críticos.
                      ctrl.setValidators([Validators.required]); 
                      // Siempre habilitar si el campo está visible
                      ctrl.enable({ emitEvent: false });
                      // Resetear estado 'touched' al mostrar el campo para evitar que aparezca en rojo inmediatamente
                      // si el usuario ya había intentado guardar el formulario.
                      ctrl.markAsUntouched({ onlySelf: true });
                  } else {
                      ctrl.clearValidators();
                      // Mantener habilitado incluso oculto para evitar estados grises inesperados
                      ctrl.enable({ emitEvent: false });
                  }
                  ctrl.updateValueAndValidity({ emitEvent: false });
              }
          });
      });
  }
  
  private resetCombosDinamicos() {
    this.opcionesVigenciaF = [{ valor: '0', label: '-- seleccione --' }];
    this.opcionesFrecuenciaAplicacion = [{ valor: '0', label: '-- seleccione --' }];
    this.opcionesPresentacionMedicamento = [{ valor: '0', label: '-- seleccione --' }];
    this.opcionesFrascosMedicamentos = [{ valor: '0', label: '-- seleccione --' }];
    this.opcionesJeringaPrellenada = [{ valor: '0', label: '-- seleccione --' }];
    this.opcionesDosificacion = [{ valor: '0', label: '-- seleccione --' }];
    this.opcionesDiagnosticoGIL = [{ valor: '0', label: '-- seleccione --' }];
    this.formularioCliente.get('vigenciaFolio')?.setValue('0', { emitEvent: false });
    this.formularioCliente.get('frecuenciaAplicacion')?.setValue('0', { emitEvent: false });
    this.formularioCliente.get('idPresentacionMedicamento')?.setValue('0', { emitEvent: false });
    this.formularioCliente.get('numeroFrascos')?.setValue('0', { emitEvent: false });
    this.formularioCliente.get('jeringas')?.setValue('0', { emitEvent: false });
    this.formularioCliente.get('dosificacion')?.setValue('0', { emitEvent: false });
    this.formularioCliente.get('otraVigencia')?.setValue('', { emitEvent: false });
    this.formularioCliente.get('otraDosificacion')?.setValue('', { emitEvent: false });
    this.formularioCliente.get('diagnosticoGil')?.setValue('', { emitEvent: false });
    this.formularioCliente.get('idDiagnosticoGil')?.setValue('0', { emitEvent: false });
  }
  
  private limpiarValoresCamposOcultos() {
    const defaults: any = {
      fechaFolioAprobacion: '',
      fechaInicioTratamiento: '',
      vigenciaFolio: '0',
      fechaDiagnostico: '',
      fechaVigencia: '',
      torreControl: '',
      folioCupon: '',
      fechaFolioReceta: '',
      fechaSometimiento: '',
      folioPepmae: '',
      primeraVezInmuno: '',
      medicamentoPrevio: '',
      frecuenciaAplicacion: '0',
      idPresentacionMedicamento: '0',
      numeroFrascos: '0',
      jeringas: '0',
      otraVigencia: '',
      dosificacion: '0',
      otraDosificacion: '',
      esPediatrico: 'null',
      diagnosticoGil: '',
      idDiagnosticoGil: '0',
      primeraVezEm: ''
    };
    Object.keys(this.visibilidadToControlMap).forEach(key => {
      const isVisible = this.visibilidad[key];
      const controls = this.visibilidadToControlMap[key];
      const controlNames = Array.isArray(controls) ? controls : [controls];
      if (!isVisible) {
        controlNames.forEach(name => {
          const ctrl = this.formularioCliente.get(name);
          if (ctrl) {
            const def = defaults[name] !== undefined ? defaults[name] : '';
            ctrl.setValue(def, { emitEvent: false });
          }
        });
      }
    });
  }

  private asegurarHabilitacionCamposVisibles(): void {
    Object.keys(this.visibilidadToControlMap).forEach(key => {
      if (this.visibilidad[key]) {
        const controls = this.visibilidadToControlMap[key];
        const names = Array.isArray(controls) ? controls : [controls];
        names.forEach(n => this.formularioCliente.get(n)?.enable({ emitEvent: false }));
      }
    });
  }

  // Al cambiar Tratamiento, actualizar Dosis y Tabletas
  async onTratamientoChange() {
    const val = this.formularioCliente.get('tratamientoOncologia')?.value;
    const dosisCtrl = this.formularioCliente.get('dosisOncologia');
    const tabletasCtrl = this.formularioCliente.get('tabletasPorDia');

    // Limpiar campos antes de cargar
    dosisCtrl?.setValue('');
    tabletasCtrl?.setValue('');
    localStorage.removeItem('idDosis');

    if (!val || val === '0') {
        return;
    }

    // Carga dinámica desde backend (Legacy: fnEventoTratamiento)
    try {
        const detalle = await this.combosService.cargarDetalleTratamiento(val);
        if (detalle) {
            dosisCtrl?.setValue(detalle.dosis || '');
            tabletasCtrl?.setValue(detalle.tabletas || '');
            
            if (detalle.idDosis) {
                localStorage.setItem('idDosis', detalle.idDosis);
            }
        }
    } catch (error) {
        console.error('Error al obtener detalle del tratamiento:', error);
    }
  }

  mostrarVigFolioCosentyx() {
      // Lógica específica para Cosentyx (Molecula 12)
      // Se asegura de que los campos base estén visibles (ya manejado por reglasNegocio)
      // Agrega lógica dinámica para 'divOTROVig' basada en la selección de vigenciaF
      this.onChangeVigenciaF();
  }

  onChangeVigenciaF() {
      // Obtener valores del formulario
      const val = this.formularioCliente.get('vigenciaFolio')?.value;
      const moleculaVal = this.formularioCliente.get('molecula')?.value;
      // Asegurar que obtenemos el ID numérico de la molécula
      const moleculaId = parseInt(this.obtenerMoleculaId(moleculaVal) || '0', 10);
      
      const institucion = this.formularioCliente.get('idInstitucion')?.value; // Se asume valor string "1", "2", "3"...
      const fechaFA = this.formularioCliente.get('fechaFolioAprobacion')?.value; // String 'YYYY-MM-DD'
      const fechaTratamiento = this.formularioCliente.get('fechaInicioTratamiento')?.value; // String 'YYYY-MM-DD'

      const fechaVControl = this.formularioCliente.get('fechaVigencia');
      const otroVigControl = this.formularioCliente.get('otraVigencia');

      // Helper para sumar meses a una fecha string y devolver string 'YYYY-MM-DD'
      const sumarMeses = (fechaStr: string, meses: number): string => {
          if (!fechaStr) return '';
          // Usar T18:00:00 para consistencia con legacy y evitar problemas de timezone
          const d = new Date(fechaStr + 'T18:00:00');
          d.setMonth(d.getMonth() + meses);
          
          const year = d.getFullYear();
          const month = (d.getMonth() + 1).toString().padStart(2, '0');
          const day = d.getDate().toString().padStart(2, '0');
          return `${year}-${month}-${day}`;
      };

      // Helper para ocultar "Otro" y limpiar campo
      const resetOtroVig = () => {
          this.visibilidad['divOTROVig'] = false;
          otroVigControl?.setValue('');
      };

      // Helper para mostrar "Otro" y limpiar fecha vigencia
      const showOtroVig = () => {
          this.visibilidad['divOTROVig'] = true;
          otroVigControl?.setValue('');
          fechaVControl?.setValue('');
      };

      // Lógica principal traducida del legacy
      if (moleculaId === 8) {
          if (institucion === '3' || institucion === '2') {
              // Base: clnFechaTratamiento
              if (val === '5' || val === '1') {
                  resetOtroVig();
              fechaVControl?.setValue(sumarMeses(fechaTratamiento || fechaFA, 6));
              } else if (val === '6' || val === '2') {
                  resetOtroVig();
              fechaVControl?.setValue(sumarMeses(fechaTratamiento || fechaFA, 12));
              } else if (val === '3') {
                  showOtroVig();
              } else if (val === '4') {
                  resetOtroVig();
              fechaVControl?.setValue(sumarMeses(fechaTratamiento || fechaFA, 3));
              }
          } else if (institucion === '1') {
              // Base: fechaFA
              if (val === '5' || val === '1') {
                  resetOtroVig();
                  fechaVControl?.setValue(sumarMeses(fechaFA, 6));
              } else if (val === '6' || val === '2') {
                  resetOtroVig();
                  fechaVControl?.setValue(sumarMeses(fechaFA, 12));
              } else if (val === '3') {
                  showOtroVig();
              } else if (val === '4') {
                  resetOtroVig();
                  fechaVControl?.setValue(sumarMeses(fechaFA, 3));
              }
          }
      } else {
          // Caso ELSE general (Legacy)
          // Base: fechaFA
          const base = fechaFA || fechaTratamiento;
          if (val === '1') {
              resetOtroVig();
              fechaVControl?.setValue(sumarMeses(base, 6));
          } else if (val === '2') {
              resetOtroVig();
              fechaVControl?.setValue(sumarMeses(base, 12));
          } else if (val === '4') {
              resetOtroVig();
              fechaVControl?.setValue(sumarMeses(base, 3));
          } else if (val === '3') {
              showOtroVig();
          }
      }

      this.actualizarValidadores();
  }

  // Método para manejar cambios en "Otra vigencia" (input manual de meses)
  onOtroVigenciaChange() {
      const otroVal = this.formularioCliente.get('otraVigencia')?.value;
      const meses = parseInt(otroVal || '0', 10);
      
      if (!meses || meses <= 0) {
          this.formularioCliente.get('fechaVigencia')?.setValue('');
          return;
      }

      // Reutilizar lógica para determinar fecha base
      const moleculaVal = this.formularioCliente.get('molecula')?.value;
      const moleculaId = parseInt(this.obtenerMoleculaId(moleculaVal) || '0', 10);
      const institucion = this.formularioCliente.get('idInstitucion')?.value;
      
      const fechaFA = this.formularioCliente.get('fechaFolioAprobacion')?.value;
      const fechaTratamiento = this.formularioCliente.get('fechaInicioTratamiento')?.value;

      let fechaBase = '';

      if (moleculaId === 8 && (institucion === '3' || institucion === '2')) {
          fechaBase = fechaTratamiento || fechaFA;
      } else {
          // Default para Molecula 8/Inst 1 y resto de casos
          fechaBase = fechaFA || fechaTratamiento;
      }

      if (fechaBase) {
          // Helper local (duplicado por simplicidad o mover a método de clase si se prefiere DRY estricto)
          const sumarMeses = (fechaStr: string, m: number): string => {
              if (!fechaStr) return '';
              const d = new Date(fechaStr + 'T18:00:00');
              d.setMonth(d.getMonth() + m);
              const year = d.getFullYear();
              const month = (d.getMonth() + 1).toString().padStart(2, '0');
              const day = d.getDate().toString().padStart(2, '0');
              return `${year}-${month}-${day}`;
          };
          
          this.formularioCliente.get('fechaVigencia')?.setValue(sumarMeses(fechaBase, meses));
      } else {
           this.formularioCliente.get('fechaVigencia')?.setValue('');
      }
  }

  // Método para resetear la vigencia cuando cambian las fechas base (fechaFA o clnFechaTratamiento)
  onFechaBaseChange() {
      // Calcular fecha sometimiento si aplica
      const fechaTx = this.formularioCliente.get('fechaInicioTratamiento')?.value;
      this.calcularFechaSometimiento(fechaTx);

      // Resetear vigencia de folio a 'seleccione'
      this.formularioCliente.get('vigenciaFolio')?.setValue('0');
      // Limpiar fecha de vigencia calculada
      this.formularioCliente.get('fechaVigencia')?.setValue('');
      // Limpiar y ocultar campo "Otro"
      this.formularioCliente.get('otraVigencia')?.setValue('');
      this.visibilidad['divOTROVig'] = false;
      
      this.actualizarValidadores();
  }

  async cargarDosificacionLogica(bnd: string) {
    // 1. Obtener valores necesarios (asegurar string)
    // Aseguramos obtener el ID, no el label
    let molValor = this.formularioCliente.get('idMolecula')?.value;
    if (!molValor || molValor === '0') {
        molValor = this.obtenerMoleculaId(this.formularioCliente.get('molecula')?.value);
    }
    const molElejida = String(molValor || '').trim();
    
    // Debug para verificar qué está llegando
    console.log(`cargarDosificacionLogica bnd=${bnd} mol=${molElejida} (ID resuelto)`);

    // "si el divFolioCuponPruebas.hidden es false significa que el tipo persona es prospecto en la mol 11"
    // En Angular: !this.visibilidad['divFolioCuponPruebas'] equivale a hidden=true
    // Por tanto: tipoPerElejida (hidden) = !this.visibilidad['divFolioCuponPruebas']
    // Si visibilidad es true, hidden es false, tipoPerElejida es false.
    const tipoPerElejidaHidden = !this.visibilidad['divFolioCuponPruebas'];
    
    // Limpiar opciones previas (mantener default)
    this.opcionesDosificacion = [{ valor: '0', label: '-- seleccione --' }];

    try {
      // 2. Llamada al servicio
      const opcionesRaw = await this.combosService.cargarDosificacion(bnd);
      
      // 3. Filtrado y transformación
      const opcionesFiltradas: OpcionCombo[] = [];

      opcionesRaw.forEach(opcion => {
        // Ignorar opción por defecto del servicio si viene incluida, ya la tenemos
        if (opcion.valor === '0') return;

        const p1 = opcion.valor;
        const p2 = opcion.label;
        const p1Int = parseInt(p1);

        if (molElejida === '10') {
           if (p1 === '12' || p1 === '13' || p1 === '14') {
             opcionesFiltradas.push(opcion);
           }
        } else {
           // molElejida != '10'
           
           // Si es 12, 13, 14 se ocultan (no se agregan)
           if (p1 === '12' || p1 === '13' || p1 === '14') {
              // No hacer nada (hidden)
           } 
           else if (molElejida === '11' && !tipoPerElejidaHidden) {
              // !tipoPerElejidaHidden significa que hidden es false -> visible -> Prospecto
              if (p1 === '15' || p1 === '16') {
                 opcionesFiltradas.push(opcion);
              }
           } 
           else if (molElejida === '8') {
              const presentacion = this.formularioCliente.get('idPresentacionMedicamento')?.value;
              const presentacionInt = parseInt(presentacion || '0');
              
              if (presentacionInt > 0) {
                 if (presentacionInt === 1225) {
                    if (p1 === '10' || p1 === '11') {
                       opcionesFiltradas.push({ valor: p1, label: `Xolair ${p2} solución inyectable en jeringa precargada` });
                    }
                 } else if (presentacionInt === 1226) {
                    if (p1 === '10' || p1 === '11') {
                       opcionesFiltradas.push({ valor: p1, label: `Xolair ${p2} solución inyectable en pluma precargada` });
                    }
                 }
              }
           } 
           else if (molElejida === '3' || molElejida === '4') {
              if (p1Int < 5) {
                 opcionesFiltradas.push(opcion);
              }
           } 
           else {
              // Resto de casos
              opcionesFiltradas.push(opcion);
           }
        }
      });

      // Actualizar lista
      this.opcionesDosificacion = [{ valor: '0', label: '-- seleccione --' }, ...opcionesFiltradas];

    } catch (error) {
      console.error('Error al cargar dosificación:', error);
    }
  }


  async onChangePresentacion() {
     const molElejida = this.formularioCliente.get('idMolecula')?.value || this.formularioCliente.get('molecula')?.value || '';
     const presentacionVal = parseInt(this.formularioCliente.get('idPresentacionMedicamento')?.value || '0', 10);

     // Resetear visibilidad de contenedores dependientes
     this.visibilidad['divFrascosMedicamnetos'] = false;
     this.visibilidad['divJeringaPrellenada'] = false;

     if (presentacionVal > 0) {
        if (presentacionVal === 1225) {
            // Caso 1225: Frascos -> bnd 122
            this.visibilidad['divFrascosMedicamnetos'] = true;
            this.formularioCliente.get('numeroFrascos')?.setValue('0');
            this.opcionesFrascosMedicamentos = [{ valor: '0', label: '-- seleccione --' }];
        } else if (presentacionVal === 1226) {
            // Caso 1226: Jeringas -> bnd 123
            this.visibilidad['divJeringaPrellenada'] = true;
            this.formularioCliente.get('jeringas')?.setValue('0');
            this.opcionesJeringaPrellenada = [{ valor: '0', label: '-- seleccione --' }];
        }
     }

     // Actualizar validadores inmediatamente para asegurar que el campo se habilite visualmente
     // antes de iniciar la carga asíncrona
     this.actualizarValidadores();

     // Carga asíncrona de datos
     if (presentacionVal === 1225) {
        try {
            const response = await this.combosService.cargarComboGenericoPost(122);
            const data = response?.data || []; 
            if (Array.isArray(data)) {
                this.opcionesFrascosMedicamentos = [
                    { valor: '0', label: '-- seleccione --' },
                    ...data.map((item: any) => ({
                        valor: String(item.id),
                        label: `${item.frasco} solución inyectable en jeringa precargada`
                    }))
                ];
            }
        } catch (e) {
            console.error('Error cargando frascos (122)', e);
        }
     } else if (presentacionVal === 1226) {
        try {
            const response = await this.combosService.cargarComboGenericoPost(123);
            const data = response?.data || [];
            if (Array.isArray(data)) {
                this.opcionesJeringaPrellenada = [
                    { valor: '0', label: '-- seleccione --' },
                    ...data.map((item: any) => ({
                        valor: String(item.id),
                        label: `${item.jeringa} solución inyectable en pluma precargada`
                    }))
                ];
            }
        } catch (e) {
            console.error('Error cargando jeringas (123)', e);
        }
     }

     // Si la molécula es 8, la dosificación depende de la presentación.
     if (molElejida === '8' && this.visibilidad['divDosificacion']) {
         // Recargar lógica de dosificación (legacy: traerDosificacion(112))
         this.cargarDosificacionLogica('112');
     }
   }

  private calcularFechaSometimiento(fechaInicioStr?: string): void {
    // Determinar molécula seleccionada (ID numérico)
    const idMolecula = String(this.formularioCliente.get('idMolecula')?.value || this.obtenerMoleculaId(String(this.formularioCliente.get('molecula')?.value || '')) || '0');
    if (idMolecula !== '8') return;
    
    // Base: fecha de inicio de tratamiento; si no hay, usar fecha de folio de aprobación
    let base = fechaInicioStr;
    if (!base || base.trim() === '') {
      base = this.formularioCliente.get('fechaFolioAprobacion')?.value || '';
    }
    if (!base || base.trim() === '') return;
    
    const parts = base.split('-');
    if (parts.length !== 3) return;
    const year = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10) - 1;
    const day = parseInt(parts[2], 10);
    const fecha = new Date(year, month, day);
    fecha.setDate(fecha.getDate() - 30);
    const anio = fecha.getFullYear();
    const mes = String(fecha.getMonth() + 1).padStart(2, '0');
    const dia = String(fecha.getDate()).padStart(2, '0');
    const nuevaFecha = `${anio}-${mes}-${dia}`;
    const ctrl = this.formularioCliente.get('fechaSometimiento');
    ctrl?.enable({ emitEvent: false });
    ctrl?.setValue(nuevaFecha);
    ctrl?.updateValueAndValidity({ emitEvent: false });
  }

  private prepararPayload(): any {
    // Obtenemos los valores estandarizados del formulario (CamelCase)
    const formValue = this.formularioCliente.getRawValue();

    // Agregamos campos calculados o metadatos requeridos
    return {
      ...formValue,
      bnd: 62,
      existe: this.clienteId ? '1' : '0',
      
      // Ajustes específicos si son necesarios (ej. boolean a '1'/'0')
      avisoPrivacidad: formValue.avisoPrivacidad === '1' ? '1' : '0',
      bndResometimiento: formValue.bndResometimiento ? '1' : '0'
    };
  }

  // Bandera de carga para el botón guardar
  guardando: boolean = false;

  async onGuardar(): Promise<void> {
    if (this.formularioCliente.invalid) {
      this.formularioCliente.markAllAsTouched();
      this.notification.error('Atención', 'Por favor complete los campos requeridos');
      return;
    }

    this.guardando = true;
    const payload = this.prepararPayload();
    console.log('Payload a enviar:', payload);

    try {
      const response = await this.clientesService.guardarCliente(payload);
      
      // Parsear respuesta si viene como string (comportamiento legacy a veces)
      let respuestaJson = response;
      if (typeof response === 'string') {
          try {
              respuestaJson = JSON.parse(response);
          } catch (e) {
             console.error('Error parseando respuesta', e);
          }
      }

      console.log('Respuesta del servidor:', respuestaJson);

      if (respuestaJson.success === true) {
          await this.notification.success('Éxito', respuestaJson.msg || 'Guardado correctamente');
          
          // Reiniciar formulario y opciones
         // this.reiniciarFormulario();
         // this.cerrar();
          
          // Emitir evento de creación si es necesario
          if (this.modo === 'crear') {
             // this.clienteCreado.emit(payload); 
          } else {
             // this.clienteActualizado.emit(payload);
          }

} else {
         await this.notification.error('Error', respuestaJson.msg || 'No se pudo guardar');
     }

    } catch (error) {
      console.error('Error en onGuardar:', error);
      this.notification.error('Error en el servidor', 'Por favor recargue la página');
    } finally {
      this.guardando = false;
    }
  }

  reiniciarFormulario() {
      // 1. Resetear valores del form
      this.formularioCliente.reset();
      
      // 2. Restaurar valores por defecto para selects (strings '0')
      const defaults: any = {
          idEstado: '0',
          idMunicipio: '0',
          idInstitucion: '0',
          idSede: '0',
          idHospital: '0',
          idPatologia: '0',
          idMolecula: '0',
          idTipoPersona: '0',
          idPerfil: '0',
          idPresentacionMedicamento: '0',
          frecuenciaAplicacion: '0',
          dosificacion: '0',
          vigenciaFolio: '0',
          esContactable: '0', // Default legacy
          esPediatrico: '0',
          bndResometimiento: false
      };
      this.formularioCliente.patchValue(defaults);

      // 3. Limpiar listas desplegables dependientes
      this.opcionesMunicipio = [{ valor: '0', label: '-- seleccione --' }];
      this.opcionesHospital = [{ valor: '0', label: '-- seleccione --' }];
      // No limpiar Patología (es catálogo base)
      this.opcionesMolecula = [{ valor: '0', label: '-- seleccione --' }];
      this.opcionesTipoPersona = [{ valor: '0', label: '-- seleccione --' }];
      this.opcionesPerfil = [{ valor: '0', label: '-- seleccione --' }];
      
      // Limpiar combos dinámicos de presentación
      this.opcionesFrascosMedicamentos = [{ valor: '0', label: '-- seleccione --' }];
      this.opcionesJeringaPrellenada = [{ valor: '0', label: '-- seleccione --' }];
      this.opcionesDosificacion = [{ valor: '0', label: '-- seleccione --' }];

      // 4. Resetear visibilidad y validaciones
      this.visibilidad = {};
      this.actualizarValidadores();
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

    if (opciones.length === 1) {
        // Auto-seleccionar si solo hay una opción (y no es el placeholder)
        const unicoPerfil = opciones[0].valor;
        if (unicoPerfil !== '0') {
           this.formularioCliente.get('perfil')?.setValue(opciones[0].label); // Asumiendo que el control usa label en autocomplete
           this.formularioCliente.get('idPerfil')?.setValue(unicoPerfil);
           
           // Disparar reglas de negocio automáticamente
           // Obtenemos los IDs actuales para la regla
           const patId = this.obtenerPatologiaId(String(this.formularioCliente.get('patologia')?.value || ''));
           const molId = this.obtenerMoleculaId(String(this.formularioCliente.get('molecula')?.value || ''));
           const instId = this.formularioCliente.get('idInstitucion')?.value || '0';
           
           this.actualizarReglasNegocio(molId, patId, tipoId, instId);
        }
      }
    this.cargandoPerfil = false;
  }

  // Método para manejar el cambio manual de perfil
  onChangePerfil(event: any) {
    let perfilId = '0';
    let perfilLabel = '';

    // Manejar diferentes estructuras de evento
    if (typeof event === 'string') {
        // Si viene solo el string (probablemente el label en versiones anteriores, o el ID si se cambia la lógica)
        // Pero como ahora usamos ID como valor, debemos buscar en las opciones
        // Asumimos que si es string y coincide con un label, buscamos su ID.
        // Si coincide con un ID, lo usamos.
        const matchLabel = this.opcionesPerfil.find(o => o.label === event);
        if (matchLabel) {
            perfilId = matchLabel.valor;
            perfilLabel = matchLabel.label;
        } else {
             // Intento directo por si llega el valor
             perfilId = event;
             const matchVal = this.opcionesPerfil.find(o => o.valor === event);
             perfilLabel = matchVal ? matchVal.label : '';
        }
    } else if (event && typeof event === 'object') {
        // PrimeNG Autocomplete: event suele ser el objeto seleccionado completo (value)
        // O si es Dropdown, event.value
        
        const valorSeleccionado = event.valor || event.value || event;
        
        if (typeof valorSeleccionado === 'object') {
             perfilId = valorSeleccionado.valor || valorSeleccionado.id || '0';
             perfilLabel = valorSeleccionado.label || valorSeleccionado.nombre || '';
        } else {
             // Buscar en el array de opciones para obtener label/valor correcto
             const match = this.opcionesPerfil.find(o => o.valor === String(valorSeleccionado));
             if (match) {
                 perfilId = match.valor;
                 perfilLabel = match.label;
             } else {
                 // Fallback si viene el label
                 const matchLabel = this.opcionesPerfil.find(o => o.label === String(valorSeleccionado));
                 if (matchLabel) {
                     perfilId = matchLabel.valor;
                     perfilLabel = matchLabel.label;
                 }
             }
        }
    }

    console.log('Cambio Manual Perfil:', { event, perfilId, perfilLabel });
    
    // Actualizar ID oculto
    this.formularioCliente.get('idPerfil')?.setValue(perfilId);

    // IMPORTANTE: El control 'perfil' (autocomplete) debe tener el LABEL o el objeto, no el ID, para visualización
    // Pero si es un dropdown que usa value, está bien. 
    // Si es autocomplete y vinculamos al label, hay que asegurar que el input muestre el texto.
    
    const patId = this.obtenerPatologiaId(String(this.formularioCliente.get('patologia')?.value || ''));
    const molId = this.obtenerMoleculaId(String(this.formularioCliente.get('molecula')?.value || ''));
    const tipoId = this.obtenerTipoPersonaId(String(this.formularioCliente.get('tipoPersona')?.value || ''));
    const instId = this.formularioCliente.get('idInstitucion')?.value || '0';

    if (perfilId !== '0') {
      // Pasamos el label para reglas que dependan del nombre (ej: "PERFIL A")
      // Ojo: actualizarReglasNegocio usaba perfilLabel para lógica de Omalizumab?
      // Revisando: aplicarReglasOmalizumab(instId, perfilLabel)
      
      // Necesitamos el label correcto para pasar a la lógica de negocio si depende del nombre
      // O refactorizar la lógica para usar ID si es posible. Por ahora mantenemos compatibilidad pasando Label.
      
      // Forzamos actualización de reglas
      // Nota: actualizarReglasNegocio internamente llama a aplicarReglasOmalizumab usando el valor del control 'perfil'
      // Si el control 'perfil' ahora tiene el ID, esa lógica podría fallar si espera "PERFIL A".
      // Vamos a ajustar eso también si es necesario.
      
      // Ajuste temporal: asegurar que reglas de negocio reciban lo que esperan.
      // Pero actualizarReglasNegocio lee de this.formularioCliente.get('perfil').value
      
      this.actualizarReglasNegocio(molId, patId, tipoId, instId);
      
      // Si es Omalizumab (Inst 1), validamos con el label explícito
      if (instId == 1) { // Comparación laxa por si string/number
          this.aplicarReglasOmalizumab(instId, perfilLabel);
      }
    }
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
    this.formularioCliente.get('idPatologia')?.setValue(patId, { emitEvent: false }); // Guardar ID
    this.actualizarMoleculasPorPatologia(patId);
    // Limpiar campos dependientes
    this.formularioCliente.get('molecula')?.setValue('', { emitEvent: false });
    this.formularioCliente.get('idMolecula')?.setValue('', { emitEvent: false });
    this.formularioCliente.get('tipoPersona')?.setValue('', { emitEvent: false });
    this.formularioCliente.get('idTipoPersona')?.setValue('', { emitEvent: false });
    this.formularioCliente.get('perfil')?.setValue('', { emitEvent: false });
    this.formularioCliente.get('idPerfil')?.setValue('', { emitEvent: false });

    // Resetear vista (ocultar campos dinámicos)
    const instId = this.formularioCliente.get('idInstitucion')?.value || '0';
    this.actualizarReglasNegocio('', patId, '', instId);
  }

  // Evento de selección directa desde Autocomplete de Molécula
  onMoleculaSelect(event: any): void {
    const val = typeof event === 'string' ? event : (event?.value ?? event);
    const patId = this.obtenerPatologiaId(String(this.formularioCliente.get('patologia')?.value || ''));
    const molId = this.obtenerMoleculaId(String(val || ''));
    this.formularioCliente.get('idMolecula')?.setValue(molId, { emitEvent: false }); // Guardar ID
    // Limpiar Tipo Persona al seleccionar Molécula
    this.formularioCliente.get('tipoPersona')?.setValue('', { emitEvent: false });
    this.formularioCliente.get('idTipoPersona')?.setValue('', { emitEvent: false });
    this.actualizarTipoPersonaPorMolecula(patId, molId);
    // Limpiar Perfil dependiente
    this.formularioCliente.get('perfil')?.setValue('', { emitEvent: false });
    this.formularioCliente.get('idPerfil')?.setValue('', { emitEvent: false });

    // Resetear vista (ocultar campos dinámicos)
    const instId = this.formularioCliente.get('idInstitucion')?.value || '0';
    this.actualizarReglasNegocio(molId, patId, '', instId);
  }

  // Evento de selección directa desde Autocomplete de Tipo Persona
  onTipoPersonaSelect(event: any): void {
    const val = typeof event === 'string' ? event : (event?.value ?? event);
    const patId = this.obtenerPatologiaId(String(this.formularioCliente.get('patologia')?.value || ''));
    const molId = this.obtenerMoleculaId(String(this.formularioCliente.get('molecula')?.value || ''));
    const tipoId = this.obtenerTipoPersonaId(String(val || ''));
    this.formularioCliente.get('idTipoPersona')?.setValue(tipoId, { emitEvent: false }); // Guardar ID
    // Limpiar Perfil al seleccionar Tipo Persona
    this.formularioCliente.get('perfil')?.setValue('', { emitEvent: false });
    this.formularioCliente.get('idPerfil')?.setValue('', { emitEvent: false });
    
    // Resetear vista (ocultar campos dinámicos hasta seleccionar perfil)
    const instId = this.formularioCliente.get('idInstitucion')?.value || '0';
    this.actualizarReglasNegocio(molId, patId, '', instId);

    this.actualizarPerfilPorTipoPersona(patId, molId, tipoId);
  }
  private obtenerNombreCampo(campo: string): string {
    const nombres: { [key: string]: string } = {
      nombre: 'Nombre',
      apat: 'Apellido Paterno',
      amat: 'Apellido Materno',
      idEstado: 'Estado',
      idMunicipio: 'Municipio',
      fnac: 'Fecha de Nacimiento',
      sexo: 'Género',
      mail: 'Correo',
      tel: 'Teléfono',
      cel: 'Celular',
      idInstitucion: 'Institución',
      idSede: 'Sede',
      idHospital: 'Hospital',
      molecula: 'Molécula',
      patologia: 'Patología',
      tipoPer: 'Tipo Persona',
      perfil: 'Perfil',
      medico_nombre: 'Nombre Médico',
      medico_mail: 'Correo electrónico',
      medico_tel: 'Teléfono Médico',
      ciudad: 'Ciudad Institución',
      edo_inst: 'Estado Institución',
      direccion: 'Dirección',
      clasificacion_radios: 'Clasificación',
      aviso_privacidad: 'Aviso de privacidad',
      pxContaxtable: 'Paciente contactable',
      responsable_nombre: 'Nombre del responsable',
      responsable_telefono: 'Teléfono del responsable',
      responsable_correo: 'Correo del responsable',
      // Campos dinámicos
      bnd_resometimiento: 'Resometimiento',
      diagnostico_oncologia: 'Diagnóstico',
      resultado_q: 'Primera línea de quimioterapia',
      resultado_gm: 'Alteración de glándulas mamarias',
      resultado_bm: 'Benigna/Maligna',
      resultado_tc: 'Cáncer de mama',
      tx_oncologia: 'Tratamiento',
      dosis_oncologia: 'Dosis',
      tabletas_dia: 'Tabletas al día',
      vigencia_folio: 'Vigencia de Folio',
      fecha_vigencia: 'Fecha de Vigencia',
      fecha_aprobacion: 'Fecha Folio Aprobación',
      fecha_inicio_tx: 'Fecha Tratamiento',
      fecha_dx: 'Fecha Confirmación Dx',
      torre_control: 'Torre de Control',
      folio_cupon: 'Folio Cupón Pruebas',
      fecha_receta: 'Fecha Folio Receta',
      fecha_sometimiento: 'Fecha Sometimiento',
      folio_pepmae: 'Folio PEPMAE',
      primera_vez_inmuno: 'Primera vez Inmuno/Derma',
      medicamento_previo: 'Medicamento recibido anteriormente',
      frecuencia_app: 'Frecuencia de aplicación',
      presentacion_med: 'Presentación medicamento',
      num_frascos: 'Frascos',
      otra_vigencia: 'Otra vigencia',
      otra_dosificacion: 'Otra dosificación',
      es_pediatrico: 'Paciente Pediátrico',
      clasificaciones_clinicas: 'Clasificaciones',
      fecha_clasificacion: 'Fecha Clasificación',
      clasificacion_clinica: 'Clasificación Clínica',
      dx_gil: 'Diagnóstico GIL',
      primera_vez_em: 'Primera vez EM',
      codigo_auth: 'Código de autorización',
      // CamelCase actuales
      vigenciaFolio: 'Vigencia de Folio',
      fechaVigencia: 'Fecha de Vigencia',
      fechaFolioAprobacion: 'Fecha de folio de aprobación',
      fechaInicioTratamiento: 'Fecha de tratamiento',
      fechaDiagnostico: 'Fecha de confirmación del dx',
      torreControl: 'Torre de Control',
      folioCupon: 'Folio de cupón de pruebas',
      fechaFolioReceta: 'Fecha de folio de receta',
      fechaSometimiento: 'F. de sometimiento',
      folioPepmae: 'Folio PEPMAE',
      primeraVezInmuno: 'Primera vez Inmuno/Derma',
      medicamentoPrevio: 'Medicamento recibido anteriormente',
      frecuenciaAplicacion: 'Frecuencia de Aplicación',
      idPresentacionMedicamento: 'Presentación de medicamento',
      numeroFrascos: 'Frasco de medicamento',
      jeringas: 'Jeringa prellenada',
      otraVigencia: 'Otra vigencia de folio (meses)',
      dosificacion: 'Dosificación',
      otraDosificacion: 'Otra dosificación',
      esPediatrico: 'Paciente pediátrico',
      clasificaciones: 'Clasificación clínica',
      fechaClasificacion: 'Fecha de clasificación clínica',
      clasificacionClinica: 'Clasificación clínica',
      clasificacionRadios: 'Clasificación',
      diagnosticoGil: 'Diagnóstico GIL',
      primeraVezEm: 'Primera vez EM',
      diagnosticoOncologia: 'Diagnóstico',
      resultadoQ: 'Primera línea de quimioterapia',
      resultadoGm: 'Alteración de glándulas mamarias',
      resultadoBm: 'Benigna/Maligna',
      resultadoTc: 'Cáncer de mama',
      tratamientoOncologia: 'Tratamiento',
      dosisOncologia: 'Dosis',
      tabletasPorDia: 'Tabletas al día',
      bndResometimiento: 'Resometimiento',
      codigoAutorizacion: 'Código de autorización',
      esContactable: 'Paciente contactable'
    };
    if (nombres[campo]) return nombres[campo];
    const snake = campo.replace(/([A-Z])/g, '_$1').toLowerCase();
    const camel = campo.replace(/_([a-z])/g, (_: string, c: string) => c.toUpperCase());
    if (nombres[snake]) return nombres[snake];
    if (nombres[camel]) return nombres[camel];
    const aliases: { [key: string]: string[] } = {
      apellidoPaterno: ['apat', 'apellido_paterno'],
      apellidoMaterno: ['amat', 'apellido_materno'],
      fechaNacimiento: ['fnac', 'fecha_nacimiento'],
      correo: ['mail', 'correo_electronico'],
      telefono: ['tel', 'telefono'],
      celular: ['cel', 'telefono_movil'],
      vigenciaFolio: ['vigencia_folio'],
      fechaVigencia: ['fecha_vigencia'],
      fechaFolioAprobacion: ['fecha_aprobacion'],
      fechaInicioTratamiento: ['fecha_inicio_tx'],
      fechaDiagnostico: ['fecha_dx'],
      torreControl: ['torre_control'],
      folioCupon: ['folio_cupon'],
      fechaFolioReceta: ['fecha_receta'],
      fechaSometimiento: ['fecha_sometimiento'],
      frecuenciaAplicacion: ['frecuencia_app'],
      idPresentacionMedicamento: ['presentacion_med'],
      numeroFrascos: ['num_frascos'],
      otraVigencia: ['otra_vigencia'],
      otraDosificacion: ['otra_dosificacion'],
      esPediatrico: ['es_pediatrico'],
      clasificaciones: ['clasificaciones_clinicas'],
      fechaClasificacion: ['fecha_clasificacion'],
      clasificacionClinica: ['clasificacion_clinica'],
      diagnosticoGil: ['dx_gil'],
      primeraVezEm: ['primera_vez_em'],
      codigoAutorizacion: ['codigo_auth'],
      diagnosticoOncologia: ['diagnostico_oncologia'],
      resultadoQ: ['resultado_q'],
      resultadoGm: ['resultado_gm'],
      resultadoBm: ['resultado_bm'],
      resultadoTc: ['resultado_tc'],
      tratamientoOncologia: ['tx_oncologia'],
      dosisOncologia: ['dosis_oncologia'],
      tabletasPorDia: ['tabletas_dia']
    };
    for (const [canonical, syns] of Object.entries(aliases)) {
      if (syns.includes(campo)) {
        return nombres[canonical] || canonical;
      }
    }
    return campo;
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
    const nombre = String(this.formularioCliente.get('nombre')?.value || '').trim();
    const apat = String(this.formularioCliente.get('apellidoPaterno')?.value || '').trim();
    const amat = String(this.formularioCliente.get('apellidoMaterno')?.value || '').trim();
    const firstLetter = (s: string) => {
      const cleaned = s
        .normalize('NFD')
        .replace(/\p{Diacritic}/gu, '')
        .trim();
      const match = cleaned.match(/[A-Za-zÁÉÍÓÚÜÑa-záéíóúüñ]/);
      return match ? match[0].toUpperCase() : '';
    };
    const i1 = firstLetter(nombre);
    const i2 = firstLetter(apat);
    const i3 = firstLetter(amat);
    const result = `${i1}${i2}${i3}`.trim();
    return result;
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
  // Sugerencias y banderas de carga para autocompletes
  sugerenciasDiagnostico: string[] = [];
  cargandoDiagnostico: boolean = false;
  sugerenciasTratamiento: string[] = [];
  cargandoTratamiento: boolean = false;
  sugerenciasDiagnosticoGIL: string[] = [];
  cargandoDiagnosticoGIL: boolean = false;

  // Filtrado de Diagnóstico
  filtrarDiagnostico(event: any) {
    const query = event.query.toLowerCase();
    this.sugerenciasDiagnostico = this.opcionesDiagnostico
      .filter(o => o.label.toLowerCase().includes(query))
      .map(o => o.label);
  }

  onDiagnosticoSelect(event: any) {
    const val = typeof event === 'string' ? event : (event?.value ?? event);
    const match = this.opcionesDiagnostico.find(o => o.label === val);
    if (match) {
        this.formularioCliente.get('idCDiagnostico')?.setValue(match.valor);
    }
  }

  // Filtrado de Tratamiento
  filtrarTratamiento(event: any) {
    const query = event.query.toLowerCase();
    this.sugerenciasTratamiento = this.opcionesTratamiento
      .filter(o => o.label.toLowerCase().includes(query))
      .map(o => o.label);
  }

  onTratamientoSelect(event: any) {
    const val = typeof event === 'string' ? event : (event?.value ?? event);
    const match = this.opcionesTratamiento.find(o => o.label === val);
    if (match) {
        this.formularioCliente.get('idClnTratamiento')?.setValue(match.valor);
        // Llamar a la carga de detalles con el ID
        this.cargarDetallesTratamientoPorId(match.valor);
    }
  }

  // Wrapper para llamar a la carga de detalles (refactorizado de onTratamientoChange)
  async cargarDetallesTratamientoPorId(idTratamiento: string) {
    const dosisCtrl = this.formularioCliente.get('dosisOncologia');
    const tabletasCtrl = this.formularioCliente.get('tabletasPorDia');

    // Limpiar campos antes de cargar
    dosisCtrl?.setValue('');
    tabletasCtrl?.setValue('');
    localStorage.removeItem('idDosis');

    if (!idTratamiento || idTratamiento === '0') {
        return;
    }

    try {
        const detalle = await this.combosService.cargarDetalleTratamiento(idTratamiento);
      if (detalle) {
          dosisCtrl?.setValue(detalle.dosis || '');
          tabletasCtrl?.setValue(detalle.tabletas || '');
          
          if (detalle.idDosis) {
              localStorage.setItem('idDosis', detalle.idDosis);
          }
      }
    } catch (error) {
        console.error('Error al obtener detalle del tratamiento:', error);
    }
  }

  // Filtrado de Diagnóstico GIL
  filtrarDiagnosticoGIL(event: any) {
    const query = event.query.toLowerCase();
    this.sugerenciasDiagnosticoGIL = this.opcionesDiagnosticoGIL
      .filter(o => o.label.toLowerCase().includes(query))
      .map(o => o.label);
  }

  onDiagnosticoGILSelect(event: any) {
    const val = typeof event === 'string' ? event : (event?.value ?? event);
    const match = this.opcionesDiagnosticoGIL.find(o => o.label === val);
    if (match) {
        this.formularioCliente.get('idClnDiagnosticoGIL')?.setValue(match.valor);
    }
  }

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
