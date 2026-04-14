import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { EGovernanceComponent } from './e-governance.component';

const routes: Routes = [{
  path: '',
  component: EGovernanceComponent,
  data: {
    title: 'E-Governance',
    breadcrumb: 'E-Governance',
    description: 'E-Governance | Gati Shakti - Adani'
  }
}];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class EGovernanceRoutingModule { }
