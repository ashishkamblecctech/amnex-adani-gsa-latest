import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { MisDashboardComponent } from './mis-dashboard.component';

const routes: Routes = [{
  path: '',
  component: MisDashboardComponent,
  data: {
    title: 'Admin | Gati Shakti - Adani',
    breadcrumb: 'MIS Dashboard',
    description: 'Gati Shakti - Adani'
  },
  children: [
    { path: '', pathMatch: 'full', redirectTo: 'spatial-master-planning' },
    { path: 'spatial-master-planning', loadChildren: () => import('./spatial-master-planning/spatial-master-planning.module').then(m => m.SpatialMasterPlanningModule) },
    { path: 'land-management', loadChildren: () => import('./land-management/land-management.module').then(m => m.LandManagementModule) },
    { path: 'business-assets', loadChildren: () => import('./business-assets/business-assets.module').then(m => m.BusinessAssetsModule) },
    // { path: 'transport-connectivity', loadChildren: () => import('./transport-connectivity/transport-connectivity.module').then(m => m.TransportConnectivityModule) },
    { path: 'utility-network', loadChildren: () => import('./utility-network/utility-network.module').then(m => m.UtilityNetworkModule) },
    // { path: 'environment', loadChildren: () => import('./environment/environment.module').then(m => m.EnvironmentModule) },
    // // { path: 'performance-dashboard', loadChildren: () => import('./performance-dashboard/performance-dashboard.module').then(m => m.PerformanceDashboardModule) }
  ]
}];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class MisDashboardRoutingModule { }
