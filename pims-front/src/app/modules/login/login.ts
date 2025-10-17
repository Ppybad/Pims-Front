import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Auth } from '../../core/services/auth';
// PrimeNG imports
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { CardModule } from 'primeng/card';
import { PasswordModule } from 'primeng/password';
import { MessageModule } from 'primeng/message';
// sweetalert2 is used in original code; try to reference global Swal if available
declare const Swal: any;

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

  constructor(private auth: Auth, private router: Router) {}

  onSubmit(e: Event) {
    e.preventDefault();
    this.error = '';
    // call backend login
    this.auth.loginBackend(this.username, this.password).then((res: any) => {
      if (res && res.success === true) {
        // navigate to dashboard
        this.router.navigateByUrl('/dashboard');
    } else {
        const msg = res && res.data && res.data.message ? res.data.message : 'Usuario o contraseña inválidos';
        this.error = msg;
        if (typeof Swal !== 'undefined') Swal.fire(msg, '', 'error');
    }
    }).catch((err: any) => {
      this.error = 'Error en el servidor';
      if (typeof Swal !== 'undefined') Swal.fire('Error en el servidor', '', 'error');
    });
  }
}
