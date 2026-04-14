import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { BusinessAssetsRoutingModule } from './business-assets-routing.module';
import { BusinessAssetsComponent } from './business-assets.component';
import { SharedModule } from '../../../common/shared/shared.module';


@NgModule({
  declarations: [
    BusinessAssetsComponent
  ],
  imports: [
    CommonModule,
    BusinessAssetsRoutingModule,
    SharedModule
  ]
})
export class BusinessAssetsModule { }
