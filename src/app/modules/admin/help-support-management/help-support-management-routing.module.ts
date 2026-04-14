import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { HelpSupportManagementComponent } from './help-support-management.component';

const routes: Routes = [
  {
    path: '',
    component: HelpSupportManagementComponent,
    data: {
      title: 'Help & Support',
      breadcrumb: 'Help & Support',
      skip: false
    },
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class HelpSupportManagementRoutingModule { }
