import { Component, OnInit, OnDestroy, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminService } from '../services/admin.service';
import { NotificationService } from '../../core/services/notification.service';
import { interval, Subscription } from 'rxjs';
import { startWith, switchMap } from 'rxjs/operators';

interface User {
  _id: string;
  name: string;
  email: string;
  contactNumber: string;
  role: string;
  createdAt: string;
  orderCount: number;
  totalSpent: number;
}

interface PaginatedResponse {
  users: User[];
  totalPages: number;
  currentPage: number;
  total: number;
}

@Component({
  selector: 'app-manage-users',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="premium-shell">
      <!-- Title & Search -->
      <div class="action-header">
        <div class="title-group">
          <h1>User Management</h1>
          <p>Supervise bakery staff and customer accounts</p>
        </div>
        
        <div class="search-wrap">
          <i class="fas fa-search"></i>
          <input 
            type="text" 
            placeholder="Search by name or email..." 
            [(ngModel)]="searchQuery"
            (keyup.enter)="onSearch()"
          >
        </div>
      </div>

      <!-- Users Grid/Table -->
      <div class="glass-table-container">
        <div class="loading-state" *ngIf="loading">
          <div class="bakery-loader"></div>
          <p>Fetching community records...</p>
        </div>

        <div class="no-results" *ngIf="!loading && users.length === 0">
          <div class="empty-icon">👥</div>
          <h3>No users found</h3>
          <p>No records match your search criteria.</p>
        </div>

        <table class="premium-table" *ngIf="!loading && users.length > 0">
          <thead>
            <tr>
              <th>User</th>
              <th>Email Address</th>
              <th>Contact</th>
              <th>Total Orders</th>
              <th>Total Spent</th>
              <th>Status / Role</th>
              <th>Joined Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let user of users" class="table-row">
              <td>
                <div class="user-bundle">
                  <div class="avatar-frame" [class.is-admin]="user.role === 'admin'">
                    {{ getUserInitials(user.name) }}
                  </div>
                  <div class="text-bundle">
                    <span class="u-name">{{ user.name }}</span>
                  </div>
                </div>
              </td>
              <td>
                <span class="email-text">{{ user.email }}</span>
              </td>
              <td>
                <span class="email-text">{{ user.contactNumber || 'N/A' }}</span>
              </td>
              <td>
                <div class="stat-pill orders">
                  <i class="fas fa-shopping-bag"></i>
                  <span>{{ user.orderCount || 0 }} orders</span>
                </div>
              </td>
              <td>
                <span class="spent-text">{{ user.totalSpent | currency }}</span>
              </td>
              <td>
                <div class="role-badge" [class.admin]="user.role === 'admin'">
                  <div class="indicator"></div>
                  <span>{{ user.role | uppercase }}</span>
                </div>
              </td>
              <td>
                <span class="date-text">{{ formatDate(user.createdAt) }}</span>
              </td>
              <td>
                <div class="toolset">
                  <button class="action-btn del" (click)="deleteUser(user._id, user.name)" title="Remove User">
                    <i class="fas fa-user-minus"></i>
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination -->
      <div class="pagination-premium" *ngIf="!loading && totalPages > 1">
        <button class="p-btn" [disabled]="currentPage === 1" (click)="onPageChange(currentPage - 1)">
          <i class="fas fa-chevron-left"></i>
        </button>
        <div class="page-info">
          Page <strong>{{ currentPage }}</strong> of {{ totalPages }}
        </div>
        <button class="p-btn" [disabled]="currentPage === totalPages" (click)="onPageChange(currentPage + 1)">
          <i class="fas fa-chevron-right"></i>
        </button>
      </div>
    </div>
  `,
  styles: [`
    :host {
      --gold: var(--color-secondary);
      --dark: var(--color-primary);
      --border: rgba(0,0,0,0.05);
      --radius: 32px;
    }
    .premium-shell { display: flex; flex-direction: column; gap: 40px; }

    .action-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 20px;
      flex-wrap: wrap;
    }
    .title-group h1 { font-size: 2.2rem; margin: 0; color: var(--dark); font-family: var(--font-heading); }
    .title-group p { color: #8a7a70; margin-top: 5px; font-weight: 600; font-size: 1rem; }

    .search-wrap {
      background: white;
      border: 1px solid var(--border);
      border-radius: 20px;
      padding: 16px 24px;
      display: flex;
      align-items: center;
      gap: 15px;
      width: 100%;
      max-width: 420px;
      box-shadow: 0 10px 30px rgba(0,0,0,0.02);
      transition: all 0.3s;
    }
    .search-wrap:focus-within {
      border-color: var(--gold);
      box-shadow: 0 15px 40px rgba(212, 175, 55, 0.1);
    }
    .search-wrap i { color: var(--gold); }
    .search-wrap input { border: none; outline: none; width: 100%; font-weight: 600; font-size: 1rem; }

    .glass-table-container {
      background: rgba(255, 255, 255, 0.9);
      backdrop-filter: blur(10px);
      border-radius: var(--radius);
      padding: 15px;
      border: 1px solid rgba(255, 255, 255, 0.3);
      box-shadow: 0 20px 50px rgba(0,0,0,0.03);
      min-height: 400px;
    }
    .premium-table { width: 100%; border-collapse: separate; border-spacing: 0; }
    .premium-table th {
      padding: 25px 24px;
      text-align: left;
      font-size: 0.8rem;
      text-transform: uppercase;
      letter-spacing: 1.5px;
      color: #8a7a70;
      font-weight: 800;
      border-bottom: 1px solid var(--border);
    }
    .table-row td { padding: 22px 24px; border-bottom: 1px solid var(--border); transition: all 0.3s; }
    .table-row:last-child td { border-bottom: none; }
    .table-row:hover td { background: rgba(212, 175, 55, 0.02); }

    .user-bundle { display: flex; align-items: center; gap: 20px; }
    .avatar-frame {
      width: 52px;
      height: 52px;
      background: var(--color-bg-light);
      color: var(--dark);
      border-radius: 16px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 800;
      font-size: 1rem;
      border: 2px solid transparent;
      box-shadow: 0 4px 10px rgba(0,0,0,0.03);
    }
    .avatar-frame.is-admin {
      background: var(--dark);
      color: var(--gold);
      border-color: var(--gold);
    }
    .u-name { display: block; font-weight: 800; color: var(--dark); font-size: 1.05rem; }

    .email-text { font-weight: 700; color: #64748b; font-size: 0.95rem; }
    
    .role-badge {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      background: #f1f5f9;
      padding: 8px 18px;
      border-radius: 99px;
      font-size: 0.8rem;
      font-weight: 800;
      color: #475569;
    }
    .role-badge.admin { 
      background: var(--dark); 
      color: var(--gold);
      border: 1px solid rgba(212, 175, 55, 0.2);
    }
    .indicator { width: 8px; height: 8px; border-radius: 50%; background: #94a3b8; }
    .role-badge.admin .indicator { background: var(--gold); box-shadow: 0 0 10px var(--gold); }

    .stat-pill {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 6px 14px;
      border-radius: 10px;
      font-size: 0.85rem;
      font-weight: 800;
      background: #f8fafc;
      color: #64748b;
      border: 1px solid rgba(0,0,0,0.02);
    }
    .stat-pill i { font-size: 0.8rem; color: var(--gold); }
    .spent-text { font-weight: 900; color: var(--dark); font-size: 1.1rem; }

    .date-text { font-size: 0.9rem; font-weight: 700; color: #94a3b8; }

    .toolset { display: flex; gap: 12px; }
    .action-btn {
      width: 40px;
      height: 40px;
      border-radius: 12px;
      border: none;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: all 0.3s;
    }
    .action-btn.del { background: rgba(251, 113, 133, 0.1); color: #fb7185; }
    .action-btn.del:hover { background: #fb7185; color: white; transform: scale(1.1); }

    .pagination-premium { display: flex; align-items: center; justify-content: center; gap: 20px; margin-top: 30px; }
    .p-btn { 
      width: 44px; height: 44px; 
      border-radius: 14px; 
      background: white; 
      border: 1px solid var(--border); 
      display: flex; align-items: center; justify-content: center; 
      transition: all 0.3s;
      cursor: pointer;
    }
    .p-btn:hover:not(:disabled) { 
      border-color: var(--gold); 
      color: var(--gold);
      transform: translateY(-2px);
    }
    .page-info { font-size: 0.95rem; font-weight: 700; color: #8a7a70; }

    .bakery-loader {
      width: 50px; height: 50px; border: 4px solid var(--cream); border-top-color: var(--gold); border-radius: 50%; animation: spin 1s linear infinite; margin: 60px auto 20px;
    }
    @keyframes spin { to { transform: rotate(360deg); } }
    .no-results { padding: 80px 0; text-align: center; }
    .empty-icon { font-size: 4rem; margin-bottom: 25px; opacity: 0.3; }
  `]
})
export class ManageUsersComponent implements OnInit, OnDestroy {
  users: User[] = [];
  currentPage = 1;
  totalPages = 1;
  total = 0;
  loading = true;
  searchQuery = '';
  error = '';
  private refreshSubscription?: Subscription;

  constructor(
    @Inject(AdminService) private adminService: AdminService,
    private ns: NotificationService
  ) { }

  ngOnInit() {
    this.startAutoRefresh();
  }

  startAutoRefresh() {
    this.refreshSubscription = interval(15000).pipe(
      startWith(0),
      switchMap(() => {
        return this.adminService.getUsers(this.currentPage, 10, this.searchQuery);
      })
    ).subscribe({
      next: (response: PaginatedResponse) => {
        this.users = response.users;
        this.totalPages = response.totalPages;
        this.currentPage = response.currentPage;
        this.total = response.total;
        this.loading = false;
      },
      error: (err: any) => {
        this.error = 'Failed to load users';
        this.loading = false;
        console.error('Auto-refresh users error:', err);
      }
    });
  }

  loadUsers(page: number = 1, search: string = '') {
    this.loading = true;
    this.adminService.getUsers(page, 10, search).subscribe({
      next: (response: PaginatedResponse) => {
        this.users = response.users;
        this.totalPages = response.totalPages;
        this.currentPage = response.currentPage;
        this.total = response.total;
        this.loading = false;
      },
      error: (err: any) => {
        this.error = 'Failed to load users';
        this.loading = false;
      }
    });
  }

  onSearch() {
    this.currentPage = 1;
    this.loadUsers(1, this.searchQuery);
  }

  onPageChange(page: number) {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.loadUsers(page, this.searchQuery);
    }
  }

  async deleteUser(userId: string, userName: string) {
    const confirmed = await this.ns.confirm(`Are you sure you want to delete user "${userName}"?`);
    if (confirmed) {
      this.adminService.deleteUser(userId).subscribe({
        next: () => {
          this.ns.show('User deleted successfully', 'success');
          this.loadUsers(this.currentPage, this.searchQuery);
        },
        error: (err: any) => this.ns.show('Failed to delete user', 'error')
      });
    }
  }

  toggleRole(user: User) {
    const newRole = user.role === 'admin' ? 'user' : 'admin';
    this.adminService.updateUserRole(user._id, newRole).subscribe({
      next: () => {
        this.ns.show(`User role updated to ${newRole}`, 'success');
        this.loadUsers(this.currentPage, this.searchQuery);
      },
      error: (err: any) => this.ns.show('Failed to update user role', 'error')
    });
  }

  ngOnDestroy() {
    if (this.refreshSubscription) this.refreshSubscription.unsubscribe();
  }

  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString();
  }

  getUserInitials(name: string): string {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  }
}
