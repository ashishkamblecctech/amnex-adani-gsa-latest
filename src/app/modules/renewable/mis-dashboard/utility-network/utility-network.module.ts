import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule, Funnel } from 'lucide-angular';
import { UtilityNetworkRoutingModule } from './utility-network-routing.module';
import { UtilityNetworkComponent } from './utility-network.component';
import { SharedModule } from '../../../../common/shared/shared.module';


@NgModule({
  declarations: [
    UtilityNetworkComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    UtilityNetworkRoutingModule,
    SharedModule,
    LucideAngularModule.pick({ Funnel })
  ]
})
export class UtilityNetworkModule { }
