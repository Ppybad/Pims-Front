import { Injectable } from '@angular/core';
import { BuscadorBaseService, ConfiguracionBuscador, EstadoBuscador } from './buscador-base.service';
import { UsuariosApiService } from './usuarios-api.service';
import { OpcionCombo } from './combos.service';
import { NotificationService } from './notification.service';
import { UsuarioForm, UsuarioListadoItem, UsuarioBusquedaRequest, UsuarioBackendDTO } from '../interfaces/usuario.model';
import { mapRespuestaUsuariosToListado, mapUsuarioBackendToForm, mapUsuarioFormToBackend } from '../utils/usuarios-mapper.util';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class UsuariosService {
  private readonly endpointBuscador = `${environment.baseUrl.replace(/\/$/, '')}/Usuario`;
  private readonly banderaBuscador = 15;

  constructor(
    private api: UsuariosApiService,
    private buscadorBase: BuscadorBaseService
  ) {}

  obtenerConfiguracionBuscador(): ConfiguracionBuscador {
    const config: ConfiguracionBuscador = {
      endpoint: this.endpointBuscador,
      limit: 10,
      useFormData: true,
      procesarRespuesta: (data: any): UsuarioListadoItem[] => mapRespuestaUsuariosToListado(data),
      obtenerTotal: (data: any) => {
        const total = data.total || data.totalRegistros || 0;
        return typeof total === 'string' ? parseInt(total, 10) : total;
      }
    };
    return config;
  }

  async buscarUsuarios(estado: EstadoBuscador, filtros: UsuarioBusquedaRequest): Promise<{ success: boolean; error?: string }> {
    const config = this.obtenerConfiguracionBuscador();
    const parametros = { ...filtros, bnd: this.banderaBuscador };
    const resultado = await this.buscadorBase.ejecutarBusqueda(config, estado, parametros);
    if (!resultado.success && resultado.error) {
      NotificationService.toastError(resultado.error, 'Error al buscar usuarios');
    }
    return resultado;
  }

  async cargarPuestos(): Promise<OpcionCombo[]> {
    try {
      const response = await this.api.obtenerPuestos();
      if (response.success && response.data) {
        const data = response.data.data || response.data.records || response.data || [];
        const arr = Array.isArray(data) ? data : [];
        const opciones: OpcionCombo[] = [
          { valor: '0', label: '-- seleccione --' },
          ...arr.map((item: any) => ({
            valor: String(item.idPuesto || item.id || item.valor),
            label: String(item.puesto || item.nombre || item.descripcion || item.label)
          }))
        ];
        return opciones;
      }
      return [{ valor: '0', label: '-- seleccione --' }];
    } catch (error) {
      NotificationService.toastError(String(error), 'Error al cargar puestos');
      return [{ valor: '0', label: '-- seleccione --' }];
    }
  }

  async cargarRutas(): Promise<OpcionCombo[]> {
    try {
      const response = await this.api.obtenerRutas();
      if (response.success && response.data) {
        const data = response.data.data || response.data.records || response.data || [];
        const arr = Array.isArray(data) ? data : [];
        const opciones: OpcionCombo[] = [
          { valor: '0', label: '-- seleccione --' },
          ...arr.map((item: any) => ({
            valor: String(item.idRuta || item.id || item.valor),
            label: String(item.ruta || item.nombre || item.descripcion || item.label)
          }))
        ];
        return opciones;
      }
      return [{ valor: '0', label: '-- seleccione --' }];
    } catch (error) {
      NotificationService.toastError(String(error), 'Error al cargar rutas');
      return [{ valor: '0', label: '-- seleccione --' }];
    }
  }

  async obtenerUsuarioFormPorId(id: number): Promise<UsuarioForm | null> {
    try {
      const response = await this.api.obtenerPorId(id);
      if (response.success && response.data && response.data.data && Array.isArray(response.data.data) && response.data.data.length > 0) {
        const dto: UsuarioBackendDTO = response.data.data[0];
        return mapUsuarioBackendToForm(dto);
      }
      NotificationService.toastError('No se encontraron datos del usuario', 'Error');
      return null;
    } catch (error) {
      NotificationService.toastError(String(error), 'Error al cargar usuario');
      return null;
    }
  }

  async guardarUsuario(form: UsuarioForm): Promise<boolean> {
    try {
      const dto = mapUsuarioFormToBackend(form, form.id);
      const tieneId = !!form.id;
      const response = tieneId ? await this.api.actualizar(dto) : await this.api.crear(dto);
      if (response.success) {
        NotificationService.toastSuccess(tieneId ? 'Usuario actualizado correctamente' : 'Usuario creado correctamente', 'Usuarios');
        return true;
      }
      NotificationService.toastError(response.error || response.message || 'Error al guardar usuario', 'Usuarios');
      return false;
    } catch (error) {
      NotificationService.toastError(String(error), 'Error al guardar usuario');
      return false;
    }
  }

  async cambiarPagina(estado: EstadoBuscador, delta: number): Promise<{ success: boolean; error?: string }> {
    const config = this.obtenerConfiguracionBuscador();
    const resultado = await this.buscadorBase.cambiarPagina(config, estado, delta);
    if (!resultado.success && resultado.error) {
      NotificationService.toastError(resultado.error, 'Error al cambiar página');
    }
    return resultado;
  }
}
