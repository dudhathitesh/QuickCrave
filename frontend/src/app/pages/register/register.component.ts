import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { Router, RouterModule } from '@angular/router';
import { NotificationService } from '../../core/services/notification.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  template: `
    <section class="auth-page">
      <div class="auth-card">
        <div class="auth-card__header">
          <p class="eyebrow">Create account</p>
          <h1>QuickCrave member</h1>
          <p class="muted">Sign up in seconds to start collecting rewards and tracking your favourite bakes.</p>
        </div>

        <form [formGroup]="registerForm" (ngSubmit)="onSubmit()" class="auth-form">
          <div class="input-group" [class.invalid]="registerForm.get('name')?.invalid && registerForm.get('name')?.touched">
            <label for="name">Full name</label>
            <div class="input-wrapper">
              <i class="fas fa-user"></i>
              <input id="name" type="text" placeholder="Full name" formControlName="name">
            </div>
            <small *ngIf="registerForm.get('name')?.invalid && registerForm.get('name')?.touched">
              Name is required.
            </small>
          </div>

          <div class="input-group" [class.invalid]="registerForm.get('email')?.invalid && registerForm.get('email')?.touched">
            <label for="email">Email address</label>
            <div class="input-wrapper">
              <i class="fas fa-envelope"></i>
              <input id="email" type="email" placeholder="Email address" formControlName="email">
            </div>
            <small *ngIf="registerForm.get('email')?.invalid && registerForm.get('email')?.touched">
              Please enter a valid email.
            </small>
          </div>

          <div class="input-group" [class.invalid]="registerForm.get('contactNumber')?.invalid && registerForm.get('contactNumber')?.touched">
            <label for="contactNumber">Contact number</label>
            <div class="input-wrapper">
              <i class="fas fa-phone"></i>
              <input id="contactNumber" type="text" placeholder="Contact number" formControlName="contactNumber">
            </div>
            <small *ngIf="registerForm.get('contactNumber')?.invalid && registerForm.get('contactNumber')?.touched">
              Contact number is required.
            </small>
          </div>

          <div class="input-group" [class.invalid]="registerForm.get('password')?.invalid && registerForm.get('password')?.touched">
            <label for="password">Password</label>
            <div class="input-wrapper">
              <i class="fas fa-lock"></i>
              <input id="password" type="password" placeholder="Password" formControlName="password">
            </div>
            <small *ngIf="registerForm.get('password')?.invalid && registerForm.get('password')?.touched">
              Password must be at least 6 characters.
            </small>
          </div>

          <div *ngIf="error" class="error-banner">
            <i class="fas fa-exclamation-circle"></i>
            <span>{{ error }}</span>
          </div>

          <button type="submit" class="btn-primary" [disabled]="!registerForm.valid">
            Create account
          </button>

          <p class="switch-auth">
            Already have an account?
            <a routerLink="/login">Log in</a>
          </p>
        </form>
      </div>
    </section>
  `,
  styles: [`
    :host {
      display: block;
      height: 100vh;
      overflow: hidden;
      background: radial-gradient(circle at top, rgba(255,255,255,0.15), rgba(0,0,0,0.75)),
                  url('../../../assets/bakery background.jpg') center/cover;
    }
    .auth-page {
      height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 0 20px;
    }
    .auth-card {
      background: rgba(15,15,15,0.92);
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
      font-size: 2.4rem;
      margin: 12px 0;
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
    .btn-primary:not(:disabled):hover {
      transform: translateY(-3px);
      box-shadow: 0 15px 25px rgba(0,0,0,0.3);
    }
    .switch-auth {
      text-align: center;
      margin-top: 10px;
      color: rgba(255,255,255,0.8);
    }
    .switch-auth a {
      color: var(--color-secondary);
      font-weight: 600;
    }
    @media (max-width: 768px) {
      .auth-page {
        padding: 60px 15px;
      }
      .auth-card {
        padding: 40px 25px;
      }
    }
  `]
})
export class RegisterComponent {
  registerForm: FormGroup;
  error: string = '';

  constructor(
    private fb: FormBuilder, 
    private authService: AuthService, 
    private router: Router,
    private notificationService: NotificationService
  ) {
    this.registerForm = this.fb.group({
      name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      contactNumber: ['', [Validators.required, Validators.pattern('^[0-9]{10}$')]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  onSubmit() {
    if (this.registerForm.valid) {
      this.authService.register(this.registerForm.value).subscribe({
        next: () => {
          this.notificationService.show('Account created successfully! Please log in ✨', 'success');
          this.router.navigate(['/login']);
        },
        error: (err) => {
          this.error = err.error?.message || 'Registration failed';
          this.notificationService.show(this.error, 'error');
        }
      });
    }
  }
}
