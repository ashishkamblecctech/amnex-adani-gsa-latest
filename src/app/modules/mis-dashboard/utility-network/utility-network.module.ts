import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { UtilityNetworkRoutingModule } from './utility-network-routing.module';
import { UtilityNetworkComponent } from './utility-network.component';
import { SharedModule } from '../../../common/shared/shared.module';


@NgModule({
  declarations: [UtilityNetworkComponent],
  imports: [
    CommonModule,
    UtilityNetworkRoutingModule,
    SharedModule
  ]
})
export class UtilityNetworkModule { }
