import { Component, Input, OnChanges, SimpleChanges,
  ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Serum } from '../../models/serum';
import { AlertColorPipe, AlertLabelPipe, MinutesToDisplayPipe } from '../../pipes/alert.pipe';
@Component({
  selector: 'app-bed-card',
  standalone: true,
  imports: [CommonModule, AlertColorPipe, AlertLabelPipe, MinutesToDisplayPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './bed-card.component.html',
  styleUrl: './bed-card.component.scss'
})
export class BedCardComponent implements OnChanges{
  @Input({ required: true }) serum!: Serum;

  ngOnChanges(changes: SimpleChanges): void {
    // OnPush + input değişikliği yeterli — ek işlem gerekmez
  }
}
