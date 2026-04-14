import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams  } from '@angular/common/http';
import { PlatformService } from './platform.service'; // Adjust the path accordingly
import { environment } from '../../../environments/environment.development';
import { map } from 'rxjs/operators';

interface QueryConfig {
  endpoint: string; // e.g., '151/query'
  whereFields: { [key: string]: string | number };
  extraParams?: { [key: string]: string };
}

@Injectable({
  providedIn: 'root'
})
export class QueryBuilderService {

  private token: string | null = null;
  public latLong: any;
  public zoom: any;

  constructor(private http: HttpClient,private platformService: PlatformService) {
    if (this.platformService.isBrowser()) {
      this.token = window.localStorage.getItem("token"); 
    }
  }

  private getCurrentProjectServiceUrl(): string {
    const baseServiceUrl = localStorage.getItem('service_url');
    return environment.serviceUrl + baseServiceUrl + '/MapServer/';
  }

  buildDynamicQuery(config: QueryConfig): { url: string, params: HttpParams } {
    const whereClause = Object.entries(config.whereFields)
      .map(([key, value]) =>
        typeof value === 'number' ? `${key}=${value}` : `${key}='${value}'`)
      .join(' AND ');

    let params = new HttpParams().set('where', whereClause);

    if (config.extraParams) {
      for (const [key, value] of Object.entries(config.extraParams)) {
        params = params.set(key, value);
      }
    }

    const url = this.getCurrentProjectServiceUrl() + `${config.endpoint}?`;
    return { url, params };
  }

  public get_dynamic_service_data(query_url:any,params?) {
    return this.http.get<any>(query_url,params)
    .pipe(map((result: any) => {
      return result;
    }));
  }

}
