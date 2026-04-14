import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HomeLayoutComponent } from './home-layout.component';
import { RouterModule } from '@angular/router';
import { SharedModule } from '../../common/shared/shared.module';
import { LoaderModule } from '../../common/components/loader/loader.module';

@NgModule({
  declarations: [HomeLayoutComponent],
  imports: [
    CommonModule,
    RouterModule,
    SharedModule,
    LoaderModule
  ],
  exports: [HomeLayoutComponent],
})
export class HomeLayoutModule { }
