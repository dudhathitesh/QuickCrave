import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminService } from '../services/admin.service';
import { NotificationService } from '../../core/services/notification.service';

@Component({
  selector: 'app-manage-payments',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="premium-shell">
      <div class="action-header">
        <div class="title-group">
          <h1>Payment Management</h1>
          <p>Track transactions and update payment status</p>
        </div>
      </div>

      <div class="glass-table-container">
        <div class="loading-state" *ngIf="loading">
          <div class="bakery-loader"></div>
          <p>Fetching transaction records...</p>
        </div>

        <div class="no-results" *ngIf="!loading && payments.length === 0">
          <div class="empty-icon">💸</div>
          <h3>No payments found</h3>
          <p>No transactions have been recorded yet.</p>
        </div>

        <table class="premium-table" *ngIf="!loading && payments.length > 0">
          <thead>
            <tr>
              <th>User</th>
              <th>Order ID</th>
              <th>Amount</th>
              <th>Method</th>
              <th>Transaction ID</th>
              <th>Status</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let payment of payments" class="table-row">
              <td>
                <div class="user-info">
                  <span class="u-name">{{ payment.user?.name }}</span>
                  <span class="u-email">{{ payment.user?.email }}</span>
                </div>
              </td>
              <td><span class="order-id">#{{ payment.order?._id?.slice(-6) }}</span></td>
              <td><span class="amount">₹{{ payment.amount | number:'1.2-2' }}</span></td>
              <td><span class="method">{{ payment.paymentMethod }}</span></td>
              <td><span class="tx-id">{{ payment.paymentId }}</span></td>
              <td>
                <span class="status-pill" [class.paid]="payment.status === 'paid'" [class.unpaid]="payment.status === 'unpaid'">
                  {{ payment.status | uppercase }}
                </span>
              </td>
              <td>{{ payment.createdAt | date:'short' }}</td>
            </tr>
          </tbody>
        </table>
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

    .action-header { margin-bottom: 10px; }
    .title-group h1 { font-size: 2.2rem; margin: 0; color: var(--dark); font-family: var(--font-heading); }
    .title-group p { color: #8a7a70; margin-top: 5px; font-weight: 600; font-size: 1rem; }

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
    .table-row td { padding: 22px 24px; border-bottom: 1px solid var(--border); transition: all 0.3s; vertical-align: middle; }
    .table-row:last-child td { border-bottom: none; }
    .table-row:hover td { background: rgba(212, 175, 55, 0.02); }

    .user-info { display: flex; flex-direction: column; }
    .u-name { font-weight: 800; color: var(--dark); font-size: 1rem; }
    .u-email { font-size: 0.85rem; color: #8a7a70; font-weight: 600; }

    .order-id { font-family: 'Outfit', sans-serif; font-weight: 800; color: var(--gold); letter-spacing: 0.5px; }
    .amount { font-weight: 900; color: var(--dark); font-size: 1.1rem; }
    .method { font-weight: 700; color: #64748b; font-size: 0.9rem; text-transform: uppercase; }
    .tx-id { font-family: monospace; color: #94a3b8; font-size: 0.85rem; }

    .status-pill {
      display: inline-flex;
      align-items: center;
      padding: 8px 18px;
      border-radius: 99px;
      font-size: 0.75rem;
      font-weight: 800;
      letter-spacing: 1px;
    }
    .status-pill.paid { background: #dcfce7; color: #166534; border: 1px solid rgba(22, 101, 52, 0.1); }
    .status-pill.unpaid { background: #fee2e2; color: #991b1b; border: 1px solid rgba(153, 27, 27, 0.1); }

    .loading-state { padding: 80px 0; text-align: center; }
    .bakery-loader {
      width: 50px; height: 50px; border: 4px solid var(--color-bg-light); border-top-color: var(--gold); border-radius: 50%; animation: spin 1s linear infinite; margin: 0 auto 20px;
    }
    @keyframes spin { to { transform: rotate(360deg); } }

    .no-results { padding: 80px 0; text-align: center; }
    .empty-icon { font-size: 4rem; margin-bottom: 25px; opacity: 0.3; }
  `]
})
export class ManagePaymentsComponent implements OnInit {
  payments: any[] = [];
  loading = true;

  constructor(
    private adminService: AdminService,
    private ns: NotificationService
  ) {}

  ngOnInit() {
    this.loadPayments();
  }

  loadPayments() {
    this.loading = true;
    this.adminService.getPayments().subscribe({
      next: (data) => {
        this.payments = data;
        this.loading = false;
      },
      error: (err) => {
        this.ns.show('Failed to load payments', 'error');
        this.loading = false;
      }
    });
  }
}
