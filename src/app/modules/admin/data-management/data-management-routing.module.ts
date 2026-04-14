import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DataManagementComponent } from './data-management.component';

const routes: Routes = [
  {
    path: '',
    component: DataManagementComponent,
    data: {
      title: 'Data Management',
      breadcrumb: 'Data Management',
      skip: false
    },
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class DataManagementRoutingModule { }
