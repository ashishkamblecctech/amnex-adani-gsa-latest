import { Injectable, Renderer2, RendererFactory2, Inject, PLATFORM_ID } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject } from 'rxjs';
import { echartsChalkTheme } from '../data/echarts-chalk';
import { echartsDefaultTheme } from '../data/echarts-default';
import { PlatformService } from './platform.service';

enum ZoomSize {
  Smaller = -2,
  Small = -1,
  Default = 0,
  Large = 1,
  Larger = 2,
}

@Injectable({
  providedIn: 'root'
})
export class SchemaService {
  private currentThemeSubject: BehaviorSubject<string>;
  private zoomSize: ZoomSize;
  private renderer: Renderer2;
  public chartTheme: any;
  public themeClass: string = '';
  public themeInvertClass: string = '';

  constructor(
    private rendererFactory: RendererFactory2,
    private http: HttpClient,
    private platformService: PlatformService
  ) {
    const initialTheme = this.platformService.isBrowser()
      ? localStorage.getItem('theme') || this.getSystemSchema()
      : 'light'; // Fallback to 'light' for server-side rendering
    this.currentThemeSubject = new BehaviorSubject<string>(initialTheme);
    this.zoomSize = this.getZoomFromLocalStorage();
    this.renderer = this.rendererFactory.createRenderer(null, null);

    this.applyTheme();
    this.applyZoom();
    // Remove this when scheme function applied
    this.changeTheme('light');
  }

  changeTheme(theme: string): void {
    if (this.platformService.isBrowser()) {
      localStorage.setItem('theme', theme);
    }
    this.currentThemeSubject.next(theme);
    this.applyTheme();
  }

  getCurrentTheme(): string {
    return this.currentThemeSubject.getValue();
  }

  getCurrentThemeObservable() {
    return this.currentThemeSubject.asObservable();
  }

  changeZoom(n: ZoomSize): void {
    this.zoomSize = n;
    if (this.platformService.isBrowser()) {
      localStorage.setItem('zoom', n.toString());
    }
    this.applyZoom();
  }

  getZoom(): string {
    switch (this.zoomSize) {
      case ZoomSize.Smaller:
        return 'text-smaller';
      case ZoomSize.Small:
        return 'text-small';
      case ZoomSize.Large:
        return 'text-large';
      case ZoomSize.Larger:
        return 'text-larger';
      default:
        return 'text-default';
    }
  }

  getSystemSchema(): string {
    if (this.platformService.isBrowser()) {
      const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
      const prefersLight = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches;

      if (prefersDark) {
        this.chartTheme = echartsChalkTheme;
        return 'dark';
      } else if (prefersLight) {
        this.chartTheme = echartsDefaultTheme;
        return 'light';
      }
    }

    this.chartTheme = echartsDefaultTheme;
    return 'light'; // Default to 'light' for server-side rendering or if the system schema cannot be determined
  }

  public getZoomFromLocalStorage(): ZoomSize {
    if (this.platformService.isBrowser()) {
      const zoomValue = parseInt(localStorage.getItem('zoom') || '0', 10);
      return isNaN(zoomValue) ? ZoomSize.Default : zoomValue;
    }
    return ZoomSize.Default;
  }

  private applyTheme(): void {
    if (this.platformService.isBrowser()) {
      this.renderer.removeClass(document.body, 'theme-light');
      this.renderer.removeClass(document.body, 'theme-dark');

      const currentTheme = this.currentThemeSubject.getValue();

      switch (currentTheme) {
        case 'dark':
          this.chartTheme = echartsChalkTheme;
          break;
        case 'light':
          this.chartTheme = echartsDefaultTheme;
          break;
        default:
          // Handle the default case here
          break;
      }
      const bodyClass = `theme-${currentTheme}`;
      this.renderer.addClass(document.body, bodyClass);
      this.renderer.setAttribute(document.body, 'data-bs-theme', currentTheme);
      this.themeClass = currentTheme;
      this.themeInvertClass = this.themeClass == 'dark' ? 'light' : 'dark';
    }
  }

  private resizeWindow() {
    if (this.platformService.isBrowser()) {
      const event = new Event('resize');
      window.dispatchEvent(event);
    }
  }

  private applyZoom(): void {
    if (this.platformService.isBrowser()) {
      const targetElement = document.getElementById('main-html');

      if (!targetElement) {
        console.error('Target element not found.');
        return;
      }

      const zoomClasses = ['text-smaller', 'text-small', 'text-large', 'text-larger', 'text-default'];
      zoomClasses.forEach((className) => this.renderer.removeClass(targetElement, className));

      const bodyClass = this.getZoom();
      this.renderer.addClass(targetElement, bodyClass);
      this.resizeWindow();
    }
  }
}
