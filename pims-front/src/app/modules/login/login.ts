import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Auth, AUTH_KEY, LOCK_KEY } from '../../core/services/auth';
// PrimeNG imports
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { CardModule } from 'primeng/card';
import { PasswordModule } from 'primeng/password';
import { MessageModule } from 'primeng/message';
import { httpPost } from '../../core/utils/http-utils';
import { NotificationService } from '../../core/services/notification.service';

@Component({
  selector: 'app-login',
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
  templateUrl: './login.html',
  styleUrls: ['./login.scss']
})
export class Login {
  username = '';
  password = '';
  error = '';

  constructor(private auth: Auth, private router: Router, private notification: NotificationService) {}

  onSubmit(e: Event) {
    e.preventDefault();
    console.log(this.username, this.password);
    this.error = '';
    this.loginWithUtilities(this.username, this.password);
    // const ok = this.auth.login(this.username, this.password);
    // if (ok) {
      // after login, navigate to a protected route or root
    //  this.router.navigateByUrl('/');
    // } else {
     // this.error = 'Usuario o contraseña inválidos';
    //}
  }

  async loginWithUtilities(username: string, password: string) {
    const result = await this.auth.loginBackend(username, password, '/PIMS/AccesoWebApp?bnd=1');
    if (result.success && result.data?.success === true) {
      this.auth.notifyLoginSuccess(password);
      this.router.navigateByUrl('/dashboard');
      return { success: true, data: result.data };
    } else {
      this.error = 'Error en el servidor';
      this.notification.error('Error', (result as any)?.message || 'Error en el servidor');
      return { success: false, data: result.data };
    }
  }
}
