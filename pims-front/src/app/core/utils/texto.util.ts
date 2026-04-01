export function obtenerInicialesDesdeNombre(nombreCompleto: string): string {
  if (!nombreCompleto) {
    return '??';
  }
  const palabras = nombreCompleto.trim().split(/\s+/);
  if (palabras.length === 1) {
    return palabras[0].substring(0, 2).toUpperCase();
  }
  return (palabras[0].charAt(0) + palabras[1].charAt(0)).toUpperCase();
}

