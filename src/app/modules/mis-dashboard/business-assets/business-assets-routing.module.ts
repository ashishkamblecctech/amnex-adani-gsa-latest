import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { BusinessAssetsComponent } from './business-assets.component';

const routes: Routes = [
  {
    path: '',
    component: BusinessAssetsComponent,
    data: {
      title: 'MIS Dashboard',
      breadcrumb: 'MIS Dashboard',
      skip: false
    },
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class BusinessAssetsRoutingModule { }
