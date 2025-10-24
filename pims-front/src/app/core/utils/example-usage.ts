// EJEMPLO DE USO DE LAS HTTP UTILITIES
// Este archivo muestra cómo usar las funciones en diferentes servicios

import { httpRequest, httpGet, httpPost, httpPut, httpDelete } from './http-utils';

// ===== EJEMPLO 1: Replicar loginBackend usando httpPost =====
export async function loginWithUtilities(username: string, password: string) {
  const result = await httpPost(
    '/PIMS/AccesoWebApp?bnd=1',
    { usuario: username, contrasena: password },
    undefined, // headers por defecto
    true // useFormData = true para application/x-www-form-urlencoded
  );
  
  if (result.success && result.data?.success === true) {
    // Manejar login exitoso
    sessionStorage.setItem('usuario', String(result.data.idUsuario || ''));
    sessionStorage.setItem('idpuesto', String(result.data.idpuesto || ''));
    return { success: true, data: result.data };
  }
  
  return { success: false, data: result.data };
}

// ===== EJEMPLO 2: GET request simple =====
export async function obtenerUsuarios() {
  return await httpGet('/api/usuarios');
}

// ===== EJEMPLO 3: POST con JSON =====
export async function crearUsuario(usuario: any) {
  return await httpPost('/api/usuarios', usuario); // Por defecto envía JSON
}

// ===== EJEMPLO 4: PUT para actualizar =====
export async function actualizarUsuario(id: number, usuario: any) {
  return await httpPut(`/api/usuarios/${id}`, usuario);
}

// ===== EJEMPLO 5: DELETE =====
export async function eliminarUsuario(id: number) {
  return await httpDelete(`/api/usuarios/${id}`);
}

// ===== EJEMPLO 6: Request personalizado con headers específicos =====
export async function buscarUsuarios(filtros: any) {
  return await httpRequest({
    endpoint: '/api/usuarios/buscar',
    method: 'POST',
    body: filtros,
    headers: {
      'Authorization': 'Bearer ' + localStorage.getItem('token'),
      'X-Custom-Header': 'valor-personalizado'
    }
  });
}

// ===== EJEMPLO 7: Request con FormData para archivos =====
export async function subirArchivo(archivo: File, datos: any) {
  const formData = new FormData();
  formData.append('archivo', archivo);
  formData.append('datos', JSON.stringify(datos));
  
  return await httpRequest({
    endpoint: '/api/archivos/subir',
    method: 'POST',
    body: formData,
    // No especificar Content-Type para FormData, el navegador lo hace automáticamente
  });
}

// ===== EJEMPLO 8: Request que no parsea JSON =====
export async function obtenerReporte() {
  return await httpRequest({
    endpoint: '/api/reportes/excel',
    method: 'GET',
    parseResponse: false // Devuelve el texto sin parsear
  });
}