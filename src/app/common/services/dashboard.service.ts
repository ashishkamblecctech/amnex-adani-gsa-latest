import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment.development';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class DashboardService {

  private token: string | null = null;
  
  constructor(private http: HttpClient) {   
  }

  getAccessToken() {
    this.token = localStorage.getItem("token");
    return new HttpHeaders().set("Authorization", this.token);
  }

  private getCurrentProjectServiceUrl(): string {
    const baseServiceUrl = localStorage.getItem('service_url');
    return environment.serviceUrl + baseServiceUrl + '/MapServer/';
  }

  public get_dynamic_chart_service1(query_url:any,params) {
    //return this.http.get(environment.serviceUrl + query_url, { params });
    return this.http.get<any>(this.getCurrentProjectServiceUrl() + query_url,{params})
    .pipe(map((result: any) => {
      return result;
    }));
  }

  // MIS Dashboard Chart Service
  public get_dynamic_chart_service(query_url:any,params?) {
    return this.http.get<any>(this.getCurrentProjectServiceUrl() + query_url,{params})
    .pipe(map((result: any) => {
      return result;
    }));
  }

  // Feature Table Service
  public get_feature_table(query_url:any,params?) {
    //return this.http.get<any>(environment.serviceUrl + query_url,{params})
    return this.http.get<any>(query_url,{params})
    .pipe(map((result: any) => {
      return result;
    }));
  }

  public get_legend_service(query_url:any) {
    return this.http.get<any>(this.getCurrentProjectServiceUrl() + query_url)
    .pipe(map((result: any) => {
      return result;
    }));
  }

  public get_constant_service(reqData:any){
    return this.http.post<any>(environment.baseUrl + '/dashboard/get_mis_dashboard_service', reqData, { headers: this.getAccessToken()})
      .pipe(map((result: any) => {
        return result;
    }));
  }

}
