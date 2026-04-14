import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ProjectPlan3dComponent } from './project-plan-3d.component';

const routes: Routes = [{
  path: '',
  component: ProjectPlan3dComponent,
  data: {
    title: 'Gati Shakti - Adani',
    breadcrumb: 'Project Plan 3d',
    description: 'Gati Shakti - Adani'
  }
}];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ProjectPlan3dRoutingModule { }
