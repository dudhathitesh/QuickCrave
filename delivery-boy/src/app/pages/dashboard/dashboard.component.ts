import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { DeliveryService } from '../../core/services/delivery.service';
import { io, Socket } from 'socket.io-client';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="dashboard-container">
      <!-- Header -->
      <header class="main-header">
        <div class="header-content">
          <div class="agent-profile">
            <div class="avatar">🥯</div>
            <div class="agent-info">
              <h2>{{agent?.name}}</h2>
              <span class="agent-id">RESTAURANT PARTNER • {{agent?.agentId}}</span>
            </div>
          </div>
          <button (click)="logout()" class="btn-logout">
            <span class="icon">Logout</span>
          </button>
        </div>
      </header>

      <main class="dashboard-main">
        <!-- Dashboard Welcome -->
        <div class="welcome-box">
           <h1>Hello, {{agent?.name?.split(' ')[0]}}! </h1>
           <p>Ready to deliver some fresh happiness today?</p>
        </div>

        <!-- Tabs -->
        <div class="tab-row full-width">
          <button [class.active]="activeTab === 'available'" (click)="activeTab = 'available'">
            New Requests <span>({{availableOrders.length}})</span>
          </button>
          <button [class.active]="activeTab === 'my-tasks'" (click)="activeTab = 'my-tasks'">
            Active Deliveries <span>({{myOrders.length}})</span>
          </button>
          <button [class.active]="activeTab === 'all-data'" (click)="activeTab = 'all-data'">
            Delivery History <span>({{deliveryHistory.length}})</span>
          </button>
        </div>

        <!-- Content Sections -->
        <div class="content-wrapper" [ngSwitch]="activeTab">
          
          <!-- AVAILABLE ORDERS -->
          <section *ngSwitchCase="'available'" class="order-grid">
            <div *ngIf="availableOrders.length === 0" class="empty-state">
              <div class="empty-icon">🥨</div>
              <p>Everything is currently assigned. Take a coffee break! ☕</p>
            </div>
            
            <div *ngFor="let order of availableOrders" class="order-card available">
              <div class="order-head">
                <span class="tag">Pickup Ready</span>
                <h3>#{{order._id.slice(-8).toUpperCase()}}</h3>
              </div>
              <div class="order-body">
                <div class="info-group">
                  <label>Customer Location</label>
                  <p class="address">{{order.shippingAddress.addressLine1}}, {{order.shippingAddress.city}}</p>
                  <p class="city-pin">{{order.shippingAddress.state}} - {{order.shippingAddress.pincode}}</p>
                </div>
                <div class="meta-row">
                  <div class="meta-box">
                    <label>Box Size</label>
                    <p>{{order.orderItems.length}} Items</p>
                  </div>
                  <button (click)="acceptOrder(order._id)" class="btn-primary">Accept Delivery</button>
                </div>
              </div>
            </div>
          </section>

          <!-- MY TASKS -->
          <section *ngSwitchCase="'my-tasks'" class="order-grid">
            <div *ngIf="myOrders.length === 0" class="empty-state">
              <div class="empty-icon">🥐</div>
              <p>You have no active deliveries. Grab a task from requests!</p>
              <button (click)="activeTab = 'available'" class="link-btn">View Requests</button>
            </div>

            <div *ngFor="let order of myOrders" class="order-card active-task">
               <div class="order-head-task">
                  <div class="task-id">
                     <span class="dot">🧁</span>
                     <h3>#{{order._id.slice(-8).toUpperCase()}}</h3>
                  </div>
                  <div class="task-price">
                     {{order.totalAmount | currency}}
                     <span class="payment-method">{{order.paymentMethod}}</span>
                  </div>
               </div>

               <div class="task-details">
                  <div class="detail-col">
                     <label>Recipient</label>
                     <p class="customer-name">{{order.shippingAddress.firstName}} {{order.shippingAddress.lastName}}</p>
                     <p class="customer-phone">📞 {{order.shippingAddress.mobile}}</p>
                  </div>
                  <div class="detail-col">
                     <label>Restaurant Note</label>
                     <p class="handling-note">Freshly baked. Handle with care. Keep horizontal.</p>
                  </div>
               </div>

               <!-- START DELIVERY BUTTON -->
               <button *ngIf="order.status !== 'shipped'" (click)="startDelivery(order._id)" class="btn-start-delivery">
                  Start Delivery 🛵
               </button>

               <div *ngIf="order.status === 'shipped'" class="delivery-status-box">
                  <div class="live-indicator">
                     <span class="pulse-dot"></span>
                     LIVE TRACKING ACTIVE
                  </div>
                  <button (click)="openVerifyModal(order)" class="btn-verify">
                     Verify & Handover Order
                  </button>
               </div>
            </div>
          </section>

          <!-- DELIVERY HISTORY -->
          <section *ngSwitchCase="'all-data'" class="list-container">
            <div *ngIf="deliveryHistory.length === 0" class="empty-state">
              <div class="empty-icon">🎖️</div>
              <p>Your history is quite fresh. Complete some deliveries to see them here!</p>
            </div>
            <div *ngFor="let order of deliveryHistory" class="list-item">
               <div class="status-indicator" [class]="order.status"></div>
               <div class="list-info">
                  <p class="list-id">#{{order._id.slice(-8).toUpperCase()}}</p>
                  <p class="list-sub">{{order.shippingAddress.firstName}} • {{order.shippingAddress.city}}</p>
               </div>
               <div class="list-meta">
                  <span class="agent-tag assigned">
                     Completed by You
                  </span>
                  <span class="status-text">{{order.status | titlecase}}</span>
               </div>
               <div class="list-price">{{order.totalAmount | currency}}</div>
            </div>
          </section>

        </div>
      </main>

      <!-- Verification Modal -->
      <div class="modal-overlay" *ngIf="scanningOrder">
         <div class="modal-card">
            <div class="modal-header">
               <div class="modal-icon">🎂</div>
               <h3>Order Confirmation</h3>
               <button (click)="scanningOrder = null" class="btn-close">✕</button>
            </div>
            <div class="modal-body">
               <p class="modal-note">Ask the customer for their **4-digit secret code** to confirm the sweet delivery.</p>
               
               <div class="verification-box">
                  <input type="text" maxlength="4" placeholder="••••" [(ngModel)]="verificationCode" class="otp-input">
                  <button (click)="verifyDelivery()" class="btn-complete" [disabled]="loading">
                     {{ loading ? 'Verifying...' : 'Finalize Delivery' }}
                  </button>
               </div>
            </div>
         </div>
      </div>

      <!-- Custom Toast Notification -->
      <div class="toast-container" *ngIf="notification">
        <div class="toast-card" [class]="notification.type">
          <div class="toast-icon">{{ notification.type === 'success' ? '✨' : '⚠️' }}</div>
          <div class="toast-content">{{ notification.message }}</div>
          <button class="toast-close" (click)="clearNotification()">✕</button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host {
      --gold: var(--color-secondary);
      --dark: var(--color-primary);
      --cream: var(--color-bg-light);
      --white: #ffffff;
    }

    .dashboard-container { 
      min-height: 100vh; 
      background: var(--cream); 
      color: var(--dark); 
      font-family: var(--font-body); 
      background-image: radial-gradient(circle at 0% 0%, rgba(212, 175, 55, 0.05) 0%, transparent 50%),
                        radial-gradient(circle at 100% 100%, rgba(93, 64, 55, 0.05) 0%, transparent 50%);
    }
    
    .main-header { 
      background: rgba(255, 255, 255, 0.8); 
      backdrop-filter: blur(10px);
      border-bottom: 1px solid rgba(0,0,0,0.05); 
      padding: 20px 0;
      position: sticky; top: 0; z-index: 100; 
      box-shadow: 0 4px 30px rgba(0, 0, 0, 0.03);
    }
    .header-content { max-width: 1200px; margin: 0 auto; padding: 0 30px; display: flex; align-items: center; justify-content: space-between; }
    
    .agent-profile { display: flex; align-items: center; gap: 15px; }
    .avatar { 
      width: 48px; height: 48px; 
      background: linear-gradient(135deg, var(--gold), #f0b03c); 
      border-radius: 16px; 
      display: flex; align-items: center; justify-content: center; 
      font-size: 22px; color: var(--dark);
      box-shadow: 0 8px 15px rgba(212, 175, 55, 0.2);
    }
    .agent-info h2 { font-size: 1.1rem; font-weight: 800; margin: 0; font-family: var(--font-heading); }
    .agent-id { font-size: 9px; color: var(--gold); font-weight: 900; letter-spacing: 1.5px; text-transform: uppercase; }
    
    .btn-logout { 
      background: rgba(251, 113, 133, 0.1); 
      color: #fb7185; 
      border: none; 
      padding: 12px 24px; 
      border-radius: 15px; 
      font-weight: 800; 
      font-size: 11px; 
      text-transform: uppercase; 
      cursor: pointer; 
      transition: all 0.3s; 
    }
    .btn-logout:hover { background: #fb7185; color: white; transform: translateY(-2px); }

    .dashboard-main { max-width: 1200px; margin: 0 auto; padding: 50px 30px; }

    .welcome-box { margin-bottom: 45px; }
    .welcome-box h1 { 
      font-family: var(--font-heading); 
      font-size: 2.8rem; 
      font-weight: 900; 
      color: var(--dark); 
      margin-bottom: 10px;
    }
    .welcome-box p { color: #8a7a70; font-weight: 600; font-size: 1.1rem; opacity: 0.8; }

    .tab-row { 
      display: flex; gap: 10px; 
      background: rgba(255, 255, 255, 0.5); 
      padding: 6px; 
      border-radius: 20px; 
      width: fit-content; 
      margin-bottom: 40px; 
      border: 1px solid rgba(0,0,0,0.05);
      backdrop-filter: blur(5px);
    }
    .tab-row.full-width { width: 100%; }
    .tab-row button {
      flex: 1;
      background: transparent; border: none; 
      color: #8a7a70; font-weight: 800; font-size: 11px;
      padding: 14px 30px; border-radius: 16px; 
      text-transform: uppercase; cursor: pointer; 
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      letter-spacing: 0.5px;
    }
    .tab-row button span { opacity: 0.5; margin-left: 6px; font-size: 10px; }
    .tab-row button.active { 
      background: var(--dark); 
      color: white; 
      box-shadow: 0 10px 25px rgba(0,0,0,0.15); 
    }
    .tab-row button.active span { opacity: 1; color: var(--gold); }

    .order-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(360px, 1fr)); gap: 30px; }
    
    .order-card { 
      background: rgba(255, 255, 255, 0.9); 
      backdrop-filter: blur(10px);
      border: 1px solid rgba(255, 255, 255, 0.3);
      border-radius: 32px; padding: 35px; 
      transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1); 
      box-shadow: 0 10px 30px rgba(0,0,0,0.02);
    }
    .order-card:hover { 
      border-color: var(--gold); 
      transform: translateY(-8px); 
      box-shadow: 0 20px 45px rgba(0,0,0,0.08); 
    }
    
    .order-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 25px; }
    .tag { 
      background: var(--cream); 
      color: var(--gold); 
      font-size: 10px; font-weight: 900; 
      text-transform: uppercase; padding: 6px 14px; 
      border-radius: 10px; 
      letter-spacing: 1px;
    }
    .order-head h3 { font-size: 1.4rem; font-weight: 900; margin: 0; color: var(--dark); font-family: var(--font-heading); }

    .info-group { margin-bottom: 20px; }
    .info-group label { display: block; color: #8a7a70; font-size: 10px; font-weight: 900; text-transform: uppercase; margin-bottom: 8px; letter-spacing: 1px; }
    .address { font-size: 1rem; font-weight: 700; margin-bottom: 4px; color: var(--dark); line-height: 1.4; }
    .city-pin { font-size: 1rem; font-weight: 800; color: var(--gold); }

    .meta-row { 
      display: flex; align-items: center; justify-content: space-between; 
      margin-top: 25px; padding-top: 25px; 
      border-top: 2px dashed rgba(0,0,0,0.05); 
    }
    .meta-box p { font-size: 1.4rem; font-weight: 900; margin: 0; color: var(--dark); }

    .btn-primary { 
      background: var(--dark); 
      color: white; 
      border: none; 
      padding: 16px 30px; 
      border-radius: 18px; 
      font-weight: 900; 
      text-transform: uppercase; 
      font-size: 11px; 
      cursor: pointer; 
      transition: all 0.3s; 
      letter-spacing: 1px;
    }
    .btn-primary:hover { 
      background: var(--gold); 
      color: var(--dark);
      transform: translateY(-2px); 
      box-shadow: 0 10px 20px rgba(212, 175, 55, 0.2);
    }

    /* Active Task */
    .active-task { 
      background: linear-gradient(to bottom right, #ffffff, #fdfbf8); 
      border: 2px solid var(--gold); 
    }
    .order-head-task { 
      display: flex; justify-content: space-between; align-items: flex-start; 
      margin-bottom: 25px; padding-bottom: 25px; 
      border-bottom: 2px dashed rgba(212, 175, 55, 0.2); 
    }
    .task-id { display: flex; align-items: center; gap: 12px; }
    .task-id h3 { font-size: 1.2rem; color: var(--dark); font-family: var(--font-heading); }
    .task-price { font-size: 1.5rem; font-weight: 900; text-align: right; color: var(--gold); }
    .payment-method { display: block; font-size: 9px; color: #8a7a70; text-transform: uppercase; margin-top: 4px; letter-spacing: 1px; }

    .task-details { display: grid; grid-template-columns: 1fr 1fr; gap: 25px; margin-bottom: 35px; }
    .customer-name { font-weight: 800; margin-bottom: 4px; font-size: 1rem; color: var(--dark); }
    .customer-phone { color: var(--gold); font-size: 0.9rem; font-weight: 700; }
    .handling-note { font-size: 0.85rem; color: #8a7a70; font-style: italic; line-height: 1.5; }

    .btn-start-delivery { 
      width: 100%; 
      background: var(--dark); 
      color: white; 
      border: none; 
      padding: 20px; 
      border-radius: 20px; 
      font-weight: 900; 
      text-transform: uppercase; 
      font-size: 12px; 
      cursor: pointer; 
      transition: all 0.3s; 
      margin-bottom: 12px; 
      letter-spacing: 1.5px;
    }
    .btn-start-delivery:hover { 
      background: #22c55e; 
      transform: translateY(-3px);
      box-shadow: 0 12px 25px rgba(34, 197, 94, 0.3);
    }

    .delivery-status-box { text-align: center; }
    .live-indicator { 
      font-size: 10px; font-weight: 900; color: #22c55e; margin-bottom: 15px; 
      display: flex; align-items: center; justify-content: center; gap: 10px;
      letter-spacing: 1px;
    }
    .pulse-dot { width: 8px; height: 8px; background: #22c55e; border-radius: 50%; position: relative; }
    .pulse-dot::after {
      content: ''; position: absolute; width: 100%; height: 100%; top: 0; left: 0;
      background: #22c55e; border-radius: 50%; animation: pulse 1.5s infinite;
    }
    @keyframes pulse { 0% { scale: 1; opacity: 1; } 100% { scale: 3; opacity: 0; } }

    .btn-verify { 
      width: 100%; 
      background: linear-gradient(120deg, var(--gold), #f0b03c); 
      color: var(--dark); 
      border: none; 
      padding: 18px; 
      border-radius: 18px; 
      font-weight: 900; 
      text-transform: uppercase; 
      font-size: 12px; 
      cursor: pointer; 
      transition: all 0.3s; 
      box-shadow: 0 10px 25px rgba(212, 175, 55, 0.25); 
    }
    .btn-verify:hover { 
      transform: translateY(-3px);
      box-shadow: 0 15px 30px rgba(212, 175, 55, 0.35); 
    }

    /* List Item */
    .list-container { display: flex; flex-direction: column; gap: 15px; }
    .list-item { 
      background: white; 
      border: 1px solid rgba(0,0,0,0.03); 
      padding: 18px 28px; 
      border-radius: 22px; 
      display: flex; align-items: center; gap: 20px; 
      transition: all 0.3s;
    }
    .list-item:hover { transform: translateX(10px); background: #fdfbf8; border-color: var(--gold); }
    .status-indicator { width: 8px; height: 8px; border-radius: 50%; background: #e2e8f0; }
    .status-indicator.pending { background: #f59e0b; }
    .status-indicator.processing { background: #3b82f6; }
    .status-indicator.delivered { background: #10b981; }
    
    .list-info { flex: 1; }
    .list-id { font-weight: 900; font-size: 11px; color: var(--dark); letter-spacing: 0.5px; }
    .list-sub { font-size: 9px; color: #8a7a70; font-weight: 800; text-transform: uppercase; margin-top: 2px; }
    
    .agent-tag { font-size: 9px; font-weight: 900; color: #8a7a70; text-transform: uppercase; padding: 4px 10px; background: #f5f5f5; border-radius: 8px; }
    .agent-tag.assigned { color: var(--gold); background: var(--cream); }
    .status-text { font-size: 9px; color: #8a7a70; font-weight: 800; text-transform: uppercase; margin-top: 6px; display: block; text-align: right; }

    .list-price { font-weight: 900; font-size: 1.1rem; min-width: 80px; text-align: right; color: var(--dark); }

    /* Modal */
    .modal-overlay { 
      position: fixed; inset: 0; 
      background: rgba(45, 31, 22, 0.7); 
      backdrop-filter: blur(10px); 
      z-index: 1000; 
      display: flex; align-items: center; justify-content: center; 
      padding: 20px; 
    }
    .modal-card { 
      width: 100%; max-width: 440px; 
      background: white; 
      border-radius: 40px; 
      overflow: hidden; 
      box-shadow: 0 40px 100px rgba(0,0,0,0.35); 
      border: 1px solid rgba(255, 255, 255, 0.2);
    }
    .modal-header { padding: 35px; border-bottom: 2px dashed rgba(0,0,0,0.05); display: flex; align-items: center; justify-content: space-between; }
    .modal-icon { 
      width: 50px; height: 50px; 
      background: var(--cream); 
      border-radius: 16px; 
      display: flex; align-items: center; justify-content: center; 
      font-size: 24px; color: var(--gold);
    }
    .modal-header h3 { font-size: 1.4rem; font-weight: 900; color: var(--dark); font-family: var(--font-heading); margin: 0; }
    .btn-close { 
      background: rgba(0,0,0,0.05); 
      border: none; 
      width: 36px; height: 36px; 
      border-radius: 50%; 
      color: #8a7a70; 
      cursor: pointer; 
      transition: all 0.3s;
    }
    .btn-close:hover { background: #fb7185; color: white; }
    
    .modal-body { padding: 40px; text-align: center; }
    .modal-note { font-size: 1rem; color: #8a7a70; line-height: 1.6; margin-bottom: 35px; }
    
    .otp-input { 
      width: 100%; 
      background: var(--cream); 
      border: 2px solid rgba(0,0,0,0.05); 
      padding: 22px; 
      border-radius: 22px; 
      color: var(--dark); 
      font-size: 2.5rem; 
      font-weight: 900; 
      text-align: center; 
      letter-spacing: 15px; 
      margin-bottom: 30px; 
      transition: all 0.3s; 
      outline: none;
    }
    .otp-input:focus { border-color: var(--gold); background: white; box-shadow: 0 10px 30px rgba(212, 175, 55, 0.1); }

    .btn-complete { 
      width: 100%; 
      background: var(--dark); 
      color: white; 
      border: none; 
      padding: 20px; 
      border-radius: 20px; 
      font-weight: 900; 
      text-transform: uppercase; 
      font-size: 12px; 
      cursor: pointer; 
      transition: all 0.3s; 
      letter-spacing: 1.5px;
    }
    .btn-complete:hover { background: #22c55e; transform: translateY(-3px); box-shadow: 0 12px 25px rgba(34, 197, 94, 0.3); }

    .empty-state { text-align: center; padding: 80px 0; grid-column: 1 / -1; }
    .empty-icon { font-size: 4rem; margin-bottom: 20px; opacity: 0.2; color: var(--dark); }
    .empty-state p { color: #8a7a70; font-weight: 700; font-size: 1.1rem; margin-bottom: 25px; }
    .link-btn { 
      background: transparent; border: none; 
      color: var(--gold); font-weight: 900; 
      text-transform: uppercase; font-size: 11px; 
      cursor: pointer; margin-top: 15px; 
      border-bottom: 2px solid var(--gold); 
      letter-spacing: 1px;
    }

    /* Toast Notification */
    .toast-container {
      position: fixed; bottom: 40px; left: 40px; z-index: 2000;
      animation: slideUp 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
    }
    .toast-card {
      background: var(--dark); 
      color: white; 
      padding: 20px 28px; 
      border-radius: 24px;
      display: flex; align-items: center; gap: 18px; 
      box-shadow: 0 20px 50px rgba(0,0,0,0.25);
      min-width: 360px; 
      border: 1px solid rgba(255,255,255,0.1);
      backdrop-filter: blur(10px);
    }
    .toast-card.error { border-left: 8px solid #ef4444; }
    .toast-card.success { border-left: 8px solid #22c55e; }
    .toast-icon { font-size: 1.5rem; color: var(--gold); }
    .toast-content { flex: 1; font-size: 12px; font-weight: 800; text-transform: uppercase; letter-spacing: 1px; }
    .toast-close { background: transparent; border: none; color: rgba(255,255,255,0.3); cursor: pointer; font-size: 16px; transition: color 0.3s; }
    .toast-close:hover { color: white; }

    @keyframes slideUp {
      from { transform: translateY(100px) scale(0.9); opacity: 0; }
      to { transform: translateY(0) scale(1); opacity: 1; }
    }

    @media (max-width: 768px) {
      .welcome-box h1 { font-size: 2.2rem; }
      .order-grid { grid-template-columns: 1fr; }
      .toast-container { left: 20px; right: 20px; bottom: 20px; }
      .toast-card { min-width: auto; }
      .header-content { padding: 0 20px; }
      .dashboard-main { padding: 30px 20px; }
    }
  `]
})
export class DashboardComponent implements OnInit, OnDestroy {
  agent: any;
  activeTab: string = 'available';
  availableOrders: any[] = [];
  myOrders: any[] = [];
  deliveryHistory: any[] = [];
  loading: boolean = false;
  scanningOrder: any = null;
  verificationCode: string = '';
  notification: { message: string, type: 'success' | 'error' } | null = null;
  notificationTimeout: any;

  private socket: Socket | null = null;
  private watchId: any;
  private simulationInterval: any;
  private bakeryLocation: [number, number] = [21.2189, 72.8634]; // Yogichowk, Surat
  private userLocation: [number, number] = [21.1702, 72.8311]; // Surat Station example

  constructor(
    private deliveryService: DeliveryService,
    private router: Router
  ) { }

  ngOnInit() {
    this.agent = this.deliveryService.getAgent();
    if (!this.agent) {
      this.router.navigate(['/auth']);
      return;
    }
    this.fetchData();
    this.setupSocket();
  }

  ngOnDestroy() {
    if (this.socket) this.socket.disconnect();
    if (this.simulationInterval) clearInterval(this.simulationInterval);
    if (this.watchId) navigator.geolocation.clearWatch(this.watchId);
  }

  private setupSocket() {
    this.socket = io('http://localhost:8000'); // Changed from 5000 to 8000
  }

  fetchData() {
    this.loading = true;
    this.deliveryService.getAvailableOrders().subscribe(data => this.availableOrders = data);
    this.deliveryService.getMyOrders(this.agent.id).subscribe(data => {
      this.myOrders = data.filter((o: any) => o.status !== 'delivered');
      this.deliveryHistory = data.filter((o: any) => o.status === 'delivered');
      this.loading = false;
    });
  }

  acceptOrder(orderId: string) {
    const agentData = { agentId: this.agent.id, agentName: this.agent.name };
    this.deliveryService.acceptOrder(orderId, agentData).subscribe({
      next: () => {
        this.showNotification('Delivery accepted! Check your active tasks.', 'success');
        this.fetchData();
      },
      error: (err) => this.showNotification(err.error?.message || 'Error accepting order', 'error')
    });
  }

  startDelivery(orderId: string) {
    this.deliveryService.updateStatus(orderId, 'shipped').subscribe({
      next: () => {
        this.showNotification('Delivery started! Tracking is live.', 'success');
        this.fetchData();
        // Start Real GPS Tracking
        this.startTracking(orderId);
        // Fallback to simulation if GPS not available or for demo
        // this.startSimulation(orderId); 
      },
      error: (err) => this.showNotification('Error starting delivery', 'error')
    });
  }

  private startTracking(orderId: string) {
    if (this.watchId) navigator.geolocation.clearWatch(this.watchId);

    if (navigator.geolocation) {
      this.watchId = navigator.geolocation.watchPosition(
        (pos) => {
          this.socket?.emit('delivery-location', {
            orderId,
            lat: pos.coords.latitude,
            lng: pos.coords.longitude
          });
        },
        (err) => {
          console.error('GPS Error:', err);
          // Only show notification if it's a real error, not just a permission issue we can simulate
          if (err.code === 1) {
            console.log('User denied Geolocation. Falling back to simulation.');
          } else {
            this.showNotification('GPS Error: ' + err.message, 'error');
          }
          // Fallback to simulation for testing if GPS fails or is denied
          this.startSimulation(orderId);
        },
        {
          enableHighAccuracy: true,
          maximumAge: 0,
          timeout: 5000
        }
      );
    } else {
      this.showNotification('Geolocation not supported. Using simulation.', 'error');
      this.startSimulation(orderId);
    }
  }

  private startSimulation(orderId: string) {
    if (this.simulationInterval) clearInterval(this.simulationInterval);
    
    let step = 0;
    const totalSteps = 200; // More steps for smoother movement
    
    this.simulationInterval = setInterval(() => {
      step++;
      if (step > totalSteps) {
        clearInterval(this.simulationInterval);
        return;
      }

      const progress = (step / totalSteps) * 100;
      const lat = this.bakeryLocation[0] + (this.userLocation[0] - this.bakeryLocation[0]) * (step / totalSteps);
      const lng = this.bakeryLocation[1] + (this.userLocation[1] - this.bakeryLocation[1]) * (step / totalSteps);
      
      this.socket?.emit('delivery-location', {
        orderId,
        lat,
        lng
      });
    }, 500); // Update every 0.5s for real-time feel
  }

  openVerifyModal(order: any) {
    this.scanningOrder = order;
    this.verificationCode = '';
  }

  verifyDelivery() {
    if (this.verificationCode.length !== 4) {
      this.showNotification('Please enter a valid 4-digit code', 'error');
      return;
    }

    this.loading = true;
    this.deliveryService.verifyDelivery(this.scanningOrder._id, this.verificationCode).subscribe({
      next: () => {
        if (this.simulationInterval) clearInterval(this.simulationInterval);
        if (this.watchId) navigator.geolocation.clearWatch(this.watchId);
        this.showNotification('Delivery Verified Successfully! ✅', 'success');
        this.scanningOrder = null;
        this.fetchData();
      },
      error: (err) => {
        this.showNotification(err.error?.message || 'Invalid Verification Code', 'error');
        this.loading = false;
      }
    });
  }

  showNotification(message: string, type: 'success' | 'error') {
    if (this.notificationTimeout) clearTimeout(this.notificationTimeout);
    this.notification = { message, type };
    this.notificationTimeout = setTimeout(() => {
      this.clearNotification();
    }, 3000); // 3 seconds
  }

  clearNotification() {
    this.notification = null;
  }

  logout() {
    this.deliveryService.logout();
    this.router.navigate(['/auth']);
  }
}
