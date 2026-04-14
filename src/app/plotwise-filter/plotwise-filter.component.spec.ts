import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PlotwiseFilterComponent } from './plotwise-filter.component';

describe('PlotwiseFilterComponent', () => {
  let component: PlotwiseFilterComponent;
  let fixture: ComponentFixture<PlotwiseFilterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PlotwiseFilterComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(PlotwiseFilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
