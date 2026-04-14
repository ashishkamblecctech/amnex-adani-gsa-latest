import { AfterViewInit, Component, ElementRef, OnInit, Renderer2, ViewChild, ViewEncapsulation } from '@angular/core';
import { DevelopmentService } from './common/services/development.service';
import { NavigationEnd, NavigationError, NavigationStart, Router } from '@angular/router';
import { LoaderService } from './common/services/loader';
import { animate, state, style, transition, trigger } from '@angular/animations';
import { IdleService } from './common/services/idle.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
  encapsulation: ViewEncapsulation.None,
  animations: [
    trigger('fadeInOut', [
      state('true', style({ opacity: 1 })),
      state('false', style({ opacity: 0 })),
      transition('false => true', animate('0ms ease-in')),
      transition('true => false', animate('500ms ease-in-out'))
    ]),
  ]
})
export class AppComponent implements AfterViewInit , OnInit  {
  title = 'Adani-GSA';
  @ViewChild('firstLoader') firstLoader!: ElementRef;
  constructor(private DS: DevelopmentService, private router: Router,
    public loaderService: LoaderService, private renderer: Renderer2 , private idleService:IdleService) {
    this.router.events.subscribe(async (event) => {
      if (event instanceof NavigationStart) {
        if (this.firstLoader) {
          // Use Renderer2 to remove the first loader element from the DOM
          this.renderer.removeChild(document.body, this.firstLoader.nativeElement);
        }
        await this.loaderService.show(0);
      } else if (event instanceof NavigationEnd || event instanceof NavigationError) {
        await this.loaderService.hide();
      }
    });
  }
  ngOnInit(): void {
    this.idleService.startWatching(); // Star
  }
  async ngAfterViewInit(): Promise<void> {
    this.DS.initializeTooltips();
  }
  onRightClick(event: MouseEvent) {
    event.preventDefault();
  }
}
