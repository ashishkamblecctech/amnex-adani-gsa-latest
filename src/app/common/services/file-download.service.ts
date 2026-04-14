import { Injectable } from '@angular/core';
import { PlatformService } from './platform.service';

@Injectable({
  providedIn: 'root'
})
export class FileDownloadService {

  constructor(private platformService: PlatformService) { }

  fileDownload(url: string, filename: string) {
    fetch(url)
      .then(response => response.blob())
      .then(blob => {
        if (this.platformService.isBrowser()) {
          const a = document.createElement('a');
          const url = window.URL.createObjectURL(blob);
          a.href = url;
          a.download = filename;
          document.body.appendChild(a);
          a.click();
          setTimeout(() => {
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
          }, 0);
        }
      })
      .catch(err => console.error('Error downloading file:', err));
  }
}
