import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ModuleManagementComponent } from './module-management.component';

const routes: Routes = [
  {
    path: '',
    component: ModuleManagementComponent,
    data: {
      title: 'Module Management',
      breadcrumb: 'Module Management',
      skip: false
    },
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ModuleManagementRoutingModule { }
