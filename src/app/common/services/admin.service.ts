import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { environment } from '../../../environments/environment.development';
import { map } from 'rxjs/operators';
import { PlatformService } from './platform.service'; // Adjust the path accordingly

@Injectable({
  providedIn: 'root'
})
export class AdminService {

  private token: string | null = null;

  constructor(
    private http: HttpClient,
    private platformService: PlatformService
  ) {
    if (this.platformService.isBrowser()) {
      this.token = localStorage.getItem("token");
    }
  }

  getAccessToken() {
    this.token = localStorage.getItem("token");
    return new HttpHeaders().set("Authorization", this.token || '');
  }

  public get_user_access_management_data(data: any) {
    return this.http.post<any>(environment.baseUrl + '/admin/user_access_management', data, { headers: this.getAccessToken() })
      .pipe(map((result: any) => {
        return result;
      }));
  }

  public update_user_access_management_data(data: any) {
    return this.http.post<any>(environment.baseUrl + '/admin/user_access_management', data, { headers: this.getAccessToken() })
      .pipe(map((result: any) => {
        return result;
      }));
  }

  public get_update_help_support_management_data(data: any) {
    return this.http.post<any>(environment.baseUrl + '/common/help_support_management', data, { headers: this.getAccessToken() })
      .pipe(map((result: any) => {
        return result;
      }));
  }

  public get_notification_details_by_user(data: any) {
    return this.http.post<any>(environment.baseUrl + '/admin/get_notification_by_user', data, { headers: this.getAccessToken() })
      .pipe(map((result: any) => {
        return result;
      }));
  }

  public get_issue_feedback_management(data: any) {
    return this.http.post<any>(environment.baseUrl + '/admin/get_issue_feedback_management', data, { headers: this.getAccessToken() })
      .pipe(map((result: any) => {
        return result;
      }));
  }

  public get_all_employee() {
    return this.http.get<any>( environment.baseUrl + '/admin/get_users' ,  { headers: this.getAccessToken() })
    .pipe(map((result: any) => {
      return result;
    }));
  }
  

  // public get_all_modules(data: any) {
  //   return this.http.post<any>(environment.baseUrl + '/admin/get_all_modules', data, { headers: this.getAccessToken() })
  //     .pipe(map((result: any) => {
  //       return result;
  //     }));
  // }

  
  public getIssueFeedbackNotification(data: any) {
    return this.http.post<any>(environment.baseUrl + '/admin/get_issue_feedbacknotification_by_user', data, { headers: this.getAccessToken() })
      .pipe(map((result: any) => {
        return result;
      }));
  }


}
