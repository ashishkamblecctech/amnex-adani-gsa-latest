import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { IssueFeedbackManagementComponent } from './issue-feedback-management.component';

const routes: Routes = [
  {
    path: '',
    component: IssueFeedbackManagementComponent,
    data: {
      title: 'Issue & Feedback Management',
      breadcrumb: 'Issue & Feedback Management',
      skip: false
    },
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class IssueFeedbackManagementRoutingModule { }
