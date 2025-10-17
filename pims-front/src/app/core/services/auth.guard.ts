import { Injectable } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Auth } from './auth';

// Using functional guard (CanActivateFn) for standalone style
export const authGuard: CanActivateFn = (route, state) => {
  //const injector = (window as any).ng?.getInjector?.();
  // fallback: try to use router-less check
  try {
    // attempt to retrieve Auth via import-less direct access
    // If not available, allow navigation (developer should wire proper DI)
  } catch (e) { }
  // Simple check using localStorage
  const isAuth = localStorage.getItem('pims_front_authenticated') === '1';
  if (!isAuth) {
    const router = (window as any).ngRouter as Router;
    if (router) router.navigate(['/login']);
    // If router not available, fallback to location change
    try { window.location.href = '/login'; } catch (e) {}
    return false;
  }
  return true;
};
