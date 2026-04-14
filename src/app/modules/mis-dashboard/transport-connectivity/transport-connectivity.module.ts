import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { TransportConnectivityRoutingModule } from './transport-connectivity-routing.module';
import { TransportConnectivityComponent } from './transport-connectivity.component';
import { SharedModule } from '../../../common/shared/shared.module';


@NgModule({
  declarations: [
    TransportConnectivityComponent
  ],
  imports: [
    CommonModule,
    TransportConnectivityRoutingModule,
    SharedModule
  ]
})
export class TransportConnectivityModule { }
