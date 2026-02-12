
/**
 * Utilidades para manejo de formularios y estandarización de payloads
 */

/**
 * Limpia y estandariza un objeto de datos (payload) para envío al backend.
 * - Elimina espacios en blanco de strings y convierte a mayúsculas.
 * - Convierte booleanos a '1' o '0'.
 * - Permite excluir campos específicos (ej. controles solo de UI).
 * 
 * @param rawValue Objeto con los valores del formulario (form.getRawValue())
 * @param excluirCampos Lista de claves a excluir del payload final
 * @returns Objeto limpio y estandarizado
 */
export function limpiarPayload(rawValue: any, excluirCampos: string[] = []): any {
  const payload: any = {};

  Object.keys(rawValue).forEach(key => {
    // Si el campo está en la lista de exclusión, lo saltamos
    if (excluirCampos.includes(key)) {
      return;
    }

    let valor = rawValue[key];

    // Regla: Strings -> Trim + UpperCase
    if (typeof valor === 'string') {
      valor = valor.trim().toUpperCase();
    }

    // Regla: Boolean -> '1' / '0'
    if (typeof valor === 'boolean') {
      valor = valor ? '1' : '0';
    }

    // Asignación directa (el nombre del campo ya debe coincidir con el backend)
    payload[key] = valor;
  });

  return payload;
}
