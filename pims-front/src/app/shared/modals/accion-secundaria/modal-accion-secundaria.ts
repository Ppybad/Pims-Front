import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { AutoCompleteModule } from 'primeng/autocomplete';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CombosService, OpcionCombo } from '../../../core/services/combos.service';
import { httpPost } from '../../../core/utils/http-utils';
import { NotificationService } from '../../../core/services/notification.service';
import { construirPayloadDesdeForm } from '../../../core/utils/payload-utils';

@Component({
  selector: 'app-modal-accion-secundaria',
  standalone: true,
  imports: [CommonModule, DialogModule, ButtonModule, InputTextModule, AutoCompleteModule, ReactiveFormsModule],
  templateUrl: './modal-accion-secundaria.html',
  styleUrls: ['./modal-accion-secundaria.scss']
})
export class ModalAccionSecundariaComponent implements OnInit {
  @Input() visible: boolean = false;
  @Output() visibleChange = new EventEmitter<boolean>();
  @Output() cerrarModal = new EventEmitter<void>();

  pasoActual: number = 0;
  pasosBuscador: { label: string; icon?: string }[] = [
    { label: 'Paso 1', icon: 'pi pi-play' },
    { label: 'Paso 2', icon: 'pi pi-forward' },
    { label: 'Paso 3', icon: 'pi pi-check-circle' }
  ];
  pasosCompletadosModal: boolean[] = [true, false, false];

  formPaso1: FormGroup;
  formPaso2: FormGroup;
  opcionesGenero = [
    { label: 'Masculino', value: 'MASCULINO' },
    { label: 'Femenino', value: 'FEMENINO' }
  ];
  opcionesEstado: OpcionCombo[] = [{ valor: '0', label: '-- seleccione --' }];
  opcionesMunicipio: OpcionCombo[] = [{ valor: '0', label: '-- seleccione --' }];
  // Paso 2 combos
  opcionesInstitucion: OpcionCombo[] = [{ valor: '0', label: '-- seleccione --' }];
  opcionesSede: OpcionCombo[] = [{ valor: '0', label: '-- seleccione --' }];
  opcionesHospital: OpcionCombo[] = [{ valor: '0', label: '-- seleccione --' }];
  detallesHospital: { clues: string; ciudad: string; estado: string; direccion: string } | null = null;
  opcionesPatologia: OpcionCombo[] = [{ valor: '0', label: '-- seleccione --' }];
  opcionesMolecula: OpcionCombo[] = [{ valor: '0', label: '-- seleccione --' }];
  opcionesTipoPersona: OpcionCombo[] = [{ valor: '0', label: '-- seleccione --' }];
  opcionesPerfil: OpcionCombo[] = [{ valor: '0', label: '-- seleccione --' }];
  medicosDatalist: string[] = [];
  // Autocomplete sugerencias
  sugerenciasMedicos: string[] = [];
  sugerenciasPatologia: string[] = [];
  sugerenciasMolecula: string[] = [];
  sugerenciasTipoPersona: string[] = [];
  sugerenciasPerfil: string[] = [];

  mostrarCodigoAutorizacionPaso2: boolean = false;

  enviandoPaso1: boolean = false;
  endpointPaso: string = '/PIMS_PROD/Cliente';
  enviandoPasos: { [key: number]: boolean } = {};
  pasosEnvioConfig: { [key: number]: { form: FormGroup; endpoint: string; bandera?: number } } = {};

  constructor(
    private fb: FormBuilder,
    private combos: CombosService,
    private notification: NotificationService
  ) {
    const telefonoRegex = /^\d{10}$/;
    const notDefaultValidator = (defaultVal: string) => {
      return (control: any) => {
        return control.value === defaultVal || control.value === '' || control.value == null
          ? { defaultValue: true } : null;
      };
    };
    this.formPaso1 = this.fb.group({
      nombre: ['', [Validators.required, Validators.minLength(2)]],
      apellidoPaterno: ['', [Validators.required, Validators.minLength(2)]],
      apellidoMaterno: ['', [Validators.required, Validators.minLength(2)]],
      fechaNacimiento: ['', [Validators.required]],
      edad: [''],
      sexo: ['', [Validators.required]],
      correo: ['', [Validators.required, Validators.email]],
      telefono: ['', [Validators.required, Validators.pattern(telefonoRegex)]],
      celular: ['', [Validators.required, Validators.pattern(telefonoRegex)]],
      idEstado: ['0', [Validators.required, notDefaultValidator('0')]],
      idMunicipio: ['0', [Validators.required, notDefaultValidator('0')]],
      iniciales: [''],
      nombreResponsable: ['', [Validators.required, Validators.minLength(2)]],
      telefonoResponsable: ['', [Validators.pattern(telefonoRegex)]],
      correoResponsable: ['', [Validators.email]]
    });
    this.formPaso2 = this.fb.group({
      // Institución
      idInstitucion: ['0', [Validators.required, notDefaultValidator('0')]],
      idSede: ['0', [Validators.required, notDefaultValidator('0')]],
      idHospital: ['0', [Validators.required, notDefaultValidator('0')]],
      clues: [''],
      ciudadHospital: [''],
      estadoHospital: [''],
      direccionHospital: [''],
      codigoAutorizacion: [''],
      // Médico
      medicoNombre: [''],
      medicoId: [''],
      especialidadMedico: [''],
      correoMedico: ['', [Validators.email]],
      telefonoMedico: ['', [Validators.pattern(telefonoRegex)]],
      // Tratamiento
      idPatologia: ['0', [Validators.required, notDefaultValidator('0')]],
      idMolecula: ['0', [Validators.required, notDefaultValidator('0')]],
      idTipoPersona: ['0', [Validators.required, notDefaultValidator('0')]],
      idPerfil: ['0', [Validators.required, notDefaultValidator('0')]],
      // Labels para autocomplete visual
      patologiaNombre: [''],
      moleculaNombre: [''],
      tipoPersonaNombre: [''],
      perfilNombre: ['']
    });
    this.pasosEnvioConfig[0] = { form: this.formPaso1, endpoint: this.endpointPaso };
  }

  async ngOnInit() {
    this.opcionesEstado = await this.combos.cargarEstados();
    this.opcionesMunicipio = [{ valor: '0', label: '-- seleccione --' }];

    const fechaCtrl = this.formPaso1.get('fechaNacimiento');
    const edadCtrl = this.formPaso1.get('edad');
    fechaCtrl?.valueChanges.subscribe((val: string) => {
      const hoy = new Date();
      const fecha = new Date(val);
      let edad = '';
      if (!isNaN(fecha.getTime())) {
        let e = hoy.getFullYear() - fecha.getFullYear();
        const dm = hoy.getMonth() - fecha.getMonth();
        if (dm < 0 || (dm === 0 && hoy.getDate() < fecha.getDate())) e--;
        edad = e >= 0 ? String(e) : '';
      }
      edadCtrl?.setValue(edad, { emitEvent: false });
    });

    const inicialesCtrl = this.formPaso1.get('iniciales');
    const actualizarIniciales = () => {
      const nombre = String(this.formPaso1.get('nombre')?.value || '').trim();
      const apat = String(this.formPaso1.get('apellidoPaterno')?.value || '').trim();
      const amat = String(this.formPaso1.get('apellidoMaterno')?.value || '').trim();
      const first = (s: string) => {
        const cleaned = s.normalize('NFD').replace(/\p{Diacritic}/gu, '').trim();
        const match = cleaned.match(/[A-Za-zÁÉÍÓÚÜÑa-záéíóúüñ]/);
        return match ? match[0].toUpperCase() : '';
      };
      const val = `${first(nombre)}${first(apat)}${first(amat)}`.trim();
      inicialesCtrl?.setValue(val, { emitEvent: false });
    };
    ['nombre', 'apellidoPaterno', 'apellidoMaterno'].forEach((c) => {
      this.formPaso1.get(c)?.valueChanges.subscribe(() => actualizarIniciales());
    });
    actualizarIniciales();

    const estadoCtrl = this.formPaso1.get('idEstado');
    const municipioCtrl = this.formPaso1.get('idMunicipio');
    estadoCtrl?.valueChanges.subscribe(async (edoVal: string) => {
      municipioCtrl?.setValue('0', { emitEvent: false });
      if (!edoVal || edoVal === '0') {
        this.opcionesMunicipio = [{ valor: '0', label: '-- seleccione --' }];
        return;
      }
      this.opcionesMunicipio = await this.combos.cargarMunicipiosPorEstado(edoVal).catch(() => [{ valor: '0', label: '-- seleccione --' }]);
    });
    // Paso 2: cargar combos base
    this.opcionesInstitucion = await this.combos.cargarInstituciones();
    this.opcionesSede = await this.combos.cargarSedes();
    this.opcionesPatologia = await this.combos.cargarPatologias();
    const catalogoMols = await this.combos.cargarCatalogoMoleculas();
    this.opcionesMolecula = [
      { valor: '0', label: '-- seleccione --' },
      ...catalogoMols.map((item: any) => ({ valor: String(item.p1 ?? item.id ?? item.valor), label: String(item.p2 ?? item.nombre ?? item.descripcion) }))
    ];
    this.medicosDatalist = await this.combos.cargarMedicosDatalist();
    // Inicializar sugerencias
    this.sugerenciasPatologia = this.opcionesPatologia.map(o => o.label);
    this.sugerenciasMolecula = this.opcionesMolecula.map(o => o.label);
    // Dependencias institución/sede -> hospitales
    const instCtrl = this.formPaso2.get('idInstitucion');
    const sedeCtrl = this.formPaso2.get('idSede');
    const hospCtrl = this.formPaso2.get('idHospital');
    instCtrl?.valueChanges.subscribe(async (instVal: string) => {
      this.mostrarCodigoAutorizacionPaso2 = String(instVal || '0') === '1';
      if (!this.mostrarCodigoAutorizacionPaso2) {
        this.formPaso2.get('codigoAutorizacion')?.setValue('', { emitEvent: false });
      }
      hospCtrl?.setValue('0', { emitEvent: false });
      this.opcionesHospital = await this.combos.cargarHospitalesPorInstitucionYSede(
        String(instCtrl?.value || '0'),
        String(sedeCtrl?.value || '0')
      );
      // Limpiar cascada de Tratamiento al cambiar Institución (similar a modal-cliente)
      this.formPaso2.patchValue({
        idPatologia: '0',
        idMolecula: '0',
        idTipoPersona: '0',
        idPerfil: '0',
        patologiaNombre: '',
        moleculaNombre: '',
        tipoPersonaNombre: '',
        perfilNombre: ''
      }, { emitEvent: false });
      this.opcionesTipoPersona = [{ valor: '0', label: '-- seleccione --' }];
      this.sugerenciasTipoPersona = [];
      this.opcionesPerfil = [{ valor: '0', label: '-- seleccione --' }];
      this.sugerenciasPerfil = [];
    });
    sedeCtrl?.valueChanges.subscribe(async () => {
      hospCtrl?.setValue('0', { emitEvent: false });
      this.opcionesHospital = await this.combos.cargarHospitalesPorInstitucionYSede(String(instCtrl?.value || '0'), String(sedeCtrl?.value || '0'));
    });
    hospCtrl?.valueChanges.subscribe(async (idHos: string) => {
      this.detallesHospital = await this.combos.cargarDetallesHospital(idHos);
      this.formPaso2.patchValue({
        clues: this.detallesHospital?.clues || '',
        ciudadHospital: this.detallesHospital?.ciudad || '',
        estadoHospital: this.detallesHospital?.estado || '',
        direccionHospital: this.detallesHospital?.direccion || ''
      }, { emitEvent: false });
    });
    // Médico: parsear "Nombre - ID"
    const medNomCtrl = this.formPaso2.get('medicoNombre');
    const medIdCtrl = this.formPaso2.get('medicoId');
    medNomCtrl?.valueChanges.subscribe(async (val: string) => {
      const id = (val || '').split(' - ').pop() || '';
      medIdCtrl?.setValue(id, { emitEvent: false });
      const detalle = await this.combos.cargarDetalleMedico(id);
      this.formPaso2.patchValue({
        especialidadMedico: detalle?.especialidad || '',
        correoMedico: detalle?.correo || '',
        telefonoMedico: detalle?.telefono || ''
      }, { emitEvent: false });
    });
    const patCtrl = this.formPaso2.get('idPatologia');
    const molCtrl = this.formPaso2.get('idMolecula');
    const tipoCtrl = this.formPaso2.get('idTipoPersona');
    patCtrl?.valueChanges.subscribe(async () => {
      const pat = String(patCtrl?.value || '0');
      await this.actualizarMoleculasPorPatologiaPaso2(pat);
      molCtrl?.setValue('0', { emitEvent: false });
      this.formPaso2.patchValue(
        {
          moleculaNombre: '',
          idMolecula: '0'
        },
        { emitEvent: false }
      );
      const mol = '0';
      this.opcionesTipoPersona = await this.combos.cargarTipoPersonaPorPatologiaYMolecula(pat, mol);
      this.sugerenciasTipoPersona = this.opcionesTipoPersona.map(o => o.label);
      tipoCtrl?.setValue('0', { emitEvent: false });
      this.opcionesPerfil = [{ valor: '0', label: '-- seleccione --' }];
      this.sugerenciasPerfil = this.opcionesPerfil.map(o => o.label);
      this.formPaso2.patchValue({
        idPerfil: '0',
        tipoPersonaNombre: '',
        perfilNombre: ''
      }, { emitEvent: false });
    });
    molCtrl?.valueChanges.subscribe(async () => {
      const pat = String(patCtrl?.value || '0');
      const mol = String(molCtrl?.value || '0');
      this.opcionesTipoPersona = await this.combos.cargarTipoPersonaPorPatologiaYMolecula(pat, mol);
      this.sugerenciasTipoPersona = this.opcionesTipoPersona.map(o => o.label);
      tipoCtrl?.setValue('0', { emitEvent: false });
      this.opcionesPerfil = [{ valor: '0', label: '-- seleccione --' }];
      this.sugerenciasPerfil = this.opcionesPerfil.map(o => o.label);
      this.formPaso2.patchValue({
        idPerfil: '0',
        tipoPersonaNombre: '',
        perfilNombre: ''
      }, { emitEvent: false });
    });
    tipoCtrl?.valueChanges.subscribe(async () => {
      const pat = String(patCtrl?.value || '0');
      const mol = String(molCtrl?.value || '0');
      const tipo = String(tipoCtrl?.value || '0');
      this.opcionesPerfil = await this.combos.cargarPerfilesPorPatologiaMoleculaTipo(pat, mol, tipo);
      this.sugerenciasPerfil = this.opcionesPerfil.map(o => o.label);
      this.formPaso2.patchValue({
        idPerfil: '0',
        perfilNombre: ''
      }, { emitEvent: false });
    });
  }

  cerrar() {
    this.visible = false;
    this.visibleChange.emit(false);
    this.cerrarModal.emit();
  }

  onPasoModalClick(index: number) {
    if (this.enviandoPaso1) return;
    if (index !== this.pasoActual) return;
    if (index === 0) {
      this.formPaso1.markAllAsTouched();
      if (this.formPaso1.invalid) return;
      this.enviarPaso(0).then((ok) => {
        if (!ok) return;
        this.pasosCompletadosModal[index] = true;
        this.pasoActual = Math.min(this.pasoActual + 1, this.pasosBuscador.length - 1);
      });
      return;
    }
    this.pasosCompletadosModal[index] = true;
    this.pasoActual = Math.min(this.pasoActual + 1, this.pasosBuscador.length - 1);
  }

  completarPaso1() {
    this.formPaso1.markAllAsTouched();
    if (this.formPaso1.invalid) {
      const errores = this.obtenerErroresDelFormulario();
      this.notification.error('Campos inválidos', errores.join('\n'));
      return;
    }
    const bandera = 62;
    this.enviarPaso(0, { bandera }).then((ok) => {
      if (!ok) return;
      this.pasosCompletadosModal[0] = true;
      this.pasoActual = 1;
    });
  }

  completarPaso2() {
    this.formPaso2.markAllAsTouched();
    if (this.formPaso2.invalid) {
      const errores = this.obtenerErroresDelFormularioPaso2();
      this.notification.error('Campos inválidos', errores.join('\n'));
      return;
    }
    this.pasosCompletadosModal[1] = true;
    this.pasoActual = 2;
    NotificationService.toastSuccess('Paso 2 completado');
  }


  private async enviarPaso(index: number, overrides?: { form?: FormGroup; endpoint?: string; bandera?: number }): Promise<boolean> {
    try {
      if (this.enviandoPasos[index]) return false;
      this.enviandoPasos[index] = true;
      const cfg = this.pasosEnvioConfig[index] || {};
      const form = overrides?.form ?? cfg.form;
      const endpoint = overrides?.endpoint ?? cfg.endpoint;
      const bandera = overrides?.bandera ?? cfg.bandera;
      alert(bandera);
      if (!form || !endpoint || bandera === undefined) {
        this.notification.toastError('Paso no configurado');
        return false;
      }
      const payload = construirPayloadDesdeForm(form, bandera);
      const resp = await httpPost<any>(endpoint, payload, undefined, true);
      if (resp && resp.data !== undefined) {
        const normalize = (v: any) => {
          if (v === true || v === 1) return true;
          if (typeof v === 'string') {
            const s = v.trim().toLowerCase();
            return s === 'true' || s === '1';
          }
          return false;
        };
        const candidates = [
          resp.data?.success,
          resp.data?.mensaje,
          resp.data?.msg,
          resp.data?.ok,
          resp.data === true ? true : false
        ];
        const ok = candidates.some(normalize);
        if (ok) {
          this.notification.toastSuccess(resp.data?.msg || resp.data?.mensaje || 'Datos enviados');
          return true;
        }
        this.notification.toastError(resp.data?.msg || resp.data?.mensaje || 'No se pudo enviar');
        return false;
      }
      this.notification.error('Error', resp.message || resp.error || 'Error en la solicitud');
      return false;
    } catch (e) {
      this.notification.error('Error', String(e));
      return false;
    } finally {
      this.enviandoPasos[index] = false;
    }
  }

  mostrarErrorPaso1(controlName: string): boolean {
    const control = this.formPaso1.get(controlName);
    return !!control && control.invalid && (control.dirty || control.touched);
  }

  obtenerMensajeErrorPaso1(controlName: string): string {
    const control = this.formPaso1.get(controlName);
    if (!control || !control.errors) return '';
    if (control.errors['required']) return `${this.obtenerNombreCampoPaso1(controlName)} es requerido`;
    if (control.errors['email']) return 'Formato de correo electrónico inválido';
    if (control.errors['pattern']) return `${this.obtenerNombreCampoPaso1(controlName)} debe tener 10 dígitos`;
    if (control.errors['defaultValue']) return 'Seleccione una opción válida';
    return 'Valor inválido';
  }

  private obtenerNombreCampoPaso1(campo: string): string {
    const nombres: { [key: string]: string } = {
      nombre: 'Nombre',
      apellidoPaterno: 'Apellido Paterno',
      apellidoMaterno: 'Apellido Materno',
      fechaNacimiento: 'Fecha de Nacimiento',
      edad: 'Edad',
      sexo: 'Género',
      correo: 'Correo',
      telefono: 'Teléfono',
      celular: 'Celular',
      idEstado: 'Estado',
      idMunicipio: 'Municipio',
      iniciales: 'Iniciales',
      nombreResponsable: 'Nombre del responsable',
      telefonoResponsable: 'Teléfono del responsable',
      correoResponsable: 'Correo del responsable'
    };
    return nombres[campo] || campo;
  }

  private obtenerErroresDelFormulario(): string[] {
    const controles = Object.keys(this.formPaso1.controls);
    const errores: string[] = [];
    for (const c of controles) {
      if (this.mostrarErrorPaso1(c)) {
        const msg = this.obtenerMensajeErrorPaso1(c);
        if (msg) errores.push(`• ${msg}`);
      }
    }
    return errores.length > 0 ? errores : ['Revise los campos marcados en rojo'];
  }

  private async actualizarMoleculasPorPatologiaPaso2(patId: string): Promise<void> {
    this.opcionesMolecula = [{ valor: '0', label: '-- seleccione --' }];
    this.sugerenciasMolecula = [];
    const records = await this.combos.cargarCatalogoMoleculas().catch(() => []);
    const pick = (idx: number) =>
      records[idx] ? { valor: String(records[idx].p1), label: String(records[idx].p2) } : null;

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
  }

  // Métodos de autocomplete
  filtrarMedicos(event: any) {
    const query = String(event?.query || '').toLowerCase();
    this.sugerenciasMedicos = this.medicosDatalist.filter(m => m.toLowerCase().includes(query)).slice(0, 20);
  }
  onMedicoSelect(event: any) {
    const val: string = String(event || '');
    const id = (val || '').split(' - ').pop() || '';
    this.formPaso2.get('medicoId')?.setValue(id, { emitEvent: false });
  }
  filtrarPatologia(event: any) {
    const q = String(event?.query || '').toLowerCase();
    this.sugerenciasPatologia = this.opcionesPatologia
      .filter(o => o.label.toLowerCase().includes(q))
      .map(o => o.label)
      .slice(0, 20);
  }
  onPatologiaSelect(event: any) {
    const selLabel = String(event?.value || '');
    const match = this.opcionesPatologia.find(o => o.label === selLabel);
    const id = match?.valor || '0';
    this.formPaso2.patchValue({ idPatologia: id }, { emitEvent: true });
  }
  filtrarMolecula(event: any) {
    const q = String(event?.query || '').toLowerCase();
    this.sugerenciasMolecula = this.opcionesMolecula
      .filter(o => o.label.toLowerCase().includes(q))
      .map(o => o.label)
      .slice(0, 20);
  }
  onMoleculaSelect(event: any) {
    const selLabel = String(event?.value || '');
    const match = this.opcionesMolecula.find(o => o.label === selLabel);
    const id = match?.valor || '0';
    this.formPaso2.patchValue({ idMolecula: id }, { emitEvent: true });
  }
  filtrarTipoPersona(event: any) {
    const q = String(event?.query || '').toLowerCase();
    this.sugerenciasTipoPersona = this.opcionesTipoPersona
      .filter(o => o.label.toLowerCase().includes(q))
      .map(o => o.label)
      .slice(0, 20);
  }
  onTipoPersonaSelect(event: any) {
    const selLabel = String(event?.value || '');
    const match = this.opcionesTipoPersona.find(o => o.label === selLabel);
    const id = match?.valor || '0';
    this.formPaso2.patchValue({ idTipoPersona: id }, { emitEvent: true });
  }
  filtrarPerfil(event: any) {
    const q = String(event?.query || '').toLowerCase();
    this.sugerenciasPerfil = this.opcionesPerfil
      .filter(o => o.label.toLowerCase().includes(q))
      .map(o => o.label)
      .slice(0, 20);
  }
  onPerfilSelect(event: any) {
    const selLabel = String(event?.value || '');
    const match = this.opcionesPerfil.find(o => o.label === selLabel);
    const id = match?.valor || '0';
    this.formPaso2.patchValue({ idPerfil: id }, { emitEvent: true });
  }

  mostrarErrorPaso2(controlName: string): boolean {
    const control = this.formPaso2.get(controlName);
    return !!control && control.invalid && (control.dirty || control.touched);
  }

  obtenerMensajeErrorPaso2(controlName: string): string {
    const control = this.formPaso2.get(controlName);
    if (!control || !control.errors) return '';
    if (control.errors['required']) return `${this.obtenerNombreCampoPaso2(controlName)} es requerido`;
    if (control.errors['email']) return 'Formato de correo electrónico inválido';
    if (control.errors['pattern']) return `${this.obtenerNombreCampoPaso2(controlName)} debe tener 10 dígitos`;
    if (control.errors['defaultValue']) return 'Seleccione una opción válida';
    return 'Valor inválido';
  }

  private obtenerNombreCampoPaso2(campo: string): string {
    const nombres: { [key: string]: string } = {
      idInstitucion: 'Institución',
      idSede: 'Sede',
      idHospital: 'Hospital',
      medicoNombre: 'Nombre Médico',
      correoMedico: 'Correo',
      telefonoMedico: 'Teléfono',
      idPatologia: 'Patología',
      idMolecula: 'Molécula',
      idTipoPersona: 'Tipo Persona',
      idPerfil: 'Perfil'
    };
    return nombres[campo] || campo;
  }

  private obtenerErroresDelFormularioPaso2(): string[] {
    const controles = Object.keys(this.formPaso2.controls);
    const errores: string[] = [];
    for (const c of controles) {
      if (this.mostrarErrorPaso2(c)) {
        const msg = this.obtenerMensajeErrorPaso2(c);
        if (msg) errores.push(`• ${msg}`);
      }
    }
    return errores.length > 0 ? errores : ['Revise los campos marcados en rojo'];
  }
}
