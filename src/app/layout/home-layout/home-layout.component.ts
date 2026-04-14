import { AfterViewInit, Component, HostListener, OnInit, Renderer2 } from '@angular/core';
import { BreadcrumbService } from '../../common/services/breadcrumb';
import { AuthService } from '../../guards/auth.service';
import { LoginService } from '../../common/services/login.service';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { PlatformService } from '../../common/services/platform.service';
import { filter } from 'rxjs';
import { WorkspaceService } from '../../common/services/workspace.service';
import { PerformanceDashboardService } from '../../common/services/performance-dashboard.service';

@Component({
  selector: 'home-layout',
  templateUrl: './home-layout.component.html',
  styleUrls: ['./home-layout.component.scss']
})
export class HomeLayoutComponent implements OnInit, AfterViewInit {
  breadcrumbs: { label: string, link: string, skip?: boolean }[] = [];
  loggedIn: boolean = false;
  token: string = '';
  username: string = '';
  profile_pic_url: any;
  email_id: any;
  constructor(
    private breadcrumbService: BreadcrumbService,
    private authService: AuthService,
    private loginService: LoginService,
    private router: Router,
    private platformService: PlatformService,
    private activatedRoute: ActivatedRoute,
    private renderer: Renderer2,
    private workspaceService: WorkspaceService,
    private performanceDashboardService: PerformanceDashboardService
  ) {
    this.breadcrumbService.breadcrumbs$.subscribe(breadcrumbs => {
      this.breadcrumbs = breadcrumbs;
    });
  }

  ngOnInit(): void {
    if (this.platformService.isBrowser()) {
      this.profile_pic_url = localStorage.getItem("profile_pic") || "assets/images/png/user-img.png";
      this.loggedIn = this.authService.isLoggedIn();
      this.username = localStorage.getItem('username') || 'Adani User';
      this.token = localStorage.getItem('token') || '';
      this.getProfileDetails();
    } else {
      // Set fallback values for SSR
      this.profile_pic_url = "assets/images/png/user-img.png";
      this.username = 'Adani User';
    }
  }
  ngAfterViewInit(): void {
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe(() => {
        const scrollTo = this.activatedRoute.snapshot.queryParams['scrollTo'];
        if (scrollTo) {
          setTimeout(() => {
            this.scrollToElement(scrollTo);
            this.router.navigate([], {
              queryParams: { scrollTo: null },
              queryParamsHandling: 'merge',
              replaceUrl: true
            });
          }, 500);
        }
      });
  }

  // @HostListener('window:beforeunload')
  // pageWiseDropOff() {
  //   var form_data = {
  //     flag: "insert"
  //   }
  //   this.performanceDashboardService.page_wise_drop_count(form_data).subscribe((data: any) => {
  //   });
  // }

  logout() {
    if (this.platformService.isBrowser()) {
      this.loginService.IDAMlogOut(this.token);
      //localStorage.removeItem('user_id');
      localStorage.removeItem('token');
      localStorage.removeItem('email_id');
      this.router.navigate(['/auth/login']);
      window.location.reload();
    }
  }
  navigateWithScroll(containerId: string): void {
    // Check if the current path is /home
    if (this.router.url === '/home') {
      this.scrollToElement(containerId);
    } else {
      this.router.navigate(['/home'], { queryParams: { scrollTo: containerId } });
    }
  }
  scrollToElement(elementId: string): boolean {
    try {
      const element = this.renderer.selectRootElement(`#${elementId}`, true);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    } catch (error) {
      console.error(`Element with ID ${elementId} not found`, error);
    }
    return false;
  }

  show_userName: any;
  getProfileDetails() {
    this.email_id = localStorage.getItem("email_id");
    if (this.email_id != "" && this.email_id != null) {
      let data = { "email_id": this.email_id, "flag": "fetch" };
      this.workspaceService.get_profile_details(data).subscribe((data: any) => {
        if (data.responseCode === 200) {
          this.show_userName = data.data[0].firstname + " " + data.data[0].lastname;
          if (data.data[0].profile_pic != "") {
            this.profile_pic_url = data.data[0].profile_pic;            
            this.loginService.profile_pic_url = data.data[0].profile_pic;
          }
          else {
            this.profile_pic_url = "assets/images/png/user-img.png";
            this.loginService.profile_pic_url = "assets/images/png/user-img.png";
          }
        }
      }, (error: any) => {
      })
    }
  }

}
