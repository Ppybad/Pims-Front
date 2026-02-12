import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { CardModule } from 'primeng/card';
import { PasswordModule } from 'primeng/password';
import { MessageModule } from 'primeng/message';
import { Auth, AUTH_KEY, LOCK_KEY } from '../../core/services/auth';
import { httpPost } from '../../core/utils/http-utils';

@Component({
  selector: 'app-lock-screen',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    ButtonModule,
    InputTextModule,
    CardModule,
    PasswordModule,
    MessageModule
  ],
  templateUrl: './lock-screen.html',
  styleUrls: ['./lock-screen.scss']
})
export class LockScreen {
  constructor(private auth: Auth, private router: Router) {}

  unlock() {
    // Ya no validamos credenciales ni vamos al backend
    // Solo notificamos al Auth service para que verifique si la sesión sigue válida (tiempo)
    console.log('🔓 Desbloqueo manual solicitado.');
    this.auth.notifyUnlockSuccess();
  }

  logout() {
    this.auth.logout();
    this.router.navigateByUrl('/login');
  }
}

