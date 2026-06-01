import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { DeliveryService } from '../../core/services/delivery.service';
import { NotificationService } from '../../core/services/notification.service';

@Component({
  selector: 'app-auth',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <section class="auth-page">
      <div class="auth-card">
        <div class="auth-card__header">
          <p class="eyebrow">QuickCrave Logistics</p>
          <h1>{{ isLogin ? 'Agent Login' : 'Join as Agent' }}</h1>
          <p class="muted">Access the delivery portal to manage your orders and track deliveries.</p>
        </div>

        <form (submit)="handleSubmit($event)" class="auth-form">
          <div class="form-grid" *ngIf="!isLogin">
            <div class="input-group">
              <label>Full Name</label>
              <div class="input-wrapper">
                <i class="fas fa-user"></i>
                <input type="text" [(ngModel)]="formData.name" name="name" placeholder="Full name" required>
              </div>
            </div>
            <div class="input-group">
              <label>Mobile</label>
              <div class="input-wrapper">
                <i class="fas fa-phone"></i>
                <input type="text" [(ngModel)]="formData.mobile" name="mobile" placeholder="Mobile number" required>
              </div>
            </div>
          </div>

          <div class="input-group">
            <label>Email Address</label>
            <div class="input-wrapper">
              <i class="fas fa-envelope"></i>
              <input type="email" [(ngModel)]="formData.email" name="email" placeholder="Email address" required>
            </div>
          </div>

          <div class="input-group">
            <label>{{ isLogin ? 'Secure Key' : 'Create Password' }}</label>
            <div class="input-wrapper">
              <i class="fas fa-lock"></i>
              <input type="password" [(ngModel)]="formData.password" name="password" placeholder="Password" required>
            </div>
          </div>

          <div *ngIf="error" class="error-banner">
            <i class="fas fa-exclamation-circle"></i>
            <span>{{ error }}</span>
          </div>

          <button type="submit" class="btn-primary" [disabled]="loading">
            {{ loading ? 'Processing...' : (isLogin ? 'Enter Workspace' : 'Create Agent Account') }}
          </button>

          <p class="switch-auth">
            {{ isLogin ? 'New to QuickCrave Logistics?' : 'Already have an account?' }}
            <a href="javascript:void(0)" (click)="isLogin = !isLogin">
              {{ isLogin ? 'Create Agent Account' : 'Log in' }}
            </a>
          </p>
        </form>

        <div class="auth-footer">
          Authorized Bakery Partners Only • v1.2
        </div>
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
      padding: 50px;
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
      text-align: center;
    }
    .auth-card__header h1 {
      text-align: center;
    }
    .muted {
      color: rgba(255,255,255,0.7);
      text-align: center;
      margin-bottom: 30px;
    }
    .auth-form {
      display: flex;
      flex-direction: column;
      gap: 15px;
    }
    .form-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 15px;
    }
    .input-group label {
      display: block;
      font-weight: 600;
      margin-bottom: 8px;
      font-size: 0.9rem;
    }
    .input-wrapper {
      background: rgba(255,255,255,0.08);
      border: 1px solid rgba(255,255,255,0.15);
      border-radius: 12px;
      display: flex;
      align-items: center;
      padding: 0 15px;
      transition: border 0.3s, transform 0.3s;
    }
    .input-wrapper:focus-within {
      border-color: var(--color-secondary);
      transform: translateY(-2px);
    }
    .input-wrapper i {
      color: var(--color-secondary);
      margin-right: 12px;
    }
    .input-wrapper input {
      flex: 1;
      background: transparent !important;
      border: none !important;
      padding: 12px 0;
      color: var(--color-white) !important;
      font-size: 1rem;
      outline: none;
      width: 100%;
      min-width: 0;
      box-shadow: none !important;
      appearance: none;
      -webkit-appearance: none;
    }
    input:-webkit-autofill,
    input:-webkit-autofill:hover, 
    input:-webkit-autofill:focus {
      -webkit-text-fill-color: var(--color-white) !important;
      -webkit-box-shadow: 0 0 0px 1000px transparent inset !important;
      background-color: transparent !important;
      transition: background-color 5000s ease-in-out 0s;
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
      font-size: 0.9rem;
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
    .btn-primary:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
    .switch-auth {
      text-align: center;
      margin-top: 15px;
      color: rgba(255,255,255,0.8);
      font-size: 0.9rem;
    }
    .switch-auth a {
      color: var(--color-secondary);
      font-weight: 600;
      text-decoration: none;
      margin-left: 5px;
    }
    .switch-auth a:hover {
      text-decoration: underline;
    }
    .auth-footer {
      text-align: center;
      margin-top: 25px;
      font-size: 0.8rem;
      color: rgba(255,255,255,0.5);
    }
  `]
})
export class AuthComponent {
  isLogin = true;
  loading = false;
  error = '';
  formData = {
    name: '',
    email: '',
    password: '',
    mobile: ''
  };

  constructor(
    private deliveryService: DeliveryService,
    private router: Router,
    private notificationService: NotificationService
  ) { }

  handleSubmit(event: Event) {
    event.preventDefault();
    this.loading = true;
    this.error = '';

    const body = this.isLogin
      ? { email: this.formData.email, password: this.formData.password }
      : this.formData;

    const authObs = this.isLogin
      ? this.deliveryService.login(body)
      : this.deliveryService.signup(body);

    authObs.subscribe({
      next: (res) => {
        if (this.isLogin) {
          const agent = {
            id: res.agent._id,
            agentId: res.agent.agentId,
            name: res.agent.name,
            role: 'Delivery Agent'
          };
          localStorage.setItem('deliveryAgent', JSON.stringify(agent));
          this.router.navigate(['/dashboard']);
        } else {
          this.notificationService.show('Registration successful! Please login.', 'success');
          this.isLogin = true;
        }
        this.loading = false;
      },
      error: (err) => {
        this.error = err.error?.message || 'Authentication error. Please check your credentials.';
        this.loading = false;
      }
    });
  }
}
