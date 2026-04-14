import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { IssueFeedbackManagementRoutingModule } from './issue-feedback-management-routing.module';
import { IssueFeedbackManagementComponent } from './issue-feedback-management.component';

import {
  GridModule,
  PDFModule,
  ExcelModule,
} from "@progress/kendo-angular-grid";
import { ChartsModule } from "@progress/kendo-angular-charts";
import { InputsModule } from "@progress/kendo-angular-inputs";
import { DropDownListModule } from '@progress/kendo-angular-dropdowns';


@NgModule({
  declarations: [
    IssueFeedbackManagementComponent
  ],
  imports: [
    CommonModule,
    IssueFeedbackManagementRoutingModule,
    GridModule,
    ChartsModule,
    InputsModule,
    PDFModule,
    ExcelModule,
    DropDownListModule
  ]
})
export class IssueFeedbackManagementModule { }
