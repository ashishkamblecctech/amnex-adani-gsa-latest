import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { EGovernanceRoutingModule } from './e-governance-routing.module';
import { EGovernanceComponent } from '../e-governance/e-governance.component';
import { RouterModule } from '@angular/router';
import { SharedModule } from '../../common/shared/shared.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { FileUploadModule } from '../../common/components/file-upload/file-upload.module';
import { GridModule,PDFModule,ExcelModule} from "@progress/kendo-angular-grid";
import { ChartsModule } from "@progress/kendo-angular-charts";
import { InputsModule } from "@progress/kendo-angular-inputs";
import { DropDownListModule } from '@progress/kendo-angular-dropdowns';


@NgModule({
  declarations: [
    EGovernanceComponent
  ],
  imports: [
    CommonModule,
    EGovernanceRoutingModule,
    SharedModule,
    RouterModule,
    FormsModule,
    ReactiveFormsModule,
    FileUploadModule,
    GridModule,
    ChartsModule,
    InputsModule,
    PDFModule,
    ExcelModule,
    DropDownListModule
  ],
  exports: [EGovernanceComponent]
})
export class EGovernanceModule { }
