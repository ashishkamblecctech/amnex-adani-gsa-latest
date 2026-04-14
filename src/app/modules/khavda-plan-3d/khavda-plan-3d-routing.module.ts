import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { KhavdaPlan3dComponent } from './khavda-plan-3d.component';

const routes: Routes = [{
  path: '',
  component: KhavdaPlan3dComponent,
  data: {
    title: 'Gati Shakti - Adani',
    breadcrumb: 'khavda Plan 3d',
    description: 'Gati Shakti - Adani'
  }
}];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ProjectPlan3dRoutingModule { }
