import { Routes } from '@angular/router';
import { provideRouter } from '@angular/router';
import { Login } from './modules/login/login';

export const routes: Routes = [
	{ path: 'login', component: Login },
	// redirect any unknown path to login
	{ path: '', redirectTo: 'login', pathMatch: 'full' },
	{ path: '**', redirectTo: 'login' }
];
