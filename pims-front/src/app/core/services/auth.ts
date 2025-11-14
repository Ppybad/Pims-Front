import { Injectable, signal } from '@angular/core';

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
    const ok = username.trim().length > 0 && password.trim().length > 0;
    this._authenticated.set(ok);
    localStorage.setItem(AUTH_KEY, ok ? '1' : '0');
    return ok;
  }

  logout() {
    this._authenticated.set(false);
    localStorage.setItem(AUTH_KEY, '0');
  }
}
