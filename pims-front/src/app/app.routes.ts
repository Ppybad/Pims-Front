import { Routes } from '@angular/router';
import { provideRouter } from '@angular/router';
import { MainLayout } from './layouts/main-layout/main-layout';
import { Clientes } from './modules/clientes/clientes';
import { Dashboard } from './modules/dashboard/dashboard';
import { Login } from './modules/login/login';
import { LockScreen } from './modules/lock-screen/lock-screen';
import { authGuard } from './core/services/auth.guard';
import { NuevosRegistros } from './modules/nuevos-registros/nuevos-registros';
import { VigenciaPacientes } from './modules/vigencia-pacientes/vigencia-pacientes';
import { Nutricion } from './modules/nutricion/nutricion';
import { SeguimientoPrueba } from './modules/seguimiento-prueba/seguimiento-prueba';
import { Psicologia } from './modules/psicologia/psicologia';
import { Pruebas } from './modules/pruebas/pruebas';
import { RecoleccionMedicamento } from './modules/recoleccion-medicamento/recoleccion-medicamento';
import { Reportes } from './modules/reportes/reportes';
import { Usuarios } from './modules/usuarios/usuarios';
import { IndicadoresPimsGeneral } from './modules/indicadores-pims-general/indicadores-pims-general';
import { IndicadoresPimsSede } from './modules/indicadores-pims-sede/indicadores-pims-sede';
import { IndicadoresPimsDescarga } from './modules/indicadores-pims-descarga/indicadores-pims-descarga';

export const routes: Routes = [
   { path: 'login', component: Login },
   { path: 'lock', component: LockScreen },
  {
    path: '',
    component: MainLayout,
    canActivate: [authGuard],
    children: [
      { path: 'dashboard', component: Dashboard },
      { path: 'clientes', component: Clientes },
      { path: 'nuevos-registros', component: NuevosRegistros },
      { path: 'vigencia-pacientes', component: VigenciaPacientes },
      { path: 'seguimiento-prueba', component: SeguimientoPrueba },
      { path: 'nutricion', component: Nutricion },
      { path: 'psicologia', component: Psicologia },
      { path: 'pruebas', component: Pruebas },
      { path: 'recoleccion-medicamento', component: RecoleccionMedicamento },
      { path: 'reportes', component: Reportes },
      { path: 'usuarios', component: Usuarios },
      { path: 'indicadores-pims-general', component: IndicadoresPimsGeneral },
      { path: 'indicadores-pims-sede', component: IndicadoresPimsSede },
      { path: 'indicadores-pims-descarga', component: IndicadoresPimsDescarga },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
    ]
  },
  { path: '**', redirectTo: 'login' }
];
