import { Injectable } from '@angular/core';
import { httpRequest, httpPost, HttpResponse } from '../utils/http-utils';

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
  
  // Propiedades Estandarizadas (CamelCase)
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
  
  // Institución
  idInstitucion?: string;
  idSede?: string;
  idHospital?: string;
  clues?: string;
  ciudadInst?: string;
  estadoInstitucion?: string;
  direccion?: string;
  codigoAutorizacion?: string;
  
  // Médico
  nombreMedico?: string;
  idMedico?: string;
  especialidadMedico?: string;
  correoMedico?: string;
  telefonoMedico?: string;
  
  // Tratamiento
  patologia?: string;
  molecula?: string;
  idPatologia?: string;
  idMolecula?: string;
  tipoPersona?: string;
  idTipoPersona?: string;
  perfil?: string;
  nombrePerfil?: string;
  idPerfil?: string;
  
  // Campos Dinámicos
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
  
  // Diagnósticos GIL
  diagnosticoGil?: string;
  idDiagnosticoGil?: string;
  primeraVezEm?: string;
  
  // Oncología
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
  
  // Clasificaciones
  bndResometimiento?: boolean;
  clasificaciones?: string;
  fechaClasificacion?: string;
  clasificacionClinica?: string;
  
  // Contacto
  esContactable?: string;
  nombreResponsable?: string;
  telefonoResponsable?: string;
  correoResponsable?: string;
  
  // Extras
  confirmacionAvisoPrivacidad?: string;
  avisoPrivacidad?: string;

  [key: string]: any;
}

@Injectable({
  providedIn: 'root'
})
export class ClientesService {

  private readonly endpoint = '/api/clientes';

  /**
   * Guardar Cliente (POST /Cliente)
   * Replica el comportamiento legacy de enviar formData como x-www-form-urlencoded
   */
  async guardarCliente(payload: any): Promise<any> {
    try {
      console.log('💾 Guardando cliente en /PIMS/Cliente...', payload);
      // useFormData = true para enviar como application/x-www-form-urlencoded
      const response = await httpPost<any>('/PIMS/Cliente', payload, undefined, true);
      return response;
    } catch (error) {
      console.error('❌ Error al guardar cliente:', error);
      return { success: false, msg: 'Error de conexión con el servidor' };
    }
  }

  /**
   * Obtener cliente por ID
   */
  async obtenerCliente(idCliente: string): Promise<HttpResponse<Cliente>> {
    try {
      const response = await httpRequest<Cliente>({
        endpoint: `${this.endpoint}/${idCliente}`,
        method: 'GET'
      });

      return response;

    } catch (error) {
      console.error('Error en obtenerCliente:', error);
      return {
        success: false,
        error: String(error)
      };
    }
  }

  /**
   * Crear nuevo cliente
   */
  async crearCliente(cliente: Omit<Cliente, 'idCliente'>): Promise<HttpResponse<Cliente>> {
    try {
      const response = await httpRequest<Cliente>({
        endpoint: this.endpoint,
        method: 'POST',
        body: cliente
      });

      return response;

    } catch (error) {
      console.error('Error en crearCliente:', error);
      return {
        success: false,
        error: String(error)
      };
    }
  }

  /**
   * Actualizar cliente existente
   */
  async actualizarCliente(idCliente: string, cliente: Partial<Cliente>): Promise<HttpResponse<Cliente>> {
    try {
      const response = await httpRequest<Cliente>({
        endpoint: `${this.endpoint}/${idCliente}`,
        method: 'PUT',
        body: cliente
      });

      return response;

    } catch (error) {
      console.error('Error en actualizarCliente:', error);
      return {
        success: false,
        error: String(error)
      };
    }
  }

  /**
   * Eliminar cliente
   */
  async eliminarCliente(idCliente: string): Promise<HttpResponse<any>> {
    try {
      const response = await httpRequest<any>({
        endpoint: `${this.endpoint}/${idCliente}`,
        method: 'DELETE'
      });

      return response;

    } catch (error) {
      console.error('Error en eliminarCliente:', error);
      return {
        success: false,
        error: String(error)
      };
    }
  }
}