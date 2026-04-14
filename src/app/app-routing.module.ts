import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LayoutComponent } from './layout/layout.component';
import { AuthGuard } from './guards/auth.guard';

const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'home' },
  {
    path: 'auth',
    component: LayoutComponent,
    data: {
      layout: 'auth-layout',
    },
    children: [
      { path: '', pathMatch: 'full', redirectTo: '' },
      {
        path: '',
        loadChildren: () =>
          import('./modules/auth/auth.module').then((m) => m.AuthModule),
      }
    ],
  },
  {
    path: 'home',
    component: LayoutComponent,
    data: {
      layout: 'home-layout',
    },
    children: [
      { path: '', pathMatch: 'full', redirectTo: '' },
      {
        path: '',
        loadChildren: () =>
          import('./modules/home/home.module').then((m) => m.HomeModule)
      },
    ],
  },
  {
    path: 'workspace',
    component: LayoutComponent,
    data: {
      layout: 'work-space-layout',
    },
    children: [
      { path: '', pathMatch: 'full', redirectTo: '' },
      {
        path: '',
        loadChildren: () =>
          import('./modules/workspace/workspace.module').then((m) => m.WorkspaceModule),
          canActivate: [AuthGuard]
      }
    ],
  },
  {
    path: 'project-plan',
    component: LayoutComponent,
    data: {
      layout: 'empty-layout',
    },
    children: [
      { path: '', pathMatch: 'full', redirectTo: '' },
      {
        path: '',
        loadChildren: () =>
          import('./modules/project-plan/project-plan.module').then((m) => m.ProjectPlanModule),
          canActivate: [AuthGuard]
      }
    ],
  },
  {
    path: 'project-plan-3d',
    component: LayoutComponent,
    data: {
      layout: 'empty-layout',
    },
    children: [
      { path: '', pathMatch: 'full', redirectTo: '' },
      {
        path: '',
        loadChildren: () =>
          import('./modules/project-plan-3d/project-plan-3d.module').then((m) => m.ProjectPlan3dModule),
          canActivate: [AuthGuard]
      }
    ],
  },
  {
    path: 'admin',
    component: LayoutComponent,
    data: {
      layout: 'work-space-layout',
    },
    children: [
      { path: '', pathMatch: 'full', redirectTo: '' },
      {
        path: '',
        loadChildren: () =>
          import('./modules/admin/admin.module').then((m) => m.AdminModule),
          canActivate: [AuthGuard]
      }
    ],
  },
  {
    path: 'mis-dashboard',
    component: LayoutComponent,
    data: {
      layout: 'work-space-layout',
    },
    children: [
      { path: '', pathMatch: 'full', redirectTo: '' },
      {
        path: '',
        loadChildren: () =>
          import('./modules/mis-dashboard/mis-dashboard.module').then((m) => m.MISDashboardModule),
          canActivate: [AuthGuard]
      }
    ],
  },
  {
    path: 'e-governance',
    component: LayoutComponent,
    data: {
      layout: 'work-space-layout',
    },
    children: [
      { path: '', pathMatch: 'full', redirectTo: '' },
      {
        path: '',
        loadChildren: () =>
          import('./modules/e-governance/e-governance.module').then((m) => m.EGovernanceModule),
          canActivate: [AuthGuard]
      }
    ],
  },
  {
    path: 'khavda-plan',
    component: LayoutComponent,
    data: {
      layout: 'empty-layout',
    },
    children: [
      { path: '', pathMatch: 'full', redirectTo: '' },
      {
        path: '',
        loadChildren: () =>
          import('./modules/khavda-plan/khavda-plan.module').then((m) => m.KhavdaPlanModule),
          canActivate: [AuthGuard]
      }
    ],
  },
  {
    path: 'khavda-plan-3d',
    component: LayoutComponent,
    data: {
      layout: 'empty-layout',
    },
    children: [
      { path: '', pathMatch: 'full', redirectTo: '' },
      {
        path: '',
        loadChildren: () =>
          import('./modules/khavda-plan-3d/khavda-plan-3d.module').then((m) => m.ProjectPlan3dModule),
          canActivate: [AuthGuard]
      }
    ],
  },
  {
    path: 'renewable',
    component: LayoutComponent,
    data: {
      layout: 'work-space-layout',
    },
    children: [
      {
        path: 'mis-dashboard',
        children: [
          {
            path: '',
            loadChildren: () =>
              import('./modules/renewable/mis-dashboard/mis-dashboard.module')
                .then((m) => m.MisDashboardModule),
            canActivate: [AuthGuard],
          },
        ],
      },
    ],
  }
 
  
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule { }
