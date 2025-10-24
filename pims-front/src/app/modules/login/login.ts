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
    this.error = '';
    

    this.loginWithUtilities(this.username, this.password);
    // call backend login
   // this.auth.loginBackend(this.username, this.password).then((res: any) => {
     // if (res && res.success === true) {
        // navigate to dashboard
   //     this.router.navigateByUrl('/dashboard');
   // } else {
    //    const msg = res && res.data && res.data.message ? res.data.message : 'Usuario o contraseña inválidos';
     //   this.error = msg;
     //   if (typeof Swal !== 'undefined') Swal.fire(msg, '', 'error');
   // }
   // }).catch((err: any) => {
    //  this.error = 'Error en el servidor';
     // if (typeof Swal !== 'undefined') Swal.fire('Error en el servidor', '', 'error');
    //});
  }

  async loginWithUtilities(username: string, password: string) {
    const AUTH_KEY = 'pims_front_authenticated';
    const result = await httpPost(
      '/PIMS/AccesoWebApp?bnd=1',
      { usuario: username, contrasena: password },
      undefined, // headers por defecto
      true // useFormData = true para application/x-www-form-urlencoded
    );
    
    if (result.success && result.data?.success === true) {
      // Manejar login exitoso
      this.auth._authenticated.set(true);
      localStorage.setItem(AUTH_KEY, '1');
      sessionStorage.setItem('usuario', String(result.data.idUsuario || ''));
      sessionStorage.setItem('idpuesto', String(result.data.idpuesto || ''));
      this.router.navigateByUrl('/dashboard');
      return { success: true, data: result.data };
  }else{
    this.error = 'Error en el servidor';
    if (typeof Swal !== 'undefined') Swal.fire('Error en el servidor', '', 'error');
  }
  
  return { success: false, data: result.data };
}
}
