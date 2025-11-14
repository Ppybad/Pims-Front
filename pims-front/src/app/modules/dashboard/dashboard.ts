import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { Auth } from '../../core/services/auth';
// Importar Chart.js
import Chart from 'chart.js/auto';
// PrimeNG imports
import { MenubarModule } from 'primeng/menubar';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { ChartModule } from 'primeng/chart';
import { TableModule } from 'primeng/table';
import { PanelMenuModule } from 'primeng/panelmenu';
// utils
import { httpPost } from '../../core/utils/http-utils';
//sweetalert2
declare const Swal: any;

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, MenubarModule, ButtonModule, CardModule, ChartModule, TableModule, PanelMenuModule],
  templateUrl: './dashboard.html',
  styleUrls: ['./dashboard.scss']
})
export class Dashboard {
  items: any[];
  menuItems: any[];
  sidebarVisible: boolean = true;
  activeItem: string = 'dashboard';
  chartData: any;
  chartOptions: any;
  transactions: any[];
  walletData: any[];
  error = '';

  constructor(private auth: Auth, private router: Router) {
    this.initChartData();
    
    this.items = [
      {
        label: 'Dashboard',
        icon: 'pi pi-fw pi-home',
        command: () => this.navigateTo('dashboard')
      },
      {
        label: 'Transacciones',
        icon: 'pi pi-fw pi-list',
        command: () => this.navigateTo('transactions')
      },
      {
        label: 'Cartera',
        icon: 'pi pi-fw pi-wallet',
        command: () => this.navigateTo('wallet')
      },
      {
        label: 'Clientes',
        icon: 'pi pi-fw pi-users',
        command: () => this.router.navigate(['/clientes'])
      },
      {
        label: 'Configuración',
        icon: 'pi pi-fw pi-cog',
        command: () => this.navigateTo('settings')
      }
    ];
    
    this.menuItems = [...this.items];
    
    this.transactions = [
      { id: '#1254', name: 'Amy Yelsner', coin: 'BTC', date: 'May 5th', process: 'Buy', amount: '3.005 BTC' },
      { id: '#2355', name: 'Anna Fali', coin: 'ETH', date: 'Mar 17th', process: 'Buy', amount: '0.050 ETH' },
      { id: '#1235', name: 'Stepen Show', coin: 'BTC', date: 'May 24th', process: 'Sell', amount: '3.050 BTC' },
      { id: '#2355', name: 'Anna Fali', coin: 'ETH', date: 'Mar 17th', process: 'Sell', amount: '0.050 ETH' },
      { id: '#2355', name: 'Anna Fali', coin: 'ETH', date: 'Mar 17th', process: 'Sell', amount: '0.050 ETH' }
    ];
    
    this.walletData = [
      { currency: 'BTC', percentage: 15 },
      { currency: 'ETH', percentage: 5 },
      { currency: 'GBP', percentage: 25 },
      { currency: 'EUR', percentage: 11 },
      { currency: 'USD', percentage: 29 },
      { currency: 'XAU', percentage: 15 }
    ];
  }

  navigateTo(section: string) {
    this.activeItem = section;
  }

  async validarDatos() {
     const result = await httpPost(
      '/PIMS/Cliente',
      { bnd: 46 },
      undefined, // headers por defecto
      true // useFormData = true para application/x-www-form-urlencoded
    );

     if (result.success && result.data?.success === true) {
      // Manejar login exitoso
      console.log(result.data);
      
  }else{
    console.log(2);
    this.error = 'Error en el servidor';
    if (typeof Swal !== 'undefined') Swal.fire('Error en el servidor', '', 'error');
  }
  return { success: false, data: result.data };
  }

  initChartData() {
    this.validarDatos();
    const documentStyle = getComputedStyle(document.documentElement);
    const textColor = documentStyle.getPropertyValue('--text-color') || '#495057';
    const textColorSecondary = documentStyle.getPropertyValue('--text-color-secondary') || '#6c757d';
    const surfaceBorder = documentStyle.getPropertyValue('--surface-border') || '#dee2e6';
    
    this.chartData = {
      labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'],
      datasets: [
        {
          label: 'Ingresos',
          data: [15000, 20000, 15000, 10000, 15000, 10000, 15000, 20000, 15000, 10000, 15000],
          backgroundColor: '#bbdefb',
          borderColor: '#2196f3',
          borderWidth: 1
        },
        {
          label: 'Gastos',
          data: [5000, 10000, 15000, 5000, 15000, 5000, 10000, 15000, 5000, 5000, 10000],
          backgroundColor: '#e0e0e0',
          borderColor: '#9e9e9e',
          borderWidth: 1
        }
      ]
    };

    this.chartOptions = {
      maintainAspectRatio: false,
      aspectRatio: 0.8,
      plugins: {
        legend: {
          labels: {
            color: textColor
          }
        }
      },
      scales: {
        x: {
          ticks: {
            color: textColorSecondary
          },
          grid: {
            color: surfaceBorder,
            drawBorder: false
          }
        },
        y: {
          ticks: {
            color: textColorSecondary
          },
          grid: {
            color: surfaceBorder,
            drawBorder: false
          }
        }
      }
    };
  }

  getColorForCurrency(currency: string): string {
    const colors: {[key: string]: string} = {
      'BTC': 'var(--orange-500)',
      'ETH': 'var(--blue-500)',
      'GBP': 'var(--green-500)',
      'EUR': 'var(--yellow-500)',
      'USD': 'var(--cyan-500)',
      'XAU': 'var(--purple-500)'
    };
    return colors[currency] || 'var(--primary-color)';
  }

  logout() {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
