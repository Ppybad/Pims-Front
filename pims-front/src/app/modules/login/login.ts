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
  endpoint = '/PIMS/';
  endpointAccesoWebApp = '/AccesoWebApp';
  bnd = 1;

  constructor(private auth: Auth, private router: Router, private notification: NotificationService) {}

  onSubmit(e: Event) {
    e.preventDefault();
    console.log(this.username, this.password);
    this.error = '';
    this.loginWithUtilities(this.username, this.password);
  }

  async loginWithUtilities(username: string, password: string) {
    const endpoint = this.endpoint + this.endpointAccesoWebApp + '?bnd=' + this.bnd;
    const result = await this.auth.loginBackend(username, password, endpoint);
    if (result.success && result.data?.success === true) {
      this.auth.notifyLoginSuccess(password);
      this.router.navigateByUrl('/dashboard');
      return { success: true, data: result.data };
    } else {
      this.error = 'Error en el servidor';
      this.notification.error('Error', (result as any)?.message || this.error);
      return { success: false, data: result.data };
    }
  }
}
