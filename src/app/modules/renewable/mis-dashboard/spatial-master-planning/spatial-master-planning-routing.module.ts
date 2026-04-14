import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SpatialMasterPlanningComponent } from './spatial-master-planning.component';

const routes: Routes = [
  {
    path: '',
    component: SpatialMasterPlanningComponent,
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
export class SpatialMasterPlanningRoutingModule { }
