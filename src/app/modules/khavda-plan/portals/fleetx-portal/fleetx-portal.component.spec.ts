import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FleetxPortalComponent } from './fleetx-portal.component';

describe('FleetxPortalComponent', () => {
  let component: FleetxPortalComponent;
  let fixture: ComponentFixture<FleetxPortalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [FleetxPortalComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(FleetxPortalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
