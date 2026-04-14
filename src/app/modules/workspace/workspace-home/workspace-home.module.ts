import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { WorkspaceHomeRoutingModule } from './workspace-home-routing.module';
import { WorkspaceHomeComponent } from './workspace-home.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SharedModule } from '../../../common/shared/shared.module';
import { DropDownsModule, MultiSelectModule } from '@progress/kendo-angular-dropdowns';


@NgModule({
  declarations: [
    WorkspaceHomeComponent
  ],
  imports: [
    CommonModule,
    WorkspaceHomeRoutingModule,
    FormsModule,
    DropDownsModule,
    MultiSelectModule,
    ReactiveFormsModule,
    SharedModule
  ],
  exports: [
    WorkspaceHomeComponent
  ]
})
export class WorkspaceHomeModule { }
