import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MachineryOperationalDashboardComponent } from './machinery-operational-dashboard.component';

describe('MachineryOperationalDashboardComponent', () => {
  let component: MachineryOperationalDashboardComponent;
  let fixture: ComponentFixture<MachineryOperationalDashboardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [MachineryOperationalDashboardComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(MachineryOperationalDashboardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
