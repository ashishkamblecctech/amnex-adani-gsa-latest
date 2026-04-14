import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ModuleManagementRoutingModule } from './module-management-routing.module';
import { ModuleManagementComponent } from './module-management.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SharedModule } from '../../../common/shared/shared.module';


@NgModule({
  declarations: [
    ModuleManagementComponent
  ],
  imports: [
    CommonModule,
    ModuleManagementRoutingModule,
    FormsModule,
    ReactiveFormsModule,
    SharedModule
  ]
})
export class ModuleManagementModule { }
