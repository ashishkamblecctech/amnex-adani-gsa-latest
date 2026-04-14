import { Component, OnInit } from '@angular/core';
import { IdleService } from '../../common/services/idle.service';

@Component({
  selector: 'app-workspace',
  templateUrl: './workspace.component.html',
  styleUrl: './workspace.component.scss'
})
export class WorkspaceComponent implements OnInit{

  constructor(private idleService:IdleService){}

  ngOnInit(): void {
    this.idleService.startWatching();
  }

  

}
