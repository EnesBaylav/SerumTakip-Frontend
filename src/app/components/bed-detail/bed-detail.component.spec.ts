import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BedDetailComponent } from './bed-detail.component';

describe('BedDetailComponent', () => {
  let component: BedDetailComponent;
  let fixture: ComponentFixture<BedDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BedDetailComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(BedDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
