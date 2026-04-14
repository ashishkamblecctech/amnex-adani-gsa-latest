import { Injectable,Inject, PLATFORM_ID } from '@angular/core';
import {
  HttpInterceptor,
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpErrorResponse
} from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { AuthService } from '../../guards/auth.service';
import { loadModules } from 'esri-loader';
import { environment } from '../../../environments/environment.development';
import { isPlatformBrowser } from '@angular/common';
import { PlatformService } from '../services/platform.service';

@Injectable()
export class TokenInterceptor implements HttpInterceptor {

  private isBrowser: boolean;
  
  constructor(private authService: AuthService,@Inject(PLATFORM_ID) private platformId: object,private platformService: PlatformService) {
    this.isBrowser = isPlatformBrowser(this.platformId);
    if (environment.is_arcgis_service_authentication && this.platformService.isBrowser()) {
      const arcgisToken = localStorage.getItem('arcgis_token');
      if(arcgisToken){
        this.configure_arcgis_token(arcgisToken);
      }
    }
  }
  intercept(request: HttpRequest<any>,next: HttpHandler): Observable<HttpEvent<any>> {

    // const token = localStorage.getItem('token');
    // if (token && this.authService.isTokenExpired()) {
    //   this.authService.logout();
    //   return throwError(() => new Error('Token expired'));
    // }

    if (this.isBrowser && environment.is_arcgis_service_authentication) {
      const arcgisToken = localStorage.getItem('arcgis_token');
      const arcgisUrlPattern = environment.service_referer;
      if (arcgisToken && arcgisUrlPattern.test(request.url)) {
        const modifiedReq = request.clone({
          setParams: {
            token: arcgisToken
          }
        });
        return next.handle(modifiedReq);
      }
    }
    //this.configure_arcgis_token();

    return next.handle(request).pipe(
      catchError((error: HttpErrorResponse) => {
        if (error.status === 401) {
          // if(!error.url.includes("https://api.agel.adani.digital")){
          //   this.authService.logout();
          // }
          // else if(!error.url.includes("https://locohe.remotemonitor.in")){
          //   this.authService.logout();
          // }
          // else{
          //   this.authService.logout();
          // }
          
          const isAllowed =
            error.url.includes('https://api.agel.adani.digital') ||
            error.url.includes('https://locohe.remotemonitor.in');

          if (!isAllowed) {
            this.authService.logout();
          }

        }
        return throwError(() => error);
      })
    );
  }

  async configure_arcgis_token(token: string){
    //let token = localStorage.getItem('arcgis_token');
    //let token = "JF4iBeBMykXCi1eQXo0piS4eL_tu0HxZX2g661uzDDWnHZwbGpp4f9tOjFDc0UpuaovDnuok0YUPr7_I7990oPn_8VxS6QN1KOpzpR6PWyeDGdbCa7F59MzjKSaEvbKH67qj6AO7FPscTwpHl7zIdg..";
    const arcgisUrlPattern = environment.service_referer;
    if(token && token.trim() !== ''){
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

}
