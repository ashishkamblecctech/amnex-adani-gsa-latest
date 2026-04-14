import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { environment } from '../../../environments/environment.development';
import { map } from 'rxjs/operators';
import { PlatformService } from './platform.service';

@Injectable({
  providedIn: 'root'
})
export class CommonService {
  private token: string | null = null;

  constructor(private http: HttpClient, private platformService: PlatformService) {
    if (this.platformService.isBrowser()) {
      this.token = localStorage.getItem("token");
    }
  }

  getAccessToken() {
    this.token = localStorage.getItem("token");
    return new HttpHeaders().set("Authorization", this.token);
  }

  /*
  public get_businesses() {
    return this.http.get(environment.baseUrl + "/common/get_businesses");
  }

  public get_project_by_location(data: any) {
    return this.http.post<any>(environment.baseUrl + '/common/get_project_or_locations', data)
      .pipe(map((result: any) => {
        return result;
      }));
  }*/

  public get_business_and_project() {
    return this.http.get(environment.baseUrl + "/common/get_businesses_data");
  }

  public add_help_support(data: any) {
    return this.http.post<any>(environment.baseUrl + '/common/add_help_support', data)
      .pipe(map((result: any) => {
        return result;
      }));
  }

  public get_kml_buffer(folder_name: any , file_name: any) {
    return this.http.get<any>(environment.baseUrl + '/project/getfile/' + folder_name + '/' + file_name, { headers: this.getAccessToken() })
      .pipe(map((result: any) => {
        return result;
      }));
  }
  public get_dynamic_svg_by_business(data: any) {
    return this.http.post<any>(environment.baseUrl + '/common/get_dynamic_svg_by_business', data)
      .pipe(map((result: any) => {
        return result;
      }));
  }

  public session_management(data: any) {
    return this.http.post<any>(environment.baseUrl + '/common/session_management', data)
      .pipe(map((result: any) => {
        return result;
      }));
  }


}
