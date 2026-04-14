import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ProjectPlanComponent } from './project-plan.component';

const routes: Routes = [{
  path: '',
  component: ProjectPlanComponent,
  data: {
    title: 'Gati Shakti - Adani',
    breadcrumb: 'Project Plan',
    description: 'Gati Shakti - Adani'
  }
}];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ProjectPlanRoutingModule { }
