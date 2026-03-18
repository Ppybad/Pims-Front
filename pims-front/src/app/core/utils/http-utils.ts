import { getBackendBaseUrl } from '../runtime-config';
import { NotificationService } from '../services/notification.service';

export interface HttpRequestOptions {
  endpoint: string;
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  headers?: Record<string, string>;
  body?: any;
  useFormData?: boolean; // Para enviar como application/x-www-form-urlencoded
  parseResponse?: boolean; // Si debe parsear la respuesta como JSON
  responseEncoding?: string; // Charset esperado del backend (p.ej. 'ISO-8859-15')
}

export interface HttpResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  status?: number;
  error?: string;
}

/**
 * Función genérica para hacer peticiones HTTP al backend
 * Reutilizable en toda la aplicación
 */
export async function httpRequest<T = any>(options: HttpRequestOptions): Promise<HttpResponse<T>> {
  try {
    // Obtener la URL base del backend
    const base = await getBackendBaseUrl();
    
    // Construir URL completa si el endpoint es relativo
    const fullUrl = options.endpoint.startsWith('http') || 
                   options.endpoint.startsWith('//') || 
                   !base
      ? options.endpoint
      : base.replace(/\/$/, '') + (options.endpoint.startsWith('/') ? options.endpoint : '/' + options.endpoint);

    // Configurar headers por defecto
    const defaultHeaders: Record<string, string> = {
      'X-Requested-With': 'XMLHttpRequest',
      'Connection': 'keep-alive',
      'Accept': 'application/json, text/plain, */*',
      'Accept-Charset': 'UTF-8',
      'Content-Type': 'application/json; charset=UTF-8'
    };
    
    // Preparar el body según el tipo
    let requestBody: string | FormData | undefined;
    
    if (options.body) {
      if (options.useFormData) {
        // Para application/x-www-form-urlencoded
        // Usar UTF-8 para enviar parámetros (coincide con jQuery AJAX por defecto)
        defaultHeaders['Content-Type'] = 'application/x-www-form-urlencoded; charset=UTF-8';
        if (options.body instanceof URLSearchParams) {
          requestBody = options.body.toString();
        } else {
          requestBody = new URLSearchParams(options.body).toString();
        }
      } else {
        // Para JSON
        defaultHeaders['Content-Type'] = 'application/json; charset=UTF-8';
        requestBody = typeof options.body === 'string' ? options.body : JSON.stringify(options.body);
      }
    }

    // Combinar headers
    const finalHeaders = { ...defaultHeaders, ...options.headers };

    // Hacer la petición
    const response = await fetch(fullUrl, {
      method: options.method || 'GET',
      headers: finalHeaders,
      body: requestBody,
      credentials: 'include' // ✅ CRÍTICO: Incluir cookies de sesión
    });

    // Obtener el texto de la respuesta usando el charset correcto
    const buffer = await response.arrayBuffer();
    // Intentar detectar charset desde cabeceras; si no viene, usar el configurado o ISO-8859-15
    const contentType = response.headers.get('Content-Type') || '';
    const headerCharsetMatch = contentType.match(/charset=([^;]+)/i);
    // Preferir UTF-8 por defecto para la respuesta, permitir override via options.responseEncoding
    const charset = (headerCharsetMatch && headerCharsetMatch[1]) || options.responseEncoding || 'UTF-8';
    let responseText = '';
    try {
      const decoder = new TextDecoder(charset);
      responseText = decoder.decode(buffer);
    } catch (e) {
      // Fallback a UTF-8 si el navegador no soporta el charset indicado
      const decoder = new TextDecoder('utf-8');
      responseText = decoder.decode(buffer);
    }
    
    if (!response.ok) {
      let msg = response.statusText || 'Error en la solicitud';
      try {
        const jsonErr = JSON.parse(responseText);
        msg = jsonErr.message || jsonErr.error || msg;
      } catch (_) {
      }
      if (response.status === 401) msg = 'Sesión expirada o credenciales inválidas';
      else if (response.status === 403) msg = 'Acceso denegado';
      else if (response.status === 404) msg = 'Recurso no encontrado';
      else if (response.status >= 500) msg = 'Error del servidor';
      NotificationService.toastError(msg, 'Error');
      return {
        success: false,
        message: msg,
        status: response.status,
        error: msg
      };
    }

    let parsedData: any;
    if (options.parseResponse !== false) {
      try {
        parsedData = JSON.parse(responseText);
      } catch (e) {
        // Fallback para JSON no estricto (como en loginBackend)
        try {
          // eslint-disable-next-line no-eval
          parsedData = Function('return (' + responseText + ')')();
        } catch (evalError) {
          // Si no se puede parsear, devolver el texto tal como está
          parsedData = responseText;
        }
      }
    } else {
      parsedData = responseText;
    }

    return {
      success: true,
      data: parsedData,
      status: response.status
    };

  } catch (error) {
    NotificationService.toastError(String(error), 'Error');
    return {
      success: false,
      error: String(error)
    };
  }
}

/**
 * Funciones de conveniencia para métodos HTTP específicos
 */
export const httpGet = <T = any>(endpoint: string, headers?: Record<string, string>): Promise<HttpResponse<T>> => {
  return httpRequest<T>({ endpoint, method: 'GET', headers });
};

export const httpPost = <T = any>(endpoint: string, body?: any, headers?: Record<string, string>, useFormData = false): Promise<HttpResponse<T>> => {
  return httpRequest<T>({ endpoint, method: 'POST', body, headers, useFormData });
};

export const httpPut = <T = any>(endpoint: string, body?: any, headers?: Record<string, string>): Promise<HttpResponse<T>> => {
  return httpRequest<T>({ endpoint, method: 'PUT', body, headers });
};

export const httpDelete = <T = any>(endpoint: string, headers?: Record<string, string>): Promise<HttpResponse<T>> => {
  return httpRequest<T>({ endpoint, method: 'DELETE', headers });
};

export const httpPatch = <T = any>(endpoint: string, body?: any, headers?: Record<string, string>): Promise<HttpResponse<T>> => {
  return httpRequest<T>({ endpoint, method: 'PATCH', body, headers });
};
