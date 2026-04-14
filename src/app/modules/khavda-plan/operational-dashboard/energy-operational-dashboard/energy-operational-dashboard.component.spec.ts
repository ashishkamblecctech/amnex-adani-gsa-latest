import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EnergyOperationalDashboardComponent } from './energy-operational-dashboard.component';

describe('EnergyOperationalDashboardComponent', () => {
  let component: EnergyOperationalDashboardComponent;
  let fixture: ComponentFixture<EnergyOperationalDashboardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [EnergyOperationalDashboardComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(EnergyOperationalDashboardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
