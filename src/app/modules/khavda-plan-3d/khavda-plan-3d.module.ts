import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProjectPlan3dRoutingModule } from './khavda-plan-3d-routing.module';
import { KhavdaPlan3dComponent } from './khavda-plan-3d.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SharedModule } from '../../common/shared/shared.module';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { ExcelModule, GridModule, PDFModule } from '@progress/kendo-angular-grid';
import { ChartsModule } from '@progress/kendo-angular-charts';
import {
  DropDownListModule,
  MultiSelectModule,
} from '@progress/kendo-angular-dropdowns';
import { InputsModule } from '@progress/kendo-angular-inputs';
import { FileUploadModule } from '../../common/components/file-upload/file-upload.module';
import { SwitchModule } from '@progress/kendo-angular-inputs';
import { PlotwiseFilterComponent } from '../../plotwise-filter/plotwise-filter.component';

@NgModule({
  declarations: [KhavdaPlan3dComponent],
  imports: [
    CommonModule,
    ProjectPlan3dRoutingModule,
    FormsModule,
    ReactiveFormsModule,
    SharedModule,
    DragDropModule,
    GridModule,
    ChartsModule,
    InputsModule,
    PDFModule,
    ExcelModule,
    DropDownListModule,
    FileUploadModule,
    SwitchModule,
    MultiSelectModule,
    PlotwiseFilterComponent,
  ],
})
export class ProjectPlan3dModule {}
