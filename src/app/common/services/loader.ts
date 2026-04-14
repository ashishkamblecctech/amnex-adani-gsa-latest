import { Injectable, Renderer2, RendererFactory2, Inject, PLATFORM_ID } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { BehaviorSubject } from 'rxjs';
import { isPlatformBrowser } from '@angular/common';

@Injectable({
    providedIn: 'root'
})
export class LoaderService {
    private showLoaderSubject = new BehaviorSubject<boolean>(true);
    private showLoaderTrans = new BehaviorSubject<boolean>(true);
    public showLoader$ = this.showLoaderSubject.asObservable();
    public showLoaderTrans$ = this.showLoaderTrans.asObservable();
    private renderer: Renderer2;
    private isBrowser: boolean;

    constructor(
        private titleService: Title,
        private rendererFactory: RendererFactory2,
        @Inject(PLATFORM_ID) private platformId: object
    ) {
        this.renderer = this.rendererFactory.createRenderer(null, null);
        this.isBrowser = isPlatformBrowser(this.platformId); // Check if running in the browser
    }

    // Use Renderer2 for DOM manipulation but only in the browser
    show(n?: number): void {
        this.showLoaderSubject.next(true);
        this.showLoaderTrans.next(n ? true : false);

        if (this.isBrowser) {
            // Only manipulate the DOM in the browser
            this.renderer.setStyle(document.body, 'overflow', 'hidden');
            this.renderer.setStyle(document.body, 'position', 'fixed');
            this.renderer.setStyle(document.body, 'width', '100%');
            this.renderer.setStyle(document.body, 'height', '100%');
        }
    }

    async hide(): Promise<void> {
        await setTimeout(() => {
            this.showLoaderSubject.next(false);
            this.showLoaderTrans.next(false);

            if (this.isBrowser) {
                // Only manipulate the DOM in the browser
                this.renderer.removeStyle(document.body, 'overflow');
                this.renderer.removeStyle(document.body, 'position');
                this.renderer.removeStyle(document.body, 'width');
                this.renderer.removeStyle(document.body, 'height');
            }
        }, 500); // Customize the delay as needed
    }

    getTitle(): string {
        return this.titleService.getTitle();
    }
}
