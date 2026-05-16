import { Injectable, signal, computed } from '@angular/core';
import { AlertStatus } from '../models/serum';

export interface AppNotification {
  id: string;
  bedId: string;
  alertStatus: AlertStatus;
  message: string;
  timestamp: Date;
  read: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private _notifications = signal<AppNotification[]>([]);
  readonly notifications = this._notifications.asReadonly();
  readonly unreadCount = computed(() => this._notifications().filter(n => !n.read).length);
  readonly hasUnread = computed(() => this.unreadCount() > 0);

  push(bedId: string, alertStatus: AlertStatus): void {
    const message = this.buildMessage(bedId, alertStatus);

    const notif: AppNotification = {
      id: crypto.randomUUID(),
      bedId,
      alertStatus,
      message,
      timestamp: new Date(),
      read: false,
    };
    this._notifications.update(list => [notif, ...list].slice(0, 50));
    this.playAlert(alertStatus);
  }
  markAllRead(): void {
    this._notifications.update(list => list.map(n => ({ ...n, read: true })));
  }
  markRead(id: string): void {
    this._notifications.update(list =>
      list.map(n => n.id === id ? { ...n, read: true } : n)
    );
  }
  clear(): void {
    this._notifications.set([]);
  }
  private buildMessage(bedId: string, status: AlertStatus): string {
    const map: Record<AlertStatus, string> = {
      SERUM_BITTI:     `Yatak ${bedId}: Serum bitti! Acil müdahale gerekiyor.`,
      TIKANIKLIK_VAR:  `Yatak ${bedId}: Akış durdu, tıkanıklık tespit edildi.`,
      NORMAL:          `Yatak ${bedId}: Durum normale döndü.`,
    };
    return map[status];
  }
  private playAlert(status: AlertStatus): void {
    if (typeof AudioContext === 'undefined') return;
    try {
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.frequency.value = status === 'SERUM_BITTI' ? 880 : 660;
      osc.type = 'sine';
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.6);
    } catch { /* sessiz kal */ }
  }
  constructor() { }
}
