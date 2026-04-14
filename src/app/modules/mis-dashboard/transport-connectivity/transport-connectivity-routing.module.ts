import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { TransportConnectivityComponent } from './transport-connectivity.component';

const routes: Routes = [
  {
    path: '',
    component: TransportConnectivityComponent,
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
export class TransportConnectivityRoutingModule { }
