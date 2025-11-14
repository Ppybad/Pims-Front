import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Auth } from '../../core/services/auth';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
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
    const ok = this.auth.login(this.username, this.password);
    if (ok) {
      // after login, navigate to a protected route or root
      this.router.navigateByUrl('/');
    } else {
      this.error = 'Usuario o contraseña inválidos';
    }
  }
}
