import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { WorkspaceHomeComponent } from './workspace-home.component';

const routes: Routes = [
  {
    path: '',
    component: WorkspaceHomeComponent,
    data: {
      title: 'Workspace',
      breadcrumb: 'Workspace',
      skip: true
    },
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class WorkspaceHomeRoutingModule { }
