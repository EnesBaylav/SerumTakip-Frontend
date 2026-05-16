import { Component,inject, signal,
  ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NotificationService } from '../../services/notification.service';
import { AlertStatus } from '../../models/serum';
@Component({
  selector: 'app-notification-panel',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './notification-panel.component.html',
  styleUrl: './notification-panel.component.scss'
})
export class NotificationPanelComponent {
 protected notifService = inject(NotificationService);
 open = signal(false);
 toggle(): void { this.open.update(v => !v); }
 iconOf(status: AlertStatus): string {
    return { SERUM_BITTI: '🚨', TIKANIKLIK_VAR: '⚠️', NORMAL: '✅' }[status] ?? '•';
  }

}
