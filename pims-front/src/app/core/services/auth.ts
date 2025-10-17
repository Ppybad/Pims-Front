import { Injectable, signal } from '@angular/core';
import { getBackendBaseUrl, loadRuntimeConfig } from '../runtime-config';

const AUTH_KEY = 'pims_front_authenticated';

@Injectable({
  providedIn: 'root'
})
export class Auth {
  private _authenticated = signal<boolean>(false);

  constructor() {
    const saved = localStorage.getItem(AUTH_KEY);
    this._authenticated.set(saved === '1');
  }

  isAuthenticated() {
    return this._authenticated();
  }

  login(username: string, password: string) {
    // minimal demo: accept any non-empty username/password
    console.log('login', username, password);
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
        ? endpoint
        : base.replace(/\/$/, '') + (endpoint.startsWith('/') ? endpoint : '/' + endpoint);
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

  logout() {
    this._authenticated.set(false);
    localStorage.setItem(AUTH_KEY, '0');
  }
}
