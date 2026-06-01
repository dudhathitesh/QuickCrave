import { Component, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { Router, RouterModule } from '@angular/router';
import { NotificationService } from '../../core/services/notification.service';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  template: `
    <section class="auth-page">
      <div class="auth-card">
        <div class="auth-card__header">
          <p class="eyebrow">Password Recovery</p>
          <h1 *ngIf="step === 'request'">Forgot Password?</h1>
          <h1 *ngIf="step === 'verify'">Verify OTP</h1>
          <h1 *ngIf="step === 'reset'">Reset Password</h1>
          <p class="muted" *ngIf="step === 'request'">Enter your email to receive a password reset OTP.</p>
          <p class="muted" *ngIf="step === 'verify'">Enter the 6-digit code sent to your email ({{email}}).</p>
          <p class="muted" *ngIf="step === 'reset'">Create a new secure password for your account.</p>
        </div>

        <!-- Step 1: Request OTP -->
        <form *ngIf="step === 'request'" [formGroup]="requestForm" (ngSubmit)="onRequestOTP()" class="auth-form">
          <div class="input-group" [class.invalid]="requestForm.get('email')?.invalid && requestForm.get('email')?.touched">
            <label for="email">Email address</label>
            <div class="input-wrapper">
              <i class="fas fa-envelope"></i>
              <input id="email" type="email" placeholder="Email address" formControlName="email">
            </div>
            <small *ngIf="requestForm.get('email')?.invalid && requestForm.get('email')?.touched">
              Please enter a valid email.
            </small>
          </div>
          <button type="submit" class="btn-primary" [disabled]="requestForm.invalid || loading">
            {{ loading ? 'Sending...' : 'Send OTP' }}
          </button>
        </form>

        <!-- Step 2: Verify OTP -->
        <form *ngIf="step === 'verify'" [formGroup]="verifyForm" (ngSubmit)="onVerifyOTP()" class="auth-form">
          <div class="input-group" [class.invalid]="verifyForm.get('otp')?.invalid && verifyForm.get('otp')?.touched">
            <label for="otp">OTP Code</label>
            <div class="input-wrapper">
              <i class="fas fa-key"></i>
              <input id="otp" type="text" placeholder="Enter 6-digit OTP" formControlName="otp" maxlength="6">
            </div>
            <small *ngIf="verifyForm.get('otp')?.invalid && verifyForm.get('otp')?.touched">
              Please enter the 6-digit OTP.
            </small>
          </div>
          <button type="submit" class="btn-primary" [disabled]="verifyForm.invalid || loading">
            {{ loading ? 'Verifying...' : 'Verify OTP' }}
          </button>
          <button type="button" class="btn-text" (click)="goToStep('request')">Back to Email</button>
        </form>

        <!-- Step 3: Reset Password -->
        <form *ngIf="step === 'reset'" [formGroup]="resetForm" (ngSubmit)="onResetPassword()" class="auth-form">
          <div class="input-group" [class.invalid]="resetForm.get('newPassword')?.invalid && resetForm.get('newPassword')?.touched">
            <label for="newPassword">New Password</label>
            <div class="input-wrapper">
              <i class="fas fa-lock"></i>
              <input id="newPassword" type="password" placeholder="New Password" formControlName="newPassword">
            </div>
            <small *ngIf="resetForm.get('newPassword')?.invalid && resetForm.get('newPassword')?.touched">
              Password must be at least 6 characters.
            </small>
          </div>

          <div class="input-group" [class.invalid]="resetForm.get('confirmPassword')?.invalid && resetForm.get('confirmPassword')?.touched">
            <label for="confirmPassword">Confirm Password</label>
            <div class="input-wrapper">
              <i class="fas fa-lock"></i>
              <input id="confirmPassword" type="password" placeholder="Confirm Password" formControlName="confirmPassword">
            </div>
            <small *ngIf="resetForm.hasError('mismatch') && resetForm.get('confirmPassword')?.touched">
              Passwords do not match.
            </small>
          </div>

          <button type="submit" class="btn-primary" [disabled]="resetForm.invalid || loading">
            {{ loading ? 'Resetting...' : 'Reset Password' }}
          </button>
        </form>

        <p class="switch-auth">
          Remember your password?
          <a routerLink="/login">Log In</a>
        </p>
      </div>
    </section>
  `,
  styles: [`
    :host {
      display: block;
      height: 100vh;
      overflow: hidden;
      background: radial-gradient(circle at top, rgba(255,255,255,0.2), rgba(0,0,0,0.65)),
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
      color: rgba(255,255,255,0.6);
      font-size: 0.95rem;
      line-height: 1.6;
      margin-bottom: 40px;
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
      margin-top: 10px;
    }
    .btn-primary:hover:not(:disabled) {
      transform: translateY(-3px);
      box-shadow: 0 15px 25px rgba(0,0,0,0.3);
    }
    .btn-primary:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
    .btn-text {
      background: transparent;
      border: none;
      color: var(--color-secondary);
      font-weight: 600;
      cursor: pointer;
      margin-top: 10px;
      text-decoration: underline;
    }
    .switch-auth {
      text-align: center;
      margin-top: 20px;
      color: rgba(255,255,255,0.8);
    }
    .switch-auth a {
      color: var(--color-secondary);
      font-weight: 600;
      text-decoration: none;
    }
    .switch-auth a:hover {
      text-decoration: underline;
    }
  `]
})
export class ForgotPasswordComponent {
  step: 'request' | 'verify' | 'reset' = 'request';
  loading = false;
  email = '';
  
  requestForm: FormGroup;
  verifyForm: FormGroup;
  resetForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private notificationService: NotificationService,
    private cdr: ChangeDetectorRef
  ) {
    this.requestForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]]
    });

    this.verifyForm = this.fb.group({
      otp: ['', [Validators.required, Validators.minLength(6), Validators.maxLength(6), Validators.pattern('^[0-9]*$')]]
    });

    this.resetForm = this.fb.group({
      newPassword: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required]]
    }, { validators: this.passwordMatchValidator });
  }

  passwordMatchValidator(g: FormGroup) {
    return g.get('newPassword')?.value === g.get('confirmPassword')?.value
      ? null : { 'mismatch': true };
  }

  goToStep(step: 'request' | 'verify' | 'reset') {
    this.step = step;
    this.cdr.detectChanges();
  }

  onRequestOTP() {
    if (this.requestForm.valid) {
      this.loading = true;
      this.email = this.requestForm.value.email;
      this.authService.forgotPassword(this.email).subscribe({
        next: (res) => {
          this.notificationService.show(res.message, 'success');
          this.goToStep('verify');
          this.loading = false;
        },
        error: (err) => {
          this.notificationService.show(err.error.message || 'Error sending OTP', 'error');
          this.loading = false;
        }
      });
    }
  }

  onVerifyOTP() {
    if (this.verifyForm.valid) {
      this.loading = true;
      const otp = this.verifyForm.value.otp;
      this.authService.verifyOTP(this.email, otp).subscribe({
        next: (res) => {
          this.notificationService.show(res.message, 'success');
          this.goToStep('reset');
          this.loading = false;
        },
        error: (err) => {
          this.notificationService.show(err.error.message || 'Invalid OTP', 'error');
          this.loading = false;
        }
      });
    }
  }

  onResetPassword() {
    if (this.resetForm.valid) {
      this.loading = true;
      const data = {
        email: this.email,
        otp: this.verifyForm.value.otp,
        newPassword: this.resetForm.value.newPassword
      };
      this.authService.resetPassword(data).subscribe({
        next: (res) => {
          this.notificationService.show(res.message, 'success');
          this.router.navigate(['/login']);
          this.loading = false;
        },
        error: (err) => {
          this.notificationService.show(err.error.message || 'Error resetting password', 'error');
          this.loading = false;
        }
      });
    }
  }
}
