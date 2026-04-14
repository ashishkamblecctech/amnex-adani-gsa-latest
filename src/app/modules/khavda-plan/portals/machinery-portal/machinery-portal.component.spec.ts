import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MachineryPortalComponent } from './machinery-portal.component';

describe('MachineryPortalComponent', () => {
  let component: MachineryPortalComponent;
  let fixture: ComponentFixture<MachineryPortalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [MachineryPortalComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(MachineryPortalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
