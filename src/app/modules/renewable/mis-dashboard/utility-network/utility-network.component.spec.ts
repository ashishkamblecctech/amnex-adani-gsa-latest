import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UtilityNetworkComponent } from './utility-network.component';

describe('UtilityNetworkComponent', () => {
  let component: UtilityNetworkComponent;
  let fixture: ComponentFixture<UtilityNetworkComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [UtilityNetworkComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(UtilityNetworkComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
