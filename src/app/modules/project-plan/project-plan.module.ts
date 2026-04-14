import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ProjectPlanRoutingModule } from './project-plan-routing.module';
import { ProjectPlanComponent } from './project-plan.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SharedModule } from '../../common/shared/shared.module';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { ExcelModule, GridModule, PDFModule } from '@progress/kendo-angular-grid';
import { ChartsModule } from '@progress/kendo-angular-charts';
import { DropDownListModule } from '@progress/kendo-angular-dropdowns';
import { InputsModule } from '@progress/kendo-angular-inputs';
import { FileUploadModule } from '../../common/components/file-upload/file-upload.module';
import { FilterPipeModule } from 'ngx-filter-pipe';
import { DropDownsModule } from '@progress/kendo-angular-dropdowns';
import { TooltipModule } from '@progress/kendo-angular-tooltip';
import { LabelModule } from '@progress/kendo-angular-label';


@NgModule({
  declarations: [
    ProjectPlanComponent
  ],
  imports: [
    CommonModule,
    ProjectPlanRoutingModule,
    FormsModule,
    ReactiveFormsModule,
    SharedModule,
    DragDropModule,
    GridModule,
    TooltipModule,
    LabelModule,
    ChartsModule,
    InputsModule,
    PDFModule,
    ExcelModule,
    DropDownListModule,
    FileUploadModule,
    FilterPipeModule,
    DropDownsModule
  ]
})
export class ProjectPlanModule { }
