import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LandManagementComponent } from './land-management.component';

const routes: Routes = [
  {
    path: '',
    component: LandManagementComponent,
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
export class LandManagementRoutingModule { }
