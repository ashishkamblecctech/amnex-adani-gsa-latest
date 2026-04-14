import { Injectable } from '@angular/core';

export interface Toast {
  id: number;
  title: string;
  message: string;
  type?: 'success' | 'error' | 'info'; // Type is optional, default 'info'
  autoHide?: boolean; // Optional autoHide, default true
}

@Injectable({
  providedIn: 'root',
})
export class ToastService {
  toasts: Toast[] = [];
  private toastId = 0;

  show(
    title: string,
    message: string,
    type: 'success' | 'error' | 'info' = 'info', // Default to 'info'
    autoHide: boolean = true // Default to auto-hide
  ) {
    this.toastId++;
    const toast: Toast = { id: this.toastId, title, message, type, autoHide };
    this.toasts.push(toast);

    if (autoHide) {
      setTimeout(() => {
        this.hide(toast.id);
      }, 5000); // Hide after 5 seconds if autoHide is true
    }
  }

  hide(toastId: number) {
    const toast = this.toasts.find((t) => t.id === toastId);
    if (toast) {
      setTimeout(() => {
        this.remove(toastId);
      }, 300); // Wait for fade-out animation before removing
    }
  }

  remove(toastId: number) {
    this.toasts = this.toasts.filter((toast) => toast.id !== toastId);
  }
}
