import { Component,inject, ChangeDetectionStrategy, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SerumService } from '../../services/serum.service';

@Component({
  selector: 'app-pagination',
  standalone: true,
  imports: [CommonModule, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './pagination.component.html',
  styleUrl: './pagination.component.scss'
})
export class PaginationComponent {
  protected svc = inject(SerumService);

 pageNumbers = computed<number[]>(() => {
    const total   = this.svc.totalPages();
    const current = this.svc.pageIndex();
    if (total <= 7) return Array.from({ length: total }, (_, i) => i);

    const pages: number[] = [];
    // Her zaman ilk ve son sayfayı göster, ortada max 3 sayfa + ellipsis
    const addPage  = (p: number) => pages.push(p);
    const addDots  = () => pages.push(-1);

    addPage(0);
    if (current > 2)            addDots();
    for (let i = Math.max(1, current - 1); i <= Math.min(total - 2, current + 1); i++) addPage(i);
    if (current < total - 3)    addDots();
    addPage(total - 1);

    return pages;
  });
  onSizeChange(event: Event): void {
    const size = Number((event.target as HTMLSelectElement).value);
    this.svc.changePageSize(size);
  }

}
