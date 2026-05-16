import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { SerumService } from '../../services/serum.service';
import { BedCardComponent } from '../bed-card/bed-card.component';
import { NotificationPanelComponent } from '../notification-panel/notification-panel.component';
import { ToastContainerComponent } from '../toast-container/toast-container.component';
import { PaginationComponent } from '../../components/pagination/pagination.component';
@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, BedCardComponent, NotificationPanelComponent, ToastContainerComponent,PaginationComponent],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent {
  protected serumService = inject(SerumService);
  protected connState = this.serumService.connectionState;
  clock = '';
  constructor() { this.updateClock(); setInterval(() => this.updateClock(), 1000); }
  private updateClock() { this.clock = new Date().toLocaleTimeString('tr-TR'); }
  protected connLabel() {
    return { connected:'SignalR Bağlı', reconnecting:'Yeniden Bağlanıyor...', disconnected:'Bağlantı Kesildi' }[this.connState()] ?? '';
  }
}
