import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { GsaHelpComponent } from './gsa-help.component';
import { GsaHelpHomeComponent } from './gsa-help-home/gsa-help-home.component';
import { UsermanualComponent } from './usermanual/usermanual.component';

const routes: Routes = [
  {
    path: '',
    component: GsaHelpComponent,
    data: {
      title: 'help | Gati Shakti - Adani',
      breadcrumb: 'Help',
      label: 'Help'
    },
   
    children:[
      {
        path:'',
        component: GsaHelpHomeComponent,
        data: {
          title: 'Help | Gati Shakti - Adani',
          breadcrumb: '',
          label: 'Help'
        },
        
      },
      {
        path: 'usermanual',
        component:UsermanualComponent,
        data: {
          title: 'User Manual | Gati Shakti - Adani',
          breadcrumb: 'User Manual',
          label: 'user manual'
        },
        
      },
    ]
  },

];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class GsaHelpRoutingModule { }
