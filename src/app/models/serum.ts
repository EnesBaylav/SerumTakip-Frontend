export interface Serum {
  id: number;
  bedId: string;
  weight: number;
  flowExists: boolean;
  chamberFull: boolean;
  fillPercentage: number;
  estimatedMinutesLeft: number;
  consumptionRatePerMinute: number;
  alertStatus: AlertStatus;
  isFinished: boolean;
  hasBlockage: boolean;
  lastFlowDate:  Date | null;
  receivedDate: Date;
}
export interface BedSummary {
  totalBeds: number;
  normal: number;
  tikaniklik: number;
  serumBitti: number;
}
export interface SerumStatusUpdateDto {
  bedId: string;
  weight: number;
  flowExists: boolean;
  chamberFull: boolean;
}
export type AlertStatus = 'NORMAL' | 'SERUM_BITTI' | 'TIKANIKLIK_VAR';
export interface PagedResponse<T> {
  items: T[];
  index: number;      // mevcut sayfa (0 tabanlı)
  size: number;       // sayfa başına kayıt
  count: number;      // toplam kayıt sayısı
  pages: number;      // toplam sayfa sayısı
  hasPrevious: boolean;
  hasNext: boolean;
}
export interface PageRequest {
  pageIndex: number;  // 0 tabanlı
  pageSize: number;
}