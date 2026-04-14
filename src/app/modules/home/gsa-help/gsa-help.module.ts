import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { GsaHelpRoutingModule } from './gsa-help-routing.module';
import { GsaHelpComponent } from './gsa-help.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CheckBoxModule, InputsModule } from '@progress/kendo-angular-inputs';
import { ButtonsModule } from '@progress/kendo-angular-buttons';
import { LayoutModule, TabStripModule } from '@progress/kendo-angular-layout';
import { LabelModule } from '@progress/kendo-angular-label';
import { SharedModule } from '../../../common/shared/shared.module';
import { FileUploadModule } from '../../../common/components/file-upload/file-upload.module';
import { GsaHelpHomeComponent } from './gsa-help-home/gsa-help-home.component';
import { UsermanualComponent } from './usermanual/usermanual.component';


@NgModule({
  declarations: [
    GsaHelpComponent,
    GsaHelpHomeComponent,
    UsermanualComponent
  ],
  imports: [
    CommonModule,
    GsaHelpRoutingModule,
    FormsModule,
    ReactiveFormsModule,
    InputsModule,
    ButtonsModule,
    CheckBoxModule,
    LayoutModule,
    TabStripModule,
    LabelModule,
    SharedModule,
    FileUploadModule
  ],
  exports: [
    GsaHelpComponent
  ]
})
export class GsaHelpModule { }
