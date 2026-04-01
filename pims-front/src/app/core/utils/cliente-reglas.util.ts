export const reglasNegocioCliente: { [key: string]: string[] } = {
  '3_2_27': ['divFechaConfirmacionDx', 'divFechaInicioTratamiento', 'divTorreControl', 'divFechaFolioAprobacion', 'divVigenciaFolio', 'divFechaVigencia', 'divDosificacion'],
  '3_2_28': ['campoPerfil2'],
  '4_2_27': ['divVigenciaFolio', 'divDosificacion'],
  '10_2_27': [],
  '10_2_28': ['campoPerfil2'],
  '5_3_27': ['divFechaInicioTratamiento', 'divFechaConfirmacionDx'],
  '5_4_27': ['divFechaInicioTratamiento', 'divFechaConfirmacionDx'],
  '5_4_28': [],
  '6_5_27': ['divFechaConfirmacionDx', 'divFechaInicioTratamiento', 'divTorreControl', 'divFechaSometimiento', 'divFechaFolioAprobacion', 'divVigenciaFolio', 'divFechaVigencia'],
  '6_5_28': [],
  '7_6_27': ['divFechaInicioTratamiento', 'divFechaConfirmacionDx'],
  '7_6_28': [],
  '1_10_27': [],
  '1_8_27': ['divFechaInicioTratamiento', 'divFechaConfirmacionDx', 'divDosificacion'],
  '1_9_27': ['divFechaInicioTratamiento', 'divFechaConfirmacionDx', 'divDosificacion'],
  '1_11_27': ['divFechaInicioTratamiento', 'divFechaConfirmacionDx', 'divDosificacion'],
  '1_24_27': ['divFechaInicioTratamiento', 'divFechaConfirmacionDx', 'divDosificacion'],
  '1_25_27': ['divFechaInicioTratamiento', 'divFechaConfirmacionDx', 'divDosificacion'],
  '1_8_28': [],
  '1_10_28': [],
  '11_16_27': ['bloqueCamposSeleccionadosGIL', 'divFechaInicioTratamiento', 'divFechaConfirmacionDx', 'divVigenciaFolio', 'divFechaFolioAprobacion', 'divTorreControl', 'divFechaVigencia', 'divDosificacion'],
  '11_16_28': ['bloqueCamposSeleccionadosGIL', 'divFolioCuponPruebas', 'divDosificacion'],
  '12_17_27': ['divFechaFolioAprobacion', 'divFechaInicioTratamiento', 'divVigenciaFolio', 'divFechaVigencia', 'divFechaSometimiento', 'divTorreControl', 'divFrecuaneciaAplicacion', 'divDosificacion', 'divPacientePediatrico'],
  '12_18_27': ['divFechaFolioAprobacion', 'divFechaInicioTratamiento', 'divVigenciaFolio', 'divFechaVigencia', 'divFechaSometimiento', 'divTorreControl', 'divFrecuaneciaAplicacion', 'divDosificacion', 'divPacientePediatrico'],
  '12_19_27': ['divFechaFolioAprobacion', 'divFechaInicioTratamiento', 'divVigenciaFolio', 'divFechaVigencia', 'divFechaSometimiento', 'divTorreControl', 'divFrecuaneciaAplicacion', 'divDosificacion', 'divPacientePediatrico'],
  '12_20_27': ['divFechaFolioAprobacion', 'divFechaInicioTratamiento', 'divVigenciaFolio', 'divFechaVigencia', 'divFechaSometimiento', 'divTorreControl', 'divFrecuaneciaAplicacion', 'divDosificacion', 'divPacientePediatrico'],
  '12_21_27': ['divFechaFolioAprobacion', 'divFechaInicioTratamiento', 'divVigenciaFolio', 'divFechaVigencia', 'divFechaSometimiento', 'divTorreControl', 'divFrecuaneciaAplicacion', 'divDosificacion', 'divPacientePediatrico'],
  '12_22_27': ['divFechaFolioAprobacion', 'divFechaInicioTratamiento', 'divVigenciaFolio', 'divFechaVigencia', 'divFechaSometimiento', 'divTorreControl', 'divFrecuaneciaAplicacion', 'divDosificacion', 'divPacientePediatrico'],
  '12_23_27': ['divFechaFolioAprobacion', 'divFechaInicioTratamiento', 'divVigenciaFolio', 'divFechaVigencia', 'divFechaSometimiento', 'divTorreControl', 'divFrecuaneciaAplicacion', 'divDosificacion', 'divPacientePediatrico'],
  '12_17_28': ['divPrimeraInmunoDerma'],
  '12_18_28': ['divPrimeraInmunoDerma'],
  '12_19_28': ['divPrimeraInmunoDerma'],
  '12_20_28': ['divPrimeraInmunoDerma'],
  '12_21_28': ['divPrimeraInmunoDerma'],
  '12_22_28': ['divPrimeraInmunoDerma'],
  '12_23_28': ['divPrimeraInmunoDerma'],
  '13_2_27': ['divDosificacion', 'divVigenciaFolio']
};

export const visibilidadToControlMap: { [key: string]: string | string[] } = {
  divFechaFolioAprobacion: 'fechaFolioAprobacion',
  divFechaInicioTratamiento: 'fechaInicioTratamiento',
  divVigenciaFolio: 'vigenciaFolio',
  divFechaConfirmacionDx: 'fechaDiagnostico',
  divFechaVigencia: 'fechaVigencia',
  divTorreControl: 'torreControl',
  divFolioCuponPruebas: 'folioCupon',
  divFechaFolioReceta: 'fechaFolioReceta',
  divFechaSometimiento: 'fechaSometimiento',
  divFolioPepmae: 'folioPepmae',
  divPrimeraInmunoDerma: 'primeraVezInmuno',
  divTMedicamentoReciAteriormente: 'medicamentoPrevio',
  divFrecuaneciaAplicacion: 'frecuenciaAplicacion',
  divPresentacionMedicamneto: 'idPresentacionMedicamento',
  divFrascosMedicamnetos: 'numeroFrascos',
  divJeringaPrellenada: 'jeringas',
  divOTROVig: 'otraVigencia',
  divDosificacion: 'dosificacion',
  divOTRODos: 'otraDosificacion',
  divPacientePediatrico: 'esPediatrico',
  divClasificaciones: 'clasificaciones',
  divFechaClasificacion: 'fechaClasificacion',
  divClasificacionClinica: 'clasificacionClinica',
  campoPerfil2: 'clasificacionRadios',
  bloqueCamposSeleccionadosGIL: ['diagnosticoGil', 'primeraVezEm'],
  bloqueCamposSeleccionados: ['diagnosticoOncologia', 'resultadoQ', 'resultadoGm', 'resultadoBm', 'resultadoTc', 'tratamientoOncologia'],
  divTratamientoC: ['tratamientoOncologia', 'dosisOncologia', 'tabletasPorDia'],
  divClasificasion: 'bndResometimiento',
  divCodigoAutorizacion: 'codigoAutorizacion',
  pacs: 'esContactable'
};

export function calcularEdad(valorFecha: string): string {
  if (!valorFecha) return '';
  const hoy = new Date();
  const fechaNacimiento = new Date(valorFecha);
  if (isNaN(fechaNacimiento.getTime())) return '';
  let edad = hoy.getFullYear() - fechaNacimiento.getFullYear();
  const diferenciaMeses = hoy.getMonth() - fechaNacimiento.getMonth();
  if (diferenciaMeses < 0 || (diferenciaMeses === 0 && hoy.getDate() < fechaNacimiento.getDate())) {
    edad--;
  }
  return edad >= 0 ? String(edad) : '';
}

export function calcularIniciales(nombre: string, apellidoPaterno: string, apellidoMaterno: string): string {
  const normalizar = (valor: string) =>
    String(valor || '')
      .trim()
      .normalize('NFD')
      .replace(/\p{Diacritic}/gu, '')
      .trim();

  const firstLetter = (s: string) => {
    const cleaned = normalizar(s);
    const match = cleaned.match(/[A-Za-zÁÉÍÓÚÜÑa-záéíóúüñ]/);
    return match ? match[0].toUpperCase() : '';
  };

  const i1 = firstLetter(nombre);
  const i2 = firstLetter(apellidoPaterno);
  const i3 = firstLetter(apellidoMaterno);
  return `${i1}${i2}${i3}`.trim();
}

export function sumarMeses(fechaStr: string, meses: number): string {
  if (!fechaStr) return '';
  const d = new Date(fechaStr + 'T18:00:00');
  if (isNaN(d.getTime())) return '';
  d.setMonth(d.getMonth() + meses);
  const year = d.getFullYear();
  const month = (d.getMonth() + 1).toString().padStart(2, '0');
  const day = d.getDate().toString().padStart(2, '0');
  return `${year}-${month}-${day}`;
}
