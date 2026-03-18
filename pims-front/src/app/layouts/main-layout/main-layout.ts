import { Component, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { Menubar } from '../../shared/menubar/menubar';
import { Sidebar } from '../../shared/sidebar/sidebar';
import { MenuItem } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { Auth } from '../../core/services/auth';
import { LockScreen } from '../../modules/lock-screen/lock-screen';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, Menubar, Sidebar, LockScreen, ToastModule],
  templateUrl: './main-layout.html',
  styleUrls: ['./main-layout.scss']
})
export class MainLayout {
  sidebarVisible = true;
  menuItems: MenuItem[] = [];

  constructor(public auth: Auth) {
    this.menuItems = [
      { label: 'Dashboard', icon: 'pi pi-home', routerLink: '/dashboard' },
      { label: 'Clientes', icon: 'pi pi-users', routerLink: '/clientes' },
      { label: 'Nuevos Registros', icon: 'pi pi-user-plus', routerLink: '/nuevos-registros' },
      { label: 'Vigencia Pacientes', icon: 'pi pi-clock', routerLink: '/vigencia-pacientes' },
      { label: 'Seguimiento Prueba', icon: 'pi pi-search', routerLink: '/seguimiento-prueba' },
      { label: 'Nutrición', icon: 'pi pi-apple', routerLink: '/nutricion' },
      { label: 'Psicología', icon: 'pi pi-heart', routerLink: '/psicologia' },
      { label: 'Pruebas', icon: 'pi pi-check-circle', routerLink: '/pruebas' },
      { label: 'Recolección Med', icon: 'pi pi-box', routerLink: '/recoleccion-medicamento' },
      { label: 'Reportes', icon: 'pi pi-file', routerLink: '/reportes' },
      { label: 'Usuarios', icon: 'pi pi-user-edit', routerLink: '/usuarios' },
      { label: 'Indicadores PIMS', icon: 'pi pi-chart-bar', routerLink: '/indicadores-pims-general' },
      { label: 'Ind. Sede', icon: 'pi pi-building', routerLink: '/indicadores-pims-sede' },
      { label: 'Ind. Descarga', icon: 'pi pi-download', routerLink: '/indicadores-pims-descarga' }
    ];
  }

  toggleSidebar() {
    this.sidebarVisible = !this.sidebarVisible;
  }
}
