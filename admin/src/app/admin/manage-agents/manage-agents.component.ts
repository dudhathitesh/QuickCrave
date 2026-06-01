import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminService } from '../services/admin.service';
import { NotificationService } from '../../core/services/notification.service';

@Component({
    selector: 'app-manage-agents',
    standalone: true,
    imports: [CommonModule],
    template: `
    <div class="page-header">
      <div class="header-left">
        <span class="eyebrow">Logistics Overview</span>
        <h2>Manage Delivery Agents</h2>
      </div>
      <div class="header-right">
        <div class="stat-pill">
          <span class="label">Total Agents</span>
          <span class="value">{{agents.length}}</span>
        </div>
      </div>
    </div>

    <div class="content-card">
      <div class="table-responsive">
        <table class="admin-table">
          <thead>
            <tr>
              <th>Agent Info</th>
              <th>Contact</th>
              <th>Activity</th>
              <th>Performance</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let agent of agents">
              <td>
                <div class="agent-identity">
                  <div class="agent-avatar">{{agent.name.charAt(0)}}</div>
                  <div class="agent-details">
                    <span class="name">{{agent.name}}</span>
                    <span class="id">ID: {{agent.agentId}}</span>
                  </div>
                </div>
              </td>
              <td>
                <div class="contact-info">
                  <span class="email">{{agent.email}}</span>
                  <span class="mobile">{{agent.mobile}}</span>
                </div>
              </td>
              <td>
                <div class="activity-info">
                  <span class="label">Last Login:</span>
                  <span class="time">{{agent.lastLogin ? (agent.lastLogin | date:'MMM d, h:mm a') : 'Never'}}</span>
                </div>
              </td>
              <td>
                <div class="perf-stats">
                  <div class="stat">
                    <span class="val">{{agent.totalDeliveries}}</span>
                    <span class="lbl">Deliveries</span>
                  </div>
                  <div class="stat">
                    <span class="val">{{agent.totalItems}}</span>
                    <span class="lbl">Products</span>
                  </div>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div *ngIf="agents.length === 0" class="empty-state">
        <div class="icon">🚲</div>
        <p>No delivery agents found in the system.</p>
      </div>
    </div>
  `,
    styles: [`
    .page-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      margin-bottom: 30px;
    }
    .eyebrow {
      color: #b19155;
      text-transform: uppercase;
      font-weight: 800;
      font-size: 0.75rem;
      letter-spacing: 1.5px;
      display: block;
      margin-bottom: 4px;
    }
    h2 {
      font-family: 'Playfair Display', serif;
      font-size: 2rem;
      color: #2d1f16;
      margin: 0;
    }
    .stat-pill {
      background: white;
      padding: 10px 20px;
      border-radius: 12px;
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      border: 1px solid #eee;
    }
    .stat-pill .label { font-size: 0.7rem; color: #888; text-transform: uppercase; font-weight: 700; }
    .stat-pill .value { font-size: 1.2rem; font-weight: 800; color: #b19155; }

    .content-card {
      background: white;
      border-radius: 20px;
      padding: 0;
      border: 1px solid #eee;
      overflow: hidden;
      box-shadow: 0 10px 30px rgba(0,0,0,0.02);
    }

    .admin-table {
      width: 100%;
      border-collapse: collapse;
      text-align: left;
    }
    .admin-table th {
      padding: 18px 24px;
      background: #fafaf9;
      font-size: 0.75rem;
      text-transform: uppercase;
      font-weight: 800;
      color: #8a7a70;
      border-bottom: 1px solid #eee;
    }
    .admin-table td {
      padding: 20px 24px;
      border-bottom: 1px solid #f9f9f9;
      vertical-align: middle;
    }

    .agent-identity { display: flex; align-items: center; gap: 14px; }
    .agent-avatar {
      width: 40px; height: 40px; background: #faf3e0; border: 1px solid #eee;
      border-radius: 10px; display: flex; align-items: center; justify-content: center;
      font-weight: 800; color: #b19155; font-size: 1.1rem;
    }
    .agent-details { display: flex; flex-direction: column; }
    .agent-details .name { font-weight: 700; color: #2d1f16; font-size: 0.95rem; }
    .agent-details .id { font-size: 0.75rem; color: #888; font-weight: 500; }

    .contact-info { display: flex; flex-direction: column; gap: 2px; }
    .contact-info .email { font-size: 0.9rem; color: #333; font-weight: 500; }
    .contact-info .mobile { font-size: 0.8rem; color: #888; }

    .status-badge {
      padding: 5px 12px;
      border-radius: 20px;
      font-size: 0.7rem;
      font-weight: 800;
      text-transform: uppercase;
      background: #fef2f2;
      color: #ef4444;
    }
    .status-badge.active {
      background: #f0fdf4;
      color: #16a34a;
    }

    .activity-info { display: flex; flex-direction: column; }
    .activity-info .label { font-size: 0.7rem; color: #aaa; font-weight: 600; }
    .activity-info .time { font-size: 0.85rem; color: #444; font-weight: 600; }

    .perf-stats { display: flex; gap: 20px; }
    .perf-stats .stat { display: flex; flex-direction: column; }
    .perf-stats .val { font-size: 1rem; font-weight: 800; color: #2d1f16; }
    .perf-stats .lbl { font-size: 0.7rem; color: #888; font-weight: 600; text-transform: uppercase; }

    .btn-toggle {
      background: #fdfbf8; border: 1px solid #eee;
      color: #16a34a; padding: 8px 16px; border-radius: 10px;
      font-weight: 800; font-size: 0.75rem; text-transform: uppercase;
      cursor: pointer; transition: all 0.3s;
    }
    .btn-toggle:hover { background: #f0fdf4; }
    .btn-toggle.deactivate { color: #ef4444; }
    .btn-toggle.deactivate:hover { background: #fef2f2; }

    .empty-state {
      padding: 60px; text-align: center;
    }
    .empty-state .icon { font-size: 3rem; margin-bottom: 10px; opacity: 0.3; }
    .empty-state p { color: #888; font-weight: 600; }
  `]
})
export class ManageAgentsComponent implements OnInit {
    agents: any[] = [];

    constructor(
        private adminService: AdminService,
        private ns: NotificationService
    ) { }

    ngOnInit() {
        this.loadAgents();
    }

    loadAgents() {
        this.adminService.getAgents().subscribe({
            next: (data) => this.agents = data,
            error: (err) => console.error('Failed to load agents', err)
        });
    }
}
