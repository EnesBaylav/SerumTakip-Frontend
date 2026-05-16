import { Component,OnInit, OnDestroy, inject, signal,
  ChangeDetectionStrategy, computed } from '@angular/core';
  import { ActivatedRoute, RouterModule } from '@angular/router';
  import { CommonModule } from '@angular/common';
  import { SerumService } from '../../services/serum.service';
  import { Serum, AlertStatus } from '../../models/serum';
  import { AlertColorPipe, AlertLabelPipe, MinutesToDisplayPipe } from '../../pipes/alert.pipe';

  interface HistoryEntry {
  time: Date;
  weight: number;
  alertStatus: AlertStatus;
}
@Component({
  selector: 'app-bed-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, AlertColorPipe, AlertLabelPipe, MinutesToDisplayPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './bed-detail.component.html',
  styleUrl: './bed-detail.component.scss'
})
export class BedDetailComponent implements OnInit, OnDestroy {
    private route = inject(ActivatedRoute);
    private serumService = inject(SerumService);

    bedId = signal('');
    history = signal<HistoryEntry[]>([]);

    serum = computed(() =>
    this.serumService.serumList().find(s => s.bedId === this.bedId()));
    private interval?: ReturnType<typeof setInterval>;

    ngOnInit(): void {
    this.bedId.set(this.route.snapshot.paramMap.get('bedId') ?? '');
    this.interval = setInterval(() => this.snapshot(), 2000);
  }
  private snapshot(): void {
    const s = this.serum();
    if (!s) return;
    this.history.update(list => [{
      time: new Date(),
      weight: s.weight,
      alertStatus: s.alertStatus,
    }, ...list].slice(0, 60)); // son 60 kayıt
  }
  chartPoints = computed(() => {
    const h = [...this.history()].reverse();
    if (h.length < 2) return [];
    const max = this.chartMax(), min = this.chartMin(), range = max - min || 1;
    return h.map((e, i) => ({
      x: (i / (h.length - 1)) * 600,
      y: 110 - ((e.weight - min) / range) * 100,
    }));
  });
  chartMax = computed(() => Math.max(...this.history().map(e => e.weight), 0));
  chartMin = computed(() => Math.min(...this.history().map(e => e.weight), 0));
  linePath = computed(() =>
    this.chartPoints().map(p => `${p.x},${p.y}`).join(' ')
  );
  areaPath = computed(() => {
    const pts = this.chartPoints();
    if (!pts.length) return '';
    return `${pts[0].x},110 ` + pts.map(p => `${p.x},${p.y}`).join(' ') + ` ${pts[pts.length - 1].x},110`;
  });

  clearHistory(): void { this.history.set([]); }

  ngOnDestroy(): void { clearInterval(this.interval); }

}
