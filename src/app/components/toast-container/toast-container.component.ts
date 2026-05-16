import { Component,inject, OnInit, OnDestroy,
  ChangeDetectionStrategy, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { NotificationService, AppNotification } from '../../services/notification.service';
import { SerumService } from '../../services/serum.service';
import { AlertStatus } from '../../models/serum';
import { Subscription, interval } from 'rxjs';

interface Toast extends AppNotification {
  visible: boolean;
}
@Component({
  selector: 'app-toast-container',
  standalone: true,
  imports: [CommonModule, RouterModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './toast-container.component.html',
  styleUrl: './toast-container.component.scss'
})
export class ToastContainerComponent implements OnInit, OnDestroy {
  private notifService = inject(NotificationService);
  private serumService = inject(SerumService);
  toasts = signal<Toast[]>([]);

  private prevAlerts = new Map<string, AlertStatus>();
  private sub?: Subscription;
  ngOnInit(): void {
    // Serum listesi her değiştiğinde alarm kontrolü yap
    this.sub = interval(1500).subscribe(() => this.checkAlerts());
  }
  private checkAlerts(): void {
    this.serumService.serumList().forEach(serum => {
      const prev = this.prevAlerts.get(serum.bedId);
      if (prev !== serum.alertStatus) {
        this.prevAlerts.set(serum.bedId, serum.alertStatus);
        if (serum.alertStatus !== 'NORMAL' || prev !== undefined) {
          this.addToast({
            id: crypto.randomUUID(),
            bedId: serum.bedId,
            alertStatus: serum.alertStatus,
            message: this.notifService['buildMessage'](serum.bedId, serum.alertStatus),
            timestamp: new Date(),
            read: false,
            visible: true,
          });
          if (serum.alertStatus !== 'NORMAL') {
            this.notifService.push(serum.bedId, serum.alertStatus);
          }
        }
      }
    });
  }
  private addToast(toast: Toast): void {
    this.toasts.update(list => [...list, toast].slice(-5)); // Max 5 toast
    setTimeout(() => this.dismiss(toast.id), 6000);
  }
  dismiss(id: string): void {
    this.toasts.update(list =>
      list.map(t => t.id === id ? { ...t, visible: false } : t)
    );
    setTimeout(() => {
      this.toasts.update(list => list.filter(t => t.id !== id));
    }, 300);
  }
  iconOf(status: AlertStatus): string {
    return { SERUM_BITTI: '🚨', TIKANIKLIK_VAR: '⚠️', NORMAL: '✅' }[status] ?? '•';
  }

  titleOf(status: AlertStatus): string {
    return { SERUM_BITTI: 'Serum Bitti!', TIKANIKLIK_VAR: 'Tıkanıklık Var', NORMAL: 'Normal' }[status] ?? '';
  }

  ngOnDestroy(): void { this.sub?.unsubscribe(); }

}
