import { Injectable } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Auth, AUTH_KEY, LOCK_KEY } from './auth';

// Using functional guard (CanActivateFn) for standalone style
export const authGuard: CanActivateFn = (route, state) => {
  //const injector = (window as any).ng?.getInjector?.();
  // fallback: try to use router-less check
  try {
    // attempt to retrieve Auth via import-less direct access
    // If not available, allow navigation (developer should wire proper DI)
  } catch (e) { }
  const isAuth = localStorage.getItem(AUTH_KEY) === '1';
  const isLocked = localStorage.getItem(LOCK_KEY) === '1';
  if (!isAuth) {
    const router = (window as any).ngRouter as Router;
    if (router) router.navigate(['/login']);
    try { window.location.href = '/login'; } catch (e) {}
    return false;
  }
  
  // El bloqueo ahora se maneja vía overlay en MainLayout, no redirección
  // Si está bloqueado, permitimos cargar la ruta de fondo, el overlay tapará todo.

  return true;
};
