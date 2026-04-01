import { Injectable } from '@angular/core';
import { httpPost, HttpResponse } from '../utils/http-utils';
import { UsuarioBackendDTO, UsuarioBusquedaRequest } from '../interfaces/usuario.model';

@Injectable({
  providedIn: 'root'
})
export class UsuariosApiService {
  private readonly endpoint = '/PIMS/Usuario';

  async buscar(filtros: UsuarioBusquedaRequest): Promise<HttpResponse<any>> {
    const body = {
      ...filtros,
      bnd: 15
    };
    return httpPost<any>(this.endpoint, body, undefined, true);
  }

  async crear(dto: UsuarioBackendDTO): Promise<HttpResponse<any>> {
    const body = {
      ...dto,
      bnd: 14
    };
    return httpPost<any>(this.endpoint, body, undefined, true);
  }

  async actualizar(dto: UsuarioBackendDTO): Promise<HttpResponse<any>> {
    const body = {
      ...dto,
      bnd: 17
    };
    return httpPost<any>(this.endpoint, body, undefined, true);
  }

  async obtenerPorId(id: number): Promise<HttpResponse<any>> {
    const body = {
      id,
      bnd: 16
    };
    return httpPost<any>(this.endpoint, body, undefined, true);
  }

  async obtenerPuestos(): Promise<HttpResponse<any>> {
    const body = {
      bnd: 13
    };
    return httpPost<any>(this.endpoint, body, undefined, true);
  }

  async obtenerRutas(): Promise<HttpResponse<any>> {
    const body = {
      bnd: 18
    };
    return httpPost<any>(this.endpoint, body, undefined, true);
  }
}

