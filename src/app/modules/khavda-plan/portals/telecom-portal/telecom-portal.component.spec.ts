import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TelecomPortalComponent } from './telecom-portal.component';

describe('TelecomPortalComponent', () => {
  let component: TelecomPortalComponent;
  let fixture: ComponentFixture<TelecomPortalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [TelecomPortalComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(TelecomPortalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
