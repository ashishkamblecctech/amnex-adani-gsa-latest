import { Directive, ElementRef, Input } from '@angular/core';

@Directive({
  selector: '[appIndeterminated]'
})
export class IndeterminatedDirective {
  @Input()
  set indeterminate(value) {
    this.elem.nativeElement.indeterminate = value;
  }
  constructor(private elem: ElementRef) {
  }

}
