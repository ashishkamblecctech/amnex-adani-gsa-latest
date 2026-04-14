import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { HelpSupportManagementRoutingModule } from './help-support-management-routing.module';
import { HelpSupportManagementComponent } from './help-support-management.component';
import { ExcelModule, GridModule, PDFModule } from '@progress/kendo-angular-grid';
import { ChartsModule } from '@progress/kendo-angular-charts';
import { InputsModule } from '@progress/kendo-angular-inputs';
import { DropDownListModule } from '@progress/kendo-angular-dropdowns';


@NgModule({
  declarations: [
    HelpSupportManagementComponent
  ],
  imports: [
    CommonModule,
    HelpSupportManagementRoutingModule,
    GridModule,
    ChartsModule,
    InputsModule,
    PDFModule,
    ExcelModule,
    DropDownListModule
  ]
})
export class HelpSupportManagementModule { }
