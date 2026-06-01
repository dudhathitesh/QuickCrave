import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NotificationService, Notification } from '../../core/services/notification.service';

@Component({
    selector: 'app-notification',
    standalone: true,
    imports: [CommonModule],
    template: `
    <div class="notification-container">
      <div *ngFor="let note of activeNotifications" 
           class="notification-toast" 
           [class]="note.type">
        <div class="note-content">
          <div class="icon-wrap">
            <span *ngIf="note.type === 'success'">✅</span>
            <span *ngIf="note.type === 'error'">❌</span>
            <span *ngIf="note.type === 'confirm'">❓</span>
          </div>
          <div class="message-wrap">
            <span class="msg">{{ note.message }}</span>
          </div>
        </div>
        
        <div class="note-actions" *ngIf="note.type === 'confirm'">
          <button class="btn-cancel" (click)="handleConfirm(note, false)">Cancel</button>
          <button class="btn-ok" (click)="handleConfirm(note, true)">Confirm</button>
        </div>
        
        <div class="note-close" *ngIf="note.type !== 'confirm'" (click)="remove(note.id)">✕</div>
        
        <div class="progress-bar" *ngIf="note.type !== 'confirm'"></div>
      </div>
    </div>
  `,
    styles: [`
    .notification-container {
      position: fixed;
      bottom: 30px;
      left: 30px;
      z-index: 9999;
      display: flex;
      flex-direction: column-reverse;
      gap: 15px;
      pointer-events: none;
    }
    .notification-toast {
      pointer-events: auto;
      background: white;
      border-radius: 20px;
      padding: 20px;
      min-width: 320px;
      max-width: 420px;
      box-shadow: 0 15px 50px rgba(0,0,0,0.1);
      border: 1px solid #f5f2ef;
      display: flex;
      flex-direction: column;
      gap: 15px;
      position: relative;
      overflow: hidden;
      animation: slideIn 0.4s cubic-bezier(0.18, 0.89, 0.32, 1.28);
    }
    @keyframes slideIn {
      from { transform: translateX(-50px); opacity: 0; }
      to { transform: translateX(0); opacity: 1; }
    }
    .note-content {
      display: flex;
      align-items: center;
      gap: 15px;
    }
    .icon-wrap { font-size: 1.5rem; }
    .message-wrap .msg {
      font-weight: 700;
      color: #2d1f16;
      font-size: 0.95rem;
      line-height: 1.4;
    }
    .note-actions {
      display: flex;
      justify-content: flex-end;
      gap: 10px;
      padding-top: 5px;
    }
    .note-actions button {
      padding: 10px 18px;
      border-radius: 10px;
      font-weight: 800;
      font-size: 0.85rem;
      cursor: pointer;
      transition: all 0.2s;
    }
    .btn-cancel {
      background: #fafaf9;
      border: 1px solid #eee;
      color: #8a7a70;
    }
    .btn-cancel:hover { background: #f5f2ef; }
    .btn-ok {
      background: #b19155;
      border: none;
      color: white;
    }
    .btn-ok:hover { background: #2d1f16; }
    
    .note-close {
      position: absolute;
      top: 15px;
      right: 15px;
      color: #ccc;
      cursor: pointer;
      font-size: 1rem;
    }
    
    .progress-bar {
      position: absolute;
      bottom: 0;
      left: 0;
      height: 4px;
      background: #b19155;
      animation: progress 5s linear forwards;
    }
    @keyframes progress {
      from { width: 100%; }
      to { width: 0%; }
    }
    
    .error { border-left: 5px solid #ef4444; }
    .success { border-left: 5px solid #10b981; }
    .confirm { border-left: 5px solid #b19155; }
    .error .progress-bar { background: #ef4444; }
    .success .progress-bar { background: #10b981; }
  `]
})
export class NotificationComponent implements OnInit {
    activeNotifications: Notification[] = [];

    constructor(private ns: NotificationService) { }

    ngOnInit() {
        this.ns.notifications$.subscribe(note => {
            this.activeNotifications.push(note);
            if (note.type !== 'confirm') {
                setTimeout(() => this.remove(note.id), 5000);
            }
        });
    }

    handleConfirm(note: Notification, result: boolean) {
        if (note.resolve) note.resolve(result);
        this.remove(note.id);
    }

    remove(id: number) {
        this.activeNotifications = this.activeNotifications.filter(n => n.id !== id);
    }
}
