import { Pipe, PipeTransform } from '@angular/core';
import { AlertStatus } from '../models/serum';

@Pipe({ name: 'alertColor', standalone: true })
export class AlertColorPipe implements PipeTransform {
  transform(status: AlertStatus): string {
    const map: Record<AlertStatus, string> = {
      NORMAL:          '#3fb950',
      TIKANIKLIK_VAR:  '#d29922',
      SERUM_BITTI:     '#f85149',
    };
    return map[status] ?? '#8b949e';
  }
}

@Pipe({ name: 'alertLabel', standalone: true })
export class AlertLabelPipe implements PipeTransform {
  transform(status: AlertStatus): string {
    const map: Record<AlertStatus, string> = {
      NORMAL:          'Normal',
      TIKANIKLIK_VAR:  'Tıkanıklık',
      SERUM_BITTI:     'Serum Bitti!',
    };
    return map[status] ?? status;
  }
}

@Pipe({ name: 'minutesToDisplay', standalone: true })
export class MinutesToDisplayPipe implements PipeTransform {
  transform(minutes: number): string {
    if (!minutes || minutes <= 0) return '—';
    if (minutes < 60) return `${minutes} dk`;
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return `${h}s ${m}dk`;
  }
}