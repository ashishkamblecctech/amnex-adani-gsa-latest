import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WorkSpaceLayoutComponent } from './work-space-layout.component';
import { RouterModule } from '@angular/router';
import { SharedModule } from '../../common/shared/shared.module';
import { TooltipsModule } from "@progress/kendo-angular-tooltip";
@NgModule({
  declarations: [
    WorkSpaceLayoutComponent
  ],
  imports: [
    CommonModule,
    RouterModule,
    SharedModule,
    TooltipsModule
  ],
  exports: [
    WorkSpaceLayoutComponent
  ]
})
export class WorkSpaceLayoutModule { }
