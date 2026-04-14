import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { environment } from '../../../environments/environment.development';
import { map } from 'rxjs/operators';
import { PlatformService } from './platform.service'; // Adjust the path accordingly


@Injectable({
    providedIn: 'root'
  })
export class WorkspaceService1 {

    private token: string | null = null;

    constructor(
      private http: HttpClient,
      private platformService: PlatformService
    ) {
      if (this.platformService.isBrowser()) {
        this.token = window.localStorage.getItem("token");
      }
    }
  
    getAccessToken() {
      this.token = localStorage.getItem("token");
      return new HttpHeaders().set("Authorization", this.token);
    }
  
    public get_profile_details(data: any) {
      return this.http.post<any>(environment.baseUrl + '/getUserProfile', data, { headers: this.getAccessToken() })
        .pipe(map((result: any) => {
          return result;
        }));
    }
  
    public update_profile_details(data: any) {
      return this.http.post<any>(environment.baseUrl + '/updateUserProfile', data, { headers: this.getAccessToken() })
        .pipe(map((result: any) => {
          return result;
        }));
    }
  
    public get_all_businesses() {
      return this.http.get(environment.baseUrl + "/common/get_businesses");
    }
  
    public get_access_businesses_by_user(data: any) {
      return this.http.post<any>(environment.baseUrl + '/myWorkspace/get_access_business_by_user', data, { headers: this.getAccessToken() })
        .pipe(map((result: any) => {
          return result;
        }));
    }
  
    public get_access_project_or_location_by_user(data: any) {
      return this.http.post<any>(environment.baseUrl + '/myWorkspace/get_access_project_or_locations_by_user', data, { headers: this.getAccessToken() })
        .pipe(map((result: any) => {
          return result;
        }));
    }
  
    public get_project_by_location(data: any) {
      return this.http.post<any>(environment.baseUrl + '/common/get_project_or_locations', data)
        .pipe(map((result: any) => {
          return result;
        }));
    }
  
    public get_request_project_or_location_by_user(data: any) {
      return this.http.post<any>(environment.baseUrl + '/myWorkspace/get_request_project_or_location_by_user', data, { headers: this.getAccessToken() })
        .pipe(map((result: any) => {
          return result;
        }));
    }
  
    public request_to_project_access(data: any) {
      return this.http.post<any>(environment.baseUrl + '/myWorkspace/request_to_project_access', data, { headers: this.getAccessToken() })
        .pipe(map((result: any) => {
          return result;
        }));
    }
  
    public get_business_and_project_details(data: any) {
      return this.http.post<any>(environment.baseUrl + '/myWorkspace/get_business_and_project_details', data, { headers: this.getAccessToken() })
        .pipe(map((result: any) => {
          return result;
        }));
    }
  
    public change_user_password(data: any) {
      return this.http.post<any>(environment.baseUrl + '/changeUserPassword', data, { headers: this.getAccessToken() })
        .pipe(map((result: any) => {
          return result;
        }));
    }
  
    public check_project_location_access(data: any) {
      return this.http.post<any>(environment.baseUrl + '/myWorkspace/check_project_location_access', data, { headers: this.getAccessToken() })
        .pipe(map((result: any) => {
          return result;
        }));
    }
  
    public get_user_details_by_user_id(data) {
      return this.http.post<any>(environment.baseUrl + '/myWorkspace/get_user_details_by_user_id', data , { headers:this.getAccessToken() })
        .pipe(map((result: any) => {
          return result;
        }));
    }
  
    public post_layer_feedback(data: any) {
      return this.http.post<any>(environment.baseUrl + '/project/postLayerFeedback', data , { headers:this.getAccessToken() })
        .pipe(map((result: any) => {
          return result;
        }));
    }

    public get_all_modules(data: any) {
      return this.http.post<any>(environment.baseUrl + '/admin/get_all_modules', data, { headers: this.getAccessToken() })
        .pipe(map((result: any) => {
          return result;
        }));
    }

}