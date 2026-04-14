import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EnergyPortalComponent } from './energy-portal.component';

describe('EnergyPortalComponent', () => {
  let component: EnergyPortalComponent;
  let fixture: ComponentFixture<EnergyPortalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [EnergyPortalComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(EnergyPortalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
