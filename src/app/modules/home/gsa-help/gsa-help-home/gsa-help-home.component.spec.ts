import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GsaHelpHomeComponent } from './gsa-help-home.component';

describe('GsaHelpHomeComponent', () => {
  let component: GsaHelpHomeComponent;
  let fixture: ComponentFixture<GsaHelpHomeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [GsaHelpHomeComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(GsaHelpHomeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
