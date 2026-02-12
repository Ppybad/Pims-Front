import { Injectable, signal, Inject, PLATFORM_ID, NgZone } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';
import { getBackendBaseUrl, loadRuntimeConfig } from '../runtime-config';

export const AUTH_KEY = 'pims_front_authenticated';
export const LOCK_KEY = 'pims_front_locked';
export const LOCK_START_KEY = 'pims_front_lock_start';

// ==========================================
// CONFIGURACIÓN DE TIEMPOS
// ==========================================
export const TIME_CONFIG = {
  // Tiempo de inactividad para bloquear la sesión (overlay)
  // Ejemplo: 5 minutos
  IDLE_MS: 5 * 60 * 1000, 
  
  // Tiempo máximo de sesión bloqueada antes de logout total (server timeout)
  // Ejemplo: 60 minutos (coincide con web.xml)
  SESSION_TIMEOUT_MS: 60 * 60 * 1000,

  // Eventos que se consideran "actividad"
  EVENTS: ['mousemove', 'keydown', 'click', 'scroll', 'touchstart']
};

@Injectable({
  providedIn: 'root'
})
export class Auth {
  public _authenticated = signal<boolean>(false);
  public _locked = signal<boolean>(false);
  
  // Guardamos la contraseña en memoria para validación rápida en bloqueo
  // Se pierde al refrescar, lo cual es correcto por seguridad.
  private _sessionPassword = '';

  private idleTimer: any = null;
  private sessionTimeoutTimer: any = null;
  private eventCleanupFns: (() => void)[] = [];
  private isBrowser: boolean;

  constructor(
    @Inject(PLATFORM_ID) platformId: Object,
    private router: Router,
    private ngZone: NgZone
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
    
    // Restaurar estado
    const saved = this.isBrowser ? localStorage.getItem(AUTH_KEY) : '0';
    const locked = this.isBrowser ? localStorage.getItem(LOCK_KEY) : '0';
    
    const isAuthenticated = saved === '1';
    this._authenticated.set(isAuthenticated);
    
    // Verificar si está bloqueado
    if (locked === '1') {
      this._locked.set(true);
      if (!this.checkSessionTimeout()) {
        // Si no ha expirado, restaurar el timer de sesión
        const startStr = localStorage.getItem(LOCK_START_KEY);
        if (startStr) {
          const start = parseInt(startStr, 10);
          
          // Calculamos el tiempo restante basado en SESSION_TIMEOUT_MS y IDLE_MS
          const maxLockDuration = Math.max(0, TIME_CONFIG.SESSION_TIMEOUT_MS - TIME_CONFIG.IDLE_MS);
          const remaining = maxLockDuration - (Date.now() - start);
          
          if (remaining > 0) {
            this.startSessionTimeoutTimer(remaining);
          } else {
            // Caso raro: expiró justo en este milisegundo
            this.logout();
            this.router.navigate(['/login']);
          }
        }
      }
    }

    // Si está autenticado y NO está bloqueado, iniciar monitoreo
    if (isAuthenticated && locked !== '1') {
      this.startIdleMonitoring();
    }
  }

  isLocked() {
    return this._locked();
  }

  isAuthenticated() {
    return this._authenticated();
  }

  // ==========================================
  // MÉTODOS DE GESTIÓN DE SESIÓN Y BLOQUEO
  // ==========================================

  /**
   * Se llama cuando el login es exitoso
   */
  notifyLoginSuccess(password?: string) {
    this._authenticated.set(true);
    this._locked.set(false);
    if (password) {
      this._sessionPassword = password;
    }
    if (this.isBrowser) {
      localStorage.setItem(AUTH_KEY, '1');
      localStorage.removeItem(LOCK_KEY);
      localStorage.removeItem(LOCK_START_KEY);
    }
    this.startIdleMonitoring();
  }

  /**
   * Valida la contraseña localmente si está disponible en memoria
   */
  validateLocalPassword(inputPassword: string): boolean {
    if (!this._sessionPassword) {
      console.log('ℹ️ Validación local no disponible: No hay contraseña en memoria. (Se requiere reloguearse o se refrescó la página)');
      return false;
    }
    const isValid = this._sessionPassword === inputPassword;
    if (isValid) {
      console.log('✅ Contraseña validada localmente en memoria.');
    } else {
      console.warn('❌ Contraseña local incorrecta.');
    }
    return isValid;
  }

  /**
   * Verifica si el tiempo de bloqueo excedió el timeout del servidor
   */
  checkSessionTimeout(): boolean {
    if (!this.isBrowser) return false;
    
    const startStr = localStorage.getItem(LOCK_START_KEY);
    if (!startStr) return false;

    const start = parseInt(startStr, 10);
    const now = Date.now();
    
    // El tiempo máximo en estado de bloqueo es la diferencia entre el timeout de sesión y el tiempo de inactividad
    // Ejemplo: Session=60m, Idle=5m. Se bloquea a los 5m. Le quedan 55m en bloqueo.
    const maxLockDuration = Math.max(0, TIME_CONFIG.SESSION_TIMEOUT_MS - TIME_CONFIG.IDLE_MS);

    if (now - start > maxLockDuration) {
      console.warn('⚠️ Sesión expirada por tiempo límite en bloqueo. Cerrando sesión...');
      this.logout();
      this.router.navigate(['/login']);
      return true;
    }
    return false;
  }

  private startSessionTimeoutTimer(duration: number) {
    this.stopSessionTimeoutTimer();
    console.log(`⏳ Iniciando timer de sesión: ${duration}ms restantes para logout automático.`);
    this.sessionTimeoutTimer = setTimeout(() => {
      this.ngZone.run(() => {
        console.warn('⚠️ Sesión expirada por tiempo límite (auto). Redirigiendo al login...');
        this.logout();
        this.router.navigate(['/login']);
      });
    }, duration);
  }

  private stopSessionTimeoutTimer() {
    if (this.sessionTimeoutTimer) {
      clearTimeout(this.sessionTimeoutTimer);
      this.sessionTimeoutTimer = null;
    }
  }

  /**
   * Se llama cuando se desbloquea la pantalla
   */
  notifyUnlockSuccess() {
    // Verificar timeout una última vez antes de desbloquear
    if (this.checkSessionTimeout()) return;

    this.stopSessionTimeoutTimer(); // Detener timer de logout automático
    this._locked.set(false);
    if (this.isBrowser) {
      localStorage.removeItem(LOCK_KEY);
      localStorage.removeItem(LOCK_START_KEY);
    }
    this.startIdleMonitoring();
  }

  /**
   * Bloquea la sesión manualmente o por inactividad
   */
  lockSession() {
    this.stopIdleMonitoring();
    this._locked.set(true);
    
    if (this.isBrowser) {
      localStorage.setItem(LOCK_KEY, '1');
      // Guardamos cuándo empezó el bloqueo para comparar con el timeout del server
      if (!localStorage.getItem(LOCK_START_KEY)) {
        localStorage.setItem(LOCK_START_KEY, String(Date.now()));
      }
    }

    // Iniciar timer para logout automático si no se desbloquea a tiempo
    // El tiempo restante es SESSION_TIMEOUT_MS - IDLE_MS (porque ya pasaron IDLE_MS)
    const remainingTime = Math.max(0, TIME_CONFIG.SESSION_TIMEOUT_MS - TIME_CONFIG.IDLE_MS);
    this.startSessionTimeoutTimer(remainingTime);
    
    // YA NO navegamos a /lock, usamos overlay
    // this.ngZone.run(() => { this.router.navigate(['/lock']); });
  }

  logout() {
    this.stopIdleMonitoring();
    this.stopSessionTimeoutTimer();
    this._authenticated.set(false);
    this._locked.set(false);
    this._sessionPassword = '';
    if (this.isBrowser) {
      localStorage.setItem(AUTH_KEY, '0');
      localStorage.removeItem(LOCK_KEY);
      localStorage.removeItem(LOCK_START_KEY);
      localStorage.removeItem('pims_front_return_url');
    }
  }

  // ==========================================
  // LÓGICA DE INACTIVIDAD (IDLE TIMER)
  // ==========================================

  public startIdleMonitoring() {
    if (!this.isBrowser) return;

    // Limpiar previos para evitar duplicados
    this.stopIdleMonitoring();

    // Configurar listeners de eventos
    const reset = () => this.resetIdleTimer();
    
    // Usamos NgZone.runOutsideAngular para que los eventos frecuentes (mousemove)
    // no disparen la detección de cambios de Angular constantemente
    this.ngZone.runOutsideAngular(() => {
      TIME_CONFIG.EVENTS.forEach(evt => {
        window.addEventListener(evt, reset);
        this.eventCleanupFns.push(() => window.removeEventListener(evt, reset));
      });
    });

    // Iniciar primer timer
    this.resetIdleTimer();
    console.log('🕒 Monitoreo de inactividad iniciado.');
  }

  public stopIdleMonitoring() {
    if (this.idleTimer) {
      clearTimeout(this.idleTimer);
      this.idleTimer = null;
    }
    
    this.eventCleanupFns.forEach(fn => fn());
    this.eventCleanupFns = [];
  }

  private resetIdleTimer() {
    if (this.idleTimer) {
      clearTimeout(this.idleTimer);
    }

    // Calcular el tiempo mínimo para disparar una acción (bloqueo o logout)
    // Normalmente IDLE_MS < SESSION_TIMEOUT_MS -> Se dispara IDLE_MS y bloquea
    // Si SESSION_TIMEOUT_MS <= IDLE_MS -> Se dispara SESSION_TIMEOUT_MS y hace logout directo
    const triggerTime = Math.min(TIME_CONFIG.IDLE_MS, TIME_CONFIG.SESSION_TIMEOUT_MS);

    // Timer para bloquear sesión o salir
    this.idleTimer = setTimeout(() => {
      // Si el tiempo configurado para sesión es menor o igual al de inactividad,
      // significa que la sesión expira antes (o al mismo tiempo) de que podamos bloquear.
      // En ese caso, logout directo.
      if (TIME_CONFIG.SESSION_TIMEOUT_MS <= TIME_CONFIG.IDLE_MS) {
        console.warn('🕒 Tiempo de sesión expirado (sin bloqueo previo). Logout directo.');
        this.logout();
        this.router.navigate(['/login']);
      } else {
        console.warn('🕒 Tiempo de inactividad alcanzado. Bloqueando sesión...');
        this.lockSession();
      }
    }, triggerTime);
  }

  // ... (métodos existentes login/loginBackend se mantienen abajo, o se usan para compatibilidad)

  login(username: string, password: string) {
    // minimal demo: accept any non-empty username/password
    const ok = username.trim().length > 0 && password.trim().length > 0;
    this._authenticated.set(ok);
    localStorage.setItem(AUTH_KEY, ok ? '1' : '0');
    return ok;
  }

  async loginBackend(username: string, password: string, endpoint = '/PIMS/AccesoWebApp?bnd=1') {
    try {
      // always load config and get backend base URL
      const base = await getBackendBaseUrl();
      // build full URL if endpoint is relative
      const fullUrl = endpoint.startsWith('http') || endpoint.startsWith('//') || !base
 ? endpoint : base.replace(/\/$/, '') + (endpoint.startsWith('/') ? endpoint : '/' + endpoint);

      const resp = await fetch(fullUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ usuario: username, contrasena: password })
      });

      if (!resp.ok) {
        return { success: false, message: 'Network error', status: resp.status };
      }
      const text = await resp.text();
      let data: any;

      try { data = JSON.parse(text); } catch (e) {
        // fallback to eval-like parsing if server returns non-strict JSON
        // eslint-disable-next-line no-eval

        data = Function('return (' + text + ')')();
      }
      if (data && data.success === true) {
        this._authenticated.set(true);
        localStorage.setItem(AUTH_KEY, '1');
        sessionStorage.setItem('usuario', String(data.idUsuario || ''));
        sessionStorage.setItem('idpuesto', String(data.idpuesto || ''));
        return { success: true, data };
      }
      return { success: false, data };
    } catch (err) {
      console.error('loginBackend error', err);
      return { success: false, error: String(err) };
    }
  }
}
