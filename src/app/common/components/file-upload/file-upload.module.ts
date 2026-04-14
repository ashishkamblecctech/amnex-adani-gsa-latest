import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FileUploadComponent } from './file-upload.component';
import { SharedModule } from '../../shared/shared.module';

@NgModule({
  declarations: [FileUploadComponent],
  imports: [
    CommonModule,
    SharedModule
  ],
  exports: [FileUploadComponent]
})
export class FileUploadModule { }
