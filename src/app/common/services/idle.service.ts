import { Inject, Injectable, PLATFORM_ID } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../guards/auth.service';
import { isPlatformBrowser } from '@angular/common';

@Injectable({
  providedIn: 'root',
})
export class IdleService {
  timeoutInterval: any;

  idleTimeout = 1800000;

  constructor(@Inject(PLATFORM_ID) private platformId: Object,  private router: Router , private authService: AuthService) {}

  startWatching() {
    if (isPlatformBrowser(this.platformId)) {
        this.resetTimeout();
  
        // Add event listeners
        window.addEventListener('mousemove', () => this.resetTimeout());
        window.addEventListener('keypress', () => this.resetTimeout());
        window.addEventListener('scroll', () => this.resetTimeout());
        window.addEventListener('click', () => this.resetTimeout());
      }
  }
  resetTimeout() {
    clearTimeout(this.timeoutInterval);
    this.timeoutInterval = setTimeout(() => {
      this.logoutUser();
    }, this.idleTimeout);
  }

  // Logout the user
  logoutUser() {
    this.authService.logout();
    localStorage.clear();
    this.router.navigate(['/home']);
  }
}
