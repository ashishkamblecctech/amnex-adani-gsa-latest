import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { KhavdaPlanComponent } from './khavda-plan.component';

const routes: Routes = [{
  path: '',
  component: KhavdaPlanComponent,
  data: {
    title: 'Gati Shakti - Adani',
    breadcrumb: 'Khavda Plan',
    description: 'Gati Shakti - Adani'
  }
}];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class KhavdaPlanRoutingModule { }
export { KhavdaPlanComponent };

