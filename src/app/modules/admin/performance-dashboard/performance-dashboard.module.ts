import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { PerformanceDashboardRoutingModule } from './performance-dashboard-routing.module';
import { PerformanceDashboardComponent } from './performance-dashboard.component';
import { SharedModule } from '../../../common/shared/shared.module';


@NgModule({
  declarations: [
    PerformanceDashboardComponent
  ],
  imports: [
    CommonModule,
    PerformanceDashboardRoutingModule,
    SharedModule
  ]
})
export class PerformanceDashboardModule { }
