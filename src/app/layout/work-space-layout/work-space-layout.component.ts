import { Component, OnInit } from '@angular/core';
import { BreadcrumbService } from '../../common/services/breadcrumb';
import { LoginService } from '../../common/services/login.service';
import { AuthService } from '../../guards/auth.service';
import { WorkspaceService } from '../../common/services/workspace.service';
import { Router } from '@angular/router';
import { PlatformService } from '../../common/services/platform.service';
import { WorkspaceService1 } from '../../common/services/workspace1.service';


@Component({
  selector: 'work-space-layout',
  templateUrl: './work-space-layout.component.html',
  styleUrl: './work-space-layout.component.scss'
})
export class WorkSpaceLayoutComponent implements OnInit {
  breadcrumbs: { label: string, link: string, skip?: boolean }[] = [];
  loggedIn: boolean = false;
  token: string = '';
  username: string = '';
  email_id: any;
  profile_pic_url: any;
  title: string = '';
  role_id: any;
  constructor(
    private breadcrumbService: BreadcrumbService,
    private authService: AuthService,
    private loginService: LoginService,
    private workspaceService: WorkspaceService1,
    private router: Router,
    private platformService: PlatformService
  ) {
    this.breadcrumbService.breadcrumbs$.subscribe(breadcrumbs => {
      this.breadcrumbs = breadcrumbs;
      this.title = this.breadcrumbs[this.breadcrumbs.length - 1]?.label ?? 'Welcome to Gati Shakti Adani';

    });
  }
  ngOnInit(): void {
    this.role_id = localStorage.getItem('role_id');
    this.getProfileDetails();
    if (this.platformService.isBrowser()) {
      this.loggedIn = this.authService.isLoggedIn();
      this.username = localStorage.getItem('username') || 'Adani User';
      this.token = localStorage.getItem('token') || 'Adani User';
    }
  }
  logout() {
    this.loginService.IDAMlogOut(this.token);
    //localStorage.removeItem('user_id');
    localStorage.removeItem('token');
    //this.router.navigate(['/auth/login']);
    this.authService.logout();
    this.router.navigate(['/home']);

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
