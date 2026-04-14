import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { MISDashboardRoutingModule } from './mis-dashboard-routing.module';
import { MISDashboardComponent } from '../mis-dashboard/mis-dashboard.component';
import { SharedModule } from '../../common/shared/shared.module';


@NgModule({
  declarations: [
    MISDashboardComponent
  ],
  imports: [
    CommonModule,
    MISDashboardRoutingModule,
    SharedModule
  ],
  exports: [
    MISDashboardComponent
  ]
})
export class MISDashboardModule { }
