import { Injectable } from '@angular/core';
import {
  HttpInterceptor,
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpResponse
} from '@angular/common/http';
import { finalize, tap } from 'rxjs/operators';
import { LoaderService } from '../services/loader';
import { AuthService } from '../../guards/auth.service';
import { Observable } from 'rxjs';

@Injectable()
export class HttpLoaderInterceptor implements HttpInterceptor {
  private activeRequests: number = 0;
  private pendingRequests: number = 0;
  constructor(private loaderService: LoaderService,private authService: AuthService) { }
  intercept(
    request: HttpRequest<any>,
    next: HttpHandler
  ): Observable<HttpEvent<any>> {

    if (this.isExcludedUrl(request.url)) {

      return next.handle(request);
    }
    if (this.pendingRequests === 0) {
      this.loaderService.show(1);
    } else {
      this.loaderService.hide();
    }
    this.pendingRequests++;
    return next.handle(request).pipe(
      tap(
        (event) => {
          if (event instanceof HttpResponse) {
            this.activeRequests++;
            this.checkHideLoader();
          }
        },
        () => {
          this.activeRequests++;
          this.checkHideLoader();
        }
      ),
      finalize(() => {
        this.pendingRequests--;
        this.checkHideLoader();
      })
    );
  }

  private checkHideLoader() {
    if (!this.pendingRequests) {
      this.loaderService.hide();
    }
  }
  private isExcludedUrl(url: string): boolean {
    // Define URLs that should be excluded from showing the loader
    const excludedUrls = [
      '/api/Auth/GetRefreshAccessToken',
      '/api/excluded-url-2',
      '/common/get_dynamic_svg_by_business',
      '/common/session_management',
      '/api/MachineProcessedData'
      // Add more excluded URLs as needed
    ];

    // Check if the request URL matches any of the excluded URLs
    return excludedUrls.some(excludedUrl => url.includes(excludedUrl));
  }
}
