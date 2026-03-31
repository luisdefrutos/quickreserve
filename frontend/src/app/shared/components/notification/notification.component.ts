import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NotificationService } from '../../../core/services/notification.service';

@Component({
  selector: 'app-notification',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (svc.notification(); as n) {
      <div class="notification" [ngClass]="n.type">
        {{ n.message }}
      </div>
    }
  `,
  styles: [`
    .notification {
      position: fixed;
      top: 20px;
      right: 20px;
      padding: 14px 22px;
      border-radius: 6px;
      font-weight: 500;
      z-index: 9999;
      box-shadow: 0 4px 12px rgba(0,0,0,0.2);
      animation: slideIn 0.3s ease;
    }
    .success { background: #4caf50; color: white; }
    .error   { background: #f44336; color: white; }
    .info    { background: #2196f3; color: white; }
    @keyframes slideIn {
      from { transform: translateX(100px); opacity: 0; }
      to   { transform: translateX(0);     opacity: 1; }
    }
  `]
})
export class NotificationComponent {
  svc = inject(NotificationService);
}
