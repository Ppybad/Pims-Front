import { Injectable } from '@angular/core';
import { httpPost, HttpResponse } from '../utils/http-utils';
import { ClienteBackendDTO, ClienteBusquedaRequest } from '../interfaces/cliente.model';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ClientesApiService {
  private readonly baseUrl = environment.baseUrl.replace(/\/$/, '');
  private readonly endpoint = '/Cliente';

  async buscar(filtros: ClienteBusquedaRequest): Promise<HttpResponse<any>> {
    const body = {
      ...filtros,
      bnd: 3
    };
    return httpPost<any>(this.baseUrl + this.endpoint, body, undefined, true);
  }

  async obtenerPorId(idPaciente: string): Promise<HttpResponse<any>> {
    const body = {
      idPaciente,
      bnd: 4
    };
    return httpPost<any>(this.baseUrl + this.endpoint, body, undefined, true);
  }

  async crear(dto: ClienteBackendDTO): Promise<HttpResponse<any>> {
    const body = {
      ...dto,
      bnd: 1  
    };
    return httpPost<any>(this.baseUrl + this.endpoint, body, undefined, true);
  }

  async actualizar(dto: ClienteBackendDTO): Promise<HttpResponse<any>> {
    const body = {
      ...dto,
      bnd: 2
    };
    return httpPost<any>(this.baseUrl + this.endpoint, body, undefined, true);
  }

  async eliminar(idPaciente: string): Promise<HttpResponse<any>> {
    const body = {
      idPaciente,
      bnd: 5
    };
    return httpPost<any>(this.baseUrl + this.endpoint, body, undefined, true);
  }
}
