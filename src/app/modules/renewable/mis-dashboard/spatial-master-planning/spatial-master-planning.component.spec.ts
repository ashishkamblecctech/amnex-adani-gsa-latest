import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SpatialMasterPlanningComponent } from './spatial-master-planning.component';

describe('SpatialMasterPlanningComponent', () => {
  let component: SpatialMasterPlanningComponent;
  let fixture: ComponentFixture<SpatialMasterPlanningComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SpatialMasterPlanningComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(SpatialMasterPlanningComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
