import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { HomeComponent } from './home.component';

const routes: Routes = [{
  path: '',
  component: HomeComponent,
  data: {
    title: 'Gati Shakti - Adani',
    breadcrumb: 'Home',
    description: 'Gati Shakti - Adani'
  },
  children: [
    { path: '', pathMatch: 'full', redirectTo: '' },
    { path: '', loadChildren: () => import('./landing/landing.module').then(m => m.LandingModule) },
    { path: 'about-us', loadChildren: () => import('./about-us/about-us.module').then(m => m.AboutUsModule) },
    { path: 'help', loadChildren: () => import('./gsa-help/gsa-help.module').then(m => m.GsaHelpModule), },
    { path: 'privacy-policy', loadChildren: () => import('./privacy-policy/privacy-policy.module').then(m => m.PrivacyPolicyModule) }
    
  ]
}];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class HomeRoutingModule { }
