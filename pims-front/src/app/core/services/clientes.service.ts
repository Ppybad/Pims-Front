import { Injectable } from '@angular/core';
import { BuscadorBaseService, ConfiguracionBuscador, EstadoBuscador } from './buscador-base.service';
import { ClientesApiService } from './clientes-api.service';
import { OpcionCombo, CombosService } from './combos.service';
import { NotificationService } from './notification.service';
import { ClienteBackendDTO, ClienteBusquedaRequest, ClienteForm, ClienteListadoItem } from '../interfaces/cliente.model';
import { mapClienteBackendToForm, mapClienteFormToBackend, mapRespuestaClientesToListado } from '../utils/clientes-mapper.util';
import { environment } from '../../../environments/environment';

export interface Cliente {
  idPaciente: string;
  nombreCompleto: string;
  genero: string;
  fecha_reg: string;
  clnEstado: string;
  idCDiagnostico: string;
  Estatus: string;
  TipoPX: string;
  cAvisoPrivacidad: string;
  IdPerfil: string;
  perfilDes: string;
  nombre?: string;
  apellidoPaterno?: string;
  apellidoMaterno?: string;
  fechaNacimiento?: string;
  edad?: string;
  sexo?: string;
  correo?: string;
  telefono?: string;
  celular?: string;
  idEstado?: string;
  idMunicipio?: string;
  iniciales?: string;
  idInstitucion?: string;
  idSede?: string;
  idHospital?: string;
  clues?: string;
  ciudadInst?: string;
  estadoInstitucion?: string;
  direccion?: string;
  codigoAutorizacion?: string;
  nombreMedico?: string;
  idMedico?: string;
  especialidadMedico?: string;
  correoMedico?: string;
  telefonoMedico?: string;
  patologia?: string;
  molecula?: string;
  idPatologia?: string;
  idMolecula?: string;
  tipoPersona?: string;
  idTipoPersona?: string;
  perfil?: string;
  nombrePerfil?: string;
  idPerfil?: string;
  clasificacionRadios?: string;
  fechaFolioAprobacion?: string;
  fechaInicioTratamiento?: string;
  vigenciaFolio?: string;
  fechaDiagnostico?: string;
  fechaVigencia?: string;
  torreControl?: string;
  folioCupon?: string;
  fechaFolioReceta?: string;
  fechaSometimiento?: string;
  folioPepmae?: string;
  primeraVezInmunoDerma?: string;
  medicamentoPrevio?: string;
  frecuenciaAplicacion?: string;
  idPresentacionMedicamento?: string;
  numeroFrascos?: string;
  jeringas?: string;
  otraVigencia?: string;
  dosificacion?: string;
  otraDosificacion?: string;
  esPediatrico?: string;
  diagnosticoGil?: string;
  idDiagnosticoGil?: string;
  primeraVezEm?: string;
  diagnosticoOncologia?: string;
  idDiagnosticoOncologia?: string;
  resultadoQ?: string;
  resultadoGm?: string;
  resultadoBm?: string;
  resultadoTc?: string;
  tratamientoOncologia?: string;
  idTratamientoOncologia?: string;
  dosisOncologia?: string;
  tabletasPorDia?: string;
  bndResometimiento?: boolean;
  clasificaciones?: string;
  fechaClasificacion?: string;
  clasificacionClinica?: string;
  esContactable?: string;
  nombreResponsable?: string;
  telefonoResponsable?: string;
  correoResponsable?: string;
  confirmacionAvisoPrivacidad?: string;
  avisoPrivacidad?: string;
  [key: string]: any;
}

@Injectable({
  providedIn: 'root'
})
export class ClientesService {
  private readonly endpointBuscador = `${environment.baseUrl.replace(/\/$/, '')}/RegistroProspecto`;
  private readonly banderaBuscador = 3;

  constructor(
    private api: ClientesApiService,
    private buscadorBase: BuscadorBaseService,
    private combosService: CombosService
  ) {}

  obtenerConfiguracionBuscador(): ConfiguracionBuscador {
    const config: ConfiguracionBuscador = {
      endpoint: this.endpointBuscador,
      limit: 10,
      useFormData: true,
      procesarRespuesta: (data: any): ClienteListadoItem[] => mapRespuestaClientesToListado(data),
      obtenerTotal: (data: any) => {
        const total = data.total || data.totalRegistros || 0;
        return typeof total === 'string' ? parseInt(total, 10) : total;
      }
    };
    return config;
  }

  async buscarClientes(estado: EstadoBuscador, filtros: ClienteBusquedaRequest): Promise<{ success: boolean; error?: string }> {
    const config = this.obtenerConfiguracionBuscador();
    const parametros = { ...filtros, bnd: this.banderaBuscador };
    const resultado = await this.buscadorBase.ejecutarBusqueda(config, estado, parametros);
    if (!resultado.success && resultado.error) {
      NotificationService.toastError(resultado.error, 'Error al buscar clientes');
    }
    return resultado;
  }

  async cambiarPagina(estado: EstadoBuscador, delta: number): Promise<{ success: boolean; error?: string }> {
    const config = this.obtenerConfiguracionBuscador();
    const resultado = await this.buscadorBase.cambiarPagina(config, estado, delta);
    if (!resultado.success && resultado.error) {
      NotificationService.toastError(resultado.error, 'Error al cambiar página de clientes');
    }
    return resultado;
  }

  async obtenerClienteFormPorId(idPaciente: string): Promise<ClienteForm | null> {
    try {
      const response = await this.api.obtenerPorId(idPaciente);
      if (response.success && response.data && response.data.data && Array.isArray(response.data.data) && response.data.data.length > 0) {
        const dto: ClienteBackendDTO = response.data.data[0];
        return mapClienteBackendToForm(dto);
      }
      NotificationService.toastError('No se encontraron datos del cliente', 'Clientes');
      return null;
    } catch (error) {
      NotificationService.toastError(String(error), 'Error al cargar cliente');
      return null;
    }
  }

  async guardarCliente(formOrPayload: ClienteForm | any, idPaciente?: string, visibilidad?: Record<string, boolean>): Promise<any> {
    if (this.esClienteForm(formOrPayload)) {
      try {
        const dto = mapClienteFormToBackend(formOrPayload, idPaciente, visibilidad);
        const tieneId = !!idPaciente;
        const response = tieneId ? await this.api.actualizar(dto) : await this.api.crear(dto);
        if (response.success) {
          NotificationService.toastSuccess(tieneId ? 'Cliente actualizado correctamente' : 'Cliente creado correctamente', 'Clientes');
          return response;
        }
        NotificationService.toastError(response.error || response.message || 'Error al guardar cliente', 'Clientes');
        return response;
      } catch (error) {
        NotificationService.toastError(String(error), 'Error al guardar cliente');
        return { success: false, error: String(error) };
      }
    }
    try {
      const response = await this.api.crear(formOrPayload as ClienteBackendDTO);
      if (!response.success) {
        NotificationService.toastError(response.error || response.message || 'Error al guardar cliente', 'Clientes');
      }
      return response;
    } catch (error) {
      NotificationService.toastError(String(error), 'Error al guardar cliente');
      return { success: false, error: String(error) };
    }
  }

  async eliminarCliente(idPaciente: string): Promise<any> {
    try {
      const response = await this.api.eliminar(idPaciente);
      if (response.success) {
        NotificationService.toastSuccess('Cliente eliminado correctamente', 'Clientes');
      } else {
        NotificationService.toastError(response.error || response.message || 'Error al eliminar cliente', 'Clientes');
      }
      return response;
    } catch (error) {
      NotificationService.toastError(String(error), 'Error al eliminar cliente');
      return { success: false, error: String(error) };
    }
  }

  async cargarHospitales(): Promise<OpcionCombo[]> {
    return this.combosService.cargarHospitales();
  }

  async cargarMoleculas(): Promise<OpcionCombo[]> {
    return this.combosService.cargarMoleculas();
  }

  async cargarVigenciaFolio(): Promise<OpcionCombo[]> {
    return this.combosService.cargarVigenciaFolio();
  }

  async cargarFrecuenciaAplicacion(): Promise<OpcionCombo[]> {
    return this.combosService.cargarFrecuenciaAplicacion();
  }

  async cargarPresentacionMedicamento(): Promise<OpcionCombo[]> {
    return this.combosService.cargarPresentacionMedicamento();
  }

  async cargarFrascosMedicamentos(): Promise<OpcionCombo[]> {
    return this.combosService.cargarFrascosMedicamentos();
  }

  async cargarJeringaPrellenada(): Promise<OpcionCombo[]> {
    return this.combosService.cargarJeringaPrellenada();
  }

  async cargarDiagnostico(patologiaId?: string): Promise<OpcionCombo[]> {
    return this.combosService.cargarDiagnostico(patologiaId);
  }

  async cargarClasificacionClinica(): Promise<OpcionCombo[]> {
    return this.combosService.cargarClasificacionClinica();
  }

  async cargarTratamientos(): Promise<OpcionCombo[]> {
    return this.combosService.cargarTratamientos();
  }

  async cargarTipoPersonaPorPatologiaYMolecula(patologia: string, molecula: string, tipoPer: string = '0'): Promise<OpcionCombo[]> {
    return this.combosService.cargarTipoPersonaPorPatologiaYMolecula(patologia, molecula, tipoPer);
  }

  async cargarPerfilesPorPatologiaMoleculaTipo(patologia: string, molecula: string, tipoPer: string): Promise<OpcionCombo[]> {
    return this.combosService.cargarPerfilesPorPatologiaMoleculaTipo(patologia, molecula, tipoPer);
  }

  private esClienteForm(value: any): value is ClienteForm {
    return value && typeof value === 'object' && 'nombre' in value && 'apellidoPaterno' in value && 'apellidoMaterno' in value;
  }
}
