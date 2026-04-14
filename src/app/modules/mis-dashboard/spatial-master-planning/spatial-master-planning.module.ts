import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { SpatialMasterPlanningRoutingModule } from './spatial-master-planning-routing.module';
import { SpatialMasterPlanningComponent } from './spatial-master-planning.component';
import { SharedModule } from '../../../common/shared/shared.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';


@NgModule({
  declarations: [
    SpatialMasterPlanningComponent
  ],
  imports: [
    CommonModule,
    SpatialMasterPlanningRoutingModule,
    SharedModule,
    FormsModule,
    ReactiveFormsModule
  ]
})
export class SpatialMasterPlanningModule { }
