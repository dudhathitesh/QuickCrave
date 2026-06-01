import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { Router, RouterModule } from '@angular/router';
import { NotificationService } from '../../core/services/notification.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  template: `
    <section class="auth-page">
      <div class="auth-card">
        <div class="auth-card__header">
          <p class="eyebrow">Security Access</p>
          <h1>Admin Portal Entry</h1>
          <p class="muted">Enter authorized credentials to access the QuickCrave management dashboard.</p>
        </div>

        <form [formGroup]="loginForm" (ngSubmit)="onSubmit()" class="auth-form">
          <div class="input-group" [class.invalid]="loginForm.get('username')?.invalid && loginForm.get('username')?.touched">
            <label for="username">Username</label>
            <div class="input-wrapper">
              <i class="fas fa-user-shield"></i>
              <input id="username" type="text" placeholder="Enter username" formControlName="username">
            </div>
            <small *ngIf="loginForm.get('username')?.invalid && loginForm.get('username')?.touched">
              Security ID is required.
            </small>
          </div>

          <div class="input-group" [class.invalid]="loginForm.get('password')?.invalid && loginForm.get('password')?.touched">
            <label for="password">Password</label>
            <div class="input-wrapper">
              <i class="fas fa-lock"></i>
              <input id="password" type="password" placeholder="Enter security key" formControlName="password">
            </div>
            <small *ngIf="loginForm.get('password')?.invalid && loginForm.get('password')?.touched">
              Security key is required.
            </small>
          </div>

          <div *ngIf="error" class="error-banner">
            <i class="fas fa-exclamation-circle"></i>
            <span>{{ error }}</span>
          </div>

          <button type="submit" class="btn-primary" [disabled]="!loginForm.valid">
            Verify & Entry
          </button>
        </form>
      </div>
    </section>
  `,
  styles: [`
    :host {
      display: block;
      height: 100vh;
      overflow: hidden;
      background: radial-gradient(circle at top, rgba(255,255,255,0.2), rgba(0,0,0,0.65)),
                  url('/bakery background.jpg') center/cover;
    }
    .auth-page {
      height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 0 20px;
    }
    .auth-card {
      background: rgba(15,15,15,0.9);
      backdrop-filter: blur(14px);
      padding: 60px 50px;
      color: var(--color-white);
      display: flex;
      flex-direction: column;
      justify-content: center;
      width: min(520px, 100%);
      border-radius: 32px;
      box-shadow: 0 25px 40px rgba(0,0,0,0.35);
    }
    .auth-card__header h1 {
      font-size: 2.5rem;
      margin: 10px 0;
      color: var(--color-secondary);
      font-family: var(--font-heading);
    }
    .eyebrow {
      letter-spacing: 4px;
      text-transform: uppercase;
      font-size: 0.85rem;
      color: rgba(255,255,255,0.6);
    }
    .muted {
      color: rgba(255,255,255,0.7);
      max-width: 420px;
    }
    .auth-form {
      margin-top: 35px;
      display: flex;
      flex-direction: column;
      gap: 20px;
    }
    .input-group label {
      display: block;
      font-weight: 600;
      margin-bottom: 8px;
      letter-spacing: 0.5px;
      color: var(--color-white);
    }
    .input-wrapper {
      background: rgba(255,255,255,0.08);
      border: 1px solid rgba(255,255,255,0.15);
      border-radius: 14px;
      display: flex;
      align-items: center;
      padding: 0 15px;
      transition: border 0.3s, transform 0.3s;
    }
    .input-wrapper:focus-within {
      border-color: var(--color-secondary);
      transform: translateY(-2px);
      box-shadow: 0 10px 30px rgba(0,0,0,0.25);
    }
    .input-wrapper i {
      color: var(--color-secondary);
      margin-right: 12px;
    }
    .input-wrapper input {
      flex: 1;
      background: transparent;
      border: none;
      padding: 14px 0;
      color: var(--color-white);
      font-size: 1rem;
      outline: none;
      width: 100%;
    }
    input:-webkit-autofill,
    input:-webkit-autofill:hover, 
    input:-webkit-autofill:focus {
      -webkit-text-fill-color: var(--color-white);
      -webkit-box-shadow: 0 0 0px 1000px transparent inset;
      background-color: transparent !important;
      transition: background-color 5000s ease-in-out 0s;
    }
    .input-group small {
      color: #ff9b9b;
      margin-top: 4px;
      display: block;
    }
    .input-group.invalid .input-wrapper {
      border-color: #ff9b9b;
    }
    .error-banner {
      display: flex;
      align-items: center;
      gap: 10px;
      background: rgba(255, 101, 101, 0.15);
      border: 1px solid rgba(255, 101, 101, 0.4);
      border-radius: 10px;
      padding: 12px 15px;
      color: #ff9b9b;
    }
    .btn-primary {
      border: none;
      border-radius: 999px;
      padding: 16px;
      font-size: 1rem;
      font-weight: 600;
      background: linear-gradient(120deg, var(--color-secondary), #f0b03c);
      color: #2e1c0f;
      cursor: pointer;
      transition: transform 0.3s, box-shadow 0.3s;
    }
    .btn-primary:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
  `]
})
export class LoginComponent {
  loginForm: FormGroup;
  error: string = '';

  constructor(
    private fb: FormBuilder, 
    private authService: AuthService, 
    private router: Router,
    private ns: NotificationService
  ) {
    this.loginForm = this.fb.group({
      username: ['', [Validators.required]],
      password: ['', Validators.required]
    });
  }

  onSubmit() {
    if (this.loginForm.valid) {
      this.authService.login(this.loginForm.value).subscribe({
        next: () => {
          this.ns.show('Welcome to Admin Panel ✨', 'success');
          this.router.navigate(['/dashboard']);
        },
        error: (err: any) => {
          this.error = err.error?.message || 'Verification failed';
          this.ns.show(this.error, 'error');
        }
      });
    }
  }
}
