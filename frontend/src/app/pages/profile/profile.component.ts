import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { OrderService } from '../../core/services/order.service';
import { AuthService } from '../../core/services/auth.service';
import { NotificationService } from '../../core/services/notification.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, RouterModule, ReactiveFormsModule],
  template: `
    <div class="profile-page">
      <div class="container">
        <!-- Dashboard Header -->
        <header class="dashboard-header">
          <div class="header-main">
            <div class="user-branding">
              <div class="avatar-ring">
                <div class="user-avatar">
                  {{ (authService.user$ | async)?.name?.charAt(0) }}
                </div>
              </div>
              <div class="welcome-text">
                <span class="greeting">Welcome back,</span>
                <h1>{{ (authService.user$ | async)?.name }}</h1>
                <p class="membership-badge">
                  <i class="fas fa-crown"></i> 
                  Premium Member since {{ (authService.user$ | async)?.createdAt | date:'MMMM yyyy' }}
                </p>
              </div>
            </div>
            <div class="header-actions">
              <button class="btn-outline" (click)="authService.logout()">
                <i class="fas fa-sign-out-alt"></i> Logout
              </button>
            </div>
          </div>

          <!-- Quick Stats Ribbon -->
          <div class="quick-stats">
            <div class="q-stat">
              <div class="stat-icon bg-gold"><i class="fas fa-shopping-bag"></i></div>
              <div class="stat-info">
                <span class="val">{{ totalItemsOrdered }}</span>
                <span class="lab">Items Ordered</span>
              </div>
            </div>
            <div class="q-stat">
              <div class="stat-icon bg-green"><i class="fas fa-wallet"></i></div>
              <div class="stat-info">
                <span class="val">{{ totalInvested | currency }}</span>
                <span class="lab">Total Spent</span>
              </div>
            </div>
            <div class="q-stat">
              <div class="stat-icon bg-blue"><i class="fas fa-piggy-bank"></i></div>
              <div class="stat-info">
                <span class="val">{{ totalSaved | currency }}</span>
                <span class="lab">Total Saved</span>
              </div>
            </div>
          </div>
        </header>

        <!-- Main Dashboard Layout -->
        <div class="dashboard-grid">
          <!-- Sidebar Navigation -->
          <aside class="dashboard-sidebar">
            <nav class="side-nav">
              <button [class.active]="activeTab === 'overview'" (click)="activeTab = 'overview'">
                <i class="fas fa-th-large"></i> Overview
              </button>
              <button [class.active]="activeTab === 'orders'" (click)="activeTab = 'orders'">
                <i class="fas fa-history"></i> Order History
              </button>
              <button [class.active]="activeTab === 'profile'" (click)="activeTab = 'profile'">
                <i class="fas fa-user-edit"></i> Profile Details
              </button>
              <button [class.active]="activeTab === 'security'" (click)="activeTab = 'security'">
                <i class="fas fa-shield-alt"></i> Security
              </button>
            </nav>
          </aside>

          <!-- Content Area -->
          <main class="dashboard-content">
            
            <!-- OVERVIEW TAB -->
            <div class="content-section" *ngIf="activeTab === 'overview'">
              <div class="section-header">
                <h2>Account Overview</h2>
                <p>Monitor your recent activity and account status</p>
              </div>

              <div class="info-cards-grid">
                <div class="info-card">
                  <div class="card-head">
                    <h3>Recent Order</h3>
                    <a (click)="activeTab = 'orders'" class="link-btn">View All</a>
                  </div>
                  <div class="card-body" *ngIf="orders.length > 0; else noRecent">
                    <div class="mini-order">
                      <div class="mo-info">
                        <span class="mo-id">#{{orders[0]._id.substring(orders[0]._id.length - 8).toUpperCase()}}</span>
                        <span class="mo-date">{{orders[0].createdAt | date:'mediumDate'}}</span>
                      </div>
                      <div class="mo-status" [class]="orders[0].status">{{orders[0].status | titlecase}}</div>
                      <div class="mo-price">{{orders[0].totalAmount | currency}}</div>
                    </div>
                  </div>
                  <ng-template #noRecent>
                    <div class="card-empty">No orders found.</div>
                  </ng-template>
                </div>

                <div class="info-card">
                  <div class="card-head">
                    <h3>Account Info</h3>
                    <a (click)="activeTab = 'profile'" class="link-btn">Edit</a>
                  </div>
                  <div class="card-body">
                    <div class="info-list">
                      <div class="info-item">
                        <span class="label">Email</span>
                        <span class="value">{{ (authService.user$ | async)?.email }}</span>
                      </div>
                      <div class="info-item">
                        <span class="label">Phone</span>
                        <span class="value">{{ (authService.user$ | async)?.contactNumber || 'Not set' }}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- ORDER HISTORY TAB -->
            <div class="content-section" *ngIf="activeTab === 'orders'">
              <div class="section-header">
                <div class="flex-row">
                  <div>
                    <h2>Order History</h2>
                    <p>Track and manage your past bakery orders</p>
                  </div>
                  <a routerLink="/delivery" class="btn-track">Track Live Orders</a>
                </div>
              </div>

              <div class="orders-container">
                <div *ngIf="loading" class="loader-box">
                  <div class="bakery-loader"></div>
                  <p>Fetching your delicious history...</p>
                </div>

                <div *ngIf="!loading && orders.length === 0" class="empty-state">
                  <div class="empty-art">🍪</div>
                  <h3>Hungry?</h3>
                  <p>Your order history is empty. Time to treat yourself!</p>
                  <a routerLink="/products" class="btn-primary">Browse Bakery</a>
                </div>

                <div class="order-list" *ngIf="!loading && orders.length > 0">
                  <div *ngFor="let order of orders" class="order-item-card">
                    <div class="order-main-info">
                      <div class="order-id-group">
                        <span class="oid">ORDER #{{order._id.substring(order._id.length - 8).toUpperCase()}}</span>
                        <span class="odate">{{order.createdAt | date:'mediumDate'}}</span>
                      </div>
                      <div class="order-summary">
                        <p>{{order.orderItems.length}} Items purchased</p>
                        <small>{{ getItemsSummary(order) }}</small>
                      </div>
                      <div class="order-status-tag" [class]="order.status">
                        {{order.status | titlecase}}
                      </div>
                      <div class="order-total">
                        {{order.totalAmount | currency}}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- PROFILE DETAILS TAB -->
            <div class="content-section" *ngIf="activeTab === 'profile'">
              <div class="section-header">
                <h2>Profile Details</h2>
                <p>Manage your personal information and contact details</p>
              </div>

              <div class="settings-card">
                <form [formGroup]="profileForm" (ngSubmit)="onUpdateProfile()" class="dashboard-form">
                  <div class="form-grid">
                    <div class="input-group">
                      <label>Full Name</label>
                      <input type="text" formControlName="name" placeholder="Your full name">
                    </div>
                    <div class="input-group">
                      <label>Email Address</label>
                      <input type="email" [value]="(authService.user$ | async)?.email" disabled class="disabled-input">
                      <small>Email cannot be changed</small>
                    </div>
                    <div class="input-group">
                      <label>Contact Number</label>
                      <input type="text" formControlName="contactNumber" placeholder="Your phone number">
                    </div>
                  </div>

                  <div class="form-actions">
                    <button type="submit" class="btn-primary" [disabled]="profileForm.invalid || updatingProfile">
                      {{ updatingProfile ? 'Saving...' : 'Save Changes' }}
                    </button>
                  </div>
                </form>
              </div>
            </div>

            <!-- SECURITY TAB -->
            <div class="content-section" *ngIf="activeTab === 'security'">
              <div class="section-header">
                <h2>Security Settings</h2>
                <p>Update your password to keep your account safe</p>
              </div>

              <div class="settings-card">
                <form [formGroup]="changePasswordForm" (ngSubmit)="onChangePassword()" class="dashboard-form">
                  <div class="input-group">
                    <label>Current Password</label>
                    <input type="password" formControlName="currentPassword" placeholder="••••••••">
                  </div>
                  <div class="form-grid">
                    <div class="input-group">
                      <label>New Password</label>
                      <input type="password" formControlName="newPassword" placeholder="Min 6 characters">
                    </div>
                    <div class="input-group">
                      <label>Confirm Password</label>
                      <input type="password" formControlName="confirmPassword" placeholder="Confirm new password">
                    </div>
                  </div>

                  <div class="form-actions">
                    <button type="submit" class="btn-primary" [disabled]="changePasswordForm.invalid || changing">
                      {{ changing ? 'Updating Password...' : 'Change Password' }}
                    </button>
                  </div>
                </form>
              </div>
            </div>

          </main>
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host { --gold: #b19155; --dark: #2d1f16; --cream: #faf8f5; --text-muted: #8a7a70; --border: #eee; --green: #16a34a; --blue: #2563eb; }

    .profile-page { padding: 120px 0 80px; min-height: 100vh; background: var(--cream); color: var(--dark); font-family: 'Inter', sans-serif; }
    .container { max-width: 1100px; margin: 0 auto; padding: 0 25px; }

    /* Header Styling */
    .dashboard-header { margin-bottom: 40px; }
    .header-main { display: flex; justify-content: space-between; align-items: center; margin-bottom: 35px; }
    .user-branding { display: flex; align-items: center; gap: 24px; }
    .avatar-ring { padding: 4px; border: 2px solid var(--gold); border-radius: 50%; }
    .user-avatar { 
      width: 80px; height: 80px; background: var(--gold); color: white; 
      border-radius: 50%; display: flex; align-items: center; justify-content: center;
      font-size: 2rem; font-weight: 800; border: 4px solid white;
    }
    .welcome-text .greeting { font-size: 0.9rem; font-weight: 600; color: var(--text-muted); text-transform: uppercase; letter-spacing: 1px; }
    .welcome-text h1 { font-family: 'Playfair Display', serif; font-size: 2.5rem; margin: 4px 0; }
    .membership-badge { font-size: 0.85rem; color: var(--gold); font-weight: 700; display: flex; align-items: center; gap: 6px; }

    .btn-outline { 
      background: white; border: 1.5px solid var(--border); padding: 10px 20px; 
      border-radius: 12px; font-weight: 700; cursor: pointer; transition: all 0.3s;
      display: flex; align-items: center; gap: 8px; color: var(--text-muted);
    }
    .btn-outline:hover { border-color: #ef4444; color: #ef4444; background: #fff5f5; }

    /* Quick Stats */
    .quick-stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 25px; }
    .q-stat { 
      background: white; padding: 25px; border-radius: 20px; display: flex; align-items: center; gap: 20px;
      box-shadow: 0 4px 20px rgba(0,0,0,0.02); border: 1px solid rgba(0,0,0,0.03);
    }
    .stat-icon { width: 50px; height: 50px; border-radius: 14px; display: flex; align-items: center; justify-content: center; font-size: 1.2rem; color: white; }
    .bg-gold { background: var(--gold); }
    .bg-green { background: var(--green); }
    .bg-blue { background: var(--blue); }
    .stat-info { display: flex; flex-direction: column; }
    .stat-info .val { font-size: 1.4rem; font-weight: 800; }
    .stat-info .lab { font-size: 0.75rem; font-weight: 700; color: var(--text-muted); text-transform: uppercase; }

    /* Grid Layout */
    .dashboard-grid { display: grid; grid-template-columns: 280px 1fr; gap: 40px; margin-top: 20px; }

    /* Sidebar */
    .side-nav { display: flex; flex-direction: column; gap: 8px; position: sticky; top: 120px; }
    .side-nav button { 
      display: flex; align-items: center; gap: 15px; padding: 16px 20px; border: none; 
      background: transparent; border-radius: 14px; cursor: pointer; text-align: left;
      font-weight: 700; color: var(--text-muted); transition: all 0.3s; font-size: 1rem;
    }
    .side-nav button i { font-size: 1.1rem; width: 24px; }
    .side-nav button:hover { background: white; color: var(--gold); }
    .side-nav button.active { background: var(--gold); color: white; box-shadow: 0 10px 20px rgba(177,145,85,0.2); }

    /* Content Area */
    .content-section { animation: fadeIn 0.4s ease-out; }
    @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }

    .section-header { margin-bottom: 30px; }
    .section-header h2 { font-family: 'Playfair Display', serif; font-size: 1.8rem; margin: 0 0 5px; }
    .section-header p { color: var(--text-muted); font-weight: 500; }
    .flex-row { display: flex; justify-content: space-between; align-items: center; }

    /* Overview Cards */
    .info-cards-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 25px; }
    .info-card { background: white; border-radius: 20px; padding: 25px; box-shadow: 0 4px 20px rgba(0,0,0,0.02); }
    .card-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; border-bottom: 1px solid var(--border); padding-bottom: 15px; }
    .card-head h3 { font-size: 1.1rem; margin: 0; }
    .link-btn { color: var(--gold); font-weight: 700; cursor: pointer; font-size: 0.9rem; }

    .mini-order { display: flex; justify-content: space-between; align-items: center; }
    .mo-id { display: block; font-weight: 800; color: var(--gold); }
    .mo-date { font-size: 0.85rem; color: var(--text-muted); }
    .mo-status { padding: 4px 12px; border-radius: 20px; font-size: 0.75rem; font-weight: 800; }
    .mo-status.delivered { background: #dcfce7; color: var(--green); }
    .mo-price { font-weight: 800; }

    .info-list { display: flex; flex-direction: column; gap: 15px; }
    .info-item { display: flex; flex-direction: column; }
    .info-item .label { font-size: 0.75rem; font-weight: 700; color: var(--text-muted); text-transform: uppercase; }
    .info-item .value { font-weight: 600; font-size: 1rem; }

    /* Orders List */
    .order-item-card { background: white; border-radius: 18px; padding: 20px 25px; margin-bottom: 15px; border: 1px solid rgba(0,0,0,0.03); transition: all 0.3s; }
    .order-item-card:hover { transform: translateX(5px); border-color: var(--gold); }
    .order-main-info { display: grid; grid-template-columns: 150px 1fr 120px 100px; gap: 20px; align-items: center; }
    .oid { display: block; font-weight: 800; color: var(--gold); font-size: 0.85rem; }
    .odate { font-size: 0.85rem; color: var(--text-muted); font-weight: 600; }
    .order-summary p { margin: 0; font-weight: 700; font-size: 0.95rem; }
    .order-summary small { color: #999; font-size: 0.8rem; }
    .order-status-tag { text-align: center; padding: 6px; border-radius: 10px; font-size: 0.75rem; font-weight: 800; background: #f3f4f6; }
    .order-status-tag.delivered { background: #dcfce7; color: var(--green); }
    .order-status-tag.pending { background: #fef3c7; color: #d97706; }
    .order-total { font-weight: 900; text-align: right; font-size: 1.1rem; }

    /* Forms */
    .settings-card { background: white; padding: 35px; border-radius: 24px; box-shadow: 0 4px 25px rgba(0,0,0,0.03); }
    .dashboard-form { display: flex; flex-direction: column; gap: 25px; }
    .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
    .input-group { display: flex; flex-direction: column; gap: 8px; }
    .input-group label { font-weight: 700; font-size: 0.9rem; color: #444; }
    .input-group input { padding: 14px 18px; border-radius: 12px; border: 1.5px solid var(--border); font-size: 1rem; transition: all 0.3s; background: #f9fafb; }
    .input-group input:focus { outline: none; border-color: var(--gold); background: white; box-shadow: 0 0 0 4px rgba(177,145,85,0.1); }
    .disabled-input { background: #eee !important; cursor: not-allowed; }
    .input-group small { color: #999; font-size: 0.8rem; }

    .btn-primary { background: var(--dark); color: white; padding: 15px 35px; border-radius: 14px; border: none; font-weight: 700; cursor: pointer; transition: all 0.3s; font-size: 1rem; }
    .btn-primary:hover:not(:disabled) { transform: translateY(-2px); box-shadow: 0 10px 20px rgba(0,0,0,0.1); background: #1a120d; }
    .btn-primary:disabled { opacity: 0.5; cursor: not-allowed; }

    .btn-track { background: var(--gold); color: white; padding: 10px 20px; border-radius: 10px; font-weight: 700; text-decoration: none; font-size: 0.9rem; transition: all 0.3s; }
    .btn-track:hover { transform: translateY(-2px); box-shadow: 0 5px 15px rgba(177,145,85,0.3); }

    /* Responsive */
    @media (max-width: 992px) {
      .dashboard-grid { grid-template-columns: 1fr; }
      .side-nav { flex-direction: row; overflow-x: auto; position: static; padding-bottom: 10px; }
      .side-nav button { white-space: nowrap; }
      .info-cards-grid { grid-template-columns: 1fr; }
    }
    @media (max-width: 768px) {
      .header-main { flex-direction: column; align-items: flex-start; gap: 20px; }
      .quick-stats { grid-template-columns: 1fr; }
      .order-main-info { grid-template-columns: 1fr 1fr; }
      .form-grid { grid-template-columns: 1fr; }
    }
  `]
})
export class ProfileComponent implements OnInit {
  orders: any[] = [];
  loading = true;
  updatingProfile = false;
  changing = false;
  totalInvested = 0;
  totalSaved = 0;
  totalItemsOrdered = 0;
  activeTab: 'overview' | 'orders' | 'profile' | 'security' = 'overview';
  
  profileForm: FormGroup;
  changePasswordForm: FormGroup;

  constructor(
    public authService: AuthService,
    private orderService: OrderService,
    private fb: FormBuilder,
    private notificationService: NotificationService
  ) { 
    // Initialize forms
    this.profileForm = this.fb.group({
      name: ['', [Validators.required]],
      contactNumber: ['', [Validators.required]]
    });

    this.changePasswordForm = this.fb.group({
      currentPassword: ['', [Validators.required]],
      newPassword: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required]]
    }, { validators: this.passwordMatchValidator });
  }

  ngOnInit() {
    this.loadOrders();
    this.initProfileForm();
  }

  initProfileForm() {
    this.authService.user$.subscribe(user => {
      if (user) {
        this.profileForm.patchValue({
          name: user.name,
          contactNumber: user.contactNumber || ''
        });
      }
    });
  }

  loadOrders() {
    this.orderService.getMyOrders().subscribe({
      next: (data) => {
        this.orders = data.sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        this.calculateStats();
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading orders', err);
        this.loading = false;
      }
    });
  }

  passwordMatchValidator(g: FormGroup) {
    return g.get('newPassword')?.value === g.get('confirmPassword')?.value
      ? null : { 'mismatch': true };
  }

  calculateStats() {
    this.totalInvested = this.orders.reduce((sum, order) => sum + (order.totalAmount || 0), 0);
    this.totalSaved = this.totalInvested * 0.12;
    this.totalItemsOrdered = this.orders.reduce((sum, order) => {
      const q = order.orderItems?.reduce((iSum: number, item: any) => iSum + (item.quantity || 0), 0) || 0;
      return sum + q;
    }, 0);
  }

  getItemsSummary(order: any): string {
    const items = order.orderItems.slice(0, 2).map((i: any) => i.product?.name).join(', ');
    return order.orderItems.length > 2 ? `${items} +${order.orderItems.length - 2} more` : items;
  }

  onUpdateProfile() {
    if (this.profileForm.valid) {
      this.updatingProfile = true;
      this.authService.updateProfile(this.profileForm.value).subscribe({
        next: (res) => {
          this.notificationService.show(res.message, 'success');
          this.updatingProfile = false;
        },
        error: (err) => {
          this.notificationService.show(err.error.message || 'Error updating profile', 'error');
          this.updatingProfile = false;
        }
      });
    }
  }

  onChangePassword() {
    if (this.changePasswordForm.valid) {
      this.changing = true;
      const { currentPassword, newPassword } = this.changePasswordForm.value;
      this.authService.changePassword({ currentPassword, newPassword }).subscribe({
        next: (res) => {
          this.notificationService.show(res.message, 'success');
          this.changePasswordForm.reset();
          this.changing = false;
        },
        error: (err) => {
          this.notificationService.show(err.error.message || 'Error changing password', 'error');
          this.changing = false;
        }
      });
    }
  }
}
