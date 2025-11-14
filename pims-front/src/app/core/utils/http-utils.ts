import { getBackendBaseUrl } from '../runtime-config';

export interface HttpRequestOptions {
  endpoint: string;
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  headers?: Record<string, string>;
  body?: any;
  useFormData?: boolean; // Para enviar como application/x-www-form-urlencoded
  parseResponse?: boolean; // Si debe parsear la respuesta como JSON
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
      'X-Requested-With': 'XMLHttpRequest', // ✅ CRÍTICO: Header requerido por el backend
      'Connection': 'keep-alive' // ✅ CRÍTICO: Coincidir con JSP
    };
    
    // Preparar el body según el tipo
    let requestBody: string | FormData | undefined;
    
    if (options.body) {
      if (options.useFormData) {
        // Para application/x-www-form-urlencoded
        defaultHeaders['Content-Type'] = 'application/x-www-form-urlencoded';
        if (options.body instanceof URLSearchParams) {
          requestBody = options.body.toString();
        } else {
          requestBody = new URLSearchParams(options.body).toString();
        }
      } else {
        // Para JSON
        defaultHeaders['Content-Type'] = 'application/json';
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

    // Verificar si la respuesta es exitosa
    if (!response.ok) {
      return {
        success: false,
        message: 'Network error',
        status: response.status
      };
    }

    // Obtener el texto de la respuesta
    const responseText = await response.text();
    
    // Parsear la respuesta si se solicita (por defecto true)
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
    console.error('httpRequest error:', error);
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