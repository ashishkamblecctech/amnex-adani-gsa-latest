import { Injectable } from '@angular/core';
import { PlatformService } from '../common/services/platform.service';
import { CookieService } from 'ngx-cookie-service';
import e from 'express';
import { CommonService } from '../common/services/common.service';
import { JwtHelperService } from '@auth0/angular-jwt';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  loggedIn = false;
  private role_id: string;
  private user_id: string;
  private token: string;
  private email_id: string;
  private pages: string;
  private fullname: string;
  private employee_id: string;

  jwtHelper = new JwtHelperService();

  constructor(private platformService: PlatformService, private cookieService: CookieService , private commonservice: CommonService,private router: Router) {
    if (this.platformService.isBrowser()) {
      // this.loggedIn = !!localStorage.getItem('token');
      if(localStorage.getItem('token') == null){
        this.loggedIn = false;
      }
      else{
        this.loggedIn = true;
      }
      this.role_id = localStorage.getItem('role_id') || '';
    }
  }

  isTokenExpired(): boolean {
    const token = localStorage.getItem('token');
    if (!token) return true;

    return this.jwtHelper.isTokenExpired(token);
  }

  isLoggedIn(): boolean {
    return this.loggedIn;
  }

  getRoleId(): string {
    return this.role_id;
  }

  getUserId(): string {
    return this.user_id;
  }

  login(token: string, role_id: string, user_id: string, email_id: string, pages: string , unique_no: any) {
    if (this.platformService.isBrowser()) {
      localStorage.setItem('token', token);
      localStorage.setItem('role_id', role_id);
      localStorage.setItem('user_id', user_id);
      localStorage.setItem('email_id', email_id);
      localStorage.setItem('pages', pages);
      localStorage.setItem('unique_no' , unique_no);
      this.loggedIn = true;
      this.token = token;
      this.role_id = role_id;
      this.user_id = user_id;
      this.email_id = email_id;
      this.pages = pages;


      this.cookieService.set('token', token, { path: '/', secure: true, sameSite: 'Strict' });
      this.cookieService.set('role_id', role_id, { path: '/', secure: true, sameSite: 'Strict' });
      this.cookieService.set('user_id', user_id, { path: '/', secure: true, sameSite: 'Strict' });
      this.cookieService.set('email_id', email_id, { path: '/', secure: true, sameSite: 'Strict' });
      this.cookieService.set('pages', pages, { path: '/', secure: true, sameSite: 'Strict' });

    }
  }

  async logout() {
    if (this.platformService.isBrowser()) {

      localStorage.removeItem('token');
      // Remove other data if stored
      this.router.navigate(['/home']);

      // var user_id : any = localStorage.getItem('user_id');
      // var unique_no :any = localStorage.getItem('unique_no');

      // var form_data = {
      //   flag: "logout",
      //   user_id: user_id,
      //   unique_no: unique_no
      // }
      // await this.commonservice.session_management(form_data).subscribe(async (data: any) => {         
            
      // });

      localStorage.clear();
      this.loggedIn = false;
      this.role_id = null;

      this.cookieService.delete('token', '/');
      this.cookieService.delete('role_id', '/');
      this.cookieService.delete('user_id', '/');
      this.cookieService.delete('email_id', '/');
      this.cookieService.delete('pages', '/');
      
    }
  }


}
