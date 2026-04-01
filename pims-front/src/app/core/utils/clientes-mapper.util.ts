import { ClienteBackendDTO, ClienteForm, ClienteListadoItem } from '../interfaces/cliente.model';
import { visibilidadToControlMap } from './cliente-reglas.util';

export function mapRespuestaClientesToListado(data: any): ClienteListadoItem[] {
  if (data && Array.isArray(data.records)) {
    return data.records.map(mapItemToListado);
  }
  if (data && Array.isArray(data.clientes)) {
    return data.clientes.map(mapItemToListado);
  }
  if (Array.isArray(data)) {
    return data.map(mapItemToListado);
  }
  return [];
}

function mapItemToListado(cliente: any): ClienteListadoItem {
  const nombreCompletoDirecto = (cliente.nombreCompleto || '').trim();
  const nombreCompuesto = `${cliente.nombre || ''} ${cliente.apellidoPaterno || cliente.apaterno || ''} ${cliente.apellidoMaterno || cliente.amat || ''}`.trim();
  const nombreCompleto = nombreCompletoDirecto || nombreCompuesto;

  const folio = cliente.idPaciente ?? cliente.folio ?? cliente.id ?? '';
  const fechaRegistro = cliente.fechaRegistro ?? cliente.fecha_reg ?? '';
  const tipoPaciente = cliente.tipoPaciente ?? cliente.TipoPX ?? '';
  const estatus = cliente.estatus ?? cliente.Estatus ?? '';

  return {
    folio: String(folio || ''),
    nombreCompleto,
    fechaRegistro: String(fechaRegistro || ''),
    tipoPaciente: String(tipoPaciente || ''),
    estatus: String(estatus || '')
  };
}

export function mapClienteBackendToForm(dto: ClienteBackendDTO): ClienteForm {
  return {
    nombre: dto.nombre || '',
    apellidoPaterno: dto.apellidoPaterno || dto.apat || '',
    apellidoMaterno: dto.apellidoMaterno || dto.amat || '',
    fechaNacimiento: dto.fechaNacimiento || dto.fnac || '',
    edad: dto.edad || '',
    sexo: dto.sexo || '',
    correo: dto.correo || dto.mail || '',
    telefono: dto.telefono || dto.tel || '',
    celular: dto.celular || dto.cel || '',
    idEstado: String(dto.idEstado || dto.estado || '0'),
    idMunicipio: String(dto.idMunicipio || dto.ciudad || '0'),
    iniciales: dto.iniciales || dto.inicialesPx || '',
    idInstitucion: String(dto.idInstitucion || dto.institucion || '0'),
    idSede: String(dto.idSede || dto.sede || '0'),
    idHospital: String(dto.idHospital || dto.hospital || '0'),
    clues: dto.clues || '',
    ciudad: dto.ciudad || dto.ciudadInst || '',
    estadoInstitucion: dto.estadoInstitucion || dto.edo_inst || '',
    direccion: dto.direccion || '',
    codigoAutorizacion: dto.codigoAutorizacion || dto.codigo_auth || '',
    nombreMedico: dto.nombreMedico || dto.medico_nombre || '',
    idMedico: String(dto.idMedico || ''),
    especialidadMedico: dto.especialidadMedico || dto.especialidad || '',
    correoMedico: dto.correoMedico || dto.medico_mail || '',
    telefonoMedico: dto.telefonoMedico || dto.medico_tel || '',
    patologia: dto.patologia || '',
    idPatologia: String(dto.idPatologia || ''),
    molecula: dto.molecula || '',
    idMolecula: String(dto.idMolecula || ''),
    tipoPersona: dto.tipoPersona || dto.tipoPer || '',
    idTipoPersona: String(dto.idTipoPersona || ''),
    perfil: dto.perfil || '',
    idPerfil: String(dto['idPerfil'] || ''),
    nombrePerfil: dto.nombrePerfil || dto.perfil_nombre || '',
    clasificacionRadios: dto.clasificacionRadios || dto.clasificacion_radios || '',
    fechaFolioAprobacion: dto.fechaFolioAprobacion || dto.fecha_aprobacion || '',
    fechaInicioTratamiento: dto.fechaInicioTratamiento || dto.fecha_inicio_tx || '',
    vigenciaFolio: dto.vigenciaFolio || dto.vigencia_folio || '',
    fechaDiagnostico: dto.fechaDiagnostico || dto.fecha_dx || '',
    fechaVigencia: dto.fechaVigencia || dto.fecha_vigencia || '',
    torreControl: dto.torreControl || dto.torre_control || '',
    folioCupon: dto.folioCupon || dto.folio_cupon || '',
    fechaFolioReceta: dto.fechaFolioReceta || dto.fecha_receta || '',
    fechaSometimiento: dto.fechaSometimiento || dto.fecha_sometimiento || '',
    folioPepmae: dto.folioPepmae || dto.folio_pepmae || '',
    primeraVezInmuno: dto.primeraVezInmuno || dto.primera_vez_inmuno || '',
    medicamentoPrevio: dto.medicamentoPrevio || dto.medicamento_previo || '',
    frecuenciaAplicacion: dto.frecuenciaAplicacion || dto.frecuencia_app || '',
    idPresentacionMedicamento: String(dto.idPresentacionMedicamento || dto.presentacion_med || '0'),
    numeroFrascos: dto.numeroFrascos || dto.num_frascos || '',
    jeringas: dto.jeringas || '',
    otraVigencia: dto.otraVigencia || dto.otra_vigencia || '',
    dosificacion: dto.dosificacion || '',
    otraDosificacion: dto.otraDosificacion || '',
    esPediatrico: dto.esPediatrico || dto.es_pediatrico || '',
    diagnosticoGil: dto.diagnosticoGil || dto.dx_gil || '',
    idDiagnosticoGil: String(dto.idDiagnosticoGil || dto.idClnDiagnosticoGIL || '0'),
    primeraVezEm: dto.primeraVezEm || '',
    diagnosticoOncologia: dto.diagnosticoOncologia || dto.diagnostico_oncologia || '',
    idDiagnosticoOncologia: String(dto.idDiagnosticoOncologia || '0'),
    resultadoQ: dto.resultadoQ || dto.resultado_q || '',
    resultadoGm: dto.resultadoGm || dto.resultado_gm || '',
    resultadoBm: dto.resultadoBm || dto.resultado_bm || '',
    resultadoTc: dto.resultadoTc || dto.resultado_tc || '',
    tratamientoOncologia: dto.tratamientoOncologia || dto.tx_oncologia || '',
    idTratamientoOncologia: String(dto.idTratamientoOncologia || '0'),
    dosisOncologia: dto.dosisOncologia || dto.dosis_oncologia || '',
    tabletasPorDia: dto.tabletasPorDia || dto.tabletas_dia || '',
    bndResometimiento: typeof dto.bndResometimiento === 'string' || typeof dto.bnd_resometimiento === 'string'
      ? dto.bndResometimiento === 'true' || dto.bndResometimiento === '1' || dto.bnd_resometimiento === 'true' || dto.bnd_resometimiento === '1'
      : !!(dto.bndResometimiento ?? dto.bnd_resometimiento),
    clasificaciones: dto.clasificaciones || '',
    fechaClasificacion: dto.fechaClasificacion || dto.fecha_clasificacion || '',
    clasificacionClinica: dto.clasificacionClinica || dto.clasificacion_clinica || '',
    esContactable: dto.esContactable || dto.pxContaxtable || '',
    nombreResponsable: dto.nombreResponsable || dto.responsable_nombre || '',
    telefonoResponsable: dto.telefonoResponsable || dto.responsable_telefono || '',
    correoResponsable: dto.correoResponsable || dto.responsable_correo || '',
    avisoPrivacidad: dto.avisoPrivacidad || dto.aviso_privacidad || '',
    nombreCompleto: dto.nombreCompleto || '',
    fechaRegistro: dto.fechaRegistro || dto.fecha_reg || '',
    tipoPaciente: dto.tipoPaciente || dto.TipoPX || '',
    estatus: dto['estatus'] || dto['Estatus'] || '',
    confirmacionAvisoPrivacidad: dto.confirmacionAvisoPrivacidad || dto.cAvisoPrivacidad || ''
  };
}

export function mapClienteFormToBackend(form: ClienteForm, idPaciente?: string, visibilidad?: Record<string, boolean>): ClienteBackendDTO {
  const sanitizedForm: any = { ...form };

  if (visibilidad) {
    const selectLike = new Set([
      'vigenciaFolio',
      'frecuenciaAplicacion',
      'idPresentacionMedicamento',
      'numeroFrascos',
      'jeringas',
      'dosificacion',
      'esPediatrico',
      'clasificaciones',
      'clasificacionClinica',
      'esContactable'
    ]);
    const booleanLike = new Set(['bndResometimiento']);

    Object.entries(visibilidadToControlMap).forEach(([trigger, controls]) => {
      if (!visibilidad[trigger]) {
        const controlList = Array.isArray(controls) ? controls : [controls];
        controlList.forEach((control) => {
          if (booleanLike.has(control)) {
            sanitizedForm[control] = false;
          } else if (selectLike.has(control)) {
            sanitizedForm[control] = '0';
          } else {
            sanitizedForm[control] = '';
          }
        });
      }
    });
  }

  let nombreMedico = sanitizedForm.nombreMedico;
  let idMedico = sanitizedForm.idMedico;
  const medicoMatch = String(nombreMedico || '').match(/^(.*?)-\s*(\d+)\s*$/);
  if (medicoMatch) {
    const nombreLimpio = medicoMatch[1].trim();
    const idExtraido = medicoMatch[2];
    nombreMedico = nombreLimpio;
    if (!idMedico || idMedico === '0') {
      idMedico = idExtraido;
    }
  }

  const bndResometimientoBool = !!sanitizedForm.bndResometimiento;
  const bndResometimientoValor = bndResometimientoBool ? '1' : '0';
  const avisoPrivacidadFlag = sanitizedForm.avisoPrivacidad;
  const avisoPrivacidadValor =
    avisoPrivacidadFlag === '1' ||
    avisoPrivacidadFlag === 1 ||
    avisoPrivacidadFlag === true ||
    avisoPrivacidadFlag === 'true'
      ? '1'
      : '0';

  return {
    idPaciente: idPaciente,
    nombreCompleto: sanitizedForm.nombreCompleto,
    nombre: sanitizedForm.nombre,
    apellidoPaterno: sanitizedForm.apellidoPaterno,
    apellidoMaterno: sanitizedForm.apellidoMaterno,
    apat: sanitizedForm.apellidoPaterno,
    amat: sanitizedForm.apellidoMaterno,
    fechaNacimiento: sanitizedForm.fechaNacimiento,
    fnac: sanitizedForm.fechaNacimiento,
    edad: sanitizedForm.edad,
    sexo: sanitizedForm.sexo,
    correo: sanitizedForm.correo,
    mail: sanitizedForm.correo,
    telefono: sanitizedForm.telefono,
    tel: sanitizedForm.telefono,
    celular: sanitizedForm.celular,
    cel: sanitizedForm.celular,
    idEstado: sanitizedForm.idEstado,
    estado: sanitizedForm.idEstado,
    idMunicipio: sanitizedForm.idMunicipio,
    ciudad: sanitizedForm.idMunicipio,
    iniciales: sanitizedForm.iniciales,
    inicialesPx: sanitizedForm.iniciales,
    idInstitucion: sanitizedForm.idInstitucion,
    institucion: sanitizedForm.idInstitucion,
    idSede: sanitizedForm.idSede,
    sede: sanitizedForm.idSede,
    idHospital: sanitizedForm.idHospital,
    hospital: sanitizedForm.idHospital,
    clues: sanitizedForm.clues,
    ciudadInst: sanitizedForm.ciudad,
    edo_inst: sanitizedForm.estadoInstitucion,
    estadoInstitucion: sanitizedForm.estadoInstitucion,
    direccion: sanitizedForm.direccion,
    codigoAutorizacion: sanitizedForm.codigoAutorizacion,
    codigo_auth: sanitizedForm.codigoAutorizacion,
    nombreMedico: nombreMedico,
    medico_nombre: nombreMedico,
    idMedico: idMedico,
    especialidadMedico: sanitizedForm.especialidadMedico,
    especialidad: sanitizedForm.especialidadMedico,
    correoMedico: sanitizedForm.correoMedico,
    medico_mail: sanitizedForm.correoMedico,
    telefonoMedico: sanitizedForm.telefonoMedico,
    medico_tel: sanitizedForm.telefonoMedico,
    patologia: sanitizedForm.patologia,
    idPatologia: sanitizedForm.idPatologia,
    molecula: sanitizedForm.molecula,
    idMolecula: sanitizedForm.idMolecula,
    tipoPersona: sanitizedForm.tipoPersona,
    tipoPer: sanitizedForm.tipoPersona,
    idTipoPersona: sanitizedForm.idTipoPersona,
    perfil: sanitizedForm.perfil,
    idPerfil: sanitizedForm.idPerfil,
    nombrePerfil: sanitizedForm.nombrePerfil,
    perfil_nombre: sanitizedForm.nombrePerfil,
    clasificacionRadios: sanitizedForm.clasificacionRadios,
    clasificacion_radios: sanitizedForm.clasificacionRadios,
    fechaFolioAprobacion: sanitizedForm.fechaFolioAprobacion,
    fecha_aprobacion: sanitizedForm.fechaFolioAprobacion,
    fechaInicioTratamiento: sanitizedForm.fechaInicioTratamiento,
    fecha_inicio_tx: sanitizedForm.fechaInicioTratamiento,
    vigenciaFolio: sanitizedForm.vigenciaFolio,
    vigencia_folio: sanitizedForm.vigenciaFolio,
    fechaDiagnostico: sanitizedForm.fechaDiagnostico,
    fecha_dx: sanitizedForm.fechaDiagnostico,
    fechaVigencia: sanitizedForm.fechaVigencia,
    fecha_vigencia: sanitizedForm.fechaVigencia,
    torreControl: sanitizedForm.torreControl,
    torre_control: sanitizedForm.torreControl,
    folioCupon: sanitizedForm.folioCupon,
    folio_cupon: sanitizedForm.folioCupon,
    fechaFolioReceta: sanitizedForm.fechaFolioReceta,
    fecha_receta: sanitizedForm.fechaFolioReceta,
    fechaSometimiento: sanitizedForm.fechaSometimiento,
    fecha_sometimiento: sanitizedForm.fechaSometimiento,
    folioPepmae: sanitizedForm.folioPepmae,
    folio_pepmae: sanitizedForm.folioPepmae,
    primeraVezInmuno: sanitizedForm.primeraVezInmuno,
    primera_vez_inmuno: sanitizedForm.primeraVezInmuno,
    medicamentoPrevio: sanitizedForm.medicamentoPrevio,
    medicamento_previo: sanitizedForm.medicamentoPrevio,
    frecuenciaAplicacion: sanitizedForm.frecuenciaAplicacion,
    frecuencia_app: sanitizedForm.frecuenciaAplicacion,
    idPresentacionMedicamento: sanitizedForm.idPresentacionMedicamento,
    presentacion_med: sanitizedForm.idPresentacionMedicamento,
    numeroFrascos: sanitizedForm.numeroFrascos,
    num_frascos: sanitizedForm.numeroFrascos,
    jeringas: sanitizedForm.jeringas,
    otraVigencia: sanitizedForm.otraVigencia,
    otra_vigencia: sanitizedForm.otraVigencia,
    dosificacion: sanitizedForm.dosificacion,
    otraDosificacion: sanitizedForm.otraDosificacion,
    esPediatrico: sanitizedForm.esPediatrico,
    es_pediatrico: sanitizedForm.esPediatrico,
    diagnosticoGil: sanitizedForm.diagnosticoGil,
    dx_gil: sanitizedForm.diagnosticoGil,
    idDiagnosticoGil: sanitizedForm.idDiagnosticoGil,
    idClnDiagnosticoGIL: sanitizedForm.idDiagnosticoGil,
    primeraVezEm: sanitizedForm.primeraVezEm,
    diagnosticoOncologia: sanitizedForm.diagnosticoOncologia,
    diagnostico_oncologia: sanitizedForm.diagnosticoOncologia,
    idDiagnosticoOncologia: sanitizedForm.idDiagnosticoOncologia,
    resultadoQ: sanitizedForm.resultadoQ,
    resultado_q: sanitizedForm.resultadoQ,
    resultadoGm: sanitizedForm.resultadoGm,
    resultado_gm: sanitizedForm.resultadoGm,
    resultadoBm: sanitizedForm.resultadoBm,
    resultado_bm: sanitizedForm.resultadoBm,
    resultadoTc: sanitizedForm.resultadoTc,
    resultado_tc: sanitizedForm.resultadoTc,
    tratamientoOncologia: sanitizedForm.tratamientoOncologia,
    tx_oncologia: sanitizedForm.tratamientoOncologia,
    idTratamientoOncologia: sanitizedForm.idTratamientoOncologia,
    dosisOncologia: sanitizedForm.dosisOncologia,
    dosis_oncologia: sanitizedForm.dosisOncologia,
    tabletasPorDia: sanitizedForm.tabletasPorDia,
    tabletas_dia: sanitizedForm.tabletasPorDia,
    bndResometimiento: bndResometimientoValor,
    bnd_resometimiento: bndResometimientoValor,
    clasificaciones: sanitizedForm.clasificaciones,
    fechaClasificacion: sanitizedForm.fechaClasificacion,
    fecha_clasificacion: sanitizedForm.fechaClasificacion,
    clasificacionClinica: sanitizedForm.clasificacionClinica,
    clasificacion_clinica: sanitizedForm.clasificacionClinica,
    esContactable: sanitizedForm.esContactable,
    pxContaxtable: sanitizedForm.esContactable,
    nombreResponsable: sanitizedForm.nombreResponsable,
    responsable_nombre: sanitizedForm.nombreResponsable,
    telefonoResponsable: sanitizedForm.telefonoResponsable,
    responsable_telefono: sanitizedForm.telefonoResponsable,
    correoResponsable: sanitizedForm.correoResponsable,
    responsable_correo: sanitizedForm.correoResponsable,
    avisoPrivacidad: avisoPrivacidadValor,
    aviso_privacidad: avisoPrivacidadValor,
    fechaRegistro: sanitizedForm.fechaRegistro,
    fecha_reg: sanitizedForm.fechaRegistro,
    tipoPaciente: sanitizedForm.tipoPaciente,
    TipoPX: sanitizedForm.tipoPaciente,
    estatus: sanitizedForm.estatus,
    Estatus: sanitizedForm.estatus,
    confirmacionAvisoPrivacidad: sanitizedForm.confirmacionAvisoPrivacidad,
    cAvisoPrivacidad: sanitizedForm.confirmacionAvisoPrivacidad
  };
}
