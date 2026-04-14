import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SpectraPortalComponent } from './spectra-portal.component';

describe('SpectraPortalComponent', () => {
  let component: SpectraPortalComponent;
  let fixture: ComponentFixture<SpectraPortalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SpectraPortalComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(SpectraPortalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
