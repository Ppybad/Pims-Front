import { Component, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MenubarModule } from 'primeng/menubar';
import { ButtonModule } from 'primeng/button';
import { Auth, LOCK_KEY } from '../../core/services/auth';
import { Router } from '@angular/router';

@Component({
  selector: 'app-menubar',
  standalone: true,
  imports: [CommonModule, MenubarModule, ButtonModule],
  templateUrl: './menubar.html',
  styleUrls: ['./menubar.scss']
})
export class Menubar {
  @Output() toggleSidebar = new EventEmitter<void>();
  constructor(private auth: Auth, private router: Router) {}
  logout() {
    this.auth.logout();
    this.router.navigate(['/login']);
  }

  lock() {
    this.auth.lockSession();
  }
}
