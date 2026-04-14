import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AdminComponent } from './admin.component';

const routes: Routes = [{
  path: '',
  component: AdminComponent,
  data: {
    title: 'Admin | Gati Shakti - Adani',
    breadcrumb: 'Admin',
    description: 'Gati Shakti - Adani',
    skip: false
  },
  children: [
    { path: '', pathMatch: 'full', redirectTo: 'user-management' },
    { path: 'user-management', loadChildren: () => import('./user-management/user-management.module').then(m => m.UserManagementModule) },
    { path: 'module-management', loadChildren: () => import('./module-management/module-management.module').then(m => m.ModuleManagementModule) },
    { path: 'data-management', loadChildren: () => import('./data-management/data-management.module').then(m => m.DataManagementModule) },
    { path: 'issue-feedback-management', loadChildren: () => import('./issue-feedback-management/issue-feedback-management.module').then(m => m.IssueFeedbackManagementModule) },
    { path: 'help-support-management', loadChildren: () => import('./help-support-management/help-support-management.module').then(m => m.HelpSupportManagementModule) },
    { path: 'notification', loadChildren: () => import('./notification/notification.module').then(m => m.NotificationModule) },
    { path: 'performance-dashboard', loadChildren: () => import('./performance-dashboard/performance-dashboard.module').then(m => m.PerformanceDashboardModule) }
  ]
}];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AdminRoutingModule { }
