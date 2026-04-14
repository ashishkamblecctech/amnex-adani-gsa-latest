import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { WorkspaceComponent } from './workspace.component';

const routes: Routes = [{
  path: '',
  component: WorkspaceComponent,
  data: {
    title: 'Gati Shakti - Adani',
    breadcrumb: 'Workspace',
    description: 'Gati Shakti - Adani'
  },
  children: [
    { path: '', pathMatch: 'full', redirectTo: 'home' },
    { path: 'home', loadChildren: () => import('./workspace-home/workspace-home.module').then(m => m.WorkspaceHomeModule) },
    { path: 'profile', loadChildren: () => import('./profile/profile.module').then(m => m.ProfileModule) },
    //{ path: 'map', loadChildren: () => import('./workspace-map/workspace-map-routing.module').then(m => m.WorkspaceMapRoutingModule) }
  ]
}];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class WorkspaceRoutingModule { }
