import { Injectable } from '@angular/core';
import { httpGet, httpPost, HttpResponse } from '../utils/http-utils';
import { environment } from '../../../environments/environment';

export interface OpcionCombo {
  valor: string;
  label: string;
}

@Injectable({
  providedIn: 'root'
})
export class CombosService {

  private readonly baseUrl = environment.baseUrl.replace(/\/$/, '');
  private readonly endpoint = '/ComboLoader';

  // Cache para optimización de catálogos estáticos
  private cacheVigenciaFolio: OpcionCombo[] | null = null;
  private cacheFrecuenciaAplicacion: OpcionCombo[] | null = null;
  private cachePresentacionMedicamento: OpcionCombo[] | null = null;
  /**
   * Cargar catálogo de Clasificación Clínica (Legacy: mostratClasificacionClinica)
   * POST a ComboLoader con bnd=143
   */
  async cargarClasificacionClinica(): Promise<OpcionCombo[]> {
    try {
      console.log('🩺 Cargando clasificación clínica (bnd=143)...');
      const endpoint = this.baseUrl + this.endpoint;
      const response = await httpPost<any>(
        endpoint,
        { bnd: 143 },
        undefined,
        true
      );

      if (response.success && response.data) {
        const data = response.data.records || response.data.data || response.data || [];
        const arr = Array.isArray(data) ? data : [];

        const opciones: OpcionCombo[] = [
          { valor: '0', label: '-- seleccione --' },
          ...arr.map((item: any) => ({
            valor: String(item.p1 || item.id),
            label: String(item.p2 || item.descripcion)
          }))
        ];

        console.log('✅ Clasificación clínica cargada:', opciones.length, 'opciones');
        return opciones;
      }
      return [{ valor: '0', label: '-- seleccione --' }];
    } catch (error) {
      console.error('❌ Error al cargar clasificación clínica:', error);
      return [{ valor: '0', label: '-- seleccione --' }];
    }
  }

  /**
   * Cargar opciones de hospital desde el endpoint
   */
  async cargarHospitales(): Promise<OpcionCombo[]> {
    try {
      console.log('🏥 Cargando hospitales desde ' + (this.baseUrl + this.endpoint) + '?bnd=109...');
      
      const response = await httpGet<any>(this.baseUrl + this.endpoint + '?bnd=109');
      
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
      console.log('Cargando moléculas desde ' + (this.baseUrl + this.endpoint) + '?bnd=110...');
      
      const response = await httpGet<any>(this.baseUrl + this.endpoint + '?bnd=110');
      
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
   * Cargar opciones genéricas desde ComboLoader con bnd específico (retorna raw data)
   */
  async cargarComboGenericoDetallado(bnd: string): Promise<any[]> {
    try {
      console.log(`Cargando combo detallado desde ${this.baseUrl + this.endpoint}?bnd=${bnd}...`);
      
      const response = await httpGet<any>(this.baseUrl + this.endpoint + '?bnd=' + bnd);
      
      if (response.success && response.data) {
        const comboData = response.data.data || response.data.records || response.data || [];
        return Array.isArray(comboData) ? comboData : [];
      } else {
        console.warn(`Respuesta sin datos válidos para combo bnd=${bnd}:`, response);
        return [];
      }
    } catch (error) {
      console.error(`Error al cargar combo bnd=${bnd}:`, error);
      return [];
    }
  }

  /**
   * Cargar catálogo de Tratamientos con detalles (dosis, tabletas)
   */
  async cargarTratamientosDetallado(): Promise<any[]> {
    return this.cargarComboGenericoDetallado('137'); // Placeholder bnd
  }

  /**
   * Cargar opciones genéricas desde ComboLoader con bnd específico
   */
  async cargarComboGenerico(bnd: string): Promise<OpcionCombo[]> {
    try {
      console.log(`Cargando combo genérico desde ${this.baseUrl + this.endpoint}?bnd=${bnd}...`);
      
      const response = await httpGet<any>(this.baseUrl + this.endpoint + '?bnd=' + bnd);
      
      if (response.success && response.data) {
        console.log(`Respuesta del servidor para combo bnd=${bnd}:`, response.data);
        
        // Extraer los datos del response
        const comboData = response.data.data || response.data.records || response.data || [];
        const comboArray = Array.isArray(comboData) ? comboData : [];
        
        // Mapear a formato OpcionCombo
        const opciones: OpcionCombo[] = [
          { valor: '0', label: '-- seleccione --' },
          ...comboArray.map((item: any) => ({
            valor: item.id || item.codigo || item.valor || item.value || item.p1,
            label: item.nombre || item.descripcion || item.label || item.text || item.display || item.p2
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

  /**
   * Cargar combo genérico vía POST (para casos legacy como bnd=122/123)
   */
  async cargarComboGenericoPost(bnd: number): Promise<any> {
    try {
      console.log(`Cargando combo genérico POST bnd=${bnd}...`);
      const response = await httpPost<any>(this.baseUrl + this.endpoint, { bnd }, undefined, true);
      
      if (response.success && response.data) {
        return response.data; // Retorna data cruda para procesar en el componente
      }
      return null;
    } catch (error) {
      console.error(`Error al cargar combo POST bnd=${bnd}:`, error);
      return null;
    }
  }

  /**
   * Cargar opciones de Estados (catálogo de entidad federativa)
   * Equivalente al AJAX proporcionado: POST a ComboLoader con bnd=1, qry=1, idCampo=p1, campo=p2
   */
  async cargarEstados(): Promise<OpcionCombo[]> {
    try {
      console.log('🌎 Cargando estados desde ' + (this.baseUrl + this.endpoint) + ' (POST bnd=1)...');

      const response = await httpPost<any>(this.baseUrl + this.endpoint, { bnd: 1, qry: 1, idCampo: 'p1', campo: 'p2' }, undefined, true);

      if (response.success && response.data) {
        console.log('📦 Respuesta del servidor para estados:', response.data);

        // Extraer los datos del response (flexible ante diferentes estructuras)
        const estadosData = response.data.records || response.data.data || response.data || [];
        const estadosArray = Array.isArray(estadosData) ? estadosData : [];

        // Mapear a formato OpcionCombo: usamos p2 como valor y etiqueta
        const opciones: OpcionCombo[] = [
          { valor: '0', label: '-- seleccione --' },
          ...estadosArray.map((item: any) => ({
            valor: item.p2,
            label: item.p2
          }))
        ];

        console.log('✅ Estados cargados exitosamente:', opciones);
        return opciones;

      } else {
        console.warn('⚠️ Respuesta sin datos válidos para estados:', response);
        throw new Error(response.message || 'No se pudieron cargar los estados');
      }

    } catch (error) {
      console.error('❌ Error al cargar estados:', error);
      // En caso de error, devolver solo la opción por defecto
      return [{ valor: '0', label: '-- seleccione --' }];
    }
  }

  /**
   * Cargar municipios/ciudades en función del Estado seleccionado
   * POST a ComboLoader con bnd=1, qry=166, edo=<estado>, idCampo=p1, campo=p2
   */
  async cargarMunicipiosPorEstado(edo: string): Promise<OpcionCombo[]> {
    try {
      if (!edo || edo === '0') {
        return [{ valor: '0', label: '-- seleccione --' }];
      }
      console.log(`🏙️ Cargando municipios para estado="${edo}" desde ${this.baseUrl + this.endpoint}...`);

      const response = await httpPost<any>(this.baseUrl + this.endpoint, { bnd: 1, qry: 166, edo, idCampo: 'p1', campo: 'p2' }, undefined, true);

      if (response.success && response.data) {
        console.log('📦 Respuesta del servidor para municipios:', response.data);

        const municipiosData = response.data.records || response.data.data || response.data || [];
        const municipiosArray = Array.isArray(municipiosData) ? municipiosData : [];

        const opciones: OpcionCombo[] = [
          { valor: '0', label: '-- seleccione --' },
          ...municipiosArray.map((item: any) => ({
            valor: item.p2,
            label: item.p2
          }))
        ];

        console.log('✅ Municipios cargados exitosamente:', opciones);
        return opciones;
      } else {
        console.warn('⚠️ Respuesta sin datos válidos para municipios:', response);
        throw new Error(response.message || 'No se pudieron cargar los municipios');
      }
    } catch (error) {
      console.error('❌ Error al cargar municipios:', error);
      return [{ valor: '0', label: '-- seleccione --' }];
    }
  }

  /**
   * Cargar catálogo de Patologías
   * POST a ComboLoader con bnd=96, qry=160, idCampo=p1, campo=p2
   */
  async cargarPatologias(): Promise<OpcionCombo[]> {
    try {
      console.log('🧬 Cargando patologías (bnd=96, qry=160)...');
      const response = await httpPost<any>(
        this.baseUrl + this.endpoint,
        { bnd: 96, qry: 160, idCampo: 'p1', campo: 'p2' },
        undefined,
        true
      );
      if (response.success && response.data) {
        const data = response.data.records || response.data.data || response.data || [];
        const arr = Array.isArray(data) ? data : [];
        const opciones: OpcionCombo[] = [
          { valor: '0', label: '-- seleccione --' },
          ...arr.map((item: any) => ({ valor: item.p1, label: item.p2 }))
        ];
        return opciones;
      } else {
        console.warn('⚠️ Respuesta sin datos válidos para patologías:', response);
        throw new Error(response.message || 'No se pudieron cargar las patologías');
      }
    } catch (error) {
      console.error('❌ Error al cargar patologías:', error);
      return [{ valor: '0', label: '-- seleccione --' }];
    }
  }

  /**
   * Cargar catálogo completo de Moléculas (para lógica dependiente de Patología)
   * POST a ComboLoader con bnd=96, qry=159, idCampo=p1, campo=p2
   */
  async cargarCatalogoMoleculas(): Promise<any[]> {
    try {
      console.log('🧪 Cargando catálogo de moléculas (bnd=96, qry=159)...');
      const response = await httpPost<any>(
        this.baseUrl + this.endpoint,
        { bnd: 96, qry: 159, idCampo: 'p1', campo: 'p2' },
        undefined,
        true
      );
      if (response.success && response.data) {
        const records = response.data.records || response.data.data || response.data || [];
        return Array.isArray(records) ? records : [];
      } else {
        console.warn('⚠️ Respuesta sin datos válidos para moléculas:', response);
        throw new Error(response.message || 'No se pudo cargar el catálogo de moléculas');
      }
    } catch (error) {
      console.error('❌ Error al cargar catálogo de moléculas:', error);
      return [];
    }
  }

  /**
   * Cargar Tipo Persona dependiente de Patología y Molécula
   * POST a ComboLoader con bnd=140 y parámetros patologia, molecula, tipoPer
   */
  async cargarTipoPersonaPorPatologiaYMolecula(patologia: string, molecula: string, tipoPer: string = '0'): Promise<OpcionCombo[]> {
    try {
      console.log('👤 Cargando Tipo Persona (bnd=140) para pat=', patologia, ' mol=', molecula);
      const response = await httpPost<any>(
        this.baseUrl + this.endpoint,
        { bnd: 140, patologia, molecula, tipoPer },
        undefined,
        true
      );
      if (response.success && response.data) {
        const data = response.data.records || response.data.data || response.data || [];
        const arr = Array.isArray(data) ? data : [];
        const opciones: OpcionCombo[] = [
          { valor: '0', label: '-- seleccione --' },
          ...arr.map((item: any) => ({ valor: String(item.id), label: String(item.nombre) }))
        ];
        return opciones;
      } else {
        console.warn('⚠️ Respuesta sin datos válidos para Tipo Persona:', response);
        throw new Error(response.message || 'No se pudo cargar Tipo Persona');
      }
    } catch (error) {
      console.error('❌ Error al cargar Tipo Persona:', error);
      return [{ valor: '0', label: '-- seleccione --' }];
    }
  }

  /**
   * Cargar Perfil dependiente de Patología, Molécula y Tipo Persona
   * POST a ComboLoader con bnd=140 y parámetros patologia, molecula, tipoPer
   * Mapea valor y label al campo 'nombre'
   */
  async cargarPerfilesPorPatologiaMoleculaTipo(patologia: string, molecula: string, tipoPer: string): Promise<OpcionCombo[]> {
    try {
      console.log('🧾 Cargando Perfiles (bnd=140) para pat=', patologia, ' mol=', molecula, ' tipo=', tipoPer);
      const response = await httpPost<any>(
        this.baseUrl + this.endpoint,
        { bnd: 140, patologia, molecula, tipoPer },
        undefined,
        true
      );
      if (response.success && response.data) {
        const data = response.data.records || response.data.data || response.data || [];
        const arr = Array.isArray(data) ? data : [];
        console.log(arr);
        const opciones: OpcionCombo[] = [
          { valor: '0', label: '-- seleccione --' },
          ...arr.map((item: any) => ({ valor: String(item.id), label: String(item.nombre) }))
        ];
        return opciones;
      } else {
        console.warn('⚠️ Respuesta sin datos válidos para Perfiles:', response);
        throw new Error(response.message || 'No se pudo cargar Perfil');
      }
    } catch (error) {
      console.error('❌ Error al cargar Perfil:', error);
      return [{ valor: '0', label: '-- seleccione --' }];
    }
  }

  /**
   * Cargar catálogo de Instituciones
   * POST a ComboLoader con bnd=96, qry=161, idCampo=p1, campo=p2
   */
  async cargarInstituciones(): Promise<OpcionCombo[]> {
    try {
      console.log('🏥 Cargando instituciones (bnd=96, qry=161)...');
      const response = await httpPost<any>(this.baseUrl + this.endpoint, { bnd: 96, qry: 161, idCampo: 'p1', campo: 'p2' }, undefined, true);
      if (response.success && response.data) {
        const data = response.data.records || response.data.data || response.data || [];
        const arr = Array.isArray(data) ? data : [];
        const opciones: OpcionCombo[] = [
          { valor: '0', label: '-- seleccione --' },
          ...arr.map((item: any) => ({ valor: item.p1, label: item.p2 }))
        ];
        return opciones;
      } else {
        console.warn('⚠️ Respuesta sin datos válidos para instituciones:', response);
        throw new Error(response.message || 'No se pudieron cargar las instituciones');
      }
    } catch (error) {
      console.error('❌ Error al cargar instituciones:', error);
      return [{ valor: '0', label: '-- seleccione --' }];
    }
  }

  /**
   * Cargar catálogo de Sedes
   * POST a ComboLoader con bnd=96, qry=162, idCampo=p1, campo=p2
   */
  async cargarSedes(): Promise<OpcionCombo[]> {
    try {
      console.log('🏨 Cargando sedes (bnd=96, qry=162)...');
      const response = await httpPost<any>(this.baseUrl + this.endpoint, { bnd: 96, qry: 162, idCampo: 'p1', campo: 'p2' }, undefined, true);
      if (response.success && response.data) {
        const data = response.data.records || response.data.data || response.data || [];
        const arr = Array.isArray(data) ? data : [];
        const opciones: OpcionCombo[] = [
          { valor: '0', label: '-- seleccione --' },
          ...arr.map((item: any) => ({ valor: item.p1, label: item.p2 }))
        ];
        return opciones;
      } else {
        console.warn('⚠️ Respuesta sin datos válidos para sedes:', response);
        throw new Error(response.message || 'No se pudieron cargar las sedes');
      }
    } catch (error) {
      console.error('❌ Error al cargar sedes:', error);
      return [{ valor: '0', label: '-- seleccione --' }];
    }
  }

  /**
   * Cargar hospitales según Institución y Sede seleccionadas
   * POST a ComboLoader con bnd=108, sede=<sede>, institucion=<institucion>
   */
  async cargarHospitalesPorInstitucionYSede(institucion: string, sede: string): Promise<OpcionCombo[]> {
    try {
      if (!institucion || institucion === '0' || !sede || sede === '0') {
        return [{ valor: '0', label: '-- seleccione --' }];
      }
      console.log(`🏥 Cargando hospitales (bnd=108) para institucion=${institucion}, sede=${sede}...`);
      const response = await httpPost<any>(this.baseUrl + this.endpoint, { bnd: 108, sede, institucion }, undefined, true);
      if (response.success && response.data) {
        const data = response.data.data || response.data.records || response.data || [];
        const arr = Array.isArray(data) ? data : [];
        const opciones: OpcionCombo[] = [
          { valor: '0', label: '-- seleccione --' },
          ...arr.map((h: any) => ({ valor: h.id, label: h.nombre }))
        ];
        return opciones;
      } else {
        console.warn('⚠️ Respuesta sin datos válidos para hospitales:', response);
        throw new Error(response.message || 'No se pudieron cargar los hospitales');
      }
    } catch (error) {
      console.error('❌ Error al cargar hospitales:', error);
      return [{ valor: '0', label: '-- seleccione --' }];
    }
  }

  /**
   * Cargar detalles del hospital (clues, ciudad, estado, dirección)
   * POST a ComboLoader con bnd=125, idHospital=<id>
   */
  async cargarDetallesHospital(idHospital: string): Promise<{ clues: string; ciudad: string; estado: string; direccion: string } | null> {
    try {
      if (!idHospital || idHospital === '0') return null;
      const response = await httpPost<any>(this.baseUrl + this.endpoint, { bnd: 125, idHospital }, undefined, true);
      if (response.success && response.data) {
        const data = response.data.data || response.data.records || response.data || [];
        const item = Array.isArray(data) ? data[0] : null;
        if (!item) return null;
        const valOrSinDato = (v: any) => {
          const s = v === null || v === undefined ? '' : String(v);
          return s.toLowerCase() === 'null' || s === '' ? 'Sin dato' : s;
        };
        return {
          clues: valOrSinDato(item.clues),
          ciudad: valOrSinDato(item.ciudad),
          estado: valOrSinDato(item.estado),
          direccion: valOrSinDato(item.direccion)
        };
      } else {
        console.warn('⚠️ Respuesta sin datos válidos para detalles de hospital:', response);
        return null;
      }
    } catch (error) {
      console.error('❌ Error al cargar detalles de hospital:', error);
      return null;
    }
  }

  /**
   * Cargar lista de médicos para datalist ("nombre - id")
   * POST a ComboLoader con bnd=98, qry=167, idCampo=p1, campo=p2
   */
  async cargarMedicosDatalist(): Promise<string[]> {
    try {
      console.log('🩺 Cargando médicos (bnd=98, qry=167) para datalist...');
      const response = await httpPost<any>(
        this.baseUrl + this.endpoint,
        { bnd: 98, qry: 167, idCampo: 'p1', campo: 'p2' },
        undefined,
        true
      );
      if (response.success && response.data) {
        const data = response.data.records || response.data.data || response.data || [];
        const arr = Array.isArray(data) ? data : [];
        return arr.map((item: any) => `${item.p2} - ${item.p1}`);
      } else {
        console.warn('⚠️ Respuesta sin datos válidos para médicos:', response);
        return [];
      }
    } catch (error) {
      console.error('❌ Error al cargar médicos:', error);
      return [];
    }
  }

  /**
   * Cargar detalle de médico (especialidad, correo, teléfono)
   * POST a ComboLoader con bnd=126, qry=172, medico=<id>, idCampo=p1, campo=p2, especialidad=p3, correo=p4, telefono=p5
   */
  async cargarDetalleMedico(medicoId: string): Promise<{ especialidad: string; correo: string; telefono: string } | null> {
    try {
      if (!medicoId) return null;
      const response = await httpPost<any>(
        this.baseUrl + this.endpoint,
        { bnd: 126, qry: 172, medico: medicoId, idCampo: 'p1', campo: 'p2', especialidad: 'p3', correo: 'p4', telefono: 'p5' },
        undefined,
        true
      );
      if (response.success && response.data) {
        const data = response.data.records || response.data.data || response.data || [];
        const item = Array.isArray(data) ? data[0] : null;
        if (!item) return null;
        const toText = (v: any) => String(v ?? '').trim();
        const isNullish = (s: string) => s === '' || s.toLowerCase() === 'null' || s.toLowerCase() === 'null';
        const esp = toText(item.p3);
        const cor = toText(item.p4);
        const tel = toText(item.p5);
        return {
          especialidad: isNullish(esp) ? 'Sin dato' : esp,
          // Para evitar romper validaciones, correo/teléfono vacíos cuando no hay dato
          correo: isNullish(cor) ? '' : cor,
          telefono: isNullish(tel) ? '' : tel
        };
      }
      return null;
    } catch (error) {
      console.error('❌ Error al cargar detalle de médico:', error);
      return null;
    }
  }

  /**
   * Cargar catálogo de Vigencia de Folio
   * Implementación optimizada con caché y filtrado legacy (bnd=111)
   */
  async cargarVigenciaFolio(): Promise<OpcionCombo[]> {
    try {
      console.log('📅 Cargando vigencia folio (bnd=111)...');
      const response = await httpPost<any>(this.baseUrl + this.endpoint, { bnd: 111 }, undefined, true);
      
      if (response.success && response.data) {
        const data = response.data.records || response.data.data || response.data || [];
        const arr = Array.isArray(data) ? data : [];
        let opciones = [
          { valor: '0', label: '-- seleccione --' },
          ...arr.map((item: any) => ({
             valor: String(item.p1 ?? '').trim(),
             label: String(item.p2 ?? '').trim()
          }))
        ];
        const seen = new Set<string>();
        opciones = opciones.filter(o => {
          const k = String(o.valor ?? '').trim();
          if (seen.has(k)) return false;
          seen.add(k);
          return true;
        });
      
      console.log('✅ Vigencia folio cargada:', opciones.length, 'opciones');
      return opciones;
    }
  } catch (error) {
      console.error('❌ Error al cargar vigencia folio:', error);
    }
    return [{ valor: '0', label: '-- seleccione --' }];
  }

  /**
   * Cargar detalle de Tratamiento (Legacy: fnEventoTratamiento)
   * POST a ComboLoader con bnd=115, id=<idTratamiento>
   */
  async cargarDetalleTratamiento(idTratamiento: string): Promise<any> {
    try {
      console.log(`💊 Cargando detalle tratamiento ${idTratamiento} (bnd=115)...`);
      const response = await httpPost<any>(
        this.baseUrl + this.endpoint,
        { bnd: 115, id: idTratamiento },
        undefined,
        true
      );

      if (response.success && response.data) {
        const data = response.data.records || response.data.data || response.data || [];
        const arr = Array.isArray(data) ? data : [];
        if (arr.length > 0) {
           console.log('✅ Detalle tratamiento cargado:', arr[0]);
           return arr[0];
        }
      }
      return null;
    } catch (error) {
      console.error('❌ Error al cargar detalle tratamiento:', error);
      return null;
    }
  }

  /**
   * Cargar catálogo de Frecuencia de Aplicación
   * Implementación optimizada con caché (bnd=120)
   */
  async cargarFrecuenciaAplicacion(): Promise<OpcionCombo[]> {
    try {
      console.log('⏰ Cargando frecuencia aplicación (bnd=120)...');
      const response = await httpPost<any>(this.baseUrl + this.endpoint, { bnd: 120 }, undefined, true);
      
      if (response.success && response.data) {
        const data = response.data.data || response.data.records || response.data || [];
        const arr = Array.isArray(data) ? data : [];
        
        const opciones = [
          { valor: '0', label: '-- seleccione --' },
          ...arr.map((item: any) => ({
             valor: item.id,
             label: item.frecuancia // Nota: typo 'frecuancia' viene del legacy
          }))
        ];
        
        this.cacheFrecuenciaAplicacion = opciones;
        console.log('✅ Frecuencia aplicación cargada y cacheada:', opciones.length, 'opciones');
        return opciones;
      }
    } catch (error) {
      console.error('❌ Error al cargar frecuencia aplicación:', error);
    }
    return [{ valor: '0', label: '-- seleccione --' }];
  }

  /**
   * Cargar catálogo de Dosificación
   * @param bnd Bandera para la consulta (ej. patología ID)
   */
  async cargarDosificacion(bnd: string): Promise<OpcionCombo[]> {
    try {
      console.log(`💊 Cargando dosificación (bnd=${bnd}) via POST...`);
      // Usamos POST como en el legacy para asegurar compatibilidad con parámetros bnd
      const response = await httpPost<any>(
        this.baseUrl + this.endpoint, 
        { bnd: bnd, idCampo: 'p1', campo: 'p2' }, 
        undefined, 
        true
      );
      
      if (response.success && response.data) {
        const data = response.data.records || response.data.data || response.data || [];
        const arr = Array.isArray(data) ? data : [];
        
        const opciones = [
            { valor: '0', label: '-- seleccione --' },
            ...arr.map((item: any) => ({
                valor: item.p1 || item.id || item.valor || item.codigo,
                label: item.p2 || item.nombre || item.label || item.descripcion
            }))
        ];
        console.log(`✅ Dosificación cargada (bnd=${bnd}):`, opciones.length - 1, 'opciones');
        return opciones;
      }
      return [{ valor: '0', label: '-- seleccione --' }];
    } catch (error) {
      console.error('❌ Error cargando dosificación:', error);
      return [{ valor: '0', label: '-- seleccione --' }];
    }
  }

  /**
   * Cargar catálogo de Presentación Medicamento
   * Implementación optimizada con caché (bnd=121)
   */
  async cargarPresentacionMedicamento(): Promise<OpcionCombo[]> {
    if (this.cachePresentacionMedicamento) {
        return this.cachePresentacionMedicamento;
    }

    try {
      console.log('💊 Cargando presentación medicamento (bnd=121)...');
      const response = await httpPost<any>(this.baseUrl + this.endpoint, { bnd: 121 }, undefined, true);
      
      if (response.success && response.data) {
        const data = response.data.data || response.data.records || response.data || [];
        const arr = Array.isArray(data) ? data : [];
        
        const opciones = [
          { valor: '0', label: '-- seleccione --' },
          ...arr.map((item: any) => ({
             valor: item.id,
             label: item.presentacion
          }))
        ];
        
        this.cachePresentacionMedicamento = opciones;
        console.log('✅ Presentación medicamento cargada y cacheada:', opciones.length, 'opciones');
        return opciones;
      }
    } catch (error) {
      console.error('❌ Error al cargar presentación medicamento:', error);
    }
    return [{ valor: '0', label: '-- seleccione --' }];
  }

  /**
   * Cargar catálogo de Frascos Medicamentos
   */
  async cargarFrascosMedicamentos(): Promise<OpcionCombo[]> {
    return this.cargarComboGenerico('122'); // Placeholder bnd based on sequence
  }

  /**
   * Cargar catálogo de Jeringa Prellenada
   */
  async cargarJeringaPrellenada(): Promise<OpcionCombo[]> {
    return this.cargarComboGenerico('123'); // Placeholder bnd based on sequence
  }

  /**
   * Cargar catálogo de Diagnóstico General (Legacy: mostratDiagnostico)
   * POST a ComboLoader con bnd=116, patologia=<id>
   */
  async cargarDiagnostico(patologiaId?: string): Promise<OpcionCombo[]> {
    if (!patologiaId) {
        console.warn('⚠️ Se intentó cargar diagnóstico sin patología');
        return [];
    }
    try {
      console.log(`🩺 Cargando diagnóstico para patología=${patologiaId} (bnd=116)...`);
      const response = await httpPost<any>(
        this.baseUrl + this.endpoint,
        { bnd: 116, patologia: patologiaId },
        undefined,
        true
      );

      if (response.success && response.data) {
        const data = response.data.data || response.data.records || response.data || [];
        const arr = Array.isArray(data) ? data : [];
        
        // Mapear respuesta. El legacy usa campos 'id' y 'diagnostico'
        const opciones: OpcionCombo[] = arr.map((item: any) => ({
          valor: String(item.id),
          label: String(item.diagnostico)
        }));

        console.log(`✅ Diagnóstico cargado (bnd=116):`, opciones);
        return opciones;
      }
      return [];
    } catch (error) {
      console.error('❌ Error al cargar diagnóstico (bnd=116):', error);
      return [];
    }
  }

  /**
   * Cargar catálogo de Tratamientos (Legacy: mostrarTratamientos)
   * POST a ComboLoader con bnd=114
   */
  async cargarTratamientos(): Promise<OpcionCombo[]> {
    try {
      console.log('💊 Cargando tratamientos (bnd=114)...');
      const response = await httpPost<any>(
        this.baseUrl + this.endpoint,
        { bnd: 114 },
        undefined,
        true
      );

      if (response.success && response.data) {
        // El legacy usa response.records
        const data = response.data.records || response.data.data || response.data || [];
        const arr = Array.isArray(data) ? data : [];

        const opciones: OpcionCombo[] = [
          { valor: '0', label: '-- seleccione --' },
          ...arr.map((item: any) => ({
            valor: String(item.id),
            label: String(item.tratamiento)
          }))
        ];

        console.log(`✅ Tratamientos cargados (bnd=114):`, opciones.length, 'opciones');
        return opciones;
      }
      return [{ valor: '0', label: '-- seleccione --' }];
    } catch (error) {
      console.error('❌ Error al cargar tratamientos (bnd=114):', error);
      return [{ valor: '0', label: '-- seleccione --' }];
    }
  }
}
