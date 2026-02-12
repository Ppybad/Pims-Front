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
    const result = await httpPost(
      '/PIMS/AccesoWebApp?bnd=1',
      { usuario: username, contrasena: password },
      undefined, // headers por defecto
      true // useFormData = true para application/x-www-form-urlencoded
    );

    if (result.success && result.data?.success === true) {
      // Manejar login exitoso
      sessionStorage.setItem('usuario', String(result.data.idUsuario || ''));
      sessionStorage.setItem('idpuesto', String(result.data.idpuesto || ''));
      sessionStorage.setItem('username', String(username || ''));
      
      this.auth.notifyLoginSuccess(password);
      
      this.router.navigateByUrl('/dashboard');
      return { success: true, data: result.data };
    } else {
    this.error = 'Error en el servidor';
    if (typeof Swal !== 'undefined') Swal.fire('Error en el servidor', '', 'error');
  }
  return { success: false, data: result.data };
}
}
