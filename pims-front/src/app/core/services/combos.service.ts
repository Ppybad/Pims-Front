import { Injectable } from '@angular/core';
import { httpGet, HttpResponse } from '../utils/http-utils';

export interface OpcionCombo {
  valor: string;
  label: string;
}

@Injectable({
  providedIn: 'root'
})
export class CombosService {

  /**
   * Cargar opciones de hospital desde el endpoint
   */
  async cargarHospitales(): Promise<OpcionCombo[]> {
    try {
      console.log('🏥 Cargando hospitales desde /PIMS/ComboLoader?bnd=109...');
      
      const response = await httpGet<any>('/PIMS/ComboLoader?bnd=109');
      
      if (response.success && response.data) {
        console.log('📦 Respuesta del servidor para hospitales:', response.data);
        
        // Extraer los datos del response
        const hospitalesData = response.data.data || response.data.records || response.data || [];
        const hospitalesArray = Array.isArray(hospitalesData) ? hospitalesData : [];
        
        // Mapear a formato OpcionCombo
        const opciones: OpcionCombo[] = [
          { valor: '0', label: '-- seleccione --' },
          ...hospitalesArray.map((hospital: any) => ({
            valor: hospital.id || hospital.idHospital || hospital.codigo || hospital.valor,
            label: hospital.nombre || hospital.descripcion || hospital.label || hospital.hospital
          }))
        ];
        
        console.log('✅ Hospitales cargados exitosamente:', opciones);
        return opciones;
        
      } else {
        console.warn('⚠️ Respuesta sin datos válidos para hospitales:', response);
        throw new Error(response.message || 'No se pudieron cargar los hospitales');
      }
      
    } catch (error) {
      console.error('❌ Error al cargar hospitales:', error);
      // En caso de error, devolver solo la opción por defecto
      return [{ valor: '0', label: '-- seleccione --' }];
    }
  }

  /**
   * Cargar opciones de molécula desde el endpoint
   */
  async cargarMoleculas(): Promise<OpcionCombo[]> {
    try {
      console.log('Cargando moléculas desde /PIMS/ComboLoader?bnd=110...');
      
      const response = await httpGet<any>('/PIMS/ComboLoader?bnd=110');
      
      if (response.success && response.data) {
        console.log('Respuesta del servidor para moléculas:', response.data);
        
        // Extraer los datos del response
        const moleculasData = response.data.data || response.data.records || response.data || [];
        const moleculasArray = Array.isArray(moleculasData) ? moleculasData : [];
        
        // Mapear a formato OpcionCombo
        const opciones: OpcionCombo[] = [
          { valor: '0', label: '-- seleccione --' },
          ...moleculasArray.map((m: any) => ({
            valor: m.id,
            label: m.patologia + ' - ' + m.molecula + ' - ' + m.perfil
          }))
        ];
        
        console.log('Moléculas cargadas exitosamente:', opciones);
        return opciones;
        
      } else {
        console.warn('Respuesta sin datos válidos para moléculas:', response);
        throw new Error(response.message || 'No se pudieron cargar las moléculas');
      }
      
    } catch (error) {
      console.error('Error al cargar moléculas:', error);
      // En caso de error, devolver solo la opción por defecto
      return [{ valor: '0', label: '-- seleccione --' }];
    }
  }

  /**
   * Cargar opciones genéricas desde ComboLoader con bnd específico
   */
  async cargarComboGenerico(bnd: string): Promise<OpcionCombo[]> {
    try {
      console.log(`Cargando combo genérico desde /PIMS/ComboLoader?bnd=${bnd}...`);
      
      const response = await httpGet<any>(`/PIMS/ComboLoader?bnd=${bnd}`);
      
      if (response.success && response.data) {
        console.log(`Respuesta del servidor para combo bnd=${bnd}:`, response.data);
        
        // Extraer los datos del response
        const comboData = response.data.data || response.data.records || response.data || [];
        const comboArray = Array.isArray(comboData) ? comboData : [];
        
        // Mapear a formato OpcionCombo
        const opciones: OpcionCombo[] = [
          { valor: '0', label: '-- seleccione --' },
          ...comboArray.map((item: any) => ({
            valor: item.id || item.codigo || item.valor || item.value,
            label: item.nombre || item.descripcion || item.label || item.text || item.display
          }))
        ];
        
        console.log(`Combo bnd=${bnd} cargado exitosamente:`, opciones);
        return opciones;
        
      } else {
        console.warn(`Respuesta sin datos válidos para combo bnd=${bnd}:`, response);
        throw new Error(response.message || `No se pudieron cargar los datos del combo bnd=${bnd}`);
      }
      
    } catch (error) {
      console.error(`Error al cargar combo bnd=${bnd}:`, error);
      // En caso de error, devolver solo la opción por defecto
      return [{ valor: '0', label: '-- seleccione --' }];
    }
  }
}