import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SpectraOperationalDashboardComponent } from './spectra-operational-dashboard.component';

describe('SpectraOperationalDashboardComponent', () => {
  let component: SpectraOperationalDashboardComponent;
  let fixture: ComponentFixture<SpectraOperationalDashboardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SpectraOperationalDashboardComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(SpectraOperationalDashboardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
