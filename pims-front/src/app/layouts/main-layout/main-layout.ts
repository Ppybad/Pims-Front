import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { Sidebar } from '../../shared/sidebar/sidebar';
import { Menubar } from '../../shared/menubar/menubar';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, Sidebar, Menubar],
  templateUrl: './main-layout.html',
  styleUrls: ['./main-layout.scss']
})
export class MainLayout {
  sidebarVisible = true;
  menuItems = [
    { label: 'Dashboard', icon: 'pi pi-fw pi-home', routerLink: '/dashboard' },
    { label: 'Clientes', icon: 'pi pi-fw pi-users', routerLink: '/clientes' },
    { label: 'Nuevos Registros', icon: 'pi pi-user', routerLink: '/nuevos-registros' },
    { label: 'Vigencia de pacientes', icon: 'pi pi-calendar', routerLink: '/vigencia-pacientes' },
    { label: 'Seguimiento de prueba', icon: 'pi pi-id-card', routerLink: '/seguimiento-prueba' },
    { label: 'Nutrición', icon: 'pi pi-apple', routerLink: '/nutricion' },
    { label: 'Psicologia', icon: 'pi pi-home', routerLink: '/psicologia' },
    { label: 'Pruebas', icon: 'pi pi-table', routerLink: '/pruebas' },
    { label: 'Recoleccion Medicamento', icon: 'pi pi-briefcase', routerLink: '/recoleccion-medicamento' },
    { label: 'Reportes', icon: 'pi pi-chart-line', routerLink: '/reportes' },
    { label: 'Usuarios', icon: 'pi pi-users', routerLink: '/usuarios' },
    { label: 'Indicadores PIMS GENERAL', icon: 'pi pi-chart-bar', routerLink: '/indicadores-pims-general' },
    { label: 'Indicadores PIMS SEDE', icon: 'pi pi-chart-bar', routerLink: '/indicadores-pims-sede' },
    { label: 'Indicadores PIMS DESCARGA', icon: 'pi pi-chart-bar', routerLink: '/indicadores-pims-descarga' }
  ];

  toggleSidebar() {
    this.sidebarVisible = !this.sidebarVisible;
  }
}