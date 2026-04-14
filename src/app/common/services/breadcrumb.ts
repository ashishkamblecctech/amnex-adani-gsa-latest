import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { ActivatedRoute, ActivatedRouteSnapshot } from '@angular/router';
import { Router, NavigationEnd } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class BreadcrumbService {
  private breadcrumbsSubject = new BehaviorSubject<{ label: string, link: string, skip?: boolean }[]>([]);
  breadcrumbs$: Observable<{ label: string, link: string, skip?: boolean }[]> = this.breadcrumbsSubject.asObservable();

  constructor(private activatedRoute: ActivatedRoute, private router: Router) {
    this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd) {
        this.createBreadcrumbs(activatedRoute.snapshot.root);
      }
    });
    this.createBreadcrumbs(activatedRoute.snapshot.root);
  }

  private formatPath(path: string): string {
    let updatedPath = path.replace(/^\/+|\/+$/g, '');
    updatedPath = updatedPath.replace(/\/+/g, '/');
    return '/' + updatedPath;
  }

  private createBreadcrumbs(routeSnapshot: ActivatedRouteSnapshot, url: string = '', breadcrumbs: { label: string, link: string, skip?: boolean }[] = []): { label: string, link: string, skip?: boolean }[] {
    // const label = routeSnapshot.data['breadcrumb'];
    const label = routeSnapshot.data['breadcrumb'];  // Bug Fixed
    const skip = routeSnapshot.data['skip'];  // Bug Fixed
    const nextUrl = url + `/${routeSnapshot.url.map(segment => segment.path).join('')}`;
    if (label) {
      breadcrumbs.push({ label: label, link: this.formatPath(nextUrl), skip: skip || false });
    }
    if (breadcrumbs.some(crumb => crumb.skip)) {
      this.breadcrumbsSubject.next([]);
      return [];
    }
    if (routeSnapshot.firstChild) {
      return this.createBreadcrumbs(routeSnapshot.firstChild, nextUrl, breadcrumbs);
    }
    this.breadcrumbsSubject.next(breadcrumbs); // Update the breadcrumbs subject with the created breadcrumbs
    return breadcrumbs; // Add a return statement with void or undefined
  }

}
