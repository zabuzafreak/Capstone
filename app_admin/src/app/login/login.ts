import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthenticationService } from '../authentication.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.html'
})
export class Login {

  credentials = {
    email: '',
    password: ''
  };

  account = {
    displayName: '',
    email: '',
    password: ''
  };

  loginMessage = '';
  registerMessage = '';

  constructor(private authService: AuthenticationService) {}

  private returnToPublicSite(token: string): void {
    window.location.href = `http://localhost:3000/auth/callback#token=${encodeURIComponent(token)}`;
  }

  onSubmit() {
    this.loginMessage = '';

    this.authService.login(this.credentials).subscribe({
      next: (res: any) => {
        console.log('Login success');
        this.authService.saveToken(res.token);

        this.returnToPublicSite(res.token);
      },
      error: (err) => {
        console.error('Login failed', err);
        this.loginMessage = err.error?.message || 'Login failed.';
      }
    });
  }

  onRegister() {
    this.registerMessage = '';

    this.authService.register(this.account).subscribe({
      next: (res: any) => {
        this.authService.saveToken(res.token);

        this.returnToPublicSite(res.token);
      },
      error: (err) => {
        console.error('Registration failed', err);
        this.registerMessage = err.error?.message || 'Registration failed.';
      }
    });
  }
}
