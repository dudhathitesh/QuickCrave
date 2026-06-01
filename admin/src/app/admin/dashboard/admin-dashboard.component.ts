import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AdminService } from '../services/admin.service';
import { interval, Subscription } from 'rxjs';
import { startWith, switchMap } from 'rxjs/operators';

interface DashboardStats {
  totalUsers: number;
  totalProducts: number;
  totalOrders: number;
  recentUsers: Array<{
    _id: string;
    name: string;
    email: string;
    contactNumber: string;
    createdAt: string;
  }>;
}

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="premium-dashboard">
      <!-- Welcome Header -->
      <header class="dash-welcome">
        <div class="welcome-text">
          <h1>Welcome back, <span class="highlight">Admin</span></h1>
          <p>Here's what's happening with QuickCrave today.</p>
        </div>
        <div class="live-indicator">
          <div class="pulse"></div>
          <span>Live Updates Active</span>
        </div>
      </header>

      <!-- Stats Grid -->
      <div class="analytics-grid">
        <div class="glass-card stat-item">
          <div class="icon-orb users">
            <i class="fas fa-users"></i>
          </div>
          <div class="stat-info">
            <span class="label">Total Customers</span>
            <span class="count">{{ stats.totalUsers }}</span>
          </div>
          <div class="mini-chart">
            <div class="bar" style="height: 40%"></div>
            <div class="bar" style="height: 60%"></div>
            <div class="bar" style="height: 45%"></div>
            <div class="bar" style="height: 80%"></div>
          </div>
        </div>

        <div class="glass-card stat-item">
          <div class="icon-orb products">
            <i class="fas fa-bread-slice"></i>
          </div>
          <div class="stat-info">
            <span class="label">Store Items</span>
            <span class="count">{{ stats.totalProducts }}</span>
          </div>
          <div class="mini-chart">
            <div class="bar" style="height: 30%"></div>
            <div class="bar" style="height: 50%"></div>
            <div class="bar" style="height: 70%"></div>
            <div class="bar" style="height: 90%"></div>
          </div>
        </div>

        <div class="glass-card stat-item">
          <div class="icon-orb orders">
            <i class="fas fa-shopping-bag"></i>
          </div>
          <div class="stat-info">
            <span class="label">Fulfillment</span>
            <span class="count">{{ stats.totalOrders }}</span>
          </div>
          <div class="mini-chart">
            <div class="bar" style="height: 60%"></div>
            <div class="bar" style="height: 40%"></div>
            <div class="bar" style="height: 85%"></div>
            <div class="bar" style="height: 55%"></div>
          </div>
        </div>
      </div>

      <!-- Main Layout -->
      <div class="dashboard-main">
        <!-- Recent Activity -->
        <div class="glass-card activity-card">
          <div class="card-title">
            <h3>Recent Registrations</h3>
            <a routerLink="/users" class="lnk">Manage All</a>
          </div>
          
          <div class="user-strip" *ngIf="!loading">
            <div class="strip-item" *ngFor="let user of stats.recentUsers">
              <div class="user-avatar-mini">{{ user.name.charAt(0) }}</div>
              <div class="user-meta">
                <span class="name">{{ user.name }}</span>
                <span class="email">{{ user.email }} • {{ user.contactNumber }}</span>
              </div>
              <span class="date">{{ formatDate(user.createdAt) }}</span>
            </div>
            
            <div class="empty-state-mini" *ngIf="stats.recentUsers.length === 0">
              <p>No new souls joined recently.</p>
            </div>
          </div>

          <div class="skeleton-loader" *ngIf="loading">
            <div class="skel-item"></div>
            <div class="skel-item"></div>
            <div class="skel-item"></div>
          </div>
        </div>

        <!-- Shortcut Panel -->
        <div class="shortcuts-panel">
          <h3>Bakery Shortcuts</h3>
          <div class="shortcut-grid">
            <a routerLink="/products/add" class="shortcut-btn">
              <div class="s-icon"><i class="fas fa-plus"></i></div>
              <span>Add Product</span>
            </a>
            <a routerLink="/products/manage" class="shortcut-btn">
              <div class="s-icon"><i class="fas fa-tasks"></i></div>
              <span>Manage Menu</span>
            </a>
            <a routerLink="/users" class="shortcut-btn">
              <div class="s-icon"><i class="fas fa-user-cog"></i></div>
              <span>Users</span>
            </a>
            <a routerLink="/categories" class="shortcut-btn">
              <div class="s-icon"><i class="fas fa-list-ul"></i></div>
              <span>Categories</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host {
      --gold: var(--color-secondary);
      --dark: var(--color-primary);
      --white: var(--color-white);
      --bg: transparent;
      --radius: 32px;
    }

    .premium-dashboard {
      display: flex;
      flex-direction: column;
      gap: 40px;
    }

    /* Welcome Header */
    .dash-welcome {
      display: none; /* Removed as we have it in layout header */
    }

    /* Analytics Grid */
    .analytics-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 24px;
    }
    .glass-card {
      background: rgba(255, 255, 255, 0.9);
      backdrop-filter: blur(10px);
      border-radius: var(--radius);
      border: 1px solid rgba(255, 255, 255, 0.3);
      padding: 30px;
      box-shadow: 0 10px 30px rgba(0,0,0,0.03);
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }
    .glass-card:hover {
      transform: translateY(-5px);
      box-shadow: 0 20px 40px rgba(0,0,0,0.08);
      border-color: var(--gold);
    }
    .stat-item {
      display: flex;
      align-items: center;
      gap: 20px;
      position: relative;
      overflow: hidden;
    }
    .icon-orb {
      width: 60px;
      height: 60px;
      border-radius: 20px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.5rem;
    }
    .icon-orb.users { background: #eff6ff; color: #3b82f6; }
    .icon-orb.products { background: #fef2f2; color: #ef4444; }
    .icon-orb.orders { background: #f0fdf4; color: #22c55e; }

    .stat-info .label {
      display: block;
      font-size: 0.85rem;
      font-weight: 700;
      color: #8a7a70;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    .stat-info .count {
      display: block;
      font-size: 2rem;
      font-weight: 800;
      color: var(--dark);
    }

    /* Main Dashboard Layout */
    .dashboard-main {
      display: grid;
      grid-template-columns: 2fr 1fr;
      gap: 24px;
    }

    .card-title {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 25px;
    }
    .card-title h3 {
      font-size: 1.3rem;
      font-weight: 800;
      margin: 0;
      color: var(--dark);
      font-family: var(--font-heading);
    }
    .card-title .lnk {
      font-size: 0.85rem;
      font-weight: 700;
      color: var(--gold);
      text-decoration: none;
    }

    .user-strip {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .strip-item {
      display: flex;
      align-items: center;
      padding: 15px;
      background: rgba(255, 255, 255, 0.5);
      border-radius: 18px;
      border: 1px solid rgba(0,0,0,0.02);
      transition: all 0.3s;
    }
    .strip-item:hover {
      background: white;
      transform: scale(1.02);
      box-shadow: 0 4px 15px rgba(0,0,0,0.05);
    }
    .user-avatar-mini {
      width: 40px;
      height: 40px;
      background: var(--gold);
      color: var(--dark);
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 800;
      margin-right: 15px;
    }
    .user-meta {
      flex: 1;
      display: flex; /* Fix for horizontal layout issues */
      flex-direction: column;
    }
    .user-meta .name { font-weight: 700; color: var(--dark); }
    .user-meta .email { font-size: 0.8rem; color: #8a7a70; }
    .strip-item .date { font-size: 0.75rem; font-weight: 700; color: #aaa; }

    /* Shortcut Panel */
    .shortcuts-panel h3 {
      font-size: 1.3rem;
      font-weight: 800;
      margin-bottom: 25px;
      color: var(--dark);
      font-family: var(--font-heading);
    }
    .shortcut-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 15px;
    }
    .shortcut-btn {
      background: white;
      padding: 20px;
      border-radius: 22px;
      text-decoration: none;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 12px;
      transition: all 0.3s;
      border: 1px solid rgba(0,0,0,0.03);
      box-shadow: 0 4px 15px rgba(0,0,0,0.02);
    }
    .shortcut-btn:hover {
      background: var(--dark);
      transform: translateY(-5px);
    }
    .shortcut-btn:hover span { color: white; }
    .shortcut-btn .s-icon {
      width: 44px;
      height: 44px;
      background: var(--bg);
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--gold);
      font-size: 1.2rem;
    }
    .shortcut-btn span {
      font-size: 0.85rem;
      font-weight: 800;
      color: var(--dark);
      text-align: center;
    }

    @media (max-width: 1024px) {
      .dashboard-main { grid-template-columns: 1fr; }
    }
  `]
})
export class AdminDashboardComponent implements OnInit, OnDestroy {
  private adminService = inject(AdminService);
  private refreshSubscription?: Subscription;

  stats: DashboardStats = {
    totalUsers: 0,
    totalProducts: 0,
    totalOrders: 0,
    recentUsers: []
  };

  loading = true;
  error = '';

  constructor() { }

  ngOnInit() {
    this.refreshSubscription = interval(15000).pipe(
      startWith(0),
      switchMap(() => {
        if (this.stats.totalUsers === 0) this.loading = true;
        return this.adminService.getDashboardStats();
      })
    ).subscribe({
      next: (data: DashboardStats) => {
        this.stats = data;
        this.loading = false;
      },
      error: (err: any) => {
        this.error = 'Failed to load dashboard statistics';
        this.loading = false;
        console.error('Dashboard error:', err);
      }
    });
  }

  ngOnDestroy() {
    if (this.refreshSubscription) {
      this.refreshSubscription.unsubscribe();
    }
  }

  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString('en-US', { day: 'numeric', month: 'short' });
  }
}
