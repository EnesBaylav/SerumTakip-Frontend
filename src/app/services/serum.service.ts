import { Injectable, OnDestroy, signal, computed, inject} from '@angular/core';
import * as signalR from '@microsoft/signalr';
import { HttpClient,HttpParams } from '@angular/common/http';
import { Serum, BedSummary, SerumStatusUpdateDto, PagedResponse, PageRequest} from '../models/serum';
import { environment } from '../environments/environmet';
@Injectable({
  providedIn: 'root'
})
export class SerumService implements OnDestroy {
  private http = inject(HttpClient);
  private hub!: signalR.HubConnection;

  readonly pageIndex  = signal<number>(0);
  readonly pageSize   = signal<number>(10);
  readonly totalCount = signal<number>(0);
  readonly totalPages = signal<number>(0);
  readonly hasPrevious = signal<boolean>(false);
  readonly hasNext     = signal<boolean>(false);
  readonly isLoading   = signal<boolean>(false);

  readonly connectionState = signal<'connected' | 'reconnecting' | 'disconnected'>('disconnected');

  readonly serums = signal<Serum[]>([]);
  readonly serumList = computed(() => Array.from(this.serums().values()));

  readonly summary = computed<BedSummary>(() => {
    const list = this.serumList();
    return {
      totalBeds: list.length,
      normal:      list.filter(s => s.alertStatus === 'NORMAL').length,
      tikaniklik:  list.filter(s => s.alertStatus === 'TIKANIKLIK_VAR').length,
      serumBitti:  list.filter(s => s.alertStatus === 'SERUM_BITTI').length,
    };
  });
  readonly alertList = computed(() =>
    this.serumList().filter(s => s.alertStatus !== 'NORMAL')
  );

  readonly currentPageDisplay  = computed(() => this.pageIndex() + 1);
  readonly pageRangeDisplay    = computed(() => {
    const start = this.pageIndex() * this.pageSize() + 1;
    const end   = Math.min(start + this.pageSize() - 1, this.totalCount());
    return `${start}–${end} / ${this.totalCount()}`;
  });

  constructor() { 
    this.loadPage({ pageIndex: 0, pageSize: this.pageSize() });
    // this.loadInitialData();
    this.startHub();
  }
  loadPage(req: PageRequest): void {
    this.isLoading.set(true);

    const params = new HttpParams()
      .set('PageIndex', req.pageIndex)
      .set('PageSize',  req.pageSize);

    this.http
      .get<PagedResponse<Serum>>(`${environment.apiUrl}api/Serums`, { params })
      .subscribe({
        next: (res) => {
          this.serums.set(res.items);
          this.pageIndex.set(res.index);
          this.pageSize.set(res.size);
          this.totalCount.set(res.count);
          this.totalPages.set(res.pages);
          this.hasPrevious.set(res.hasPrevious);
          this.hasNext.set(res.hasNext);
          this.isLoading.set(false);
        },
        error: (err) => {
          console.error('[SerumService] loadPage failed', err);
          this.isLoading.set(false);
        },
      });
  }
  // private loadInitialData(): void {
  //   this.http.get<Serum[]>(`${environment.apiUrl}/api/Serums?`).subscribe({
  //     next: (list) => {
  //       const map = new Map<string, Serum>();
  //       list.forEach(s => map.set(s.bedId, s));
  //       this.serums.set(map);
  //     },
  //     error: (err) => console.error('[SerumService] Initial load failed', err),
  //   });
  // }
   goToPage(index: number): void {
    if (index < 0 || index >= this.totalPages()) return;
    this.loadPage({ pageIndex: index, pageSize: this.pageSize() });
  }

  nextPage(): void     { if (this.hasNext())     this.goToPage(this.pageIndex() + 1); }
  prevPage(): void     { if (this.hasPrevious())  this.goToPage(this.pageIndex() - 1); }
  firstPage(): void    { this.goToPage(0); }
  lastPage(): void     { this.goToPage(this.totalPages() - 1); }

  changePageSize(size: number): void {
    this.loadPage({ pageIndex: 0, pageSize: size });
  }


  private startHub(): void {
    this.hub = new signalR.HubConnectionBuilder()
      .withUrl(`${environment.hubUrl}serumHub`)
      .withAutomaticReconnect([0, 2000, 5000, 10000, 30000])
      .configureLogging(signalR.LogLevel.Warning)
      .build();

    this.hub.on('ReceiveSerumUpdate', (updated: Serum) => {
      const idx = this.serums().findIndex(s => s.bedId === updated.bedId);
      if (idx !== -1) {
      this.serums.update(list => {
        const next = [...list];
          next[idx] = updated;  
        return next;
      });
    }
      else{
        this.loadPage({ pageIndex: this.pageIndex(), pageSize: this.pageSize() });
      }
    });
    this.hub.on('ReceiveSerumDeleted', (bedId: string) => {
      this.loadPage({ pageIndex: this.pageIndex(), pageSize: this.pageSize() });
      });
    

    this.hub.onreconnecting(() => this.connectionState.set('reconnecting'));
    this.hub.onreconnected(() => {
    this.connectionState.set('connected'); 
    this.loadPage({ pageIndex: this.pageIndex(), pageSize: this.pageSize() }); });
    this.hub.onclose(() => this.connectionState.set('disconnected'));

    this.hub.start()
      .then(() => this.connectionState.set('connected'))
      .catch(err => {
        this.connectionState.set('disconnected');
        console.error('[SerumService] Hub start failed', err);
      });

}

updateStatus(dto: SerumStatusUpdateDto) {
    return this.http.put<Serum>(`${environment.apiUrl}api/serum/update-status`, dto);
  }
  ngOnDestroy(): void {
    this.hub?.stop();
  }
}
