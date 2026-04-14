import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { UtilityNetworkComponent } from './utility-network.component';

const routes: Routes = [
  {
    path: '',
    component: UtilityNetworkComponent,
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
export class UtilityNetworkRoutingModule { }
