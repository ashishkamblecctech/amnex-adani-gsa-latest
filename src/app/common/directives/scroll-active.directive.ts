import { Directive, ElementRef, Renderer2, AfterViewChecked } from '@angular/core';

@Directive({
  selector: '[appScrollActive]'
})
export class ScrollActiveDirective implements AfterViewChecked {

  constructor(private el: ElementRef, private renderer: Renderer2) { }

  ngAfterViewChecked() {
    const activeButton = this.el.nativeElement.querySelector('.btn.active');
    if (activeButton) {
      activeButton.scrollIntoView({ behavior: 'smooth', inline: 'center' });
    }
  }
}
