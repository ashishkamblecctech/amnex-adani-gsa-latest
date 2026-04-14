import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { environment } from '../../../environments/environment.development';
import { map } from 'rxjs/operators';
import { PlatformService } from './platform.service'; // Adjust the path accordingly
import { loadModules } from 'esri-loader';

@Injectable({
  providedIn: 'root'
})
export class ArcgisAuthenticationService {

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

  public get_esri_token_authentication(data: any) {
    return this.http.post<any>(environment.baseUrl + '/external/esriTokenAuthentication', data, { headers: this.getAccessToken() })
      .pipe(map((result: any) => {
        return result;
      }));
  }

  public get_arcgis_token() {
    return this.http.get<any>(environment.baseUrl + '/external/getESRItoken',{ headers: this.getAccessToken() })
    .pipe(map((result: any) => {    
      return result;
    }));
  }

  async configure_arcgis_token(){
    let token = localStorage.getItem('arcgis_token');
    //let token = "JF4iBeBMykXCi1eQXo0piS4eL_tu0HxZX2g661uzDDWnHZwbGpp4f9tOjFDc0UpuaovDnuok0YUPr7_I7990oPn_8VxS6QN1KOpzpR6PWyeDGdbCa7F59MzjKSaEvbKH67qj6AO7FPscTwpHl7zIdg..";
    const [esriConfig] = await loadModules(['esri/config']);
    esriConfig.request.interceptors = [];
    esriConfig.request.interceptors.push({
      //urls: /https:\/\/maps\.kdmc\.gov\.in\//,
      //urls: /https:\/\/achgisapp\.adani\.com\//,
      urls: environment.service_referer,
      before: function (params) {
        params.requestOptions.query = params.requestOptions.query || {};
        params.requestOptions.query.token = token;
      }
    });
  }


}
