import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { LoginRoutingModule } from './login-routing.module';
import { LoginComponent } from './login.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { CheckBoxModule, InputsModule } from '@progress/kendo-angular-inputs';
import { LabelModule } from '@progress/kendo-angular-label';
import { SharedModule } from '../../../common/shared/shared.module';
import { ButtonsModule } from '@progress/kendo-angular-buttons';
import { TabStripModule } from '@progress/kendo-angular-layout';
import { LayoutModule } from '../../../layout/layout.module';

@NgModule({
  declarations: [LoginComponent],
  imports: [
    CommonModule,
    LoginRoutingModule,
    FormsModule,
    ReactiveFormsModule,
    InputsModule,
    ButtonsModule,
    CheckBoxModule,
    LayoutModule,
    TabStripModule,
    LabelModule,
    SharedModule
  ],
  exports: [LoginComponent],
})
export class LoginModule { }
