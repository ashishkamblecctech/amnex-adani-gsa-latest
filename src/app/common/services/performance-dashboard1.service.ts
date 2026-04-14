import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { environment } from '../../../environments/environment.development';
import { map } from 'rxjs/operators';
import { PlatformService } from './platform.service';

@Injectable({
    providedIn: 'root'
})
export class PerformanceDashboardService1 {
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

    public getErrorsByDate(data: any) {
        return this.http.post<any>(environment.baseUrl + '/performancedashboard/get_errors', data, { headers: this.getAccessToken() })
            .pipe(map((result: any) => {
                return result;
            }));
    }

    public getCountPerformanceDashboard() {
        return this.http.get<any>(environment.baseUrl + '/performancedashboard/get_count',  { headers: this.getAccessToken() })
            .pipe(map((result: any) => {
                return result;
            }));
    }

    public getDashboardUtilization(data) {
        return this.http.post<any>(environment.baseUrl + '/performancedashboard/get_dashboard_utilization',  data , { headers: this.getAccessToken() })
            .pipe(map((result: any) => {
                return result;
            }));
    }

    public getPerformanceAnalysisData(data) {
        return this.http.post<any>(environment.baseUrl + '/performancedashboard/get_performance_analysis',  data , { headers: this.getAccessToken() })
            .pipe(map((result: any) => {
                return result;
            }));
    }

    public getResolutionSLAData(data) {
        return this.http.post<any>(environment.baseUrl + '/performancedashboard/get_performance_resolution_sla_data', data , { headers: this.getAccessToken() })
        .pipe(map((result: any) => {
            return result;
        }));
    }

    public getSiteAvailabilityData() {
        return this.http.get<any>(environment.baseUrl + '/performancedashboard/get_site_availability' , { headers: this.getAccessToken() })
        .pipe(map((result: any) => {
            return result;
        }));
    }

    public page_wise_drop_count(data: any) {
        return this.http.post<any>(environment.baseUrl + '/performancedashboard/page_wise_drop', data , { headers: this.getAccessToken() })
          .pipe(map((result: any) => {
            return result;
          }));
      }

      public page_faliure_data(data: any) {
        return this.http.post<any>(environment.baseUrl + '/performancedashboard/page_failure', data , { headers: this.getAccessToken() })
          .pipe(map((result: any) => {
            return result;
          }));
      }

      public tools_issue(data: any) {
        return this.http.post<any>(environment.baseUrl + '/performancedashboard/tools_issue', data , { headers: this.getAccessToken() })
          .pipe(map((result: any) => {
            return result;
          }));
      }

      public generateArcGisToken(data: any) {
        return this.http.post<any>(environment.baseUrl + '/external/esriTokenAuthentication', data , { headers: this.getAccessToken() })
          .pipe(map((result: any) => {
            return result;
          }));
      }
    

}