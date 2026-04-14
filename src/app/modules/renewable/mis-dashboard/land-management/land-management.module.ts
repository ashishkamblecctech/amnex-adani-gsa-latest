import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GridModule } from '@progress/kendo-angular-grid';

import { LandManagementRoutingModule } from './land-management-routing.module';
import { LandManagementComponent } from './land-management.component';
import { SharedModule } from '../../../../common/shared/shared.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';


@NgModule({
  declarations: [
    LandManagementComponent
  ],
  imports: [
    CommonModule,
    GridModule,
    LandManagementRoutingModule,
    SharedModule,
    FormsModule,
    ReactiveFormsModule
  ]
})
export class LandManagementModule { }
