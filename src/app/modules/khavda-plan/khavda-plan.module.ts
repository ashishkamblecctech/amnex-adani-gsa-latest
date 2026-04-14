import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { KhavdaPlanRoutingModule } from './khavda-plan-routing.module';
import { KhavdaPlanComponent } from './khavda-plan-routing.module';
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
import { DateInputsModule } from '@progress/kendo-angular-dateinputs';
import { TelecomPortalComponent } from './portals/telecom-portal/telecom-portal.component';
import { MachineryPortalComponent } from './portals/machinery-portal/machinery-portal.component';
import { EnergyPortalComponent } from './portals/energy-portal/energy-portal.component';
import { MachineryOperationalDashboardComponent } from './operational-dashboard/machinery-operational-dashboard/machinery-operational-dashboard.component';
import { EnergyOperationalDashboardComponent } from './operational-dashboard/energy-operational-dashboard/energy-operational-dashboard.component';
import { NgxUiLoaderModule, NgxUiLoaderRouterModule } from "ngx-ui-loader";
import { PlotwiseFilterComponent } from '../../plotwise-filter/plotwise-filter.component';
import { FleetxPortalComponent } from './portals/fleetx-portal/fleetx-portal.component';
import { SpectraPortalComponent } from './portals/spectra-portal/spectra-portal.component';
import { SpectraOperationalDashboardComponent } from './operational-dashboard/spectra-operational-dashboard/spectra-operational-dashboard.component';

@NgModule({
  declarations: [
    KhavdaPlanComponent,
    TelecomPortalComponent,
    MachineryPortalComponent,
    EnergyPortalComponent,
    MachineryOperationalDashboardComponent,
    EnergyOperationalDashboardComponent,
    FleetxPortalComponent,
    SpectraPortalComponent,
    SpectraOperationalDashboardComponent
  ],
  imports: [
    CommonModule,
    KhavdaPlanRoutingModule,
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
    DropDownsModule,
    NgxUiLoaderModule,
    NgxUiLoaderRouterModule,
    DateInputsModule,
    PlotwiseFilterComponent
  ]
})
export class KhavdaPlanModule { }
