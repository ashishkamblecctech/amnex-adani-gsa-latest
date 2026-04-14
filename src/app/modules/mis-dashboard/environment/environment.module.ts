import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { EnvironmentRoutingModule } from './environment-routing.module';
import { EnvironmentComponent } from '../environment/environment.component';
import { SharedModule } from '../../../common/shared/shared.module';


@NgModule({
  declarations: [
    EnvironmentComponent
  ],
  imports: [
    CommonModule,
    EnvironmentRoutingModule,
    SharedModule
  ],
  exports: [EnvironmentComponent]
})
export class EnvironmentModule { }
