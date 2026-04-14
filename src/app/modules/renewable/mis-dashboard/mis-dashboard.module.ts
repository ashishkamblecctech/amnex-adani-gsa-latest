import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule, PanelLeftClose, PanelRightClose, Map, LandPlot, Building2, Network, Van, Leaf } from 'lucide-angular';
import { MisDashboardRoutingModule } from './mis-dashboard-routing.module';
import { MisDashboardComponent } from './mis-dashboard.component';
import { SharedModule } from '../../../common/shared/shared.module';


@NgModule({
  declarations: [
    MisDashboardComponent
  ],
  imports: [
    CommonModule,
    MisDashboardRoutingModule,
    SharedModule,
    LucideAngularModule.pick({PanelLeftClose, PanelRightClose, Map, LandPlot, Building2, Network, Van, Leaf})
  ],
  exports: [
      MisDashboardComponent
  ]
})
export class MisDashboardModule { }
