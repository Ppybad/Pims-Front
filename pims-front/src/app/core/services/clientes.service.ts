import { Injectable } from '@angular/core';
import { httpRequest, HttpResponse } from '../utils/http-utils';

export interface Cliente {
  idPaciente: string;
  nombreCompleto: string;
  genero: string;
  correo: string;
  telefono: string;
  fecha_reg: string;
  clnEstado: string;
  idCDiagnostico: string;
  idPatologia: string;
  idMolecula: string;
  Estatus: string;
  TipoPX: string;
  cAvisoPrivacidad: string;
  IdPerfil: string;
  perfilDes: string;
}

@Injectable({
  providedIn: 'root'
})
export class ClientesService {

  private readonly endpoint = '/api/clientes';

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