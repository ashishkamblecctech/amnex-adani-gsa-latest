import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BusinessAssetsRoutingModule } from './business-assets-routing.module';
import { BusinessAssetsComponent } from './business-assets.component';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule, Zap, Sun, Wind, LensConcave, Computer, BrushCleaning, Activity, Funnel, X } from 'lucide-angular';
import { SharedModule } from '../../../../common/shared/shared.module';


@NgModule({
  declarations: [
    BusinessAssetsComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    BusinessAssetsRoutingModule,
    SharedModule,
    LucideAngularModule.pick({ Zap, Sun, Wind, LensConcave, Computer, BrushCleaning, Activity, Funnel, X })
  ]
})
export class BusinessAssetsModule { }
