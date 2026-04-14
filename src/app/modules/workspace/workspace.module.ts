import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { WorkspaceRoutingModule } from './workspace-routing.module';
import { WorkspaceComponent } from './workspace.component';
import { RouterModule } from '@angular/router';
//import { WorkspaceMapComponent } from './workspace-map/workspace-map.component';


@NgModule({
  declarations: [
    WorkspaceComponent,
    //WorkspaceMapComponent
  ],
  imports: [
    CommonModule,
    WorkspaceRoutingModule,
    RouterModule
  ],
  exports: [
    WorkspaceComponent
  ]
})
export class WorkspaceModule { }
